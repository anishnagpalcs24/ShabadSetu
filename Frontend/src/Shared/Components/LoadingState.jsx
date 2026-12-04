import { BookOpen } from './Icons';

export const LoadingState = ({ message = 'Loading sacred verses...', compact = false }) => {
  if (compact) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '1rem 0', justifyContent: 'center' }}>
        <div style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
          <div className="spinner spinner-sm" style={{ width: '24px', height: '24px' }} />
          <div style={{ position: 'absolute', color: 'var(--color-accent)', display: 'flex' }}>
            <BookOpen size={12} />
          </div>
        </div>
        <span style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>{message}</span>
      </div>
    );
  }

  return (
    <div className="state-container" role="status" aria-live="polite">
      <div style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.25rem' }}>
        <div className="spinner" style={{ width: '52px', height: '52px', borderWidth: '2.5px' }} />
        <div style={{ position: 'absolute', color: 'var(--color-accent)', display: 'flex' }}>
          <BookOpen size={22} />
        </div>
      </div>
      <h3 className="state-title" style={{ fontSize: '1.15rem' }}>{message}</h3>
      <p style={{ fontSize: '0.875rem', color: 'var(--color-muted)', fontStyle: 'italic' }}>
        Waheguru — Meditating on the Divine Word
      </p>
    </div>
  );
};

export default LoadingState;
