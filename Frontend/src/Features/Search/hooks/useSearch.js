import { useState, useEffect, useCallback, useRef } from 'react';
import searchApi from '../services/search.api';
import useDebounce from '../../../Shared/Hooks/useDebounce';
import { devanagariToGurmukhiInitials } from '../utils/transliterationSearch';

export const useSearch = (initialQuery = '', initialType = 0, language = 'punjabi') => {
  const [query, setQuery] = useState(initialQuery);
  const [searchType, setSearchType] = useState(initialType);
  const [source, setSource] = useState('G');
  const [ang, setAng] = useState('');
  const resultsLimit = 25;
  const [skip, setSkip] = useState(0);

  const [results, setResults] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Wait for the user to pause typing before querying the API
  const debouncedQuery = useDebounce(query, 700);
  const abortControllerRef = useRef(null);
  const requestIdRef = useRef(0);

  const executeSearch = useCallback(async () => {
    const trimmed = debouncedQuery ? debouncedQuery.trim() : '';
    const angJumpMatch = trimmed.match(/^(?:ang\s*)?(\d{1,4})$/i);
    const parsedAng = angJumpMatch ? parseInt(angJumpMatch[1], 10) : null;
    const isPureAngJump = Boolean(parsedAng && parsedAng >= 1 && parsedAng <= 1430);

    if (!trimmed || isPureAngJump) {
      requestIdRef.current += 1;
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
        abortControllerRef.current = null;
      }
      setResults([]);
      setTotalCount(0);
      setLoading(false);
      setError(null);
      return;
    }

    // Cancel any previous in-flight search request
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    const controller = new AbortController();
    abortControllerRef.current = controller;
    const reqId = ++requestIdRef.current;

    setLoading(true);
    setError(null);

    let apiQuery =
      language === 'hindi' && /[\u0900-\u097F]/.test(trimmed)
        ? devanagariToGurmukhiInitials(trimmed) || trimmed
        : trimmed;

    // GurbaniNow first-letter search (type 0/1) requires concatenated initials without spaces
    if (Number(searchType) === 0 || Number(searchType) === 1) {
      apiQuery = apiQuery.replace(/\s+/g, '');
    }

    if (!apiQuery) {
      setResults([]);
      setTotalCount(0);
      setLoading(false);
      return;
    }

    const params = {
      type: searchType,
      results: resultsLimit,
      skip,
    };
    if (source) params.source = source;
    if (ang) params.ang = ang;

    try {
      const response = await searchApi.search(apiQuery, params, {
        signal: controller.signal,
      });

      if (requestIdRef.current !== reqId) return;

      if (response?.success === false) {
        throw new Error(response?.message || 'Unable to complete Gurbani search.');
      }

      const data = response?.data || response;

      const items = Array.isArray(data?.results)
        ? data.results
        : Array.isArray(data?.verses)
        ? data.verses
        : Array.isArray(data)
        ? data
        : [];

      const rawTotal = data?.total ?? data?.count ?? items.length;
      const numericTotal = Number(rawTotal);

      setResults(items);
      setTotalCount(Number.isFinite(numericTotal) ? numericTotal : items.length);
    } catch (err) {
      if (requestIdRef.current !== reqId) return;
      if (err?.name === 'CanceledError' || err?.code === 'ERR_CANCELED' || err?.name === 'AbortError') {
        return;
      }
      setError(
        err?.response?.data?.message ||
          err?.message ||
          'A connection issue occurred while searching Gurbani. Please try again.'
      );
      setResults([]);
      setTotalCount(0);
    } finally {
      if (requestIdRef.current === reqId) {
        setLoading(false);
      }
    }
  }, [debouncedQuery, searchType, source, ang, resultsLimit, skip, language]);

  useEffect(() => {
    executeSearch();

    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, [executeSearch]);

  const clearFilters = () => {
    setSearchType(0);
    setSource('G');
    setAng('');
    setSkip(0);
  };

  return {
    query,
    setQuery,
    searchType,
    setSearchType,
    source,
    setSource,
    ang,
    setAng,
    resultsLimit,
    skip,
    setSkip,
    results,
    totalCount,
    loading,
    error,
    retry: executeSearch,
    clearFilters,
    executeSearch,
  };
};

export default useSearch;
