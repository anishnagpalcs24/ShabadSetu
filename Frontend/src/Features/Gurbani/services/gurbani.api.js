import apiClient from '../../../Services/api/client';
import { ENDPOINTS } from '../../../Services/api/endpoints';
import { normalizeSourceCode } from '../../../Shared/Utils/sources';

const SOURCE_CODE_TO_ID = {
  G: 1,
  D: 2,
  B: 3,
  N: 4,
  A: 5,
};

const fetchAngFallback = async (page, safeSource) => {
  const sourceId = SOURCE_CODE_TO_ID[safeSource] || 1;
  const response = await fetch(
    `https://api.gurbaninow.com/v2/ang/${encodeURIComponent(page)}/${encodeURIComponent(sourceId)}`,
    { method: 'GET', headers: { Accept: 'application/json' } }
  );
  if (!response.ok) {
    throw new Error(`Unable to load Ang ${page} (${response.status})`);
  }
  const data = await response.json();
  if (!data || !Array.isArray(data.page)) {
    throw new Error(`Ang ${page} data is currently unavailable.`);
  }
  return { success: true, data };
};

// Multi-tier cache for instant Ang and Shabad flipping with zero lag
const memoryCache = new Map();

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
    // If quota exceeded or private mode, ignore
  }
};

export const gurbaniApi = {
  // Synchronous cache lookup for instant mount render
  getCachedAng: (page = 1, source = 'G') => {
    const safeSource = normalizeSourceCode(source);
    const cacheKey = `ang_${safeSource}_${page}`;
    if (memoryCache.has(cacheKey)) return memoryCache.get(cacheKey);
    const stored = getStorageItem(cacheKey);
    if (stored) {
      memoryCache.set(cacheKey, stored);
      return stored;
    }
    return null;
  },

  getAng: async (page = 1, source = 'G') => {
    const safeSource = normalizeSourceCode(source);
    const cacheKey = `ang_${safeSource}_${page}`;

    // 1. Instant Memory Cache (0ms)
    if (memoryCache.has(cacheKey)) {
      gurbaniApi.prefetchAdjacentAngs(Number(page), safeSource);
      return memoryCache.get(cacheKey);
    }

    // 2. Instant Session Storage (0ms)
    const stored = getStorageItem(cacheKey);
    if (stored) {
      memoryCache.set(cacheKey, stored);
      gurbaniApi.prefetchAdjacentAngs(Number(page), safeSource);
      return stored;
    }

    // 3. Network Fetch with direct GurbaniNow fallback
    let res;
    try {
      res = await apiClient.get(ENDPOINTS.GURBANI.ANG(page, safeSource));
    } catch {
      res = await fetchAngFallback(page, safeSource);
    }

    // Limit memory cache size
    if (memoryCache.size > 200) {
      const firstKey = memoryCache.keys().next().value;
      memoryCache.delete(firstKey);
    }
    memoryCache.set(cacheKey, res);
    setStorageItem(cacheKey, res);

    // Prefetch adjacent Angs in background
    gurbaniApi.prefetchAdjacentAngs(Number(page), safeSource);

    return res;
  },

  // Prefetch next and previous Angs in background during idle time
  prefetchAdjacentAngs: (page, source = 'G') => {
    if (typeof window === 'undefined') return;

    const prefetch = () => {
      const nextPage = page + 1;
      const prevPage = page - 1;

      if (nextPage <= 1430) {
        const nextKey = `ang_${source}_${nextPage}`;
        if (!memoryCache.has(nextKey) && !getStorageItem(nextKey)) {
          apiClient.get(ENDPOINTS.GURBANI.ANG(nextPage, source))
            .then((res) => {
              if (res) {
                memoryCache.set(nextKey, res);
                setStorageItem(nextKey, res);
              }
            })
            .catch(() => {});
        }
      }

      if (prevPage >= 1) {
        const prevKey = `ang_${source}_${prevPage}`;
        if (!memoryCache.has(prevKey) && !getStorageItem(prevKey)) {
          apiClient.get(ENDPOINTS.GURBANI.ANG(prevPage, source))
            .then((res) => {
              if (res) {
                memoryCache.set(prevKey, res);
                setStorageItem(prevKey, res);
              }
            })
            .catch(() => {});
        }
      }
    };

    if ('requestIdleCallback' in window) {
      window.requestIdleCallback(prefetch, { timeout: 2000 });
    } else {
      setTimeout(prefetch, 800);
    }
  },

  getShabad: async (id) => {
    const cacheKey = `shabad_${id}`;
    if (memoryCache.has(cacheKey)) {
      return memoryCache.get(cacheKey);
    }
    const stored = getStorageItem(cacheKey);
    if (stored) {
      memoryCache.set(cacheKey, stored);
      return stored;
    }
    const res = await apiClient.get(ENDPOINTS.GURBANI.SHABAD(id));
    memoryCache.set(cacheKey, res);
    setStorageItem(cacheKey, res);
    return res;
  },

  getLine: async (id) => {
    return apiClient.get(ENDPOINTS.GURBANI.LINE(id));
  },
};

export default gurbaniApi;
