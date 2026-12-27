import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import useSearch from '../hooks/useSearch';
import { useReader } from '../../Gurbani/hooks/useReader';
import { SEARCH_TYPES } from '../../../Shared/Utils/sources';
import { normalizeVerse } from '../../../Shared/Utils/gurbani';
import { trackEvent } from '../../../Shared/Utils/analytics';
import AeoSection from '../../../Shared/Components/AeoSection';
import { SEARCH_AEO } from '../../../Shared/Data/aeoContent';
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
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') || '';
  const urlType = searchParams.get('type');
  const urlLang = searchParams.get('lang');
  const parsedUrlType = urlType !== null && !Number.isNaN(Number(urlType)) ? Number(urlType) : null;
  const initialType =
    parsedUrlType !== null
      ? parsedUrlType
      : initialQuery && /[a-zA-Z]/.test(initialQuery)
        ? 3
        : 0;

  const [language, setLanguage] = useState(() =>
    urlLang && ['punjabi', 'hindi', 'english'].includes(urlLang)
      ? urlLang
      : initialQuery
        ? resolveSearchLanguageFromQuery(initialQuery)
        : 'punjabi'
  );

  const {
    query,
    setQuery,
    searchType,
    setSearchType,
    source,
    skip,
    setSkip,
    results,
    totalCount,
    loading,
    error,
    retry,
  } = useSearch(initialQuery, initialType, language);

  const { setPage, setSource: setReaderSource } = useReader();
  const navigate = useNavigate();

  // Open virtual keyboard by default for Punjabi & Hindi (like the Mobile app)
  const [showKeyboard, setShowKeyboard] = useState(() => language !== 'english');
  const resultsRef = useRef(null);
  const searchInputRef = useRef(null);
  const isEnglishSearch = language === 'english';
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

  // Sync query, searchType, and language to URL so results can be shared, refreshed, and navigated
  useEffect(() => {
    const next = new URLSearchParams();
    if (query.trim()) {
      next.set('q', query.trim());
    }
    if (searchType !== 0) {
      next.set('type', String(searchType));
    }
    if (language !== 'punjabi') {
      next.set('lang', language);
    }
    setSearchParams(next, { replace: true });
  }, [query, searchType, language, setSearchParams]);

  const lastTrackedSearchRef = useRef('');

  // When results load, ensure smooth positioning from top (header to footer) and track search_used safely
  useEffect(() => {
    const trimmed = query.trim();
    if (!loading && trimmed) {
      const searchKey = `${trimmed}|${searchType}|${language}`;
      if (lastTrackedSearchRef.current !== searchKey) {
        lastTrackedSearchRef.current = searchKey;
        trackEvent('search_used', {
          search_language: language,
          search_type_id: Number(searchType),
          results_count: Number(totalCount || results.length || 0),
        });
      }
    }
    if (results.length > 0 && resultsRef.current) {
      resultsRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [results, loading, query, searchType, language, totalCount]);

  const angJumpMatch = query.trim().match(/^(?:ang\s*)?(\d{1,4})$/i);
  const parsedAngJump = angJumpMatch ? parseInt(angJumpMatch[1], 10) : null;
  const validAngJump =
    parsedAngJump && parsedAngJump >= 1 && parsedAngJump <= 1430 ? parsedAngJump : null;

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
    setQuery((prev) => {
      const chars = Array.from(prev || '');
      chars.pop();
      return chars.join('');
    });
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
              inputMode={isEnglishSearch && !showKeyboard ? 'search' : 'text'}
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setSkip(0);
              }}
              placeholder={activeLanguageInfo.placeholder}
              aria-label="Search Gurbani"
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
                onClick={handleKeyboardClear}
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
        </div>

        {/* Ang Quick Jump Banner when query is an Ang number */}
        {validAngJump && (
          <div
            className="panel"
            style={{
              marginBottom: 'var(--space-4)',
              padding: '0.85rem 1.25rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '1rem',
              flexWrap: 'wrap',
            }}
          >
            <span>
              Looking for <strong>Ang {validAngJump}</strong> of Sri Guru Granth Sahib Ji?
            </span>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => handleNavigateToAng(validAngJump, source)}
            >
              Open Ang {validAngJump} <IconArrowRight size={15} />
            </button>
          </div>
        )}

        {/* Results Section */}
        <div>
          {loading ? (
            <LoadingState message="Searching the sacred scripture..." />
          ) : error ? (
            <div className="panel" style={{ padding: 'var(--space-6)', textAlign: 'center' }}>
              <ErrorState message={error} onRetry={retry} />
              <div style={{ marginTop: 'var(--space-4)', fontSize: '0.88rem', color: 'var(--color-text-secondary)' }}>
                <p style={{ marginBottom: '0.5rem' }}>
                  Try example searches:{' '}
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => { handleLanguageSelect('english'); setQuery('Waheguru'); }}>Waheguru</button>{' '}
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => { handleLanguageSelect('english'); setQuery('Creator'); }}>Creator</button>{' '}
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => { handleLanguageSelect('punjabi'); setQuery('ਸਤਿ'); }}>ਸਤਿ</button>
                </p>
                <p style={{ margin: 0 }}>
                  Or browse <Link to="/reader">Gurbani Reader</Link> · <Link to="/nitnem">Daily Nitnem</Link>
                </p>
              </div>
            </div>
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
                <span>{activeLanguageInfo.label} ({activeLanguageInfo.title})</span>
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

        <AeoSection
          heading={SEARCH_AEO.heading}
          intro={SEARCH_AEO.intro}
          faqs={SEARCH_AEO.faqs}
          links={[
            { to: '/reader', label: 'Open Gurbani Reader' },
            { to: '/nitnem', label: 'Daily Nitnem' },
            { to: '/sundargutka', label: 'Sundar Gutka' },
            { to: '/audio', label: 'Audio Paath' },
          ]}
        />
      </div>
    </div>
  );
};

export default SearchPage;
