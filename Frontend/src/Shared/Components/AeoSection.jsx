import { Link } from 'react-router-dom';

/**
 * Clean, design-consistent AEO overview and FAQ section using existing
 * .panel / .panel-subtle tokens without altering the visual theme.
 */
export const AeoSection = ({ heading, intro = [], faqs = [], links = [] }) => {
  if (!heading && intro.length === 0 && faqs.length === 0) return null;

  return (
    <section
      aria-label={heading || 'Frequently Asked Questions'}
      className="panel"
      style={{
        marginTop: 'var(--space-8)',
        padding: 'var(--space-6)',
        backgroundColor: 'var(--color-surface)',
      }}
    >
      {heading ? (
        <h2
          style={{
            fontFamily: "var(--font-editorial, 'Lora', Georgia, serif)",
            fontSize: 'clamp(1.15rem, 2vw, 1.4rem)',
            color: 'var(--color-primary)',
            marginBottom: 'var(--space-3)',
          }}
        >
          {heading}
        </h2>
      ) : null}

      {intro.map((para, idx) => (
        <p
          key={idx}
          style={{
            color: 'var(--color-text-secondary)',
            fontSize: '0.92rem',
            lineHeight: 1.68,
            marginBottom: idx === intro.length - 1 ? (faqs.length > 0 || links.length > 0 ? 'var(--space-5)' : 0) : 'var(--space-3)',
          }}
        >
          {para}
        </p>
      ))}

      {faqs.length > 0 ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          <h3
            style={{
              fontFamily: 'var(--font-ui, sans-serif)',
              fontSize: '0.95rem',
              fontWeight: 600,
              color: 'var(--color-primary)',
              margin: 0,
            }}
          >
            Frequently Asked Questions
          </h3>
          <dl style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)', margin: 0 }}>
            {faqs.map((item, idx) => (
              <div
                key={idx}
                style={{
                  paddingTop: idx === 0 ? 0 : 'var(--space-3)',
                  borderTop: idx === 0 ? 'none' : '1px solid var(--color-border-subtle)',
                }}
              >
                <dt
                  style={{
                    fontWeight: 600,
                    fontSize: '0.92rem',
                    color: 'var(--color-text)',
                    marginBottom: '0.25rem',
                  }}
                >
                  {item.q}
                </dt>
                <dd
                  style={{
                    margin: 0,
                    color: 'var(--color-text-secondary)',
                    fontSize: '0.88rem',
                    lineHeight: 1.62,
                  }}
                >
                  {item.a}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      ) : null}

      {links.length > 0 ? (
        <nav
          aria-label="Related Gurbani pages"
          style={{
            marginTop: 'var(--space-5)',
            paddingTop: 'var(--space-4)',
            borderTop: '1px solid var(--color-border-subtle)',
            display: 'flex',
            flexWrap: 'wrap',
            gap: '0.65rem 1.15rem',
            fontSize: '0.86rem',
          }}
        >
          {links.map((item) => (
            <Link key={item.to} to={item.to} className="footer-nav-link">
              {item.label}
            </Link>
          ))}
        </nav>
      ) : null}
    </section>
  );
};

export default AeoSection;
