import { Link } from 'react-router-dom';
import InfoPageShell from '../Component/InfoPageShell';

const ABOUT_TOC = [
  { id: 'purpose', label: 'Our Purpose' },
  { id: 'features', label: 'Core Features (Web & Android)' },
  { id: 'attribution', label: 'Data Sources & Attribution' },
  { id: 'contact', label: 'Official Contact' },
];

export const AboutPage = () => {
  return (
    <InfoPageShell
      title="About ShabadSetu"
      punjabiTitle="ਸ਼ਬਦ ਸੇਤੁ ਬਾਰੇ"
      category="About"
      subtitle="An independent Gurbani and Sikh scripture platform for reading Sri Guru Granth Sahib Ji, Daily Nitnem, Sundar Gutka, Gurbani search, Audio Paath, and Sehaj Paath tracking."
      toc={ABOUT_TOC}
    >
      <section id="purpose" className="legal-section">
        <h2 className="legal-heading">Our Purpose</h2>
        <p className="legal-text">
          <strong>ShabadSetu (ਸ਼ਬਦ ਸੇਤੁ · Shabad Setu)</strong>, hosted at{' '}
          <a href="https://www.shabadsetu.in/" className="legal-link">
            https://www.shabadsetu.in/
          </a>
          , is an independent Gurbani and Sikh scripture platform dedicated exclusively to Sikh
          scripture reading, search, Audio Paath listening, and Sehaj Paath tracking across web and
          Android without account sign-up barriers.
        </p>
      </section>

      <section id="features" className="legal-section">
        <h2 className="legal-heading">Core Features (Web &amp; Android)</h2>
        <ul className="legal-list">
          <li>
            <strong>Gurbani Reader:</strong> Ang-by-Ang reading of Sri Guru Granth Sahib Ji (1,430 Angs)
            and related scriptures with Pad Chhed / Larivaar toggle, English translation, Punjabi Teeka,
            and transliteration.
          </li>
          <li>
            <strong>Gurbani Search:</strong> Multi-mode scripture search (first-letter start, anywhere,
            phrase, keyword, and direct Ang jump 1–1430) across Punjabi (Gurmukhi), Hindi (Devanagari),
            and English, with integrated Punjabi and Hindi virtual keyboards.
          </li>
          <li>
            <strong>Daily Hukamnama:</strong> Today&apos;s Hukamnama (Mukhwak) from Sri Harmandir Sahib,
            Amritsar, with Gurmukhi, transliteration, translations, and direct Reader link.
          </li>
          <li>
            <strong>Daily Nitnem &amp; Sundar Gutka:</strong> Curated daily Banis including Japji Sahib,
            Jaap Sahib, Tav-Prasad Savaiye, Chaupai Sahib, Anand Sahib, Rehras Sahib, Kirtan Sohila, and
            Sukhmani Sahib.
          </li>
          <li>
            <strong>Audio Paath:</strong> Devotional Bani recordings streamed via ImageKit with persistent
            playback controls.
          </li>
          <li>
            <strong>Sehaj Paath Tracker &amp; Waheguru Simran:</strong> Local browser/device tracking for
            all 1,430 Angs with monthly calendar history, daily Waheguru Simran repetition counter with
            custom goals, plus bookmarks and reflection notes.
          </li>
        </ul>
      </section>

      <section id="attribution" className="legal-section">
        <h2 className="legal-heading">Data Sources &amp; Attribution</h2>
        <p className="legal-text">
          We gratefully acknowledge publicly available Gurbani APIs and open Sikh digital resources that
          make sacred texts accessible online, including <strong>iGranth</strong>, <strong>BaniDB</strong>,
          and <strong>GurbaniNow v2</strong> (for live Hukamnama and scripture metadata lookups), along
          with <strong>ImageKit</strong> for audio delivery. ShabadSetu does not claim authorship or
          ownership over sacred Gurbani scriptures or third-party upstream datasets.
        </p>
      </section>

      <section id="contact" className="legal-section">
        <h2 className="legal-heading">Official Contact</h2>
        <dl className="legal-detail-list">
          <div className="legal-detail-row">
            <dt>Platform</dt>
            <dd>ShabadSetu (ਸ਼ਬਦ ਸੇਤੁ)</dd>
          </div>
          <div className="legal-detail-row">
            <dt>Official Website</dt>
            <dd>
              <a href="https://www.shabadsetu.in/" className="legal-link">
                https://www.shabadsetu.in/
              </a>
            </dd>
          </div>
          <div className="legal-detail-row">
            <dt>Support Email</dt>
            <dd>
              <a href="mailto:anishnagpal37@gmail.com" className="legal-link">
                anishnagpal37@gmail.com
              </a>
            </dd>
          </div>
        </dl>
        <p className="legal-text" style={{ marginTop: '1rem' }}>
          For support, scripture text feedback, privacy questions, or mobile Seva payment assistance,
          please email{' '}
          <a href="mailto:anishnagpal37@gmail.com" className="legal-link">
            anishnagpal37@gmail.com
          </a>{' '}
          or visit our{' '}
          <Link to="/contact" className="legal-link">
            Contact page
          </Link>
          .
        </p>
      </section>
    </InfoPageShell>
  );
};

export default AboutPage;
