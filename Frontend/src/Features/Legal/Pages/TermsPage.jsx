import { Link } from 'react-router-dom';
import InfoPageShell from '../Component/InfoPageShell';

const sectionHeadingStyle = {
  fontSize: '1.2rem',
  marginBottom: '0.65rem',
  color: 'var(--color-primary)',
};

const bodyStyle = {
  color: 'var(--color-text-secondary)',
  fontSize: '0.95rem',
  lineHeight: 1.7,
};

export const TermsPage = () => {
  return (
    <InfoPageShell
      title="Terms & Conditions"
      punjabiTitle="ਨਿਯਮ ਅਤੇ ਸ਼ਰਤਾਂ"
      subtitle="Terms governing access to the ShabadSetu Website (https://shabadsetu.vercel.app) and Shabad Setu Android application operated by Anish Nagpal / ShabadSetu Project."
    >
      <section className="panel">
        <h2 style={sectionHeadingStyle}>1. Acceptance &amp; Purpose of Use</h2>
        <p style={bodyStyle}>
          By accessing ShabadSetu on web or Android, you agree to use the service respectfully for personal spiritual study, contemplation, Nitnem, and devotional listening. You must not attempt to abuse API rate limits, scrape automated bulk traffic, reverse-engineer payment verification endpoints, or disrupt service availability.
        </p>
      </section>

      <section className="panel">
        <h2 style={sectionHeadingStyle}>2. Sacred Scripture Content &amp; Third-Party Attribution</h2>
        <p style={bodyStyle}>
          Sacred Gurbani texts, translations, and audio recordings made accessible through ShabadSetu are provided strictly for personal religious and educational study. Gurbani lookup endpoints and Hukamnama feeds rely on external providers including <strong>iGranth</strong>, <strong>BaniDB</strong>, and <strong>GurbaniNow v2</strong>, and Audio Paath files are delivered via <strong>ImageKit</strong>. ShabadSetu does not claim exclusive ownership or commercial redistribution rights over third-party Gurbani databases or external audio assets; all rights remain with their respective providers and Sikh digital initiatives.
        </p>
      </section>

      <section className="panel">
        <h2 style={sectionHeadingStyle}>3. Website &amp; Application Software</h2>
        <p style={bodyStyle}>
          The ShabadSetu brand identity, application interface design, and software code are maintained by <strong>Anish Nagpal / ShabadSetu Project</strong> (Individual Developer). While care is taken to keep scripture rendering, Gurmukhi typography, and audio streaming accurate, occasional typographical or network discrepancies from upstream sources may occur. Please report any text issues via our{' '}
          <Link to="/contact" style={{ color: 'var(--color-primary)', fontWeight: 600 }}>Contact page</Link>.
        </p>
      </section>

      <section className="panel">
        <h2 style={sectionHeadingStyle}>4. Voluntary Seva Contributions</h2>
        <p style={bodyStyle}>
          Optional voluntary Seva contributions in the mobile app are processed through <strong>Razorpay</strong> in INR and are governed by our{' '}
          <Link to="/refund-policy" style={{ color: 'var(--color-primary)', fontWeight: 600 }}>Refund &amp; Cancellation Policy</Link>. ShabadSetu is an individual project and does not represent itself as a registered government charity or tax-exempt entity.
        </p>
      </section>

      <section className="panel">
        <h2 style={sectionHeadingStyle}>5. Availability &amp; Disclaimers</h2>
        <p style={bodyStyle}>
          The website and online services (including Daily Hukamnama, audio streaming, notifications, and payment verification) are provided on an &quot;as-is&quot; and &quot;as-available&quot; basis without warranties of uninterrupted availability. To the maximum extent permitted by law, Anish Nagpal / ShabadSetu Project is not liable for indirect losses, network outages, or third-party API downtime.
        </p>
      </section>

      <section className="panel">
        <h2 style={sectionHeadingStyle}>6. Contact</h2>
        <p style={bodyStyle}>
          Questions regarding these Terms may be directed to{' '}
          <a href="mailto:anishnagpal37@gmail.com" style={{ color: 'var(--color-primary)', fontWeight: 600 }}>
            anishnagpal37@gmail.com
          </a>.
        </p>
      </section>
    </InfoPageShell>
  );
};

export default TermsPage;
