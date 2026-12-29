
import { IconBackspace, IconClose } from '../../../Shared/Components/Icons';
import '../Styles/search.scss';

// Hindi base letters only (Swar + Vyanjan)
const HINDI_LETTER_ROWS = [
  ['अ', 'आ', 'इ', 'ई', 'उ'],
  ['ऊ', 'ए', 'ऐ', 'ओ', 'औ'],
  ['क', 'ख', 'ग', 'घ', 'ङ'],
  ['च', 'छ', 'ज', 'झ', 'ञ'],
  ['ट', 'ठ', 'ड', 'ढ', 'ण'],
  ['त', 'थ', 'द', 'ध', 'न'],
  ['प', 'फ', 'ब', 'भ', 'म'],
  ['य', 'र', 'ल', 'व', 'श'],
  ['ष', 'स', 'ह', 'ळ', 'ड़'],
];

export const HindiKeyboard = ({
  onKeyPress,
  onBackspace,
  onClose,
}) => {
  return (
    <div className="panel punjabi-keyboard-panel">

      {/* Top Bar: Space, Backspace and Close */}
      <div className="punjabi-keyboard-header">

        <div className="punjabi-keyboard-bottom-bar">
          <button
            type="button"
            onClick={() => onKeyPress(' ')}
            className="btn btn-secondary btn-sm punjabi-keyboard-space-btn"
          >
            रिक्त स्थान
          </button>

          <button
            type="button"
            onClick={onBackspace}
            className="btn btn-outline btn-sm punjabi-keyboard-backspace-btn"
            title="Delete last letter"
            aria-label="Delete last letter"
          >
            <IconBackspace size={20} />
          </button>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="btn btn-icon btn-ghost btn-sm punjabi-keyboard-close-btn"
          title="Close Hindi Keyboard"
          aria-label="Close Hindi Keyboard"
        >
          <IconClose size={16} />
        </button>

      </div>

      {/* Hindi Keyboard Letters */}
      <div className="punjabi-keyboard-keys-stack">
        {HINDI_LETTER_ROWS.map((row, rIdx) => (
          <div key={rIdx} className="punjabi-keyboard-grid-5">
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

    </div>
  );
};

export default HindiKeyboard;
