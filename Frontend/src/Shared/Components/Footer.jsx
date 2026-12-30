import { Link } from 'react-router-dom';

const CURRENT_YEAR = new Date().getFullYear();

export const Footer = () => {
  return (
    <footer className="footer-wrapper">
      <div className="container">
        <div className="footer-grid">
          {/* Brand Column */}
          <div className="footer-brand-col">
            <div className="footer-logo-row">
              <div className="footer-logo-box" style={{ overflow: 'hidden', padding: 0 }}>
                <img src="/logo-96.webp" alt="ShabadSetu Logo" width="40" height="40" decoding="async" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
              </div>
              <div>
                <span className="footer-brand-title">ShabadSetu</span>
                <span className="footer-brand-subtitle">ਸ਼ਬਦ ਸੇਤੁ</span>
              </div>
            </div>
            <div className="badge badge-gold" style={{ fontSize: '0.75rem' }}>
              ੴ ਸਤਿਗੁਰ ਪ੍ਰਸਾਦਿ ॥
            </div>
          </div>

          {/* Quick Explore */}
          <div>
            <h2 className="footer-section-title">Scriptures & Reader</h2>
            <ul className="footer-nav-list">
              <li>
                <Link to="/reader" className="footer-nav-link">
                  Sri Guru Granth Sahib Ji
                </Link>
              </li>
              <li>
                <Link to="/search" className="footer-nav-link">
                  Search Gurbani
                </Link>
              </li>
              <li>
                <Link to="/nitnem" className="footer-nav-link">
                  Daily Nitnem Prayers
                </Link>
              </li>
              <li>
                <Link to="/sundargutka" className="footer-nav-link">
                  Sundar Gutka Collection
                </Link>
              </li>
              <li>
                <Link to="/hukamnama" className="footer-nav-link">
                  Daily Hukamnama
                </Link>
              </li>
              <li>
                <Link to="/audio" className="footer-nav-link">
                  Audio Paath
                </Link>
              </li>
              <li>
                <Link to="/live" className="footer-nav-link">
                  Live Kirtan
                </Link>
              </li>
              <li>
                <Link to="/progress" className="footer-nav-link">
                  Sehaj Paath Tracker
                </Link>
              </li>
              <li>
                <Link to="/simran" className="footer-nav-link">
                  Waheguru Simran Counter
                </Link>
              </li>
            </ul>
          </div>

          {/* Resources & Tools */}
          <div>
            <h2 className="footer-section-title">Study & Personalization</h2>
            <ul className="footer-nav-list">
              <li>
                <Link to="/library" className="footer-nav-link">
                  Personal Verses & Bookmarks
                </Link>
              </li>
              <li>
                <Link to="/settings" className="footer-nav-link">
                  Reader &amp; Typography Settings
                </Link>
              </li>
            </ul>
          </div>

          {/* Information & Policies */}
          <div>
            <h2 className="footer-section-title">About &amp; Policies</h2>
            <ul className="footer-nav-list">
              <li>
                <Link to="/about" className="footer-nav-link">
                  About ShabadSetu
                </Link>
              </li>
              <li>
                <Link to="/faq" className="footer-nav-link">
                  Gurbani Guide &amp; FAQ
                </Link>
              </li>
              <li>
                <Link to="/privacy" className="footer-nav-link">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/terms" className="footer-nav-link">
                  Terms &amp; Conditions
                </Link>
              </li>
              <li>
                <Link to="/contact" className="footer-nav-link">
                  Contact &amp; Support
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="footer-bottom-bar">
          <p>© {CURRENT_YEAR} ShabadSetu. Dedicated to the worldwide Sangat for seva and contemplation.</p>
          <p className="footer-badges-row">
            <span>Unicode Verified</span>
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
