import { Link } from 'react-router-dom';
import InfoPageShell from '../Component/InfoPageShell';
import AeoSection from '../../../Shared/Components/AeoSection';
import { BANI_SEO_DATA } from '../../../Shared/Utils/seo';
import {
  HOME_AEO,
  NITNEM_AEO,
  SUNDAR_GUTKA_AEO,
  HUKAMNAMA_AEO,
  SEHAJ_PAATH_AEO,
  SIMRAN_AEO,
  SEARCH_AEO,
  AUDIO_AEO,
  BANI_AEO_FACTS,
} from '../../../Shared/Data/aeoContent';

export const FaqPage = () => {
  return (
    <InfoPageShell
      title="Gurbani, Nitnem & Platform Guide"
      punjabiTitle="ਗੁਰਬਾਣੀ ਅਤੇ ਨਿਤਨੇਮ ਮਾਰਗਦਰਸ਼ਿਕਾ"
      category="Help & FAQ"
      subtitle="Answers to common questions about ShabadSetu (Shabad Setu), Daily Nitnem, Sundar Gutka, Daily Hukamnama, Gurbani Search, and Audio Paath."
    >
      <AeoSection
        heading={HOME_AEO.heading}
        intro={HOME_AEO.intro}
        faqs={HOME_AEO.faqs}
        links={[
          { to: '/reader', label: 'Gurbani Reader (Ang 1–1430)' },
          { to: '/hukamnama', label: 'Daily Hukamnama' },
          { to: '/nitnem', label: 'Daily Nitnem' },
          { to: '/sundargutka', label: 'Sundar Gutka' },
          { to: '/search', label: 'Gurbani Search' },
          { to: '/audio', label: 'Audio Paath' },
        ]}
      />

      <AeoSection
        heading={NITNEM_AEO.heading}
        intro={NITNEM_AEO.intro}
        faqs={NITNEM_AEO.faqs}
        links={[
          { to: '/nitnem/bani/1', label: 'Japji Sahib' },
          { to: '/nitnem/bani/2', label: 'Jaap Sahib' },
          { to: '/nitnem/bani/3', label: 'Tav-Prasad Savaiye' },
          { to: '/nitnem/bani/4', label: 'Chaupai Sahib' },
          { to: '/nitnem/bani/5', label: 'Anand Sahib' },
          { to: '/nitnem/bani/6', label: 'Rehras Sahib' },
          { to: '/nitnem/bani/7', label: 'Kirtan Sohila' },
        ]}
      />

      <AeoSection
        heading={SUNDAR_GUTKA_AEO.heading}
        intro={SUNDAR_GUTKA_AEO.intro}
        faqs={SUNDAR_GUTKA_AEO.faqs}
        links={[
          { to: '/sundargutka/bani/8', label: 'Sukhmani Sahib' },
          { to: '/sundargutka/bani/9', label: 'Asa Ki Vaar' },
          { to: '/sundargutka/bani/12', label: 'Salok Mahalla 9' },
          { to: '/sundargutka/bani/13', label: 'Dukh Bhanjani Sahib' },
          { to: '/sundargutka/bani/15', label: 'Ardaas' },
        ]}
      />

      <AeoSection
        heading={HUKAMNAMA_AEO.heading}
        intro={HUKAMNAMA_AEO.intro}
        faqs={HUKAMNAMA_AEO.faqs}
        links={[
          { to: '/hukamnama', label: "Open Today's Hukamnama" },
          { to: '/reader', label: 'Gurbani Reader' },
        ]}
      />

      <AeoSection
        heading={SEHAJ_PAATH_AEO.heading}
        intro={SEHAJ_PAATH_AEO.intro}
        faqs={SEHAJ_PAATH_AEO.faqs}
        links={[
          { to: '/progress', label: 'Open Sehaj Paath Tracker' },
          { to: '/reader', label: 'Gurbani Reader' },
        ]}
      />

      <AeoSection
        heading={SIMRAN_AEO.heading}
        intro={SIMRAN_AEO.intro}
        faqs={SIMRAN_AEO.faqs}
        links={[{ to: '/simran', label: 'Open Waheguru Simran Counter' }]}
      />

      <AeoSection
        heading={SEARCH_AEO.heading}
        intro={SEARCH_AEO.intro}
        faqs={SEARCH_AEO.faqs}
        links={[{ to: '/search', label: 'Open Gurbani Search' }]}
      />

      <AeoSection
        heading={AUDIO_AEO.heading}
        intro={AUDIO_AEO.intro}
        faqs={AUDIO_AEO.faqs}
        links={[{ to: '/audio', label: 'Open Audio Paath' }]}
      />

      <section aria-label="Bani Overview Guide" className="legal-section">
        <h2 className="legal-heading">Daily Nitnem &amp; Sundar Gutka Bani Reference</h2>
        <div className="legal-ref-list">
          {Object.entries(BANI_AEO_FACTS).map(([id, fact]) => {
            const seo = BANI_SEO_DATA[id];
            const routeBase = Number(id) <= 7 ? '/nitnem/bani' : '/sundargutka/bani';
            return (
              <div key={id} className="legal-ref-item">
                <h3 className="legal-subheading">
                  <Link to={`${routeBase}/${id}`} className="legal-link">
                    {seo?.name || `Bani #${id}`} {seo?.gurmukhi ? `(${seo.gurmukhi})` : ''}
                  </Link>
                </h3>
                <p className="legal-text">{fact.summary}</p>
                {fact.structure ? (
                  <p className="legal-ref-meta">Structure: {fact.structure}</p>
                ) : null}
              </div>
            );
          })}
        </div>
      </section>
    </InfoPageShell>
  );
};

export default FaqPage;
