import { Link } from 'react-router-dom';
import InfoPageShell from '../Component/InfoPageShell';

const sectionHeadingStyle = {
  fontSize: '1.3rem',
  fontWeight: 700,
  marginBottom: '0.75rem',
  color: 'var(--color-text)',
};

const bodyStyle = {
  color: 'var(--color-text-secondary)',
  fontSize: '0.98rem',
  lineHeight: 1.75,
};

export const AboutPage = () => {
  return (
    <InfoPageShell
      title="About ShabadSetu"
      punjabiTitle="ਸ਼ਬਦ ਸੇਤੁ ਬਾਰੇ"
      subtitle="An independent Gurbani and Sikh scripture platform for reading Sri Guru Granth Sahib Ji, Daily Nitnem, Sundar Gutka, Gurbani search, Audio Paath, and Sehaj Paath tracking."
    >
      <section>
        <h2 style={sectionHeadingStyle}>Our Purpose</h2>
        <p style={bodyStyle}>
          <strong>ShabadSetu (ਸ਼ਬਦ ਸੇਤੁ · Shabad Setu)</strong>, hosted at{' '}
          <a href="https://www.shabadsetu.in/" style={{ color: 'var(--color-primary)', fontWeight: 600 }}>
            https://www.shabadsetu.in/
          </a>
          , is an independent Gurbani and Sikh scripture platform built and maintained by <strong>Anish Nagpal (ShabadSetu Project)</strong>. It is dedicated exclusively to Sikh scripture reading, search, Audio Paath listening, and Sehaj Paath tracking across web and Android without account sign-up barriers.
        </p>
      </section>

      <section>
        <h2 style={sectionHeadingStyle}>Core Features (Web &amp; Android)</h2>
        <ul style={{ ...bodyStyle, paddingLeft: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
          <li><strong>Gurbani Reader:</strong> Ang-by-Ang reading of Sri Guru Granth Sahib Ji (1,430 Angs) and related scriptures with Pad Chhed / Larivaar toggle, English translation, Punjabi Teeka, and transliteration.</li>
          <li><strong>Gurbani Search:</strong> Multi-mode scripture search (first-letter start, anywhere, phrase, keyword, and direct Ang jump 1–1430) across Punjabi (Gurmukhi), Hindi (Devanagari), and English, with integrated Punjabi and Hindi virtual keyboards.</li>
          <li><strong>Daily Hukamnama:</strong> Today&apos;s Hukamnama (Mukhwak) from Sri Harmandir Sahib, Amritsar, with Gurmukhi, transliteration, translations, and direct Reader link.</li>
          <li><strong>Daily Nitnem &amp; Sundar Gutka:</strong> Curated daily Banis including Japji Sahib, Jaap Sahib, Tav-Prasad Savaiye, Chaupai Sahib, Anand Sahib, Rehras Sahib, Kirtan Sohila, and Sukhmani Sahib.</li>
          <li><strong>Audio Paath:</strong> Devotional Bani recordings streamed via ImageKit with persistent playback controls.</li>
          <li><strong>Sehaj Paath Tracker &amp; Waheguru Simran:</strong> Local browser/device tracking for all 1,430 Angs with monthly calendar history, daily Waheguru Simran repetition counter with custom goals, plus bookmarks and reflection notes.</li>
        </ul>
      </section>

      <section>
        <h2 style={sectionHeadingStyle}>Data Sources &amp; Attribution</h2>
        <p style={bodyStyle}>
          We gratefully acknowledge publicly available Gurbani APIs and open Sikh digital resources that make sacred texts accessible online, including <strong>iGranth</strong>, <strong>BaniDB</strong>, and <strong>GurbaniNow v2</strong> (for live Hukamnama and scripture metadata lookups), along with <strong>ImageKit</strong> for audio delivery. ShabadSetu does not claim authorship or ownership over sacred Gurbani scriptures or third-party upstream datasets.
        </p>
      </section>

      <section>
        <h2 style={sectionHeadingStyle}>Developer &amp; Contact</h2>
        <p style={bodyStyle}>
          Developer / Publisher: <strong>Anish Nagpal / ShabadSetu Project</strong> (Individual Developer).
          <br />
          For support, scripture text feedback, privacy questions, or mobile Seva payment assistance, please email{' '}
          <a href="mailto:anishnagpal37@gmail.com" style={{ color: 'var(--color-primary)', fontWeight: 600 }}>
            anishnagpal37@gmail.com
          </a>{' '}
          or visit our <Link to="/contact" style={{ color: 'var(--color-primary)', fontWeight: 600 }}>Contact page</Link>.
        </p>
      </section>
    </InfoPageShell>
  );
};

export default AboutPage;
