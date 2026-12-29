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
    if (displayOverrides && onOverrideChange) {
      onOverrideChange(key, value);
    } else {
      fallbackSetter(value);
    }
  };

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
                Gurmukhi Font Size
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
              {/* Original Gurmukhi */}
              <label
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '0.75rem',
                  padding: 'var(--space-3)',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--color-border)',
                  backgroundColor: activeShowGurbani ? 'var(--color-accent-soft)' : 'var(--color-surface)',
                  cursor: 'pointer',
                  transition: 'background-color var(--transition-fast)',
                }}
              >
                <input
                  type="checkbox"
                  checked={activeShowGurbani}
                  onChange={(e) => toggleDisplay('showGurbani', e.target.checked, setShowGurbani)}
                  style={{ marginTop: '0.2rem', accentColor: 'var(--color-accent)' }}
                />
                <div>
                  <div style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--color-text)' }}>
                    Original Gurbani
                  </div>
                </div>
              </label>

              {/* Punjlish (English Transliteration) */}
              <label
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '0.75rem',
                  padding: 'var(--space-3)',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--color-border)',
                  backgroundColor: activePunjlish ? 'var(--color-accent-soft)' : 'var(--color-surface)',
                  cursor: 'pointer',
                  transition: 'background-color var(--transition-fast)',
                }}
              >
                <input
                  type="checkbox"
                  checked={activePunjlish}
                  onChange={(e) => toggleDisplay('punjlish', e.target.checked, setPunjlish)}
                  style={{ marginTop: '0.2rem', accentColor: 'var(--color-accent)' }}
                />
                <div>
                  <div style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--color-text)' }}>
                    English Transliteration
                  </div>
                  
                </div>
              </label>

              {/* Hindi Transliteration */}
              <label
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '0.75rem',
                  padding: 'var(--space-3)',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--color-border)',
                  backgroundColor: activeHindi ? 'var(--color-accent-soft)' : 'var(--color-surface)',
                  cursor: 'pointer',
                  transition: 'background-color var(--transition-fast)',
                }}
              >
                <input
                  type="checkbox"
                  checked={activeHindi}
                  onChange={(e) =>
                    toggleDisplay('hindiTransliteration', e.target.checked, setHindiTransliteration)
                  }
                  style={{ marginTop: '0.2rem', accentColor: 'var(--color-accent)' }}
                />
                <div>
                  <div style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--color-text)' }}>
                    Hindi Transliteration
                  </div>
                </div>
              </label>

              {/* English Translation */}
              <label
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '0.75rem',
                  padding: 'var(--space-3)',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--color-border)',
                  backgroundColor: activeEnglishTranslation ? 'var(--color-surface-hover)' : 'var(--color-surface)',
                  cursor: 'pointer',
                }}
              >
                <input
                  type="checkbox"
                  checked={activeEnglishTranslation}
                  onChange={(e) =>
                    toggleDisplay('englishTranslation', e.target.checked, setEnglishTranslation)
                  }
                  style={{ marginTop: '0.2rem', accentColor: 'var(--color-primary)' }}
                />
                <div>
                  <div style={{ fontSize: '0.875rem', fontWeight: 500, color: 'var(--color-text)' }}>
                    English Translation
                  </div>
                </div>
              </label>

              {/* Punjabi Teeka */}
              <label
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '0.75rem',
                  padding: 'var(--space-3)',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--color-border)',
                  backgroundColor: activePunjabiTeeka ? 'var(--color-surface-hover)' : 'var(--color-surface)',
                  cursor: 'pointer',
                }}
              >
                <input
                  type="checkbox"
                  checked={activePunjabiTeeka}
                  onChange={(e) => toggleDisplay('punjabiTeeka', e.target.checked, setPunjabiTeeka)}
                  style={{ marginTop: '0.2rem', accentColor: 'var(--color-primary)' }}
                />
                <div>
                  <div style={{ fontSize: '0.875rem', fontWeight: 500, color: 'var(--color-text)' }}>
                    Punjabi Translation
                  </div>
                </div>
              </label>

              {/* Larivaar Continuous Script */}
              <label
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '0.75rem',
                  padding: 'var(--space-3)',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--color-border)',
                  backgroundColor: larivaar ? 'var(--color-surface-hover)' : 'var(--color-surface)',
                  cursor: 'pointer',
                }}
              >
                <input
                  type="checkbox"
                  checked={larivaar}
                  onChange={(e) => setLarivaar(e.target.checked)}
                  style={{ marginTop: '0.2rem', accentColor: 'var(--color-primary)' }}
                />
                <div>
                  <div style={{ fontSize: '0.875rem', fontWeight: 500, color: 'var(--color-text)' }}>
                    Larivaar Script
                  </div>
                </div>
              </label>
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
