import { useState, useRef, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import useSearch from '../hooks/useSearch';
import { useReader } from '../../Gurbani/hooks/useReader';
import { SEARCH_TYPES, GRANTH_SOURCES } from '../../../Shared/Utils/sources';
import { normalizeVerse } from '../../../Shared/Utils/gurbani';
import LoadingState from '../../../Shared/Components/LoadingState';
import EmptyState from '../../../Shared/Components/EmptyState';
import ErrorState from '../../../Shared/Components/ErrorState';
import PunjabiKeyboard from '../Component/PunjabiKeyboard';
import HindiKeyboard from '../Component/HindiKeyboard';
import {
  SEARCH_LANGUAGES,
  getAngLabelForLanguage,
  resolveSearchLanguageFromQuery,
  splitHighlightSegments,
} from '../utils/transliterationSearch';
import '../Styles/search.scss';
import {
  IconSearch,
  IconArrowRight,
  IconClose,
  IconKeyboard,
} from '../../../Shared/Components/Icons';

export const SearchPage = () => {
  const [searchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') || '';
  const urlType = searchParams.get('type');
  const parsedUrlType = urlType !== null && !Number.isNaN(Number(urlType)) ? Number(urlType) : null;
  const initialType =
    parsedUrlType !== null
      ? parsedUrlType
      : initialQuery && /[a-zA-Z]/.test(initialQuery)
        ? 3
        : 0;

  const [language, setLanguage] = useState(() =>
    initialQuery ? resolveSearchLanguageFromQuery(initialQuery) : 'punjabi'
  );

  const {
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
    clearFilters,
  } = useSearch(initialQuery, initialType, language);

  const { setPage, setSource: setReaderSource } = useReader();
  const navigate = useNavigate();

  // Initially closed; opens when user taps search icon / Gurmukhi or Hindi search bar
  const [showKeyboard, setShowKeyboard] = useState(false);
  const resultsRef = useRef(null);
  const searchInputRef = useRef(null);
  const isEnglishSearch = language === 'english' || [3, 5, 7].includes(searchType);
  const activeLanguageInfo =
    SEARCH_LANGUAGES.find((l) => l.id === language) || SEARCH_LANGUAGES[0];

  const handleLanguageSelect = (nextLang) => {
    setLanguage(nextLang);
    setSkip(0);
    if (nextLang === 'english') {
      setShowKeyboard(false);
      if (![3, 5, 7].includes(searchType)) {
        setSearchType(3);
      }
      setTimeout(() => searchInputRef.current?.focus(), 0);
    } else {
      if ([3, 5, 7].includes(searchType)) {
        setSearchType(0);
      }
      setShowKeyboard(true);
    }
  };

  // When results load, ensure smooth positioning from top (header to footer)
  useEffect(() => {
    if (results.length > 0 && resultsRef.current) {
      resultsRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [results]);

  const activeTypeInfo = SEARCH_TYPES.find((t) => t.id === searchType) || SEARCH_TYPES[0];

  const handleNavigateToAng = (pageNumber, sourceCode, lineId, lineNo) => {
    if (sourceCode) setReaderSource(sourceCode);
    if (pageNumber) setPage(parseInt(pageNumber, 10));
    const searchParams = new URLSearchParams();
    if (pageNumber) searchParams.set('ang', pageNumber);
    if (sourceCode) searchParams.set('source', sourceCode);
    if (lineId) searchParams.set('highlight', lineId);
    if (lineNo) searchParams.set('lineno', lineNo);
    navigate(`/reader?${searchParams.toString()}`);
  };

  const handleKeyboardPress = (char) => {
    setQuery((prev) => (prev ? prev + char : char));
    setSkip(0);
  };

  const handleKeyboardBackspace = () => {
    setQuery((prev) => (prev ? prev.slice(0, -1) : ''));
    setSkip(0);
  };

  const handleKeyboardClear = () => {
    setQuery('');
    setSkip(0);
  };

  return (
    <div className="search-page-wrapper">
      <div className="container search-container">
        {/* Page Header */}
        <div className="search-header">
          <h1 className="search-title">
            Search Gurbani
          </h1>
          <p className="search-subtitle">
            Search in Punjabi (ਪੰਜਾਬੀ), Hindi (हिन्दी), or English by first letters, full words, or scripture sources.
          </p>
        </div>

        {/* Search Box Panel */}
        <div className="panel search-box-panel">
          {/* 3-Language Selector Pills (Punjabi / Hindi / English) */}
          <div
            role="tablist"
            aria-label="Search Language"
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '0.45rem',
              marginBottom: '0.85rem',
            }}
          >
            {SEARCH_LANGUAGES.map((langItem) => {
              const active = language === langItem.id;
              return (
                <button
                  key={langItem.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleLanguageSelect(langItem.id)}
                  className={`btn btn-sm ${active ? 'btn-primary' : 'btn-secondary'}`}
                  style={{ fontSize: '0.82rem', padding: '0.35rem 0.85rem' }}
                >
                  {langItem.label} ({langItem.title})
                </button>
              );
            })}
          </div>

          {/* Main Search Input */}
          <div className={`search-input-wrapper ${showKeyboard ? 'keyboard-open' : ''}`}>
            <button
              type="button"
              onClick={() => setShowKeyboard((prev) => !prev)}
              className="search-icon-adornment"
              style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer' }}
              title={showKeyboard ? 'Close Punjabi Keyboard' : 'Open Punjabi Keyboard'}
              aria-label="Toggle Punjabi Keyboard"
            >
              <IconSearch size={22} />
            </button>
            <input
              ref={searchInputRef}
              type="text"
              inputMode={isEnglishSearch && !showKeyboard ? 'search' : 'none'}
              readOnly={!isEnglishSearch || showKeyboard}
              value={query}
              onClick={() => {
                if (!isEnglishSearch) {
                  setShowKeyboard((prev) => !prev);
                }
              }}
              onChange={(e) => {
                setQuery(e.target.value);
                setSkip(0);
              }}
              placeholder={
                language === 'english' ? activeTypeInfo.placeholder : activeLanguageInfo.placeholder
              }
              className={`input-field search-main-input ${query ? 'has-query' : ''}`}
            />

            {/* Gurmukhi Keyboard Toggle Button */}
            <button
              type="button"
              onClick={() => {
                setShowKeyboard((prev) => {
                  const next = !prev;
                  if (!next && isEnglishSearch) {
                    setTimeout(() => searchInputRef.current?.focus(), 0);
                  }
                  return next;
                });
              }}
              className={`btn btn-icon ${showKeyboard ? 'btn-primary' : 'btn-ghost'} search-keyboard-toggle-btn ${query ? 'has-query' : ''}`}
              title={showKeyboard ? 'ਕੀਬੋਰਡ ਬੰਦ ਕਰੋ (Close Punjabi Keyboard)' : 'ਪੰਜਾਬੀ ਕੀਬੋਰਡ (Open Gurmukhi Keyboard)'}
              aria-label="Toggle Gurmukhi Keyboard"
            >
              <IconKeyboard size={20} />
            </button>

            {/* Clear Query Button */}
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="btn btn-icon btn-ghost search-clear-btn"
                aria-label="Clear search"
              >
                <IconClose size={18} />
              </button>
            )}
          </div>

          {/* On-Screen Punjabi / Hindi Virtual Keyboard */}
          {showKeyboard && language === 'hindi' && (
            <HindiKeyboard
              onKeyPress={handleKeyboardPress}
              onBackspace={handleKeyboardBackspace}
              onClear={handleKeyboardClear}
              onClose={() => setShowKeyboard(false)}
            />
          )}
          {showKeyboard && language !== 'hindi' && (
            <PunjabiKeyboard
              onKeyPress={handleKeyboardPress}
              onBackspace={handleKeyboardBackspace}
              onClear={handleKeyboardClear}
              onClose={() => setShowKeyboard(false)}
            />
          )}

          {/* Search Type Tabs */}
          <div style={{ marginBottom: 'var(--space-4)' }}>
            <span style={{ fontSize: '0.78rem', color: 'var(--color-muted)', textTransform: 'uppercase', letterSpacing: '0.04em', display: 'block', marginBottom: '0.4rem', fontWeight: 600 }}>
              Search Type Mode:
            </span>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
              {SEARCH_TYPES.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    const nextIsEnglish = [3, 5, 7].includes(t.id);
                    setSearchType(t.id);
                    setSkip(0);
                    if (nextIsEnglish) {
                      setShowKeyboard(false);
                      setTimeout(() => searchInputRef.current?.focus(), 0);
                    } else {
                      searchInputRef.current?.blur();
                    }
                  }}
                  className={`btn btn-sm ${searchType === t.id ? 'btn-primary' : 'btn-secondary'}`}
                  style={{ fontSize: '0.75rem', padding: '0.3rem 0.65rem' }}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {/* Additional Scripture Filters */}
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '1rem',
              alignItems: 'center',
              paddingTop: 'var(--space-3)',
              borderTop: '1px solid var(--color-border-subtle)',
            }}
          >
            {/* Granth Source Filter */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <label style={{ fontSize: '0.8rem', color: 'var(--color-text-secondary)', whiteSpace: 'nowrap' }}>
                Scripture:
              </label>
              <select
                value={source}
                onChange={(e) => setSource(e.target.value)}
                className="select-field"
                style={{ padding: '0.25rem 0.5rem', fontSize: '0.8rem', width: 'auto' }}
              >
                {GRANTH_SOURCES.map((s) => (
                  <option key={s.code} value={s.code}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Ang Filter */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <label style={{ fontSize: '0.8rem', color: 'var(--color-text-secondary)', whiteSpace: 'nowrap' }}>
                Filter Ang:
              </label>
              <input
                type="number"
                placeholder="Any"
                value={ang}
                onChange={(e) => setAng(e.target.value)}
                className="input-field"
                style={{ width: '80px', padding: '0.25rem 0.4rem', fontSize: '0.8rem' }}
              />
            </div>

            {/* Reset Filters */}
            {(source !== 'G' || ang || searchType !== 0) && (
              <button
                type="button"
                onClick={clearFilters}
                className="btn btn-ghost btn-sm"
                style={{ fontSize: '0.78rem', marginLeft: 'auto' }}
              >
                Reset Filters
              </button>
            )}
          </div>
        </div>

        {/* Results Section */}
        <div>
          {loading ? (
            <LoadingState message="Searching the sacred scripture..." />
          ) : error ? (
            <ErrorState message={error} />
          ) : !query.trim() ? (
            <div className="panel" style={{ textAlign: 'center', padding: 'var(--space-12) var(--space-4)' }}>
              <div style={{ color: 'var(--color-accent)', marginBottom: '1rem' }}>
                <IconSearch size={36} />
              </div>
              <h3 className="state-title">Ready to Search Gurbani</h3>
              <p className="state-message" style={{ margin: '0 auto' }}>
                Type First Letters of any shabad line (e.g. <code>ਸ ਗ</code> or <code>s g</code>), full Gurmukhi words, or English translation keywords above.
              </p>
            </div>
          ) : results.length === 0 ? (
            <EmptyState
              title={`No verses found for "${query}"`}
              message="Try switching to 'First Letter (Anywhere)', verifying spelling, or broadening your search terms."
              actionLabel="Try First-Letter Anywhere"
              onAction={() => setSearchType(1)}
            />
          ) : (
            <div ref={resultsRef}>
              {/* Results Count Header */}
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 'var(--space-4)',
                  fontSize: '0.85rem',
                  color: 'var(--color-text-secondary)',
                }}
              >
                <span>Found {typeof totalCount === 'number' ? totalCount : results.length} matching verses</span>
                <span>Mode: {activeTypeInfo?.label || 'First Letter'}</span>
              </div>

              {/* Verse Cards List - Showing ONLY Main Punjabi Headline */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                {results.map((rawItem, idx) => {
                  const verse = normalizeVerse(rawItem);
                  const verseText = verse.verse;
                  const pageNumber = verse.pageNumber;
                  const itemSource = verse.source || source;
                  const verseId = verse.id || verse.raw?.id || idx;
                  const lineNo = verse.raw?.lineno || verse.raw?.orderid;

                  return (
                    <div
                      key={verseId}
                      onClick={() =>
                        handleNavigateToAng(
                          pageNumber,
                          itemSource,
                          verseId,
                          lineNo
                        )
                      }
                      className="panel search-result-item"
                      style={{
                        padding: '1rem 1.25rem',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '1rem',
                        transition: 'border-color var(--transition-fast), background-color var(--transition-fast)',
                      }}
                      title={`Click to read on Ang ${pageNumber || '—'}`}
                    >
                      {/* Main Punjabi Line & English Transliteration (for English word searches) */}
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <p
                          className="gurbani-verse"
                          style={{
                            fontSize: '1.35rem',
                            lineHeight: 1.6,
                            margin: 0,
                            color: 'var(--color-scripture, var(--color-primary))',
                          }}
                        >
                          {splitHighlightSegments(verseText, query).map((seg, sIdx) =>
                            seg.match ? (
                              <mark
                                key={sIdx}
                                style={{
                                  backgroundColor: 'rgba(196, 154, 85, 0.28)',
                                  color: 'inherit',
                                  borderRadius: '3px',
                                  padding: '0 2px',
                                }}
                              >
                                {seg.text}
                              </mark>
                            ) : (
                              <span key={sIdx}>{seg.text}</span>
                            )
                          )}
                        </p>
                        {language === 'hindi' && verse.hindiTransliteration && (
                          <p
                            style={{
                              fontSize: '1.05rem',
                              color: 'var(--color-text-secondary)',
                              margin: '0.25rem 0 0 0',
                              lineHeight: 1.5,
                            }}
                          >
                            {verse.hindiTransliteration}
                          </p>
                        )}
                        {isEnglishSearch && verse.transliteration && (
                          <p
                            className="gurbani-transliteration"
                            style={{
                              fontSize: '0.9rem',
                              fontStyle: 'italic',
                              color: 'var(--color-text-secondary)',
                              margin: '0.25rem 0 0 0',
                              lineHeight: 1.45,
                            }}
                          >
                            {verse.transliteration}
                          </p>
                        )}
                        <div style={{ fontSize: '0.78rem', color: 'var(--color-muted)', marginTop: '0.3rem' }}>
                          {getAngLabelForLanguage(pageNumber, language)}
                        </div>
                      </div>

                      {/* Right metadata & arrow indicator */}
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.65rem',
                          flexShrink: 0,
                        }}
                      >
                        <span className="badge badge-primary" style={{ fontSize: '0.78rem', whiteSpace: 'nowrap' }}>
                          ਅੰਗ {pageNumber || '—'}
                        </span>
                        <div style={{ color: 'var(--color-accent)', display: 'flex', alignItems: 'center' }}>
                          <IconArrowRight size={16} />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Pagination Controls */}
              {totalCount > resultsLimit && (
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginTop: 'var(--space-8)',
                  }}
                >
                  <button
                    type="button"
                    disabled={skip <= 0}
                    onClick={() => setSkip((prev) => Math.max(prev - resultsLimit, 0))}
                    className="btn btn-secondary btn-sm"
                  >
                    Previous Page
                  </button>
                  <span style={{ fontSize: '0.85rem', color: 'var(--color-muted)' }}>
                    Showing {skip + 1} - {Math.min(skip + resultsLimit, totalCount)} of {totalCount}
                  </span>
                  <button
                    type="button"
                    disabled={skip + resultsLimit >= totalCount}
                    onClick={() => setSkip((prev) => prev + resultsLimit)}
                    className="btn btn-secondary btn-sm"
                  >
                    Next Page
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SearchPage;
