import { useState, useEffect, useCallback } from 'react';
import { Link, useLocation } from 'react-router-dom';
import hukamnamaApi from '../services/hukamnama.api';
import { useUserPreferences } from '../../Settings/hooks/useUserPreferences';
import ReaderSettingsDrawer from '../../Gurbani/Component/ReaderSettingsDrawer';
import { getScriptureDisplayConfig } from '../../../Shared/Utils/gurbani';
import LoadingState from '../../../Shared/Components/LoadingState';
import ErrorState from '../../../Shared/Components/ErrorState';
import VerseLibraryModal from '../../../Shared/Components/VerseLibraryModal';
import { useDoubleTap } from '../../../Shared/Hooks/useDoubleTap';
import { useScrollDirection } from '../../../Shared/Hooks/useScrollDirection';
import '../../Gurbani/Styles/gurbani.scss';
import '../Styles/hukamnama.scss';
import {
  BookOpen,
  IconArrowLeft,
  IconArrowRight,
  IconCalendar,
  IconRefresh,
  IconSettings,
} from '../../../Shared/Components/Icons';

export const HukamnamaPage = () => {
  const location = useLocation();
  const {
    fontSize,
    setFontSize,
    showGurbani,
    larivaar,
    setLarivaar,
    englishTranslation,
    setEnglishTranslation,
    punjabiTeeka,
    setPunjabiTeeka,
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

  const cached = hukamnamaApi.getCachedToday();
  const [hukamnama, setHukamnama] = useState(() => cached);
  const [loading, setLoading] = useState(() => !cached);
  const [error, setError] = useState(null);
  const [showEnglish, setShowEnglish] = useState(true);
  const [showPunjabi, setShowPunjabi] = useState(true);
  const [showSettingsDrawer, setShowSettingsDrawer] = useState(false);
  const [selectedLibraryVerse, setSelectedLibraryVerse] = useState(null);
  const { getDoubleTapHandlers } = useDoubleTap();
  const isToolbarVisible = useScrollDirection();

  const activeEnglish = Boolean(showEnglish && englishTranslation);
  const activePunjabi = Boolean(showPunjabi && punjabiTeeka);

  const handleToggleEnglish = () => {
    if (!englishTranslation) {
      setEnglishTranslation(true);
      setShowEnglish(true);
    } else {
      setShowEnglish((prev) => !prev);
    }
  };

  const handleTogglePunjabi = () => {
    if (!punjabiTeeka) {
      setPunjabiTeeka(true);
      setShowPunjabi(true);
    } else {
      setShowPunjabi((prev) => !prev);
    }
  };

  const loadHukamnama = useCallback(async (force = false) => {
    if (!hukamnamaApi.getCachedToday() || force) {
      setLoading(true);
    }
    setError(null);
    try {
      const payload = await hukamnamaApi.getToday(force);
      setHukamnama(payload);
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || 'Unable to load Daily Hukamnama.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHukamnama(false);
  }, [loadHukamnama]);

  const verses = hukamnama?.verses || [];
  const ang = hukamnama?.ang || verses[0]?.pageNumber;

  return (
    <div className="hukam-page-root">
      {/* Top Toolbar — Mirrors Mobile App HukamnamaScreen */}
      <div className={`bani-reader-toolbar ${isToolbarVisible ? 'is-visible' : 'is-hidden'}`}>
        <div className="container bani-reader-toolbar-inner">
          <div className="bani-reader-title-group">
            <Link to="/" className="btn btn-secondary btn-sm bani-reader-back-btn">
              <IconArrowLeft size={15} /> Home
            </Link>
            <span className="gurbani-text bani-reader-title-text" lang="pa">
              ਅੱਜ ਦਾ ਹੁਕਮਨਾਮਾ · Today&apos;s Hukamnama
            </span>
          </div>

          <div className="bani-reader-controls-group">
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

            <button
              type="button"
              onClick={() => setLarivaar(!larivaar)}
              className={`hukam-filter-pill ${larivaar ? 'is-active' : ''}`}
              title="Toggle Larivaar continuous script mode"
            >
              ਲੜੀਵਾਰ {larivaar ? 'On' : 'Off'}
            </button>

            <button
              type="button"
              onClick={handleToggleEnglish}
              className={`hukam-filter-pill ${activeEnglish ? 'is-active' : ''}`}
            >
              English
            </button>

            <button
              type="button"
              onClick={handleTogglePunjabi}
              className={`hukam-filter-pill ${activePunjabi ? 'is-active' : ''}`}
            >
              ਪੰਜਾਬੀ ਟੀਕਾ
            </button>

            <button
              type="button"
              onClick={() => loadHukamnama(true)}
              className="btn btn-secondary btn-icon btn-sm reader-settings-btn"
              title="Refresh Hukamnama"
              aria-label="Refresh Hukamnama"
            >
              <IconRefresh size={15} />
            </button>

            <button
              type="button"
              onClick={() => setShowSettingsDrawer(true)}
              className="btn btn-secondary btn-icon btn-sm reader-settings-btn"
              title="Reader settings"
              aria-label="Reader settings"
            >
              <IconSettings size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="hukam-container">
        {loading && !hukamnama ? (
          <LoadingState message="Fetching today's Hukamnama from Sri Harmandir Sahib..." />
        ) : error && !hukamnama ? (
          <ErrorState
            title="Daily Hukamnama Unavailable"
            message={error}
            onRetry={() => loadHukamnama(true)}
          />
        ) : (
          <>
            {error && (
              <div className="hukam-notice-banner" style={{ color: 'var(--color-error, #b91c1c)' }}>
                {error}
              </div>
            )}

            {hukamnama?.isLatestPublishedDate === false && hukamnama?.date?.gregorianLabel ? (
              <div className="hukam-notice-banner">
                Showing latest published Hukamnama ({hukamnama.date.gregorianLabel}).
              </div>
            ) : null}

            {/* Metadata Header Card — Matches Mobile App metaCard */}
            <header className="hukam-meta-card">
              <div className="hukam-meta-badge-row">
                <span className="hukam-gold-pill">ਮੁੱਖਵਾਕ · Sri Harmandir Sahib</span>
                {ang ? (
                  <span className="hukam-ang-pill">ਅੰਗ {ang} · Ang {ang}</span>
                ) : null}
              </div>

              <div className="hukam-date-block">
                <div className="hukam-date-row">
                  <span className="hukam-date-icon" aria-hidden="true">
                    <IconCalendar size={15} />
                  </span>
                  <h1 className="hukam-date-title">
                    {hukamnama?.date?.gregorianLabel || "Today's Hukamnama"}
                  </h1>
                </div>

                {hukamnama?.date?.nanakshahiEnglish ? (
                  <p className="hukam-nanakshahi-line">
                    {hukamnama.date.nanakshahiEnglish}
                    {hukamnama.date.nanakshahiPunjabi
                      ? ` · ${hukamnama.date.nanakshahiPunjabi}`
                      : ''}
                  </p>
                ) : null}

                {(hukamnama?.raag || hukamnama?.writer) && (
                  <p className="hukam-raag-writer">
                    {[hukamnama.raag, hukamnama.writer].filter(Boolean).join(' · ')}
                  </p>
                )}
              </div>

              {ang ? (
                <Link
                  to={`/reader?ang=${ang}&source=G`}
                  className="hukam-open-ang-btn"
                >
                  <BookOpen size={16} />
                  <span>Open Ang {ang} in Reader</span>
                  <IconArrowRight size={14} />
                </Link>
              ) : null}
            </header>

            {/* Scripture Sanctuary Card — Matches Mobile App scriptureCard */}
            <article className="hukam-scripture-card" aria-label="Daily Hukamnama Verses">
              <div className="hukam-ornament-row" aria-hidden="true">
                <span className="hukam-ornament-line" />
                <span className="hukam-ornament-mark">ੴ</span>
                <span className="hukam-ornament-line" />
              </div>

              <div className="hukam-verses-list">
                {verses.map((verse, idx) => {
                  const text = verse.verse || '';
                  const formattedText = larivaar ? text.replace(/\s+/g, '') : text;
                  const verseId = verse.id || `hukam_${idx}`;

                  return (
                    <div
                      key={verseId}
                      {...getDoubleTapHandlers(verseId, () =>
                        setSelectedLibraryVerse({
                          ...verse,
                          id: verseId,
                          source: 'HUKAMNAMA',
                          baniTitle: 'ਅੱਜ ਦਾ ਹੁਕਮਨਾਮਾ',
                          pageNumber: verse.pageNumber || ang || '',
                          route: location.pathname + location.search,
                        })
                      )}
                      className="hukam-verse-item"
                      title="Double-tap to bookmark or add a note"
                    >
                      {displayCfg.showGurbaniLine && (
                        <div
                          className={`gurbani-verse ${larivaar ? 'gurbani-larivaar' : ''}`}
                          lang="pa"
                          style={{
                            textAlign: 'center',
                            fontSize: 'var(--gurbani-current-size, 1.85rem)',
                            color: 'var(--color-scripture, #1e3a30)',
                            fontWeight: 500,
                            lineHeight: 1.8,
                          }}
                        >
                          {formattedText}
                        </div>
                      )}

                      {Boolean(hindiTransliteration) && Boolean(verse.hindiTransliteration) && (
                        <div
                          className="gurbani-hindi-transliteration"
                          style={{
                            textAlign: 'center',
                            fontSize: displayCfg.hindiIsPrimary ? 'var(--gurbani-current-size, 1.85rem)' : '1.05rem',
                            fontWeight: displayCfg.hindiIsPrimary ? 500 : 400,
                            color: displayCfg.hindiIsPrimary ? 'var(--color-scripture, #1e3a30)' : 'var(--color-text-secondary)',
                            marginTop: displayCfg.hindiIsPrimary ? 0 : '0.35rem',
                            lineHeight: displayCfg.hindiIsPrimary ? 1.8 : 1.55,
                          }}
                        >
                          {verse.hindiTransliteration}
                        </div>
                      )}

                      {Boolean(punjlish) && Boolean(verse.transliteration) && (
                        <div
                          className="gurbani-transliteration"
                          style={{
                            textAlign: 'center',
                            fontSize: displayCfg.punjlishIsPrimary ? 'var(--gurbani-current-size, 1.85rem)' : '0.98rem',
                            fontWeight: displayCfg.punjlishIsPrimary ? 500 : 400,
                            color: displayCfg.punjlishIsPrimary ? 'var(--color-scripture, #1e3a30)' : 'var(--color-text-secondary)',
                            fontStyle: displayCfg.punjlishIsPrimary ? 'normal' : 'italic',
                            marginTop: displayCfg.punjlishIsPrimary ? 0 : '0.35rem',
                            lineHeight: displayCfg.punjlishIsPrimary ? 1.8 : 1.5,
                          }}
                        >
                          {verse.transliteration}
                        </div>
                      )}

                      {activeEnglish && Boolean(verse.translation) && (
                        <div
                          className="gurbani-translation"
                          style={{
                            textAlign: 'center',
                            fontSize: '0.95rem',
                            color: 'var(--color-text)',
                            marginTop: '0.4rem',
                            lineHeight: 1.55,
                          }}
                        >
                          {verse.translation}
                        </div>
                      )}

                      {activePunjabi && Boolean(verse.teeka) && (
                        <div
                          className="gurbani-punjabi-teeka gurbani-text"
                          lang="pa"
                          style={{
                            textAlign: 'center',
                            fontSize: '0.94rem',
                            color: 'var(--color-teeka, #4B6350)',
                            marginTop: '0.4rem',
                            lineHeight: 1.6,
                          }}
                        >
                          {verse.teeka}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </article>

            <div className="hukam-footer-hint-pill">
              Double-tap any line to bookmark or add a personal note
            </div>
          </>
        )}
      </div>

      <VerseLibraryModal
        verse={selectedLibraryVerse}
        contextLabel={`Daily Hukamnama · Ang ${ang || '—'}`}
        onClose={() => setSelectedLibraryVerse(null)}
      />

      <ReaderSettingsDrawer
        isOpen={showSettingsDrawer}
        onClose={() => setShowSettingsDrawer(false)}
      />
    </div>
  );
};

export default HukamnamaPage;
