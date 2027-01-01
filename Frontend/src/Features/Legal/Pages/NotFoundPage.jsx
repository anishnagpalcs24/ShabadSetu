import { Link } from 'react-router-dom';
import InfoPageShell from '../Component/InfoPageShell';

export const NotFoundPage = () => {
  return (
    <InfoPageShell
      title="Page Not Found"
      punjabiTitle="ਪੰਨਾ ਨਹੀਂ ਮਿਲਿਆ"
      category="404"
      subtitle="The requested ShabadSetu page could not be found."
      lastUpdated=""
      showSidebar={false}
    >
      <section className="legal-notfound-box">
        <p className="legal-text">
          Please return to the sanctuary home, open the Gurbani Reader, or browse Daily Nitnem.
        </p>
        <div className="legal-notfound-actions">
          <Link to="/" className="btn btn-primary">Return Home</Link>
          <Link to="/reader" className="btn btn-secondary">Open Gurbani Reader</Link>
          <Link to="/contact" className="btn btn-secondary">Contact Support</Link>
        </div>
      </section>
    </InfoPageShell>
  );
};

export default NotFoundPage;
