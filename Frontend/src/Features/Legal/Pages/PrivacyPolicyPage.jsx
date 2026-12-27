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

export const PrivacyPolicyPage = () => {
  return (
    <InfoPageShell
      title="Privacy Policy"
      punjabiTitle="ਗੋਪਨੀਯਤਾ ਨੀਤੀ"
      subtitle="This Privacy Policy explains how Anish Nagpal / ShabadSetu Project collects, processes, and protects information across the ShabadSetu Website (https://www.shabadsetu.in) and the Shabad Setu Android application."
    >
      <section className="panel">
        <h2 style={sectionHeadingStyle}>1. Overview &amp; Guest-First Design</h2>
        <p style={bodyStyle}>
          ShabadSetu is designed so you can read Gurbani, Nitnem, Sundar Gutka, search scripture, and listen to Audio Paath without creating a user account. Neither the website nor the mobile application requires mandatory sign-up to access scriptures.
        </p>
      </section>

      <section className="panel">
        <h2 style={sectionHeadingStyle}>2. Information Processed on the Website &amp; Mobile App</h2>
        <ul style={{ ...bodyStyle, paddingLeft: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <li><strong>Local Device Storage:</strong> Bookmarks, personal collections, reflection notes, reading history, Sehaj Paath progress, Simran counter state, and reader/theme preferences are stored locally on your device using browser <code>localStorage</code>/<code>sessionStorage</code> (on Web) or <code>AsyncStorage</code> and bundled SQLite (on Android).</li>
          <li><strong>Website Analytics (Google Analytics 4):</strong> On <code>https://www.shabadsetu.in</code>, we use Google Analytics 4 (<code>G-NX6XRBM8QD</code>) to measure aggregate public page views and feature usage (such as Bani opens, Audio Paath playback, and category filter usage). Google Signals and ad personalization signals are disabled, and we do not send search query text, account credentials, or personal information to Google Analytics.</li>
          <li><strong>Anonymous Device Identifier &amp; App Analytics (Android):</strong> The Shabad Setu Android app generates a random anonymous installation identifier (<code>deviceId</code>) stored on your device to record aggregate app usage events (app opens, screen views, and session activity) and manage notification delivery.</li>
          <li><strong>Notifications (Android):</strong> Notification preferences and an optional push notification token (when Firebase Cloud Messaging is enabled on your build) are associated with your anonymous <code>deviceId</code> so Daily Hukamnama alerts and announcements can be delivered and tracked for read/unread state.</li>
          <li><strong>Feedback &amp; Support Submissions (Android):</strong> When you submit feedback or a support request inside the app, we store the category, subject, message, and any email address you voluntarily enter.</li>
        </ul>
      </section>

      <section className="panel">
        <h2 style={sectionHeadingStyle}>3. Google AdMob, Advertising ID &amp; UMP Consent (Android)</h2>
        <p style={bodyStyle}>
          The Shabad Setu Android application displays advertisements powered by <strong>Google AdMob</strong> (including banner, interstitial, and app-open placements; ads are kept out of active reading and audio playback flows). AdMob and its partners may collect and process your Android <strong>Advertising ID</strong> (<code>com.google.android.gms.permission.AD_ID</code>), IP address, device metadata, and ad interaction signals to serve and measure ads and prevent fraud.
        </p>
        <p style={{ ...bodyStyle, marginTop: '0.65rem' }}>
          We integrate <strong>Google User Messaging Platform (UMP)</strong> consent tooling so users in applicable regions (such as the EEA, UK, or Switzerland, when configured) can manage personalized or non-personalized ad consent choices.
        </p>
      </section>

      <section className="panel">
        <h2 style={sectionHeadingStyle}>4. Razorpay Seva Contributions (Android)</h2>
        <p style={bodyStyle}>
          Optional voluntary Seva contributions in the Android app are processed by <strong>Razorpay Software Private Limited</strong>. When you initiate a contribution, our backend creates a payment order in INR and verifies Razorpay&apos;s cryptographic signature and webhook events (<code>orderId</code>, <code>paymentId</code>, amount, currency, and payment status). Sensitive card, UPI, or banking credentials are entered directly on Razorpay&apos;s secure checkout and are <strong>never</strong> collected or stored on ShabadSetu servers.
        </p>
      </section>

      <section className="panel">
        <h2 style={sectionHeadingStyle}>5. Third-Party Services &amp; Content APIs</h2>
        <ul style={{ ...bodyStyle, paddingLeft: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
          <li><strong>Hosting &amp; Database:</strong> Vercel (application &amp; API hosting) and Neon PostgreSQL (operational backend database).</li>
          <li><strong>Gurbani &amp; Hukamnama APIs:</strong> iGranth, BaniDB, and GurbaniNow v2 for online scripture/Hukamnama lookups.</li>
          <li><strong>Audio Streaming:</strong> ImageKit CDN hosts Audio Paath recordings streamed directly over HTTPS.</li>
        </ul>
        <p style={{ ...bodyStyle, marginTop: '0.65rem' }}>
          Standard network request metadata (such as IP address and user-agent) may be processed transiently by these third-party providers according to their respective privacy policies.
        </p>
      </section>

      <section className="panel">
        <h2 style={sectionHeadingStyle}>6. Data Retention &amp; Security</h2>
        <p style={bodyStyle}>
          All API and audio communications use <strong>HTTPS/TLS</strong> encryption in transit. Operational records (payment verification logs, notifications, analytics events, and feedback submissions) are retained only as long as needed to operate ShabadSetu, prevent duplicate webhook processing, and maintain accurate financial/support audit records. We do not sell your personal information.
        </p>
      </section>

      <section className="panel">
        <h2 style={sectionHeadingStyle}>7. Children&apos;s Privacy</h2>
        <p style={bodyStyle}>
          ShabadSetu does not knowingly collect personal information from children under 13 (or the applicable age of digital consent in your jurisdiction). If you believe a child has submitted personal contact details (for example through support feedback), please contact us so we can delete those records.
        </p>
      </section>

      <section className="panel">
        <h2 style={sectionHeadingStyle}>8. Your Privacy Choices &amp; Contact</h2>
        <p style={bodyStyle}>
          You may clear local bookmarks/history anytime via your browser or Android app settings, reset or limit your Android Advertising ID in your Android device settings, and contact us to request deletion of any feedback email or support records you submitted:
          <br />
          Email:{' '}
          <a href="mailto:anishnagpal37@gmail.com" style={{ color: 'var(--color-primary)', fontWeight: 600 }}>
            anishnagpal37@gmail.com
          </a>
          <br />
          Developer: Anish Nagpal / ShabadSetu Project
        </p>
      </section>
    </InfoPageShell>
  );
};

export default PrivacyPolicyPage;
