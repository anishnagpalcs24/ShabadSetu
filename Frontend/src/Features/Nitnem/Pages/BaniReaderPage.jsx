import { useState, useEffect, useMemo, useRef } from 'react';
import { useParams, useLocation, useSearchParams, Link } from 'react-router-dom';
import nitnemApi from '../services/nitnem.api';
import { useUserPreferences } from '../../Settings/hooks/useUserPreferences';
import ReaderSettingsDrawer from '../../Gurbani/Component/ReaderSettingsDrawer';
import BaniAudioOption from '../../AudioPaath/Component/BaniAudioOption';
import { normalizeVerse, getScriptureDisplayConfig, getLanguageAvailability } from '../../../Shared/Utils/gurbani';
import { BANI_SEO_DATA } from '../../../Shared/Utils/seo';
import {
  HINDI_BANI_BY_ID,
  VERIFIED_HINDI_BANI_ENTRIES,
  getHindiBaniPath,
  getPrimaryBaniPath,
} from '../../../Shared/Data/hindiBaniSeo';
import LoadingState from '../../../Shared/Components/LoadingState';
import ErrorState from '../../../Shared/Components/ErrorState';
import VerseLibraryModal from '../../../Shared/Components/VerseLibraryModal';
import { useDoubleTap } from '../../../Shared/Hooks/useDoubleTap';
import { useScrollDirection } from '../../../Shared/Hooks/useScrollDirection';
import { trackEvent } from '../../../Shared/Utils/analytics';
import '../../Gurbani/Styles/gurbani.scss';
import {
  IconArrowLeft,
  IconArrowRight,
  IconSettings,
} from '../../../Shared/Components/Icons';

/**
 * Accurately detects and segments Banis structured into Ashtpadis (e.g. Sukhmani Sahib)
 * Each Ashtpadi begins with its Salok followed by Ashtpadi Pauris.
 */
export const detectAshtpadis = (verses) => {
  if (!verses || verses.length === 0) return null;

  const isSukhmani = verses.some((v) => {
    const text = v.verse || v.gurmukhi || '';
    return text.includes('ਸੁਖਮਨੀ') || text.includes('ਅਸਟਪਦੀ');
  });

  if (!isSukhmani) return null;

  const sections = [];
  let current = null;

  verses.forEach((v, index) => {
    const text = v.verse || '';
    // A new Ashtpadi begins with a Salok (ਸਲੋਕੁ ॥) preceding the Ashtpadi
    if (index === 0 || (text.startsWith('ਸਲੋਕੁ ॥') && index > 15)) {
      if (current) {
        current.endIndex = index - 1;
        current.verses = verses.slice(current.startIndex, index);
        sections.push(current);
      }
      const num = sections.length + 1;
      current = {
        number: num,
        title: `ਅਸਟਪਦੀ ${num}`,
        englishTitle: `Ashtpadi ${num}`,
        startIndex: index,
      };
    }
  });

  if (current) {
    current.endIndex = verses.length - 1;
    current.verses = verses.slice(current.startIndex);
    sections.push(current);
  }

  return sections.length > 1 ? sections : null;
};

