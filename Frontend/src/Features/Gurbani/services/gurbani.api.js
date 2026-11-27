import apiClient from '../../../Services/api/client';
import { ENDPOINTS } from '../../../Services/api/endpoints';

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
    const cacheKey = `ang_${source}_${page}`;
    if (memoryCache.has(cacheKey)) return memoryCache.get(cacheKey);
    const stored = getStorageItem(cacheKey);
    if (stored) {
      memoryCache.set(cacheKey, stored);
      return stored;
    }
    return null;
  },

  getAng: async (page = 1, source = 'G') => {
    const cacheKey = `ang_${source}_${page}`;

    // 1. Instant Memory Cache (0ms)
    if (memoryCache.has(cacheKey)) {
      gurbaniApi.prefetchAdjacentAngs(Number(page), source);
      return memoryCache.get(cacheKey);
    }

    // 2. Instant Session Storage (0ms)
    const stored = getStorageItem(cacheKey);
    if (stored) {
      memoryCache.set(cacheKey, stored);
      gurbaniApi.prefetchAdjacentAngs(Number(page), source);
      return stored;
    }

    // 3. Network Fetch
    const res = await apiClient.get(ENDPOINTS.GURBANI.ANG(page, source));

    // Limit memory cache size
    if (memoryCache.size > 200) {
      const firstKey = memoryCache.keys().next().value;
      memoryCache.delete(firstKey);
    }
    memoryCache.set(cacheKey, res);
    setStorageItem(cacheKey, res);

    // Prefetch adjacent Angs in background
    gurbaniApi.prefetchAdjacentAngs(Number(page), source);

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
