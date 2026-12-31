import apiClient from '../../../Services/api/client';
import { ENDPOINTS } from '../../../Services/api/endpoints';

const SOURCE_CODE_TO_ID = {
  G: 1,
  D: 2,
  B: 3,
  N: 4,
  A: 5,
  U: 6,
};

async function searchGurbaniNowFallback(query, params = {}, options = {}) {
  const url = new URL(`https://api.gurbaninow.com/v2/search/${encodeURIComponent(query)}`);
  const rawType = params.type !== undefined ? Number(params.type) : 0;
  url.searchParams.set('searchtype', String(rawType === 3 ? 4 : rawType));

  if (params.source) {
    const upper = String(params.source).toUpperCase();
    url.searchParams.set('source', String(SOURCE_CODE_TO_ID[upper] || params.source));
  }
  if (params.ang) url.searchParams.set('ang', String(params.ang));
  if (params.results) url.searchParams.set('results', String(params.results));
  if (params.skip !== undefined) url.searchParams.set('skip', String(params.skip));

  const res = await fetch(url.toString(), {
    method: 'GET',
    headers: { Accept: 'application/json' },
    signal: options.signal,
  });
  if (!res.ok) {
    throw new Error(`Gurbani search failed (${res.status}). Please try again.`);
  }
  const raw = await res.json();
  const shabads = Array.isArray(raw?.shabads) ? raw.shabads : [];
  const results = shabads.map((item) => item?.shabad || item).filter(Boolean);
  const total = Number.isFinite(Number(raw?.count)) ? Number(raw.count) : results.length;

  return {
    success: true,
    data: {
      count: total,
      total,
      results,
      provider: 'gurbaninow-direct',
    },
  };
}

const MAX_SEARCH_CACHE = 50;
const searchCache = new Map();

function buildSearchCacheKey(query, params = {}) {
  const sorted = Object.keys(params)
    .sort()
    .map((k) => `${k}=${params[k] ?? ''}`)
    .join('&');
  return `${String(query).trim()}::${sorted}`;
}

function storeSearchCache(key, value) {
  if (searchCache.size >= MAX_SEARCH_CACHE) {
    const oldest = searchCache.keys().next().value;
    searchCache.delete(oldest);
  }
  searchCache.set(key, value);
}

export const searchApi = {
  search: async (query, params = {}, options = {}) => {
    const cacheKey = buildSearchCacheKey(query, params);
    if (searchCache.has(cacheKey)) {
      return searchCache.get(cacheKey);
    }

    try {
      const res = await apiClient.get(ENDPOINTS.SEARCH(query), { params, ...options });
      if (res) storeSearchCache(cacheKey, res);
      return res;
    } catch (err) {
      if (
        err?.name === 'CanceledError' ||
        err?.code === 'ERR_CANCELED' ||
        err?.name === 'AbortError'
      ) {
        throw err;
      }
      const fallbackRes = await searchGurbaniNowFallback(query, params, options);
      if (fallbackRes) storeSearchCache(cacheKey, fallbackRes);
      return fallbackRes;
    }
  },
};

export default searchApi;
