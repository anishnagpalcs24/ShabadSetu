import { useState } from 'react';
import { IconClose } from '../../../Shared/Components/Icons';
import '../Styles/search.scss';

const HINDI_SWAR_ROWS = [
  ['अ', 'आ', 'इ', 'ई', 'उ'],
  ['ऊ', 'ए', 'ऐ', 'ओ', 'औ'],
];

const HINDI_CONSONANTS = [
  ['क', 'ख', 'ग', 'घ', 'ङ'],
  ['च', 'छ', 'ज', 'झ', 'ञ'],
  ['ट', 'ठ', 'ड', 'ढ', 'ण'],
  ['त', 'थ', 'द', 'ध', 'न'],
  ['प', 'फ', 'ब', 'भ', 'म'],
  ['य', 'र', 'ल', 'व', 'श'],
  ['ष', 'स', 'ह', 'ळ', 'ड़'],
];

const HINDI_MATRAS = ['ा', 'ि', 'ी', 'ु', 'ू', 'े', 'ै', 'ो', 'ौ', 'ं', 'ः', 'ँ', '्', '़', 'ॐ', 'ੴ', '।', '॥'];

export const HindiKeyboard = ({ onKeyPress, onBackspace, onClear, onClose }) => {
  const [activeTab, setActiveTab] = useState('letters');

  return (
    <div className="panel punjabi-keyboard-panel">
      <div className="punjabi-keyboard-header">
        <div className="punjabi-keyboard-title-group">
          <span className="punjabi-keyboard-title">हिन्दी कीबोर्ड</span>
          <span className="punjabi-keyboard-tab-label">
            {activeTab === 'letters' ? '— अक्षर' : '— मात्राएँ'}
          </span>
        </div>

        <div className="punjabi-keyboard-tabs">
          <button
            type="button"
            onClick={() => setActiveTab('letters')}
            className={`btn btn-sm ${activeTab === 'letters' ? 'btn-primary' : 'btn-ghost'} punjabi-keyboard-tab-btn`}
          >
            अक्षर
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('matras')}
            className={`btn btn-sm ${activeTab === 'matras' ? 'btn-primary' : 'btn-ghost'} punjabi-keyboard-tab-btn`}
          >
            मात्राएँ (Matras)
          </button>
          <button
            type="button"
            onClick={onClose}
            className="btn btn-icon btn-ghost btn-sm"
            style={{ marginLeft: '0.25rem' }}
            title="Close Hindi Keyboard"
            aria-label="Close Hindi Keyboard"
          >
            <IconClose size={16} />
          </button>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
        {activeTab === 'letters' ? (
          <>
            {HINDI_SWAR_ROWS.map((row, rIdx) => (
              <div key={`swar-${rIdx}`} className="punjabi-keyboard-row">
                {row.map((char) => (
                  <button
                    key={char}
                    type="button"
                    onClick={() => onKeyPress(char)}
                    className="punjabi-keyboard-key"
                  >
                    {char}
                  </button>
                ))}
              </div>
            ))}
            {HINDI_CONSONANTS.map((row, rIdx) => (
              <div key={`cons-${rIdx}`} className="punjabi-keyboard-row">
                {row.map((char) => (
                  <button
                    key={char}
                    type="button"
                    onClick={() => onKeyPress(char)}
                    className="punjabi-keyboard-key"
                  >
                    {char}
                  </button>
                ))}
              </div>
            ))}
          </>
        ) : (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', justifyContent: 'center' }}>
            {HINDI_MATRAS.map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => onKeyPress(m)}
                className="punjabi-keyboard-key punjabi-keyboard-key--matra"
              >
                {m}
              </button>
            ))}
          </div>
        )}

        <div className="punjabi-keyboard-actions">
          <button
            type="button"
            onClick={() => onKeyPress(' ')}
            className="btn btn-secondary btn-sm punjabi-keyboard-space-btn"
          >
            Space (रिक्त स्थान)
          </button>
          <button
            type="button"
            onClick={onBackspace}
            className="btn btn-secondary btn-sm punjabi-keyboard-backspace-btn"
            title="Backspace"
          >
            ← Backspace
          </button>
          <button
            type="button"
            onClick={onClear}
            className="btn btn-secondary btn-sm"
            style={{ color: 'var(--color-error)' }}
          >
            Clear
          </button>
        </div>
      </div>
    </div>
  );
};

export default HindiKeyboard;
