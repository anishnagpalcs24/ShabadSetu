import { useEffect } from 'react';
import { Link, NavLink } from 'react-router-dom';
import '../Styles/legal.scss';

const CURRENT_YEAR = new Date().getFullYear();

const LEGAL_NAV_ITEMS = [
  { to: '/about', label: 'About ShabadSetu' },
  { to: '/privacy', label: 'Privacy Policy' },
  { to: '/terms', label: 'Terms & Conditions' },
  { to: '/refund-policy', label: 'Refund & Cancellation' },
  { to: '/contact', label: 'Contact & Support' },
  { to: '/faq', label: 'Gurbani Guide & FAQ' },
];

export const InfoPageShell = ({
  title,
  punjabiTitle,
  category = 'Policies & Information',
  subtitle,
  lastUpdated = 'December 16, 2026',
  appliesTo = 'Web & Android',
  toc = [],
  showSidebar = true,
  children,
}) => {
  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.title = `${title} — ShabadSetu`;
    }
  }, [title]);

  return (
    <div className={`legal-page-root${showSidebar ? '' : ' is-centered'}`}>
      <div className={`legal-shell${showSidebar ? '' : ' no-sidebar'}`}>
        {showSidebar ? (
          <aside className="legal-sidebar" aria-label="About and policies navigation">
            <p className="legal-sidebar-label">About &amp; Policies</p>
            <nav className="legal-sidebar-nav">
              {LEGAL_NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `legal-sidebar-link${isActive ? ' active' : ''}`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>

            <div className="legal-sidebar-meta">
              <strong>Need assistance?</strong>
              <a href="mailto:anishnagpal37@gmail.com">anishnagpal37@gmail.com</a>
            </div>
          </aside>
        ) : null}

        <article className="legal-document">
          <header className="legal-doc-header">
            <nav className="legal-breadcrumb" aria-label="Breadcrumb">
              <Link to="/">ShabadSetu</Link>
              <span className="legal-breadcrumb-sep" aria-hidden="true">/</span>
              <span>{category}</span>
            </nav>

            <h1 className="legal-doc-title">{title}</h1>

            {punjabiTitle ? (
              <p className="legal-doc-punjabi" lang="pa">
                {punjabiTitle}
              </p>
            ) : null}

            {subtitle ? <p className="legal-doc-subtitle">{subtitle}</p> : null}

            {lastUpdated || (showSidebar && appliesTo) ? (
              <div className="legal-meta-row">
                {lastUpdated ? (
                  <span>
                    <strong>Effective / Last Updated:</strong> {lastUpdated}
                  </span>
                ) : null}
                {showSidebar && appliesTo ? (
                  <span>
                    <strong>Applies to:</strong> {appliesTo}
                  </span>
                ) : null}
              </div>
            ) : null}
          </header>

          {toc.length > 0 ? (
            <nav className="legal-toc" aria-label="On this page">
              <p className="legal-toc-title">On this page</p>
              <ul className="legal-toc-list">
                {toc.map((item) => (
                  <li key={item.id}>
                    <a href={`#${item.id}`}>{item.label}</a>
                  </li>
                ))}
              </ul>
            </nav>
          ) : null}

          <div className="legal-body">{children}</div>

          {showSidebar ? (
            <footer className="legal-doc-footer">
              <span>© {CURRENT_YEAR} ShabadSetu</span>
              <nav className="legal-doc-footer-links" aria-label="Related policy links">
                <Link to="/">Home</Link>
                <Link to="/privacy">Privacy</Link>
                <Link to="/terms">Terms</Link>
                <Link to="/refund-policy">Refunds</Link>
                <Link to="/contact">Contact</Link>
              </nav>
            </footer>
          ) : null}
        </article>
      </div>
    </div>
  );
};

export default InfoPageShell;
