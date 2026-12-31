import apiClient from '../../../Services/api/client';
import { ENDPOINTS } from '../../../Services/api/endpoints';

// In-memory cache + request deduplication + persistent Cache API (handles large Banis like 2.2MB Sukhmani Sahib)
const memoryCache = new Map();
const inFlightRequests = new Map();
const CACHE_API_NAME = 'shabadsetu-scripture-v1';

// Helper to access sessionStorage safely with error resilience
const getStorageItem = (key) => {
  try {
    const item = sessionStorage.getItem(`shabadsetu_${key}`);
    return item ? JSON.parse(item) : null;
  } catch {
    return null;
  }
};

const setStorageItem = (key, value) => {
  try {
    sessionStorage.setItem(`shabadsetu_${key}`, JSON.stringify(value));
  } catch {
    // If quota exceeded (e.g. large Banis) or private mode, Cache API handles persistence
  }
};

const readCacheApi = async (key) => {
  if (typeof caches === 'undefined') return null;
  try {
    const cache = await caches.open(CACHE_API_NAME);
    const match = await cache.match(`/__cache/${encodeURIComponent(key)}`);
    return match ? await match.json() : null;
  } catch {
    return null;
  }
};

const writeCacheApi = (key, value) => {
  if (typeof caches === 'undefined') return;
  caches
    .open(CACHE_API_NAME)
    .then((cache) =>
      cache.put(
        `/__cache/${encodeURIComponent(key)}`,
        new Response(JSON.stringify(value), {
          headers: { 'Content-Type': 'application/json' },
        })
      )
    )
    .catch(() => {});
};

const fetchWithCache = async (key, fetcher, { revalidate = false } = {}) => {
  if (memoryCache.has(key)) {
    return memoryCache.get(key);
  }

  const stored = getStorageItem(key);
  if (stored) {
    memoryCache.set(key, stored);
    if (revalidate && !inFlightRequests.has(key)) {
      const bg = fetcher()
        .then((fresh) => {
          if (fresh) {
            memoryCache.set(key, fresh);
            setStorageItem(key, fresh);
            writeCacheApi(key, fresh);
          }
          return fresh;
        })
        .catch(() => null)
        .finally(() => inFlightRequests.delete(key));
      inFlightRequests.set(key, bg);
    }
    return stored;
  }

  if (inFlightRequests.has(key)) {
    return inFlightRequests.get(key);
  }

  const promise = (async () => {
    const diskCached = await readCacheApi(key);
    if (diskCached) {
      memoryCache.set(key, diskCached);
      setStorageItem(key, diskCached);
      return diskCached;
    }
    const res = await fetcher();
    if (res) {
      memoryCache.set(key, res);
      setStorageItem(key, res);
      writeCacheApi(key, res);
    }
    return res;
  })().finally(() => {
    inFlightRequests.delete(key);
  });

  inFlightRequests.set(key, promise);
  return promise;
};

export const nitnemApi = {
  // Synchronous cache retrieval for instant (0ms) render on component mount
  getCachedBani: (id) => {
    const key = `bani_${id}`;
    if (memoryCache.has(key)) return memoryCache.get(key);
    const stored = getStorageItem(key);
    if (stored) {
      memoryCache.set(key, stored);
      return stored;
    }
    return null;
  },

  getSunderGutka: () =>
    fetchWithCache('sundergutka_all', () => apiClient.get(ENDPOINTS.NITNEM.SUNDERGUTKA)),

  getSunderGutkaById: (id) =>
    fetchWithCache(`sg_${id}`, () => apiClient.get(ENDPOINTS.NITNEM.SUNDERGUTKA_BY_ID(id))),

  getBaniList: () =>
    fetchWithCache('bani_list', () => apiClient.get(ENDPOINTS.NITNEM.BANI_LIST)),

  getBaniById: (id, params = {}) => {
    const hasParams = Object.keys(params).length > 0;
    const key = hasParams ? `bani_${id}_${JSON.stringify(params)}` : `bani_${id}`;
    return fetchWithCache(
      key,
      () => apiClient.get(ENDPOINTS.NITNEM.BANI_BY_ID(id), { params }),
      { revalidate: true }
    );
  },

  getSunderGutkaBani: (sgId, baniId) =>
    fetchWithCache(`sg_bani_${sgId}_${baniId}`, () =>
      apiClient.get(ENDPOINTS.NITNEM.SUNDERGUTKA_BANI(sgId, baniId))
    ),

  // Background prefetch for popular daily Nitnem & Sundar Gutka Banis
  prefetchCoreBanis: () => {
    const coreIds = [1, 2, 3, 4, 5, 6, 7, 8];
    const runPrefetch = () => {
      coreIds.forEach((id, index) => {
        setTimeout(() => {
          const key = `bani_${id}`;
          if (!memoryCache.has(key) && !getStorageItem(key) && !inFlightRequests.has(key)) {
            fetchWithCache(key, () => apiClient.get(ENDPOINTS.NITNEM.BANI_BY_ID(id))).catch(
              () => {}
            );
          }
        }, index * 250);
      });
    };

    if (typeof window !== 'undefined') {
      if ('requestIdleCallback' in window) {
        window.requestIdleCallback(runPrefetch, { timeout: 3000 });
      } else {
        setTimeout(runPrefetch, 1000);
      }
    }
  },
};

export default nitnemApi;