export const BaniReaderPage = ({ baniIdOverride = null, scriptMode = 'default' }) => {
  const { id: routeId } = useParams();
  const id = baniIdOverride || routeId;
  const isHindiMode = scriptMode === 'hindi';
  const hindiEntry = HINDI_BANI_BY_ID[String(id)] || null;
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();

  const {
    fontSize,
    setFontSize,
    showGurbani,
    larivaar,
    setLarivaar,
    englishTranslation,
    punjabiTeeka,
    punjlish,
    hindiTransliteration,
  } = useUserPreferences();

  // On dedicated Hindi transliteration routes, display Devanagari ONLY
  // (hide original Gurmukhi completely) with page-scoped optional overlays
  // so the user's global reading preferences are never overwritten.
  const [hindiOverrides, setHindiOverrides] = useState({
    showGurbani: false,
    hindiTransliteration: true,
    punjlish: false,
    englishTranslation: false,
    punjabiTeeka: false,
  });

  const handleHindiOverrideChange = (key, value) => {
    if (key === 'showGurbani' || key === 'hindiTransliteration') return;
    setHindiOverrides((prev) => ({ ...prev, [key]: Boolean(value) }));
  };

  const cachedInitial = nitnemApi.getCachedBani(id);
  const [baniData, setBaniData] = useState(() => (cachedInitial?.data || cachedInitial || null));
  const [loading, setLoading] = useState(() => !cachedInitial);
  const [error, setError] = useState(null);
  const [selectedLibraryVerse, setSelectedLibraryVerse] = useState(null);
  const { getDoubleTapHandlers } = useDoubleTap();
  const [showSettingsDrawer, setShowSettingsDrawer] = useState(false);
  const isToolbarVisible = useScrollDirection();
  const topAnchorRef = useRef(null);

  const isFromSundarGutka = location.pathname.includes('/sundargutka') || searchParams.get('from') === 'sundargutka';

  const fetchBani = async (baniId) => {
    const cached = nitnemApi.getCachedBani(baniId);
    if (cached) {
      setBaniData(cached?.data || cached);
      setLoading(false);
      setError(null);
      nitnemApi.getBaniById(baniId).then((response) => {
        const fresh = response?.data || response;
        if (fresh) setBaniData(fresh);
      }).catch(() => {});
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const response = await nitnemApi.getBaniById(baniId);
      const data = response?.data || response;
      setBaniData(data);
    } catch (err) {
      setError(err.message || 'Unable to retrieve Bani verses.');
    } finally {
      setLoading(false);
    }
  };

  const lastTrackedBaniRef = useRef(null);

  useEffect(() => {
    fetchBani(id);
    if (id && lastTrackedBaniRef.current !== String(id)) {
      lastTrackedBaniRef.current = String(id);
      const seoInfo = BANI_SEO_DATA[String(id)];
      trackEvent('bani_opened', {
        bani_id: String(id),
        bani_name: seoInfo?.name || `Bani ${id}`,
        source: isFromSundarGutka ? 'sundar_gutka' : 'nitnem',
      });
    }
  }, [id, isFromSundarGutka]);

  const rawVerses = useMemo(() => {
    if (!baniData) return [];
    return Array.isArray(baniData.bani)
      ? baniData.bani
      : Array.isArray(baniData.verses)
      ? baniData.verses
      : Array.isArray(baniData.lines)
      ? baniData.lines
      : Array.isArray(baniData.page)
      ? baniData.page
      : Array.isArray(baniData)
      ? baniData
      : [];
  }, [baniData]);

  const allVerses = useMemo(() => {
    return rawVerses.map(normalizeVerse);
  }, [rawVerses]);

  // Per-Bani language option availability derived strictly from actual verse data
  const languageAvailability = useMemo(() => {
    if (loading || allVerses.length === 0) return null;
    return getLanguageAvailability(allVerses);
  }, [loading, allVerses]);

  const rawShowGurbani = isHindiMode ? false : showGurbani;
  const rawHindi = isHindiMode ? true : hindiTransliteration;
  const rawPunjlish = isHindiMode ? hindiOverrides.punjlish : punjlish;
  const rawEnglishTranslation = isHindiMode
    ? hindiOverrides.englishTranslation
    : englishTranslation;
  const rawPunjabiTeeka = isHindiMode ? hindiOverrides.punjabiTeeka : punjabiTeeka;

  const canShowGurbani = !isHindiMode && (!languageAvailability || languageAvailability.showGurbani);
  const canShowHindi = !languageAvailability || languageAvailability.hindiTransliteration;
  const canShowPunjlish = !languageAvailability || languageAvailability.punjlish;
  const canShowEnglishTr = !languageAvailability || languageAvailability.englishTranslation;
  const canShowPunjabiTk = !languageAvailability || languageAvailability.punjabiTeeka;

  const effectiveHindi = rawHindi && canShowHindi;
  const effectivePunjlish = rawPunjlish && canShowPunjlish;
  const effectiveEnglishTranslation = rawEnglishTranslation && canShowEnglishTr;
  const effectivePunjabiTeeka = rawPunjabiTeeka && canShowPunjabiTk;
  // On normal pages, prevent a blank reader if saved global prefs only had an unavailable script ON
  const fallbackToGurbani =
    !isHindiMode &&
    canShowGurbani &&
    !rawShowGurbani &&
    !effectiveHindi &&
    !effectivePunjlish &&
    !effectiveEnglishTranslation &&
    !effectivePunjabiTeeka;
  const effectiveShowGurbani = isHindiMode
    ? false
    : (rawShowGurbani && canShowGurbani) || fallbackToGurbani;

  const displayCfg = getScriptureDisplayConfig({
    showGurbani: effectiveShowGurbani,
    hindiTransliteration: effectiveHindi,
    punjlish: effectivePunjlish,
    englishTranslation: effectiveEnglishTranslation,
    punjabiTeeka: effectivePunjabiTeeka,
  });

  // Section / Ashtpadi segmentation
  const sections = useMemo(() => {
    return detectAshtpadis(allVerses);
  }, [allVerses]);

  // Read current Ashtpadi from URL query param
  const ashtpadiParam = parseInt(searchParams.get('ashtpadi'), 10);
  const activeAshtpadiNum = useMemo(() => {
    if (!sections || sections.length === 0) return 1;
    if (!isNaN(ashtpadiParam) && ashtpadiParam >= 1 && ashtpadiParam <= sections.length) {
      return ashtpadiParam;
    }
    return 1;
  }, [sections, ashtpadiParam]);

  // The verses to render on screen (either current Ashtpadi or entire Bani)
  const displayVerses = useMemo(() => {
    if (sections && sections.length > 0) {
      const currentSection = sections[activeAshtpadiNum - 1];
      return currentSection ? currentSection.verses : allVerses;
    }
    return allVerses;
  }, [sections, activeAshtpadiNum, allVerses]);

  const handleAshtpadiChange = (newNum) => {
    if (!sections || newNum < 1 || newNum > sections.length) return;
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.set('ashtpadi', newNum.toString());
      return next;
    });

    if (topAnchorRef.current) {
      topAnchorRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const seoMeta = BANI_SEO_DATA[String(id)];
  const baniTitle =
    baniData?.baniinfo?.gurmukhiUni ||
    baniData?.baniinfo?.unicode ||
    baniData?.baniinfo?.name ||
    baniData?.name ||
    seoMeta?.gurmukhi ||
    `Bani #${id}`;
  const baniEnglish =
    baniData?.baniinfo?.english ||
    baniData?.baniinfo?.name ||
    baniData?.english ||
    seoMeta?.name ||
    '';

  const toolbarHeading = isHindiMode && hindiEntry ? hindiEntry.hindiName : baniTitle;

  return (
    <div style={{ paddingBottom: '6rem' }} ref={topAnchorRef}>
      {/* Top Floating Control Toolbar */}
      <div className={`bani-reader-toolbar ${isToolbarVisible ? 'is-visible' : 'is-hidden'}`}>
        <div className="container bani-reader-toolbar-inner">
          <div className="bani-reader-title-group">
            <Link
              to={isFromSundarGutka ? '/sundargutka' : '/nitnem'}
              className="btn btn-secondary btn-sm bani-reader-back-btn"
            >
              <IconArrowLeft size={15} /> {isFromSundarGutka ? 'Sundar Gutka' : 'All Banis'}
            </Link>
            <span
              className={isHindiMode ? 'gurbani-hindi-transliteration bani-reader-title-text' : 'gurbani-text bani-reader-title-text'}
              lang={isHindiMode ? 'hi' : undefined}
            >
              {toolbarHeading}
            </span>
          </div>

          <div className="bani-reader-controls-group">
            {/* Ashtpadi Dropdown Selector (Active for Ashtpadi-structured Banis e.g. Sukhmani Sahib) */}
            {sections && sections.length > 0 && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                <select
                  id="ashtpadi-select-dropdown"
                  value={activeAshtpadiNum}
                  onChange={(e) => handleAshtpadiChange(Number(e.target.value))}
                  style={{
                    padding: '0.25rem 0.5rem',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--color-border)',
                    backgroundColor: 'var(--color-surface)',
                    color: 'var(--color-primary)',
                    fontWeight: 600,
                    fontSize: '0.8rem',
                    cursor: 'pointer',
                  }}
                  aria-label="Select Ashtpadi"
                >
                  {sections.map((sec) => (
                    <option key={sec.number} value={sec.number}>
                      {isHindiMode ? `अष्टपदी ${sec.number}` : sec.englishTitle} ({sec.verses.length})
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Audio Paath Option (Strictly rendered ONLY if audio is available in our library) */}
            <BaniAudioOption
              bani={{
                id,
                name: baniTitle,
                english: baniEnglish,
                slug: baniData?.baniinfo?.slug,
              }}
              compact={true}
              className="reader-audio-option"
            />

            {/* Font size toggles */}
            <div className="reader-fontsize-pill">
              {['small', 'medium', 'large', 'xlarge'].map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => setFontSize(sz)}
                  className={`reader-fontsize-btn ${fontSize === sz ? 'is-active' : ''}`}
                  title={`Font size ${sz}`}
                >
                  {sz === 'small' ? 'A-' : sz === 'medium' ? 'A' : sz === 'large' ? 'A+' : 'A++'}
                </button>
              ))}
            </div>

            {/* Larivaar toggle (applies to Gurmukhi script only; hidden on /hindi pages) */}
            {!isHindiMode && (
              <button
                type="button"
                onClick={() => setLarivaar(!larivaar)}
                className={`btn btn-sm reader-larivaar-btn ${larivaar ? 'btn-primary' : 'btn-secondary'}`}
                title="Toggle Larivaar continuous script mode"
              >
                ਲੜੀਵਾਰ {larivaar ? 'On' : 'Off'}
              </button>
            )}

            {/* Reader Settings Drawer Button */}
            <button
              type="button"
              className="btn btn-secondary btn-icon btn-sm reader-settings-btn"
              onClick={() => setShowSettingsDrawer(true)}
              title="Reader Settings"
              aria-label="Reader Settings"
            >
              <IconSettings size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* Main Scripture Container */}
      <div className="reader-container" style={{ paddingTop: 'var(--space-8)' }}>
        <header style={{ textAlign: 'center', marginBottom: 'var(--space-8)' }}>
          <div className="badge badge-gold" style={{ marginBottom: 'var(--space-2)' }}>
            {isHindiMode
              ? 'देवनागरी लिप्यंतरण • Hindi Transliteration'
              : isFromSundarGutka
                ? 'ਸੁੰਦਰ ਗੁਟਕਾ ਬਾਣੀ'
                : 'ਨਿਤਨੇਮ ਬਾਣੀ'}
          </div>
          {isHindiMode && hindiEntry ? (
            <>
              <h1
                className="gurbani-hindi-transliteration"
                lang="hi"
                style={{ fontSize: 'clamp(1.9rem, 3.2vw, 2.35rem)', color: 'var(--color-primary)', lineHeight: 1.3 }}
              >
                {hindiEntry.hindiName}
              </h1>
              <p style={{ fontSize: '1.05rem', color: 'var(--color-text-secondary)', marginTop: '0.25rem' }}>
                {hindiEntry.englishName} · {hindiEntry.author}
              </p>
              <p
                style={{
                  fontSize: '0.88rem',
                  color: 'var(--color-text-secondary)',
                  maxWidth: '640px',
                  margin: '0.6rem auto 0',
                  lineHeight: 1.55,
                }}
              >
                {hindiEntry.hasVerifiedHindi
                  ? 'Devanagari transliteration of original Gurbani pronunciation — not a Hindi translation.'
                  : 'Verified Hindi (Devanagari) transliteration is currently unavailable for this Bani from our scripture source.'}
              </p>
              <div style={{ marginTop: '0.65rem', fontSize: '0.88rem' }}>
                <Link to={getPrimaryBaniPath(hindiEntry)}>
                  Read original Gurmukhi ({hindiEntry.englishName}) →
                </Link>
              </div>
            </>
          ) : (
            <>
              <h1 className="gurbani-text" style={{ fontSize: '2.1rem', color: 'var(--color-primary)' }}>
                {baniTitle}
              </h1>
              {baniEnglish && (
                <p style={{ fontSize: '1.05rem', color: 'var(--color-text-secondary)', marginTop: '0.25rem' }}>
                  {baniEnglish}
                </p>
              )}
              {hindiEntry?.hasVerifiedHindi && (
                <div style={{ marginTop: '0.45rem', fontSize: '0.86rem' }}>
                  <Link to={getHindiBaniPath(hindiEntry)}>
                    Read in Hindi ({hindiEntry.hindiName}) →
                  </Link>
                </div>
              )}
            </>
          )}

          {/* Ashtpadi Subheading Banner if segmented */}
          {sections && sections.length > 0 && (
            <div style={{ marginTop: '0.75rem' }}>
              <span
                style={{
                  display: 'inline-block',
                  backgroundColor: 'var(--color-surface-hover)',
                  border: '1px solid var(--color-border)',
                  color: 'var(--color-primary)',
                  fontWeight: 600,
                  fontSize: '0.9rem',
                  padding: '0.3rem 1rem',
                  borderRadius: 'var(--radius-full)',
                }}
              >
                {isHindiMode
                  ? `अष्टपदी ${activeAshtpadiNum} of ${sections.length}`
                  : `ਅਸਟਪਦੀ ${activeAshtpadiNum} (Ashtpadi ${activeAshtpadiNum} of ${sections.length})`}
              </span>
            </div>
          )}
        </header>

        {isHindiMode && hindiEntry && !hindiEntry.hasVerifiedHindi ? (
          <div className="panel" style={{ textAlign: 'center', padding: 'var(--space-8)', maxWidth: '640px', margin: '0 auto' }}>
            <h2 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>
              Verified Hindi Transliteration Not Yet Available
            </h2>
            <p style={{ color: 'var(--color-text-secondary)', lineHeight: 1.6, marginBottom: '1rem' }}>
              {hindiEntry.intro}
            </p>
            <Link to={getPrimaryBaniPath(hindiEntry)} className="btn btn-primary btn-sm">
              Read {hindiEntry.englishName} in Gurmukhi
            </Link>
          </div>
        ) : loading ? (
          <LoadingState message={`Preparing sacred verses of ${toolbarHeading}...`} />
        ) : error ? (
          <ErrorState message={error} onRetry={() => fetchBani(id)} />
        ) : displayVerses.length === 0 ? (
          <div className="panel" style={{ textAlign: 'center', padding: 'var(--space-8)' }}>
            <p>No verses currently loaded for this Bani.</p>
          </div>
        ) : (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: displayCfg.listGap,
              maxWidth: '780px',
              margin: '0 auto',
            }}
          >
            {displayVerses.map((verse, idx) => {
              const text = verse.verse || '';
              const en = verse.translation || null;
              const formattedText = larivaar ? text.replace(/\s+/g, '') : text;
              const verseId = verse.id || idx;
              const hasSubLines = Boolean(
                (displayCfg.showGurbaniLine &&
                  ((effectivePunjlish && verse.transliteration) ||
                    (effectiveHindi && verse.hindiTransliteration))) ||
                  (displayCfg.hindiIsPrimary && effectivePunjlish && verse.transliteration) ||
                  (effectiveEnglishTranslation && en) ||
                  (effectivePunjabiTeeka && verse.teeka)
              );

              return (
                <div
                  key={verseId}
                  id={`verse-row-${idx}`}
                  {...getDoubleTapHandlers(verseId, () =>
                    setSelectedLibraryVerse({
                      ...verse,
                      id: verseId,
                      source: isFromSundarGutka ? 'SUNDARGUTKA' : 'NITNEM',
                      baniId: id,
                      baniTitle,
                      pageNumber: verse.pageNumber || '',
                      route: location.pathname + location.search,
                    })
                  )}
                  style={{
                    textAlign: 'center',
                    padding: hasSubLines ? '0.2rem 0' : '0.06rem 0',
                    touchAction: 'manipulation',
                  }}
                >
                  {/* Gurmukhi Line */}
                  {displayCfg.showGurbaniLine && (
                    <div
                      className={`gurbani-verse ${larivaar ? 'gurbani-larivaar' : ''}`}
                      style={{
                        textAlign: 'center',
                        fontSize: 'var(--gurbani-current-size, 1.85rem)',
                        color: 'var(--color-scripture, #1e3a30)',
                        lineHeight: hasSubLines ? 1.8 : 1.6,
                        fontWeight: 500,
                      }}
                    >
                      {formattedText}
                    </div>
                  )}

                  {/* Hindi Transliteration (Devanagari) - Primary Medium when Gurmukhi is OFF or on /hindi */}
                  {Boolean(effectiveHindi) && verse.hindiTransliteration && (
                    <div
                      className="gurbani-hindi-transliteration"
                      lang="hi"
                      style={{
                        textAlign: 'center',
                        fontSize:
                          displayCfg.hindiIsPrimary || isHindiMode
                            ? 'var(--gurbani-current-size, 1.45rem)'
                            : '1.05rem',
                        fontWeight: displayCfg.hindiIsPrimary || isHindiMode ? 500 : 400,
                        color:
                          displayCfg.hindiIsPrimary || isHindiMode
                            ? 'var(--color-scripture, #1e3a30)'
                            : 'var(--color-text-secondary)',
                        marginTop: displayCfg.hindiIsPrimary ? 0 : '0.3rem',
                        lineHeight: displayCfg.hindiIsPrimary || isHindiMode ? 1.7 : 1.55,
                      }}
                    >
                      {verse.hindiTransliteration}
                    </div>
                  )}

                  {/* Punjlish (English Transliteration) - OFF by default on /hindi pages */}
                  {Boolean(effectivePunjlish) && verse.transliteration && (
                    <div
                      className="gurbani-transliteration"
                      style={{
                        textAlign: 'center',
                        fontSize: displayCfg.punjlishIsPrimary ? 'var(--gurbani-current-size, 1.85rem)' : '0.98rem',
                        fontWeight: displayCfg.punjlishIsPrimary ? 500 : 400,
                        color: displayCfg.punjlishIsPrimary ? 'var(--color-scripture, #1e3a30)' : 'var(--color-text-secondary)',
                        fontStyle: displayCfg.punjlishIsPrimary ? 'normal' : 'italic',
                        marginTop: displayCfg.punjlishIsPrimary ? 0 : '0.3rem',
                        lineHeight: displayCfg.punjlishIsPrimary ? (hasSubLines ? 1.8 : 1.6) : 1.45,
                      }}
                    >
                      {verse.transliteration}
                    </div>
                  )}

                  {/* English Translation - ONLY rendered when toggled ON */}
                  {Boolean(effectiveEnglishTranslation) && en && (
                    <div
                      className="gurbani-translation"
                      style={{
                        textAlign: 'center',
                        fontSize: '0.95rem',
                        color: 'var(--color-text)',
                        marginTop: '0.35rem',
                        lineHeight: 1.5,
                      }}
                    >
                      {en}
                    </div>
                  )}

                  {/* Punjabi Teeka if available - ONLY rendered when toggled ON */}
                  {Boolean(effectivePunjabiTeeka) && verse.teeka && (
                    <div
                      className="gurbani-punjabi-teeka gurbani-text"
                      style={{
                        textAlign: 'center',
                        fontSize: '0.92rem',
                        color: 'var(--color-teeka, #4B6350)',
                        marginTop: '0.35rem',
                        lineHeight: 1.6,
                      }}
                    >
                      {verse.teeka}
                    </div>
                  )}
                </div>
              );
            })}

            {/* Bottom Ashtpadi Navigation Controls (e.g. Sukhmani Sahib) */}
            {sections && sections.length > 0 && (
              <div
                style={{
                  marginTop: 'var(--space-10)',
                  paddingTop: 'var(--space-6)',
                  borderTop: '1px solid var(--color-border)',
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '1rem',
                }}
              >
                <button
                  type="button"
                  disabled={activeAshtpadiNum <= 1}
                  onClick={() => handleAshtpadiChange(activeAshtpadiNum - 1)}
                  className="btn btn-secondary btn-sm"
                  style={{
                    opacity: activeAshtpadiNum <= 1 ? 0.35 : 1,
                    pointerEvents: activeAshtpadiNum <= 1 ? 'none' : 'auto',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.4rem',
                  }}
                >
                  <IconArrowLeft size={16} /> Previous Ashtpadi ({activeAshtpadiNum - 1})
                </button>

                <div style={{ textAlign: 'center' }}>
                  <span className="badge badge-gold" style={{ fontSize: '0.82rem' }}>
                    {isHindiMode
                      ? `अष्टपदी ${activeAshtpadiNum} of ${sections.length}`
                      : `ਅਸਟਪਦੀ ${activeAshtpadiNum} of ${sections.length}`}
                  </span>
                </div>

                {activeAshtpadiNum < sections.length ? (
                  <button
                    type="button"
                    onClick={() => handleAshtpadiChange(activeAshtpadiNum + 1)}
                    className="btn btn-primary btn-sm"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.4rem',
                    }}
                  > 
                    Next Ashtpadi ({activeAshtpadiNum + 1}) <IconArrowRight size={16} />
                  </button>
                ) : (
                  <div className="badge badge-sage" style={{ fontSize: '0.82rem' }}>
                    {isHindiMode ? 'संपूर्ण समाप्त' : 'ਸੰਪੂਰਨ ਸਮਾਪਤ (Bani Complete)'}
                  </div>
                )}
              </div>
            )}

            <nav
              aria-label="Related Gurbani Sections"
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'center',
                gap: '0.75rem',
                marginTop: 'var(--space-6)',
                paddingTop: 'var(--space-4)',
                borderTop: '1px solid var(--color-border)',
                fontSize: '0.875rem',
              }}
            >
              {isHindiMode && hindiEntry ? (
                <>
                  <Link to={getPrimaryBaniPath(hindiEntry)}>
                    {hindiEntry.englishName} (Gurmukhi)
                  </Link>
                  <span aria-hidden="true">·</span>
                </>
              ) : hindiEntry?.hasVerifiedHindi ? (
                <>
                  <Link to={getHindiBaniPath(hindiEntry)}>
                    Read in Hindi ({hindiEntry.hindiName})
                  </Link>
                  <span aria-hidden="true">·</span>
                </>
              ) : null}
              <Link to="/nitnem">All Daily Nitnem Banis</Link>
              <span aria-hidden="true">·</span>
              <Link to="/sundargutka">Sundar Gutka (17 Banis)</Link>
              <span aria-hidden="true">·</span>
              <Link to="/audio">Audio Paath</Link>
              <span aria-hidden="true">·</span>
              <Link to="/reader">Sri Guru Granth Sahib Ji</Link>
            </nav>

            {isHindiMode && (
              <section
                aria-label="More Banis in Hindi Transliteration"
                style={{
                  marginTop: 'var(--space-6)',
                  paddingTop: 'var(--space-4)',
                  borderTop: '1px solid var(--color-border)',
                  textAlign: 'center',
                }}
              >
                <h2 style={{ fontSize: '1.05rem', color: 'var(--color-primary)', marginBottom: '0.75rem' }}>
                  Other Banis in Hindi (देवनागरी लिप्यंतरण)
                </h2>
                <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0.5rem 0.9rem', fontSize: '0.86rem' }}>
                  {VERIFIED_HINDI_BANI_ENTRIES.filter((b) => b.id !== String(id)).map((b) => (
                    <Link key={b.id} to={getHindiBaniPath(b)}>
                      {b.englishName} ({b.hindiName})
                    </Link>
                  ))}
                </div>
              </section>
            )}
          </div>
        )}
      </div>

      {/* Double-Tap Verse Library Actions Modal */}
      <VerseLibraryModal
        verse={selectedLibraryVerse}
        contextLabel={
          isHindiMode && hindiEntry
            ? `${hindiEntry.hindiName} • ${hindiEntry.englishName}`
            : `${baniTitle}${baniEnglish ? ` • ${baniEnglish}` : ''}`
        }
        onClose={() => setSelectedLibraryVerse(null)}
      />

      {/* Reader Settings Drawer Sidebar */}
      <ReaderSettingsDrawer
        isOpen={showSettingsDrawer}
        onClose={() => setShowSettingsDrawer(false)}
        availability={languageAvailability}
        isHindiMode={isHindiMode}
        displayOverrides={isHindiMode ? hindiOverrides : null}
        onOverrideChange={isHindiMode ? handleHindiOverrideChange : null}
      />
    </div>
  );
};

export default BaniReaderPage;
