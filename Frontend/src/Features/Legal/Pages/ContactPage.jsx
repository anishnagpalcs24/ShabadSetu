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

export const ContactPage = () => {
  return (
    <InfoPageShell
      title="Contact & Support"
      punjabiTitle="ਸੰਪਰਕ ਅਤੇ ਸਹਾਇਤਾ"
      subtitle="Reach the ShabadSetu developer for technical support, scripture accuracy reports, privacy inquiries, or mobile Seva payment questions."
    >
      <section className="panel">
        <h2 style={sectionHeadingStyle}>Official Developer Contact</h2>
        <p style={bodyStyle}>
          <strong>Project / App Name:</strong> ShabadSetu (ਸ਼ਬਦ ਸੇਤੁ) — Website &amp; Shabad Setu Android App
          <br />
          <strong>Developer / Maintainer:</strong> Anish Nagpal / ShabadSetu Project (Individual Developer)
          <br />
          <strong>Support &amp; Privacy Email:</strong>{' '}
          <a href="mailto:anishnagpal37@gmail.com" style={{ color: 'var(--color-primary)', fontWeight: 600 }}>
            anishnagpal37@gmail.com
          </a>
          <br />
          <strong>Official Website:</strong>{' '}
          <a href="https://shabadsetu.vercel.app" style={{ color: 'var(--color-primary)', fontWeight: 600 }}>
            https://shabadsetu.vercel.app
          </a>
        </p>
      </section>

      <section className="panel">
        <h2 style={sectionHeadingStyle}>How We Can Help</h2>
        <ul style={{ ...bodyStyle, paddingLeft: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <li><strong>Technical Support &amp; Bug Reports:</strong> Describe your device/browser, Android version, and what screen had an issue. You may also use the in-app <em>Feedback &amp; Support</em> screen on Android.</li>
          <li><strong>Privacy &amp; Data Deletion Requests:</strong> Email{' '}
            <a href="mailto:anishnagpal37@gmail.com" style={{ color: 'var(--color-primary)', fontWeight: 600 }}>
              anishnagpal37@gmail.com
            </a>{' '}
            with details to request removal of any feedback or email contact record you submitted.</li>
          <li><strong>Seva Payment &amp; Refund Enquiries:</strong> Include your Razorpay Payment ID, Order ID, date, and amount so we can inspect verification logs promptly. See our{' '}
            <Link to="/refund-policy" style={{ color: 'var(--color-primary)', fontWeight: 600 }}>Refund &amp; Cancellation Policy</Link>.</li>
          <li><strong>Gurbani Text Corrections:</strong> Share the scripture source, Ang number, and exact line so we can cross-check and report upstream/offline discrepancies.</li>
        </ul>
      </section>
    </InfoPageShell>
  );
};

export default ContactPage;
