import { useUserPreferences } from '../hooks/useUserPreferences';
import { IconSun, IconMoon } from '../../../Shared/Components/Icons';

export const SettingsPage = () => {
  const {
    theme,
    toggleTheme,
    darkThemeEnabled,
    fontSize,
    setFontSize,
    showGurbani,
    setShowGurbani,
    larivaar,
    setLarivaar,
    englishTranslation,
    setEnglishTranslation,
    punjabiTeeka,
    setPunjabiTeeka,
    punjlish,
    setPunjlish,
    hindiTransliteration,
    setHindiTransliteration,
  } = useUserPreferences();

  return (
    <div style={{ padding: 'var(--space-10) 0' }}>
      <div className="container" style={{ maxWidth: '780px' }}>
        {/* Header */}
        <div style={{ marginBottom: 'var(--space-8)' }}>
          <div className="badge badge-gold" style={{ marginBottom: 'var(--space-2)' }}>
            ਸੈਟਿੰਗਾਂ
          </div>
          <h1 style={{ fontSize: 'var(--font-size-3xl)', marginBottom: 'var(--space-2)' }}>
            Settings & Reader Preferences
          </h1>
          <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.95rem' }}>
            Customize your visual reading experience, translations, audio recitation, and script styles. All settings are saved automatically on your device.
          </p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
          {/* Reader Display Appearance */}
          <div className="panel">
            <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>
              {darkThemeEnabled ? 'Appearance & Theme' : 'Appearance'}
            </h2>
            {darkThemeEnabled && (
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem 0', borderBottom: '1px solid var(--color-border-subtle)' }}>
                <div>
                  <strong>Reading Theme</strong>
                  <p style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)' }}>
                    Daylight Warm Ivory or Nighttime Sanctuary mode
                  </p>
                </div>
                <button
                  type="button"
                  onClick={toggleTheme}
                  className="btn btn-secondary btn-sm"
                >
                  {theme === 'dark' ? <><IconSun size={15} /> Switch to Daylight</> : <><IconMoon size={15} /> Switch to Night</>}
                </button>
              </div>
            )}

            {/* Font Size */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem 0', borderBottom: '1px solid var(--color-border-subtle)', flexWrap: 'wrap', gap: '0.5rem' }}>
              <div>
                <strong>Gurbani Font Size</strong>
                <p style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)' }}>
                  Scale the Gurmukhi script for comfortable reading distance
                </p>
              </div>
              <div style={{ display: 'inline-flex', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)' }}>
                {[
                  { id: 'small', label: 'Small' },
                  { id: 'medium', label: 'Default' },
                  { id: 'large', label: 'Large' },
                  { id: 'xlarge', label: 'Extra Large' },
                ].map((sz) => (
                  <button
                    key={sz.id}
                    type="button"
                    onClick={() => setFontSize(sz.id)}
                    style={{
                      backgroundColor: fontSize === sz.id ? 'var(--color-primary)' : 'var(--color-surface)',
                      color: fontSize === sz.id ? 'var(--color-on-primary, #FFFFFF)' : 'var(--color-text)',
                      border: 'none',
                      padding: '0.35rem 0.75rem',
                      fontSize: '0.8rem',
                      fontWeight: fontSize === sz.id ? 700 : 500,
                      cursor: 'pointer',
                    }}
                  >
                    {sz.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Live Typography Preview */}
            <div style={{ marginTop: '1rem', padding: '1rem', backgroundColor: 'var(--color-surface-hover)', borderRadius: 'var(--radius-sm)', textAlign: 'center' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--color-muted)', display: 'block', marginBottom: '0.5rem' }}>
                Live Typography Preview
              </span>
              <p className={`gurbani-verse ${larivaar ? 'gurbani-larivaar' : ''}`}>
                {larivaar ? 'ੴਸਤਿਨਾਮੁਕਰਤਾਪੁਰਖੁਨਿਰਭਉਨਿਰਵੈਰੁ' : 'ੴ ਸਤਿ ਨਾਮੁ ਕਰਤਾ ਪੁਰਖੁ ਨਿਰਭਉ ਨਿਰਵੈਰੁ'}
              </p>
            </div>
          </div>

          {/* Scripture & Translation Options */}
          <div className="panel">
            <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>Scripture & Translations</h2>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <label style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  style={{ marginTop: '0.25rem', accentColor: 'var(--color-accent)' }}
                  checked={showGurbani}
                  onChange={(e) => setShowGurbani(e.target.checked)}
                />
                <div>
                  <strong>Original Gurbani</strong>
                  <p style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)' }}>
                    Display the original Gurmukhi scripture lines when reading Banis and Angs.
                  </p>
                </div>
              </label>

              <label style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  style={{ marginTop: '0.25rem', accentColor: 'var(--color-accent)' }}
                  checked={punjlish}
                  onChange={(e) => setPunjlish(e.target.checked)}
                />
                <div>
                  <strong>English Transliteration</strong>
                  <p style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)' }}>
                    Display Roman-script pronunciation alongside Gurmukhi verses.
                  </p>
                </div>
              </label>

              <label style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  style={{ marginTop: '0.25rem', accentColor: 'var(--color-accent)' }}
                  checked={hindiTransliteration}
                  onChange={(e) => setHindiTransliteration(e.target.checked)}
                />
                <div>
                  <strong>Hindi Transliteration</strong>
                  <p style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)' }}>
                    Display Devanagari-script pronunciation underneath Gurmukhi verses where available.
                  </p>
                </div>
              </label>

              <label style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  style={{ marginTop: '0.25rem', accentColor: 'var(--color-primary)' }}
                  checked={englishTranslation}
                  onChange={(e) => setEnglishTranslation(e.target.checked)}
                />
                <div>
                  <strong>English Translation</strong>
                  <p style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)' }}>
                    Display English translations underneath each verse line.
                  </p>
                </div>
              </label>

              <label style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  style={{ marginTop: '0.25rem', accentColor: 'var(--color-primary)' }}
                  checked={punjabiTeeka}
                  onChange={(e) => setPunjabiTeeka(e.target.checked)}
                />
                <div>
                  <strong>Punjabi Translation</strong>
                  <p style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)' }}>
                    Display Punjabi meanings and commentary underneath each verse line.
                  </p>
                </div>
              </label>

              <label style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  style={{ marginTop: '0.25rem', accentColor: 'var(--color-primary)' }}
                  checked={larivaar}
                  onChange={(e) => setLarivaar(e.target.checked)}
                />
                <div>
                  <strong>Larivaar Script</strong>
                  <p style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)' }}>
                    Display Gurmukhi in continuous unbroken script without word spacing.
                  </p>
                </div>
              </label>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;
