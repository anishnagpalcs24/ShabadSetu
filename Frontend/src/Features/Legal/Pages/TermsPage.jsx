import { Link } from 'react-router-dom';
import InfoPageShell from '../Component/InfoPageShell';

const TERMS_TOC = [
  { id: 'acceptance', label: '1. Acceptance & Purpose of Use' },
  { id: 'scripture-content', label: '2. Sacred Scripture & Attribution' },
  { id: 'software', label: '3. Website & Application Software' },
  { id: 'seva', label: '4. Voluntary Seva Contributions' },
  { id: 'availability', label: '5. Availability & Disclaimers' },
  { id: 'contact', label: '6. Contact' },
];

export const TermsPage = () => {
  return (
    <InfoPageShell
      title="Terms & Conditions"
      punjabiTitle="ਨਿਯਮ ਅਤੇ ਸ਼ਰਤਾਂ"
      category="Terms"
      subtitle="Terms governing access to the ShabadSetu Website (https://www.shabadsetu.in) and Shabad Setu Android application."
      toc={TERMS_TOC}
    >
      <section id="acceptance" className="legal-section">
        <h2 className="legal-heading">1. Acceptance &amp; Purpose of Use</h2>
        <p className="legal-text">
          By accessing ShabadSetu on web or Android, you agree to use the service respectfully for
          personal spiritual study, contemplation, Nitnem, and devotional listening. You must not attempt
          to abuse API rate limits, scrape automated bulk traffic, reverse-engineer payment verification
          endpoints, or disrupt service availability.
        </p>
      </section>

      <section id="scripture-content" className="legal-section">
        <h2 className="legal-heading">2. Sacred Scripture Content &amp; Third-Party Attribution</h2>
        <p className="legal-text">
          Sacred Gurbani texts, translations, and audio recordings made accessible through ShabadSetu are
          provided strictly for personal religious and educational study. Gurbani lookup endpoints and
          Hukamnama feeds rely on external providers including <strong>iGranth</strong>,{' '}
          <strong>BaniDB</strong>, and <strong>GurbaniNow v2</strong>, and Audio Paath files are delivered
          via <strong>ImageKit</strong>. ShabadSetu does not claim exclusive ownership or commercial
          redistribution rights over third-party Gurbani databases or external audio assets; all rights
          remain with their respective providers and Sikh digital initiatives.
        </p>
      </section>

      <section id="software" className="legal-section">
        <h2 className="legal-heading">3. Website &amp; Application Software</h2>
        <p className="legal-text">
          The ShabadSetu brand identity, application interface design, and software code are maintained by{' '}
          <strong>ShabadSetu</strong>. While care is taken
          to keep scripture rendering, Gurmukhi typography, and audio streaming accurate, occasional
          typographical or network discrepancies from upstream sources may occur. Please report any text
          issues via our{' '}
          <Link to="/contact" className="legal-link">
            Contact page
          </Link>
          .
        </p>
      </section>

      <section id="seva" className="legal-section">
        <h2 className="legal-heading">4. Voluntary Seva Contributions</h2>
        <p className="legal-text">
          Optional voluntary Seva contributions in the mobile app are processed through{' '}
          <strong>Razorpay</strong> in INR and are governed by our{' '}
          <Link to="/refund-policy" className="legal-link">
            Refund &amp; Cancellation Policy
          </Link>
          . ShabadSetu does not represent itself as a registered government charity or tax-exempt entity.
        </p>
      </section>

      <section id="availability" className="legal-section">
        <h2 className="legal-heading">5. Availability &amp; Disclaimers</h2>
        <p className="legal-text">
          The website and online services (including Daily Hukamnama, audio streaming, notifications, and
          payment verification) are provided on an &quot;as-is&quot; and &quot;as-available&quot; basis
          without warranties of uninterrupted availability. To the maximum extent permitted by law,
          ShabadSetu is not liable for indirect losses, network outages, or third-party API downtime.
        </p>
      </section>

      <section id="contact" className="legal-section">
        <h2 className="legal-heading">6. Contact</h2>
        <p className="legal-text">
          Questions regarding these Terms may be directed to{' '}
          <a href="mailto:anishnagpal37@gmail.com" className="legal-link">
            anishnagpal37@gmail.com
          </a>
          .
        </p>
      </section>
    </InfoPageShell>
  );
};

export default TermsPage;
