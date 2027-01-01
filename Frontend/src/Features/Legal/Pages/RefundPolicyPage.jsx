import InfoPageShell from '../Component/InfoPageShell';

const REFUND_TOC = [
  { id: 'voluntary-seva', label: '1. Voluntary Seva Contributions' },
  { id: 'payment-processing', label: '2. Payment Processing & Verification' },
  { id: 'non-refundable', label: '3. Cancellation & Non-Refundable Policy' },
  { id: 'erroneous-transactions', label: '4. Failed, Duplicate & Erroneous Debits' },
];

export const RefundPolicyPage = () => {
  return (
    <InfoPageShell
      title="Refund & Cancellation Policy"
      punjabiTitle="ਰਿਫੰਡ ਅਤੇ ਰੱਦ ਕਰਨ ਦੀ ਨੀਤੀ"
      category="Payments & Refunds"
      subtitle="Policy governing voluntary Seva contributions made inside the Shabad Setu mobile application via Razorpay."
      appliesTo="Android App (Razorpay)"
      toc={REFUND_TOC}
    >
      <section id="voluntary-seva" className="legal-section">
        <h2 className="legal-heading">1. Voluntary Seva Contributions</h2>
        <p className="legal-text">
          All Gurbani reading, search, Daily Nitnem, Sundar Gutka, and Audio Paath features in ShabadSetu
          are free to use without payment. In the Shabad Setu Android application, users may optionally
          make a one-time voluntary <strong>Seva contribution</strong> in Indian Rupees (INR) to support
          ongoing app development, hosting, maintenance, and community distribution.
        </p>
      </section>

      <section id="payment-processing" className="legal-section">
        <h2 className="legal-heading">2. Payment Processing &amp; Verification</h2>
        <p className="legal-text">
          Contributions are processed securely via <strong>Razorpay</strong>. Each contribution generates
          a backend Razorpay order and is confirmed through server-side signature verification and
          Razorpay webhook status events.
        </p>
      </section>

      <section id="non-refundable" className="legal-section">
        <h2 className="legal-heading">3. Cancellation &amp; Non-Refundable Policy</h2>
        <p className="legal-text">
          <strong>Voluntary Seva contributions are non-refundable once successfully processed and verified</strong>,
          except in cases of verified duplicate charges or erroneous technical debits. Because
          contributions are one-time voluntary payments (not recurring subscriptions), no recurring
          billing cancellation is required.
        </p>
      </section>

      <section id="erroneous-transactions" className="legal-section">
        <h2 className="legal-heading">4. Failed, Duplicate, or Erroneous Transactions</h2>
        <ul className="legal-list">
          <li>
            <strong>Failed Transactions:</strong> If your bank account or UPI is debited during a failed
            or cancelled checkout, Razorpay and your issuing bank automatically reverse uncaptured
            amounts per standard banking timelines.
          </li>
          <li>
            <strong>Duplicate or Technical Debit Review:</strong> If you were mistakenly charged more
            than once for a single contribution or experienced an erroneous technical debit, please write
            to{' '}
            <a href="mailto:anishnagpal37@gmail.com" className="legal-link">
              anishnagpal37@gmail.com
            </a>{' '}
            within 7 days with your <strong>Razorpay Payment ID</strong>, <strong>Order ID</strong>, date,
            and contribution amount.
          </li>
          <li>
            <strong>Processing Timeline:</strong> Verified duplicate or erroneous technical debits are
            reviewed and initiated back through Razorpay to the original payment method within{' '}
            <strong>5–7 business days</strong> (bank settlement times may vary by issuer).
          </li>
        </ul>
      </section>
    </InfoPageShell>
  );
};

export default RefundPolicyPage;
