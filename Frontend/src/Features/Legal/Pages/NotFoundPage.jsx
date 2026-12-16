import { Link } from 'react-router-dom';
import InfoPageShell from '../Component/InfoPageShell';

export const NotFoundPage = () => {
  return (
    <InfoPageShell
      title="Page Not Found"
      punjabiTitle="ਪੰਨਾ ਨਹੀਂ ਮਿਲਿਆ"
      subtitle="The requested ShabadSetu page could not be found."
      lastUpdated=""
    >
      <section className="panel" style={{ textAlign: 'center', padding: 'var(--space-10) var(--space-6)' }}>
        <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.98rem', marginBottom: '1.5rem' }}>
          Please return to the sanctuary home, open the Gurbani Reader, or browse Daily Nitnem.
        </p>
        <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link to="/" className="btn btn-primary">Return Home</Link>
          <Link to="/reader" className="btn btn-secondary">Open Gurbani Reader</Link>
          <Link to="/contact" className="btn btn-secondary">Contact Support</Link>
        </div>
      </section>
    </InfoPageShell>
  );
};

export default NotFoundPage;
