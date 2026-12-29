
import { IconBackspace, IconClose } from '../../../Shared/Components/Icons';
import '../Styles/search.scss';

// Standard 35 Gurmukhi base letters
const GURMUKHI_ROWS = [
  ['ੳ', 'ਅ', 'ੲ', 'ਸ', 'ਹ'],
  ['ਕ', 'ਖ', 'ਗ', 'ਘ', 'ਙ'],
  ['ਚ', 'ਛ', 'ਜ', 'ਝ', 'ਞ'],
  ['ਟ', 'ਠ', 'ਡ', 'ਢ', 'ਣ'],
  ['ਤ', 'ਥ', 'ਦ', 'ਧ', 'ਨ'],
  ['ਪ', 'ਫ', 'ਬ', 'ਭ', 'ਮ'],
  ['ਯ', 'ਰ', 'ਲ', 'ਵ', 'ੜ'],
];

export const PunjabiKeyboard = ({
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
            ਖਾਲੀ ਥਾਂ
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
          title="Close Punjabi Keyboard"
          aria-label="Close Punjabi Keyboard"
        >
          <IconClose size={16} />
        </button>

      </div>

      {/* Punjabi Keyboard Letters */}
      <div className="punjabi-keyboard-keys-stack">
        {GURMUKHI_ROWS.map((row, rIdx) => (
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

export default PunjabiKeyboard;
