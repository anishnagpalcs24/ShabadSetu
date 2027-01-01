import { Link } from 'react-router-dom';
import InfoPageShell from '../Component/InfoPageShell';

const CONTACT_TOC = [
  { id: 'official-contact', label: 'Official Contact' },
  { id: 'how-we-help', label: 'How We Can Help' },
];

export const ContactPage = () => {
  return (
    <InfoPageShell
      title="Contact & Support"
      punjabiTitle="ਸੰਪਰਕ ਅਤੇ ਸਹਾਇਤਾ"
      category="Support"
      subtitle="Reach ShabadSetu for technical support, scripture accuracy reports, privacy inquiries, or mobile Seva payment questions."
      toc={CONTACT_TOC}
    >
      <section id="official-contact" className="legal-section">
        <h2 className="legal-heading">Official Contact</h2>
        <dl className="legal-detail-list">
          <div className="legal-detail-row">
            <dt>Platform / App Name</dt>
            <dd>ShabadSetu (ਸ਼ਬਦ ਸੇਤੁ) — Website &amp; Shabad Setu Android App</dd>
          </div>
          <div className="legal-detail-row">
            <dt>Support &amp; Privacy Email</dt>
            <dd>
              <a href="mailto:anishnagpal37@gmail.com" className="legal-link">
                anishnagpal37@gmail.com
              </a>
            </dd>
          </div>
          <div className="legal-detail-row">
            <dt>Official Website</dt>
            <dd>
              <a href="https://www.shabadsetu.in" className="legal-link">
                https://www.shabadsetu.in
              </a>
            </dd>
          </div>
        </dl>
      </section>

      <section id="how-we-help" className="legal-section">
        <h2 className="legal-heading">How We Can Help</h2>
        <ul className="legal-list">
          <li>
            <strong>Technical Support &amp; Bug Reports:</strong> Describe your device/browser, Android
            version, and what screen had an issue. You may also use the in-app{' '}
            <em>Feedback &amp; Support</em> screen on Android.
          </li>
          <li>
            <strong>Privacy &amp; Data Deletion Requests:</strong> Email{' '}
            <a href="mailto:anishnagpal37@gmail.com" className="legal-link">
              anishnagpal37@gmail.com
            </a>{' '}
            with details to request removal of any feedback or email contact record you submitted.
          </li>
          <li>
            <strong>Seva Payment &amp; Refund Enquiries:</strong> Include your Razorpay Payment ID, Order
            ID, date, and amount so we can inspect verification logs promptly. See our{' '}
            <Link to="/refund-policy" className="legal-link">
              Refund &amp; Cancellation Policy
            </Link>
            .
          </li>
          <li>
            <strong>Gurbani Text Corrections:</strong> Share the scripture source, Ang number, and exact
            line so we can cross-check and report upstream/offline discrepancies.
          </li>
        </ul>
      </section>
    </InfoPageShell>
  );
};

export default ContactPage;
