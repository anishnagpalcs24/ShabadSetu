import { useState, useEffect, useMemo, useRef } from 'react';
import { useParams, useLocation, useSearchParams, Link } from 'react-router-dom';
import nitnemApi from '../services/nitnem.api';
import { useUserPreferences } from '../../Settings/hooks/useUserPreferences';
import ReaderSettingsDrawer from '../../Gurbani/Component/ReaderSettingsDrawer';
import BaniAudioOption from '../../AudioPaath/Component/BaniAudioOption';
import { normalizeVerse, getScriptureDisplayConfig } from '../../../Shared/Utils/gurbani';
import { BANI_SEO_DATA } from '../../../Shared/Utils/seo';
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

export const BaniReaderPage = () => {
  const { id } = useParams();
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

  const displayCfg = getScriptureDisplayConfig({
    showGurbani,
    hindiTransliteration,
    punjlish,
    englishTranslation,
    punjabiTeeka,
  });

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

  const isAnandSahib = Number(id) === 5 || baniEnglish.toLowerCase().includes('anand sahib');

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
            <span className="gurbani-text bani-reader-title-text">
              {baniTitle}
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
                      {sec.englishTitle} ({sec.verses.length})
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

            {/* Larivaar toggle */}
            <button
              type="button"
              onClick={() => setLarivaar(!larivaar)}
              className={`btn btn-sm reader-larivaar-btn ${larivaar ? 'btn-primary' : 'btn-secondary'}`}
              title="Toggle Larivaar continuous script mode"
            >
              ਲੜੀਵਾਰ {larivaar ? 'On' : 'Off'}
            </button>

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
            {isFromSundarGutka ? 'ਸੁੰਦਰ ਗੁਟਕਾ ਬਾਣੀ' : 'ਨਿਤਨੇਮ ਬਾਣੀ'}
          </div>
          <h1 className="gurbani-text" style={{ fontSize: '2.1rem', color: 'var(--color-primary)' }}>
            {baniTitle}
          </h1>
          {baniEnglish && (
            <p style={{ fontSize: '1.05rem', color: 'var(--color-text-secondary)', marginTop: '0.25rem' }}>
              {baniEnglish}
            </p>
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
                ਅਸਟਪਦੀ {activeAshtpadiNum} (Ashtpadi {activeAshtpadiNum} of {sections.length})
              </span>
            </div>
          )}
        </header>

        {loading ? (
          <LoadingState message={`Preparing sacred verses of ${baniTitle}...`} />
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
                  ((punjlish && verse.transliteration) ||
                    (hindiTransliteration && verse.hindiTransliteration))) ||
                  (displayCfg.hindiIsPrimary && punjlish && verse.transliteration) ||
                  (englishTranslation && en) ||
                  (punjabiTeeka && verse.teeka)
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

                  {/* Hindi Transliteration (Devanagari) - Primary Medium when Gurmukhi is OFF */}
                  {Boolean(hindiTransliteration) && verse.hindiTransliteration && (
                    <div
                      className="gurbani-hindi-transliteration"
                      style={{
                        textAlign: 'center',
                        fontSize: displayCfg.hindiIsPrimary ? 'var(--gurbani-current-size, 1.85rem)' : '1.05rem',
                        fontWeight: displayCfg.hindiIsPrimary ? 500 : 400,
                        color: displayCfg.hindiIsPrimary ? 'var(--color-scripture, #1e3a30)' : 'var(--color-text-secondary)',
                        marginTop: displayCfg.hindiIsPrimary ? 0 : '0.3rem',
                        lineHeight: displayCfg.hindiIsPrimary ? (hasSubLines ? 1.8 : 1.6) : 1.55,
                      }}
                    >
                      {verse.hindiTransliteration}
                    </div>
                  )}

                  {/* Punjlish (English Transliteration) - Bold Primary if alone when Gurmukhi & Hindi OFF */}
                  {Boolean(punjlish) && verse.transliteration && (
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
                  {Boolean(englishTranslation) && en && (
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
                  {Boolean(punjabiTeeka) && verse.teeka && (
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
                    ਅਸਟਪਦੀ {activeAshtpadiNum} of {sections.length}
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
                    ਸੰਪੂਰਨ ਸਮਾਪਤ (Bani Complete)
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
              <Link to="/nitnem">All Daily Nitnem Banis</Link>
              <span aria-hidden="true">·</span>
              <Link to="/sundargutka">Sundar Gutka (17 Banis)</Link>
              <span aria-hidden="true">·</span>
              <Link to="/audio">Audio Paath</Link>
              <span aria-hidden="true">·</span>
              <Link to="/reader">Sri Guru Granth Sahib Ji</Link>
            </nav>
          </div>
        )}
      </div>

      {/* Double-Tap Verse Library Actions Modal */}
      <VerseLibraryModal
        verse={selectedLibraryVerse}
        contextLabel={`${baniTitle}${baniEnglish ? ` • ${baniEnglish}` : ''}`}
        onClose={() => setSelectedLibraryVerse(null)}
      />

      {/* Reader Settings Drawer Sidebar */}
      <ReaderSettingsDrawer
        isOpen={showSettingsDrawer}
        onClose={() => setShowSettingsDrawer(false)}
      />
    </div>
  );
};

export default BaniReaderPage;
