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
          <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
            {HINDI_SWAR_ROWS.map((row, rIdx) => (
              <div key={`swar-${rIdx}`} className="punjabi-keyboard-grid-5">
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
              <div key={`cons-${rIdx}`} className="punjabi-keyboard-grid-5">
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
          </div>
        ) : (
          <div className="punjabi-keyboard-grid-6">
            {HINDI_MATRAS.map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => onKeyPress(m)}
                className="punjabi-keyboard-key matra-key"
              >
                {m}
              </button>
            ))}
          </div>
        )}

        <div className="punjabi-keyboard-bottom-bar">
          <button
            type="button"
            onClick={() => setActiveTab((prev) => (prev === 'letters' ? 'matras' : 'letters'))}
            className="btn btn-outline btn-sm"
            style={{ fontSize: '0.78rem', padding: '0.4rem 0.5rem', fontWeight: 600 }}
            title="Switch between Akshar and Matras"
          >
            {activeTab === 'letters' ? 'ा ि ी मात्राएँ' : 'अ आ इ अक्षर'}
          </button>

          <button
            type="button"
            onClick={() => onKeyPress(' ')}
            className="btn btn-secondary btn-sm"
            style={{ fontSize: '0.82rem', padding: '0.4rem', fontWeight: 600 }}
          >
            रिक्त स्थान (Space)
          </button>
          <button
            type="button"
            onClick={onBackspace}
            className="btn btn-outline btn-sm"
            style={{ fontSize: '0.8rem', padding: '0.4rem 0.5rem', fontWeight: 600 }}
            title="Backspace"
          >
            ⌫ मिटाएँ
          </button>
          <button
            type="button"
            onClick={onClear}
            className="btn btn-ghost btn-sm"
            style={{ fontSize: '0.78rem', color: 'var(--color-error)' }}
          >
            साफ़ करें
          </button>
        </div>
      </div>
    </div>
  );
};

export default HindiKeyboard;
