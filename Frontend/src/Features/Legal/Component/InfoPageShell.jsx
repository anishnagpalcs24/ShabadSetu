import { useEffect } from 'react';
import { Link } from 'react-router-dom';

export const InfoPageShell = ({
  title,
  punjabiTitle,
  badge = 'ShabadSetu · ਸ਼ਬਦ ਸੇਤੁ',
  subtitle,
  lastUpdated = 'December 16, 2026',
  children,
}) => {
  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.title = `${title} — ShabadSetu`;
    }
  }, [title]);

  return (
    <div style={{ padding: 'var(--space-8) 0 var(--space-10) 0' }}>
      <div className="container" style={{ maxWidth: '860px' }}>
        <header style={{ marginBottom: 'var(--space-10)' }}>
          <div
            style={{
              fontSize: '0.72rem',
              fontWeight: 700,
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              color: 'var(--color-text-muted, var(--color-text-secondary))',
              marginBottom: '0.6rem',
            }}
          >
            {badge}
          </div>
          <h1
            style={{
              fontFamily: "var(--font-editorial, 'Lora', Georgia, serif)",
              fontSize: 'clamp(1.85rem, 3.8vw, 2.55rem)',
              lineHeight: 1.2,
              marginBottom: 'var(--space-3)',
              color: 'var(--color-text)',
            }}
          >
            {title}
          </h1>
          {punjabiTitle ? (
            <div
              className="gurbani-text"
              lang="pa"
              style={{
                fontSize: '1.15rem',
                color: 'var(--color-accent)',
                marginBottom: 'var(--space-2)',
                fontWeight: 600,
              }}
            >
              {punjabiTitle}
            </div>
          ) : null}
          {subtitle ? (
            <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.98rem', lineHeight: 1.65 }}>
              {subtitle}
            </p>
          ) : null}
          {lastUpdated ? (
            <p style={{ color: 'var(--color-text-muted, var(--color-text-secondary))', fontSize: '0.82rem', marginTop: '0.5rem' }}>
              Effective / Last Updated: {lastUpdated}
            </p>
          ) : null}
        </header>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-8)' }}>
          {children}
        </div>

        <nav
          aria-label="Legal and support navigation"
          style={{
            marginTop: 'var(--space-8)',
            paddingTop: 'var(--space-6)',
            borderTop: '1px solid var(--color-border-subtle)',
            display: 'flex',
            flexWrap: 'wrap',
            gap: '0.75rem 1.25rem',
            fontSize: '0.875rem',
          }}
        >
          <Link to="/" className="footer-nav-link">Home</Link>
          <Link to="/about" className="footer-nav-link">About ShabadSetu</Link>
          <Link to="/privacy" className="footer-nav-link">Privacy Policy</Link>
          <Link to="/terms" className="footer-nav-link">Terms &amp; Conditions</Link>
          <Link to="/refund-policy" className="footer-nav-link">Refund &amp; Cancellation Policy</Link>
          <Link to="/contact" className="footer-nav-link">Contact &amp; Support</Link>
        </nav>
      </div>
    </div>
  );
};

export default InfoPageShell;
