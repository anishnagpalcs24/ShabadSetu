import { useEffect } from 'react';
import { useUserPreferences } from '../../Settings/hooks/useUserPreferences';
import {
  IconClose,
  IconSettings,
} from '../../../Shared/Components/Icons';

export const ReaderSettingsDrawer = ({
  isOpen,
  onClose,
  displayOverrides = null,
  onOverrideChange = null,
  availability = null,
  isHindiMode = false,
}) => {
  const {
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

  const isOptionAvailable = (key) => {
    if (!availability) return true;
    return Boolean(availability[key]);
  };

  const activeShowGurbani = displayOverrides ? displayOverrides.showGurbani : showGurbani;
  const activePunjlish = displayOverrides ? displayOverrides.punjlish : punjlish;
  const activeHindi = displayOverrides
    ? displayOverrides.hindiTransliteration
    : hindiTransliteration;
  const activeEnglishTranslation = displayOverrides
    ? displayOverrides.englishTranslation
    : englishTranslation;
  const activePunjabiTeeka = displayOverrides ? displayOverrides.punjabiTeeka : punjabiTeeka;

  const toggleDisplay = (key, value, fallbackSetter) => {
    if (!isOptionAvailable(key)) return;
    if (displayOverrides && onOverrideChange) {
      onOverrideChange(key, value);
    } else {
      fallbackSetter(value);
    }
  };

  const getOptionLabelStyle = (available, checked, useAccent = true) => ({
    display: 'flex',
    alignItems: 'flex-start',
    gap: '0.75rem',
    padding: 'var(--space-3)',
    borderRadius: 'var(--radius-sm)',
    border: '1px solid var(--color-border)',
    backgroundColor:
      !available
        ? 'var(--color-surface)'
        : checked
          ? useAccent
            ? 'var(--color-accent-soft)'
            : 'var(--color-surface-hover)'
          : 'var(--color-surface)',
    opacity: available ? 1 : 0.55,
    cursor: available ? 'pointer' : 'not-allowed',
    transition: 'background-color var(--transition-fast), opacity var(--transition-fast)',
  });

  // Handle ESC key to close drawer
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop Overlay */}
      <div
        className="settings-drawer-backdrop"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Slide-over Drawer Panel */}
      <aside
        className="settings-drawer-panel"
        role="dialog"
        aria-label="Reader Settings"
      >
        {/* Drawer Header */}
        <div
          style={{
            padding: 'var(--space-5) var(--space-6)',
            borderBottom: '1px solid var(--color-border)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            position: 'sticky',
            top: 0,
            backgroundColor: 'inherit',
            zIndex: 10,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
            <div
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                backgroundColor: 'var(--color-accent-soft)',
                color: 'var(--color-accent)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <IconSettings size={18} />
            </div>
            <div>
              <h2 style={{ fontSize: '1.15rem', color: 'var(--color-text)', margin: 0 }}>
                Settings
              </h2>
              <span style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>
                Reader Display & Audio
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="btn btn-ghost btn-icon btn-sm"
            aria-label="Close Settings Drawer"
          >
            <IconClose size={20} />
          </button>
        </div>

        {/* Drawer Content */}
        <div style={{ padding: 'var(--space-6)', display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
          {/* Section: Typography & Theme */}
          <div>
            <h3
              style={{
                fontSize: '0.82rem',
                color: 'var(--color-muted)',
                marginBottom: 'var(--space-3)',
                fontWeight: 600,
              }}
            >
              Typography & appearance
            </h3>

            {/* Font Size Selector */}
            <div style={{ marginBottom: 'var(--space-4)' }}>
              <label style={{ fontSize: '0.85rem', color: 'var(--color-text)', display: 'block', marginBottom: '0.4rem', fontWeight: 500 }}>
                {isHindiMode ? 'Text Font Size' : 'Gurmukhi Font Size'}
              </label>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(4, 1fr)',
                  border: '1px solid var(--color-border)',
                  borderRadius: 'var(--radius-sm)',
                  overflow: 'hidden',
                }}
              >
                {[
                  { id: 'small', label: 'Small' },
                  { id: 'medium', label: 'Medium' },
                  { id: 'large', label: 'Large' },
                  { id: 'xlarge', label: 'Extra' },
                ].map((sz) => (
                  <button
                    key={sz.id}
                    type="button"
                    onClick={() => setFontSize(sz.id)}
                    style={{
                      backgroundColor: fontSize === sz.id ? 'var(--color-primary)' : 'var(--color-surface)',
                      color: fontSize === sz.id ? 'var(--color-on-primary, #FFFFFF)' : 'var(--color-text)',
                      border: 'none',
                      padding: '0.45rem 0',
                      fontSize: '0.78rem',
                      fontWeight: fontSize === sz.id ? 700 : 500,
                      cursor: 'pointer',
                      transition: 'background-color var(--transition-fast)',
                    }}
                  >
                    {sz.label}
                  </button>
                ))}
              </div>
            </div>
            </div>

          {/* Section: Scripture Options */}
          <div>
            <h3
              style={{
                fontSize: '0.82rem',
                color: 'var(--color-muted)',
                marginBottom: 'var(--space-3)',
                fontWeight: 600,
              }}
            >
              Scripture display options
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
              {/* Original Gurmukhi (hidden on dedicated /hindi transliteration pages) */}
              {!isHindiMode && (() => {
                const available = isOptionAvailable('showGurbani');
                return (
                  <label
                    aria-disabled={!available}
                    title={available ? undefined : 'Not available for this Bani'}
                    style={getOptionLabelStyle(available, activeShowGurbani, true)}
                  >
                    <input
                      type="checkbox"
                      disabled={!available}
                      checked={available ? activeShowGurbani : false}
                      onChange={(e) => toggleDisplay('showGurbani', e.target.checked, setShowGurbani)}
                      style={{ marginTop: '0.2rem', accentColor: 'var(--color-accent)', cursor: available ? 'pointer' : 'not-allowed' }}
                    />
                    <div>
                      <div style={{ fontSize: '0.875rem', fontWeight: 600, color: available ? 'var(--color-text)' : 'var(--color-muted)' }}>
                        Original Gurbani
                      </div>
                      {!available && (
                        <div style={{ fontSize: '0.72rem', color: 'var(--color-muted)', marginTop: '0.1rem' }}>
                          Not available for this Bani
                        </div>
                      )}
                    </div>
                  </label>
                );
              })()}

              {/* Punjlish (English Transliteration) */}
              {(() => {
                const available = isOptionAvailable('punjlish');
                return (
                  <label
                    aria-disabled={!available}
                    title={available ? undefined : 'Not available for this Bani'}
                    style={getOptionLabelStyle(available, activePunjlish, true)}
                  >
                    <input
                      type="checkbox"
                      disabled={!available}
                      checked={available ? activePunjlish : false}
                      onChange={(e) => toggleDisplay('punjlish', e.target.checked, setPunjlish)}
                      style={{ marginTop: '0.2rem', accentColor: 'var(--color-accent)', cursor: available ? 'pointer' : 'not-allowed' }}
                    />
                    <div>
                      <div style={{ fontSize: '0.875rem', fontWeight: 600, color: available ? 'var(--color-text)' : 'var(--color-muted)' }}>
                        English Transliteration
                      </div>
                      {!available && (
                        <div style={{ fontSize: '0.72rem', color: 'var(--color-muted)', marginTop: '0.1rem' }}>
                          Not available for this Bani
                        </div>
                      )}
                    </div>
                  </label>
                );
              })()}

              {/* Hindi Transliteration */}
              {(() => {
                const available = isOptionAvailable('hindiTransliteration');
                const lockedOnHindiPage = isHindiMode && available;
                const interactive = available && !lockedOnHindiPage;
                return (
                  <label
                    aria-disabled={!interactive}
                    title={
                      !available
                        ? 'Not available for this Bani'
                        : lockedOnHindiPage
                          ? 'Primary script on Hindi pages'
                          : undefined
                    }
                    style={{
                      ...getOptionLabelStyle(available, activeHindi, true),
                      cursor: interactive ? 'pointer' : lockedOnHindiPage ? 'default' : 'not-allowed',
                    }}
                  >
                    <input
                      type="checkbox"
                      disabled={!interactive}
                      checked={available ? activeHindi : false}
                      onChange={(e) =>
                        toggleDisplay('hindiTransliteration', e.target.checked, setHindiTransliteration)
                      }
                      style={{
                        marginTop: '0.2rem',
                        accentColor: 'var(--color-accent)',
                        cursor: interactive ? 'pointer' : lockedOnHindiPage ? 'default' : 'not-allowed',
                      }}
                    />
                    <div>
                      <div style={{ fontSize: '0.875rem', fontWeight: 600, color: available ? 'var(--color-text)' : 'var(--color-muted)' }}>
                        Hindi Transliteration
                      </div>
                      {!available && (
                        <div style={{ fontSize: '0.72rem', color: 'var(--color-muted)', marginTop: '0.1rem' }}>
                          Not available for this Bani
                        </div>
                      )}
                      {lockedOnHindiPage && (
                        <div style={{ fontSize: '0.72rem', color: 'var(--color-text-secondary)', marginTop: '0.1rem' }}>
                          Primary script on this page
                        </div>
                      )}
                    </div>
                  </label>
                );
              })()}

              {/* English Translation */}
              {(() => {
                const available = isOptionAvailable('englishTranslation');
                return (
                  <label
                    aria-disabled={!available}
                    title={available ? undefined : 'Not available for this Bani'}
                    style={getOptionLabelStyle(available, activeEnglishTranslation, false)}
                  >
                    <input
                      type="checkbox"
                      disabled={!available}
                      checked={available ? activeEnglishTranslation : false}
                      onChange={(e) =>
                        toggleDisplay('englishTranslation', e.target.checked, setEnglishTranslation)
                      }
                      style={{ marginTop: '0.2rem', accentColor: 'var(--color-primary)', cursor: available ? 'pointer' : 'not-allowed' }}
                    />
                    <div>
                      <div style={{ fontSize: '0.875rem', fontWeight: 500, color: available ? 'var(--color-text)' : 'var(--color-muted)' }}>
                        English Translation
                      </div>
                      {!available && (
                        <div style={{ fontSize: '0.72rem', color: 'var(--color-muted)', marginTop: '0.1rem' }}>
                          Not available for this Bani
                        </div>
                      )}
                    </div>
                  </label>
                );
              })()}

              {/* Punjabi Teeka */}
              {(() => {
                const available = isOptionAvailable('punjabiTeeka');
                return (
                  <label
                    aria-disabled={!available}
                    title={available ? undefined : 'Not available for this Bani'}
                    style={getOptionLabelStyle(available, activePunjabiTeeka, false)}
                  >
                    <input
                      type="checkbox"
                      disabled={!available}
                      checked={available ? activePunjabiTeeka : false}
                      onChange={(e) => toggleDisplay('punjabiTeeka', e.target.checked, setPunjabiTeeka)}
                      style={{ marginTop: '0.2rem', accentColor: 'var(--color-primary)', cursor: available ? 'pointer' : 'not-allowed' }}
                    />
                    <div>
                      <div style={{ fontSize: '0.875rem', fontWeight: 500, color: available ? 'var(--color-text)' : 'var(--color-muted)' }}>
                        Punjabi Translation
                      </div>
                      {!available && (
                        <div style={{ fontSize: '0.72rem', color: 'var(--color-muted)', marginTop: '0.1rem' }}>
                          Not available for this Bani
                        </div>
                      )}
                    </div>
                  </label>
                );
              })()}

              {/* Larivaar Continuous Script (hidden on dedicated /hindi transliteration pages) */}
              {!isHindiMode && (() => {
                const available = isOptionAvailable('larivaar');
                return (
                  <label
                    aria-disabled={!available}
                    title={available ? undefined : 'Not available for this Bani'}
                    style={getOptionLabelStyle(available, larivaar, false)}
                  >
                    <input
                      type="checkbox"
                      disabled={!available}
                      checked={available ? larivaar : false}
                      onChange={(e) => {
                        if (!available) return;
                        setLarivaar(e.target.checked);
                      }}
                      style={{ marginTop: '0.2rem', accentColor: 'var(--color-primary)', cursor: available ? 'pointer' : 'not-allowed' }}
                    />
                    <div>
                      <div style={{ fontSize: '0.875rem', fontWeight: 500, color: available ? 'var(--color-text)' : 'var(--color-muted)' }}>
                        Larivaar Script
                      </div>
                      {!available && (
                        <div style={{ fontSize: '0.72rem', color: 'var(--color-muted)', marginTop: '0.1rem' }}>
                          Not available for this Bani
                        </div>
                      )}
                    </div>
                  </label>
                );
              })()}
            </div>
          </div>
        </div>

        {/* Drawer Footer */}
        <div
          style={{
            marginTop: 'auto',
            padding: 'var(--space-4) var(--space-6)',
            borderTop: '1px solid var(--color-border)',
            display: 'flex',
            justifyContent: 'flex-end',
            backgroundColor: 'inherit',
          }}
        >
          <button
            type="button"
            onClick={onClose}
            className="btn btn-primary btn-sm"
            style={{ width: '100%', fontWeight: 600 }}
          >
            Apply & Close
          </button>
        </div>
      </aside>
    </>
  );
};

export default ReaderSettingsDrawer;
