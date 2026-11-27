import apiClient from '../../../Services/api/client';
import { ENDPOINTS } from '../../../Services/api/endpoints';

// In-memory cache for ultra-fast (0ms) Bani & Sunder Gutka switching
const memoryCache = new Map();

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
    // If quota exceeded or private mode, silently ignore
  }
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

  getSunderGutka: async () => {
    const key = 'sundergutka_all';
    if (memoryCache.has(key)) return memoryCache.get(key);
    const stored = getStorageItem(key);
    if (stored) {
      memoryCache.set(key, stored);
      return stored;
    }
    const res = await apiClient.get(ENDPOINTS.NITNEM.SUNDERGUTKA);
    memoryCache.set(key, res);
    setStorageItem(key, res);
    return res;
  },

  getSunderGutkaById: async (id) => {
    const key = `sg_${id}`;
    if (memoryCache.has(key)) return memoryCache.get(key);
    const stored = getStorageItem(key);
    if (stored) {
      memoryCache.set(key, stored);
      return stored;
    }
    const res = await apiClient.get(ENDPOINTS.NITNEM.SUNDERGUTKA_BY_ID(id));
    memoryCache.set(key, res);
    setStorageItem(key, res);
    return res;
  },

  getBaniList: async () => {
    const key = 'bani_list';
    if (memoryCache.has(key)) return memoryCache.get(key);
    const stored = getStorageItem(key);
    if (stored) {
      memoryCache.set(key, stored);
      return stored;
    }
    const res = await apiClient.get(ENDPOINTS.NITNEM.BANI_LIST);
    memoryCache.set(key, res);
    setStorageItem(key, res);
    return res;
  },

  getBaniById: async (id, params = {}) => {
    const hasParams = Object.keys(params).length > 0;
    const key = hasParams ? `bani_${id}_${JSON.stringify(params)}` : `bani_${id}`;

    // 1. Instant check in memory cache (0ms)
    if (memoryCache.has(key)) {
      return memoryCache.get(key);
    }

    // 2. Instant check in sessionStorage (0ms)
    const stored = getStorageItem(key);
    if (stored) {
      memoryCache.set(key, stored);
      // Revalidate in background without blocking UI
      apiClient.get(ENDPOINTS.NITNEM.BANI_BY_ID(id), { params })
        .then((fresh) => {
          if (fresh) {
            memoryCache.set(key, fresh);
            setStorageItem(key, fresh);
          }
        })
        .catch(() => {});
      return stored;
    }

    // 3. Network fetch with dual-layer caching
    const res = await apiClient.get(ENDPOINTS.NITNEM.BANI_BY_ID(id), { params });
    memoryCache.set(key, res);
    setStorageItem(key, res);
    return res;
  },

  getSunderGutkaBani: async (sgId, baniId) => {
    const key = `sg_bani_${sgId}_${baniId}`;
    if (memoryCache.has(key)) return memoryCache.get(key);
    const stored = getStorageItem(key);
    if (stored) {
      memoryCache.set(key, stored);
      return stored;
    }
    const res = await apiClient.get(ENDPOINTS.NITNEM.SUNDERGUTKA_BANI(sgId, baniId));
    memoryCache.set(key, res);
    setStorageItem(key, res);
    return res;
  },

  // Background prefetch for popular daily Nitnem & Sundar Gutka Banis
  prefetchCoreBanis: () => {
    const coreIds = [1, 2, 3, 4, 5, 6, 7, 8];
    const runPrefetch = () => {
      coreIds.forEach((id, index) => {
        setTimeout(() => {
          const key = `bani_${id}`;
          if (!memoryCache.has(key) && !getStorageItem(key)) {
            apiClient.get(ENDPOINTS.NITNEM.BANI_BY_ID(id))
              .then((res) => {
                if (res) {
                  memoryCache.set(key, res);
                  setStorageItem(key, res);
                }
              })
              .catch(() => {});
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
