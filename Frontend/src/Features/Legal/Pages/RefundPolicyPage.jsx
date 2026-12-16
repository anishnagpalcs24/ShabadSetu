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

export const RefundPolicyPage = () => {
  return (
    <InfoPageShell
      title="Refund & Cancellation Policy"
      punjabiTitle="ਰਿਫੰਡ ਅਤੇ ਰੱਦ ਕਰਨ ਦੀ ਨੀਤੀ"
      subtitle="Policy governing voluntary Seva contributions made inside the Shabad Setu mobile application via Razorpay."
    >
      <section className="panel">
        <h2 style={sectionHeadingStyle}>1. Voluntary Seva Contributions</h2>
        <p style={bodyStyle}>
          All Gurbani reading, search, Daily Nitnem, Sundar Gutka, and Audio Paath features in ShabadSetu are free to use without payment. In the Shabad Setu Android application, users may optionally make a one-time voluntary <strong>Seva contribution</strong> in Indian Rupees (INR) to support ongoing app development, hosting, maintenance, and community distribution.
        </p>
      </section>

      <section className="panel">
        <h2 style={sectionHeadingStyle}>2. Payment Processing &amp; Verification</h2>
        <p style={bodyStyle}>
          Contributions are processed securely via <strong>Razorpay</strong>. Each contribution generates a backend Razorpay order and is confirmed through server-side signature verification and Razorpay webhook status events.
        </p>
      </section>

      <section className="panel">
        <h2 style={sectionHeadingStyle}>3. Cancellation &amp; Non-Refundable Policy</h2>
        <p style={bodyStyle}>
          <strong>Voluntary Seva contributions are non-refundable once successfully processed and verified</strong>, except in cases of verified duplicate charges or erroneous technical debits. Because contributions are one-time voluntary payments (not recurring subscriptions), no recurring billing cancellation is required.
        </p>
      </section>

      <section className="panel">
        <h2 style={sectionHeadingStyle}>4. Failed, Duplicate, or Erroneous Transactions</h2>
        <ul style={{ ...bodyStyle, paddingLeft: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
          <li><strong>Failed Transactions:</strong> If your bank account or UPI is debited during a failed or cancelled checkout, Razorpay and your issuing bank automatically reverse uncaptured amounts per standard banking timelines.</li>
          <li><strong>Duplicate or Technical Debit Review:</strong> If you were mistakenly charged more than once for a single contribution or experienced an erroneous technical debit, please write to{' '}
            <a href="mailto:anishnagpal37@gmail.com" style={{ color: 'var(--color-primary)', fontWeight: 600 }}>
              anishnagpal37@gmail.com
            </a>{' '}
            within 7 days with your <strong>Razorpay Payment ID</strong>, <strong>Order ID</strong>, date, and contribution amount.</li>
          <li><strong>Processing Timeline:</strong> Verified duplicate or erroneous technical debits are reviewed and initiated back through Razorpay to the original payment method within <strong>5–7 business days</strong> (bank settlement times may vary by issuer).</li>
        </ul>
      </section>
    </InfoPageShell>
  );
};

export default RefundPolicyPage;
