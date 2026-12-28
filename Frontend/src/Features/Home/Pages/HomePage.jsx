import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import heroSanctuaryWebp from '../../../Assets/hero-sanctuary.webp';
import heroSanctuaryMobileWebp from '../../../Assets/hero-sanctuary-mobile.webp';
import heroSanctuaryImg from '../../../Assets/hero-sanctuary.jpg';
import hukamnamaApi from '../../Hukamnama/services/hukamnama.api';
import {
  getSehajPaathStats,
  loadSehajPaathState,
} from '../../Progress/services/sehajPaathStorage';
import { loadSimranState } from '../../Simran/services/simranStorage';
import {
  BookOpen,
  Layers,
  IconSearch,
  IconBookmark,
  IconArrowRight,
  IconHeadphones,
  IconBarChart,
  IconEkOankar,
} from '../../../Shared/Components/Icons';
import '../Styles/home.scss';

export const HomePage = () => {
  const [quickQuery, setQuickQuery] = useState('');
  const [hukamnamaPreview, setHukamnamaPreview] = useState(() => hukamnamaApi.getCachedToday());
  const [sehajStats, setSehajStats] = useState(() => getSehajPaathStats(loadSehajPaathState()));
  const [simranPreview, setSimranPreview] = useState(() => loadSimranState().state);
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    hukamnamaApi
      .getToday(false)
      .then((payload) => {
        if (active && payload) setHukamnamaPreview(payload);
      })
      .catch(() => {});
    const syncPractice = () => {
      setSehajStats(getSehajPaathStats(loadSehajPaathState()));
      setSimranPreview(loadSimranState().state);
    };
    window.addEventListener('storage', syncPractice);
    return () => {
      active = false;
      window.removeEventListener('storage', syncPractice);
    };
  }, []);

  const hukamAng = hukamnamaPreview?.ang || '';
  const hukamFirstLine = hukamnamaPreview?.previewVerse?.verse || '';
  const hukamMetaLine = [hukamnamaPreview?.date?.gregorianLabel, hukamnamaPreview?.raag]
    .filter(Boolean)
    .join(' · ');

  const handleHeroSearch = (e) => {
    e.preventDefault();
    const trimmed = quickQuery.trim();
    if (!trimmed) {
      navigate('/search');
      return;
    }

    if (/^\d+$/.test(trimmed)) {
      const angNum = parseInt(trimmed, 10);
      if (angNum >= 1 && angNum <= 1430) {
        navigate(`/reader?ang=${angNum}`);
        return;
      }
    }

    const searchType = /[a-zA-Z]/.test(trimmed) ? 3 : 0;
    navigate(`/search?q=${encodeURIComponent(trimmed)}&type=${searchType}`);
  };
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
          HERO SECTION: DEEP PINE EMERALD & GOLD WITH QUICK SEARCH
          ========================================================== */}
      <section className="home-hero-stage" aria-label="Introduction">
        {/* Blended Sri Harmandir Sahib Ambient Photography */}
        <div className="home-hero-backdrop" aria-hidden="true">
          <picture>
            <source
              srcSet={`${heroSanctuaryMobileWebp} 800w, ${heroSanctuaryWebp} 1280w`}
              sizes="(max-width: 768px) 100vw, 64vw"
              type="image/webp"
            />
            <img
              src={heroSanctuaryImg}
              alt="Sri Harmandir Sahib ambient sanctuary backdrop"
              width="1280"
              height="714"
              className="home-hero-backdrop-img"
              loading="eager"
              decoding="async"
              fetchPriority="high"
            />
          </picture>
          <div className="home-hero-backdrop-veil" />
        </div>

        <div className="container home-hero-container">
          <div className="home-hero-content">
            <div className="home-hero-eyebrow">
              <span className="home-hero-eyebrow-gurmukhi" lang="pa">ੴ ਸਤਿਗੁਰ ਪ੍ਰਸਾਦਿ ॥</span>
              <span className="home-hero-eyebrow-sep" aria-hidden="true">·</span>
              <span className="home-hero-eyebrow-text">Digital Gurbani Sanctuary</span>
              <span className="home-hero-eyebrow-line" aria-hidden="true" />
            </div>

            <h1 className="home-hero-headline">
              <span className="home-hero-headline-primary">A Complete Digital Home for</span>
              <span className="home-hero-headline-accent">Sri Guru Granth Sahib Ji</span>
            </h1>

            <p className="home-hero-description">
              Read · Search · Listen · Learn — explore authentic Gurbani, daily Nitnem, Sundar Gutka, and audio paath in a focused, ad-free space.
            </p>

            {/* Built-In Quick Gurbani Search */}
            <form className="home-hero-search-form" onSubmit={handleHeroSearch} role="search" aria-label="Quick Gurbani search">
              <div className="home-hero-search-bar">
                <span className="home-hero-search-icon" aria-hidden="true">
                  <IconSearch size={18} />
                </span>
                <input
                  type="search"
                  value={quickQuery}
                  onChange={(e) => setQuickQuery(e.target.value)}
                  placeholder="Search Shabad or keyword..."
                  aria-label="Search Shabad, keyword, or Ang number"
                  className="home-hero-search-input"
                />
                <button type="submit" className="home-hero-search-submit">
                  <span>Search</span>
                  <IconArrowRight size={15} />
                </button>
              </div>
              <p style={{ fontSize: '0.78rem', color: 'rgba(243, 239, 228, 0.8)', margin: '0.4rem 0 0 0.25rem' }}>
                Tip: Enter an Ang number (1–1430) or any Shabad word
              </p>
            </form>
          </div>
        </div>
      </section>

      <div className="container home-main-container">
        {/* ==========================================================
            FEATURE CARDS GRID (6 Cards: 1 Row Desktop / 2-Col Mobile)
            ========================================================== */}
        <section className="home-features-section" aria-label="Explore Core Features">
          <h2 className="home-features-heading">
            Explore ShabadSetu — Gurbani Online, Daily Nitnem, Sundar Gutka, and Audio Paath
          </h2>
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
            DAILY HUKAMNAMA CARD (Mirrors Mobile App HomeScreen Card)
            ========================================================== */}
        <section className="home-hukamnama-section" aria-label="Daily Hukamnama">
          <div className="home-hukamnama-section-header">
            <span className="home-hukamnama-section-label">DAILY HUKAMNAMA</span>
            <span className="home-hukamnama-accent-bar" aria-hidden="true" />
          </div>
          <Link to="/hukamnama" className="home-hukamnama-card">
            <div className="home-hukamnama-backdrop" aria-hidden="true">
              <img
                src={heroSanctuaryMobileWebp}
                alt=""
                width="800"
                height="446"
                loading="lazy"
                decoding="async"
                className="home-hukamnama-bg-img"
              />
              <div className="home-hukamnama-veil" />
            </div>

            <div className="home-hukamnama-inner">
              <div className="home-hukamnama-top">
                <span className="home-hukamnama-badge">TODAY&apos;S HUKAMNAMA</span>
                {hukamAng ? (
                  <span className="home-hukamnama-ang">Ang {hukamAng}</span>
                ) : null}
              </div>

              <div className="home-hukamnama-body">
                {hukamFirstLine ? (
                  <>
                    <p className="home-hukamnama-gurmukhi gurbani-text" lang="pa">
                      {hukamFirstLine}
                    </p>
                    <p className="home-hukamnama-meta">{hukamMetaLine}</p>
                  </>
                ) : (
                  <>
                    <h2 className="home-hukamnama-heading">Today&apos;s Hukamnama</h2>
                    <p className="home-hukamnama-subtext">
                      Sri Guru Granth Sahib Ji · Read today&apos;s sacred Mukhwak from Sri Harmandir Sahib
                    </p>
                  </>
                )}
              </div>

              <div className="home-hukamnama-footer">
                <span className="home-hukamnama-location">
                  Sri Harmandir Sahib · Amritsar
                </span>
                <span className="home-hukamnama-cta">
                  <span>Read Hukamnama</span>
                  <IconArrowRight size={15} />
                </span>
              </div>
            </div>
          </Link>
        </section>

        {/* ==========================================================
            DAILY PRACTICE (Sehaj Paath Tracker & Waheguru Simran)
            ========================================================== */}
        <section className="home-practice-section" aria-label="Daily Practice">
          <div className="home-hukamnama-section-header">
            <span className="home-hukamnama-section-label">DAILY PRACTICE</span>
            <span className="home-hukamnama-accent-bar" aria-hidden="true" />
          </div>
          <div className="home-practice-grid">
            <Link to="/progress" className="home-practice-card">
              <div className="home-practice-icon" aria-hidden="true">
                <IconBarChart size={20} />
              </div>
              <div className="home-practice-body">
                <h2 className="home-practice-title">Sehaj Paath Tracker</h2>
                <p className="home-practice-desc">
                  {sehajStats.completedCount > 0
                    ? `${sehajStats.completedCount.toLocaleString()} / 1,430 Angs · ${sehajStats.percentage}%`
                    : 'Start or track all 1,430 Angs'}
                </p>
              </div>
              <span className="home-practice-arrow" aria-hidden="true">
                <IconArrowRight size={16} />
              </span>
            </Link>

            <Link to="/simran" className="home-practice-card">
              <div className="home-practice-icon" aria-hidden="true">
                <IconEkOankar size={20} />
              </div>
              <div className="home-practice-body">
                <h2 className="home-practice-title">Waheguru Simran</h2>
                <p className="home-practice-desc">
                  {simranPreview.count > 0
                    ? `${simranPreview.count} / ${simranPreview.goal} repetitions today`
                    : 'Open your daily reflection counter'}
                </p>
              </div>
              <span className="home-practice-arrow" aria-hidden="true">
                <IconArrowRight size={16} />
              </span>
            </Link>
          </div>
        </section>

        {/* ==========================================================
            BOTTOM SACRED EMBLEM (Golden Khanda Divider)
            ========================================================== */}
        <nav aria-label="Popular Banis" className="home-popular-banis">
          <Link to="/nitnem/bani/1" className="home-popular-bani-link">Japji Sahib</Link>
          <span className="home-popular-bani-sep" aria-hidden="true">·</span>
          <Link to="/nitnem/bani/2" className="home-popular-bani-link">Jaap Sahib</Link>
          <span className="home-popular-bani-sep" aria-hidden="true">·</span>
          <Link to="/nitnem/bani/4" className="home-popular-bani-link">Chaupai Sahib</Link>
          <span className="home-popular-bani-sep" aria-hidden="true">·</span>
          <Link to="/nitnem/bani/5" className="home-popular-bani-link">Anand Sahib</Link>
          <span className="home-popular-bani-sep" aria-hidden="true">·</span>
          <Link to="/nitnem/bani/6" className="home-popular-bani-link">Rehras Sahib</Link>
          <span className="home-popular-bani-sep" aria-hidden="true">·</span>
          <Link to="/sundargutka/bani/8" className="home-popular-bani-link">Sukhmani Sahib</Link>
          <span className="home-popular-bani-sep" aria-hidden="true">·</span>
          <Link to="/hukamnama" className="home-popular-bani-link">Daily Hukamnama</Link>
          <span className="home-popular-bani-sep" aria-hidden="true">·</span>
          <Link to="/progress" className="home-popular-bani-link">Sehaj Paath</Link>
          <span className="home-popular-bani-sep" aria-hidden="true">·</span>
          <Link to="/simran" className="home-popular-bani-link">Waheguru Simran</Link>
        </nav>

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
