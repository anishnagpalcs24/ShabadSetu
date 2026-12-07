import { Link } from 'react-router-dom';
import heroSanctuaryImg from '../../../Assets/hero-sanctuary.jpg';
import {
  BookOpen,
  Layers,
  IconSearch,
  IconBookmark,
  IconArrowRight,
  IconHeadphones,
} from '../../../Shared/Components/Icons';
import '../Styles/home.scss';

export const HomePage = () => {
  const featureCards = [
    {
      id: 'gurbani',
      title: 'Gurbani',
      desc: 'Read Sri Guru Granth Sahib Ji',
      icon: Layers,
      to: '/reader',
    },
    {
      id: 'nitnem',
      title: 'Nitnem',
      desc: 'Daily prayers for a disciplined life',
      icon: BookOpen,
      to: '/nitnem',
    },
    {
      id: 'sundargutka',
      title: 'Sundar Gutka',
      desc: 'Essential bani collection in one place',
      icon: Layers,
      to: '/sundargutka',
    },
    {
      id: 'audio',
      title: 'Audio Paath',
      desc: 'Listen to selected banis with focus',
      icon: IconHeadphones,
      to: '/audio',
    },
    {
      id: 'search',
      title: 'Search',
      desc: 'Find any bani, Ang or keyword',
      icon: IconSearch,
      to: '/search',
    },
    {
      id: 'library',
      title: 'My Library',
      desc: 'Save, organize and continue later',
      icon: IconBookmark,
      to: '/library',
    },
  ];

  return (
    <div className="home-page-root">
      {/* ==========================================================
          HERO SECTION: WARM SANCTUARY EDITORIAL SPLIT SHOWCASE
          ========================================================== */}
      <section className="home-hero-stage" aria-label="Introduction">
        <div className="container home-hero-container">
          <div className="home-hero-grid">
            {/* Left Column: Typography, Actions & Heritage Overview */}
            <div className="home-hero-content">
              <div className="home-hero-eyebrow">
                <span className="home-hero-eyebrow-gurmukhi" lang="pa">ੴ ਸਤਿਗੁਰ ਪ੍ਰਸਾਦਿ ॥</span>
                <span className="home-hero-eyebrow-sep" aria-hidden="true">·</span>
                <span className="home-hero-eyebrow-text">Digital Gurbani</span>
                <span className="home-hero-eyebrow-line" aria-hidden="true" />
              </div>

              <h1 className="home-hero-headline">
                <span className="home-hero-headline-primary">A Complete Digital Home for</span>
                <span className="home-hero-headline-accent">Sri Guru Granth Sahib Ji</span>
              </h1>

              <p className="home-hero-rhythm">Read · Search · Listen · Learn</p>

              <p className="home-hero-description">
                Explore Sri Guru Granth Sahib Ji, daily Nitnem, Sundar Gutka, audio paath and more — with authentic text, a clean reader, and a focused, ad-free experience.
              </p>

              <div className="home-hero-cta-group">
                <Link to="/reader" className="btn-hero-primary">
                  <BookOpen size={18} />
                  <span>Open Gurbani Reader</span>
                  <IconArrowRight size={16} />
                </Link>

                <div className="home-hero-cta-subgroup">
                  <Link to="/audio" className="btn-hero-outline">
                    <IconHeadphones size={18} />
                    <span>Audio Paath</span>
                  </Link>

                  <Link to="/search" className="btn-hero-outline">
                    <IconSearch size={18} />
                    <span>Search Bani</span>
                  </Link>
                </div>
              </div>

              <div className="home-hero-facts" aria-label="Library highlights">
                <div className="home-hero-fact">
                  <span className="home-hero-fact-value">1,430</span>
                  <span className="home-hero-fact-label">Sacred Angs</span>
                </div>
                <span className="home-hero-fact-divider" aria-hidden="true" />
                <div className="home-hero-fact">
                  <span className="home-hero-fact-value">Nitnem &amp; Gutka</span>
                  <span className="home-hero-fact-label">Daily Banis</span>
                </div>
                <span className="home-hero-fact-divider" aria-hidden="true" />
                <div className="home-hero-fact">
                  <span className="home-hero-fact-value">Ad-Free</span>
                  <span className="home-hero-fact-label">Focused Reading</span>
                </div>
              </div>
            </div>

            {/* Right Column: Fine-Framed Golden Hour Harmandir Sahib Showcase */}
            <div className="home-hero-showcase">
              <div className="home-hero-showcase-aura" aria-hidden="true" />
              <div className="home-hero-frame">
                <div className="home-hero-image-box">
                  <img
                    src={heroSanctuaryImg}
                    alt="Sri Harmandir Sahib — Golden Temple Amritsar reflected in the Amrit Sarovar"
                    className="home-hero-image"
                    loading="eager"
                  />
                  <div className="home-hero-image-overlay" aria-hidden="true" />
                  <div className="home-hero-frame-caption">
                    <span className="home-hero-frame-place">Sri Harmandir Sahib · Amritsar</span>
                    <Link to="/reader" className="home-hero-frame-link">
                      <span>Ang 1 · Read</span>
                      <IconArrowRight size={13} />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="container home-main-container">
        {/* ==========================================================
            FEATURE CARDS GRID (6 Cards: 1 Row Desktop / 2-Col Mobile)
            ========================================================== */}
        <section className="home-features-section" aria-label="Explore Core Features">
          <div className="home-features-grid">
            {featureCards.map((card) => {
              const Icon = card.icon;
              return (
                <Link
                  key={card.id}
                  to={card.to}
                  className="home-feature-card"
                >
                  <div className="home-feature-card-icon">
                    <Icon size={24} />
                  </div>
                  <h3 className="home-feature-card-title">
                    {card.title}
                  </h3>
                  <p className="home-feature-card-desc">
                    {card.desc}
                  </p>
                </Link>
              );
            })}
          </div>
        </section>

        {/* ==========================================================
            BOTTOM SACRED EMBLEM (Golden Khanda Divider)
            ========================================================== */}
        <div className="home-bottom-emblem-divider">
          <span className="home-emblem-line" />
          <span className="home-emblem-khanda">☬</span>
          <span className="home-emblem-line" />
        </div>
      </div>
    </div>
  );
};

export default HomePage;
