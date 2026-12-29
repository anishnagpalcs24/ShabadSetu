import { renderToString } from 'react-dom/server';
import { StaticRouter, Routes, Route } from 'react-router-dom';
import AppProviders from './Shared/Context/AppProviders';
import MainLayout from './Layouts/MainLayout';
import HomePage from './Features/Home/Pages/HomePage';
import AboutPage from './Features/Legal/Pages/AboutPage';
import FaqPage from './Features/Legal/Pages/FaqPage';
import PrivacyPolicyPage from './Features/Legal/Pages/PrivacyPolicyPage';
import TermsPage from './Features/Legal/Pages/TermsPage';
import RefundPolicyPage from './Features/Legal/Pages/RefundPolicyPage';
import ContactPage from './Features/Legal/Pages/ContactPage';
import ProgressPage from './Features/Progress/Pages/ProgressPage';
import SimranCounterPage from './Features/Simran/Pages/SimranCounterPage';
import Navbar from './Shared/Components/Navbar';
import Footer from './Shared/Components/Footer';

const EXACT_SSR_ROUTES = new Set([
  '/',
  '/about',
  '/faq',
  '/privacy',
  '/terms',
  '/refund-policy',
  '/contact',
  '/progress',
  '/simran',
]);

export function hasExactSsrRoute(routePath) {
  return EXACT_SSR_ROUTES.has(routePath);
}

/**
 * Renders the real ShabadSetu React component tree to HTML for static prerendering.
 * Keeps initial paint 100% visually identical to the hydrated/mounted SPA (zero flash).
 */
export function renderRoute(routePath) {
  return renderToString(
    <AppProviders>
      <StaticRouter location={routePath}>
        <Routes>
          <Route path="/" element={<MainLayout />}>
            <Route index element={<HomePage />} />
            <Route path="about" element={<AboutPage />} />
            <Route path="faq" element={<FaqPage />} />
            <Route path="privacy" element={<PrivacyPolicyPage />} />
            <Route path="terms" element={<TermsPage />} />
            <Route path="refund-policy" element={<RefundPolicyPage />} />
            <Route path="contact" element={<ContactPage />} />
            <Route path="progress" element={<ProgressPage />} />
            <Route path="simran" element={<SimranCounterPage />} />
          </Route>
        </Routes>
      </StaticRouter>
    </AppProviders>
  );
}

/**
 * Renders the real Navbar + styled page shell + real Footer for API-backed routes
 * so even dynamic routes never flash an unstyled plain-HTML skeleton.
 */
export function renderShell(routePath, innerContent) {
  return renderToString(
    <AppProviders>
      <StaticRouter location={routePath}>
        <div className="app-layout">
          <Navbar />
          <main className="main-content">{innerContent}</main>
          <Footer />
        </div>
      </StaticRouter>
    </AppProviders>
  );
}
