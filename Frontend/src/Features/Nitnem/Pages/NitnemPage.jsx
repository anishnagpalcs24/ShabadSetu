import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import useNitnem from '../hooks/useNitnem';
import nitnemApi from '../services/nitnem.api';
import LoadingState from '../../../Shared/Components/LoadingState';
import ErrorState from '../../../Shared/Components/ErrorState';
import { IconLotus,Layers, IconBook,BookOpen, IconPrayingHands } from '../../../Shared/Components/Icons';
import AeoSection from '../../../Shared/Components/AeoSection';
import { NITNEM_AEO } from '../../../Shared/Data/aeoContent';
import '../Styles/nitnem.scss';

export const NitnemPage = () => {
  const { loading, error } = useNitnem();

  // Prefetch core Banis in background for instant (0ms) clicks
  useEffect(() => {
    nitnemApi.prefetchCoreBanis();
  }, []);

  // Known Nitnem Banis with order and timing
  const coreNitnem = [
    { id: 1, name: 'ਜਪੁਜੀ ਸਾਹਿਬ', english: 'Japji Sahib', time: 'Morning (Amritvela)' },
    { id: 2, name: 'ਜਾਪੁ ਸਾਹਿਬ', english: 'Jaap Sahib', time: 'Morning (Amritvela)' },
    { id: 3, name: 'ਤ੍ਵ ਪ੍ਰਸਾਦਿ ਸਵੱਯੇ', english: 'Tav Prasad Savaiye', time: 'Morning (Amritvela)' },
    { id: 4, name: 'ਚੌਪਈ ਸਾਹਿਬ', english: 'Chaupai Sahib (Benti)', time: 'Morning / Evening' },
    { id: 5, name: 'ਅਨੰਦੁ ਸਾਹਿਬ', english: 'Anand Sahib (40 Pauris)', time: 'Morning / Completion' },
    { id: 6, name: 'ਰਹਰਾਸਿ ਸਾਹਿਬ', english: 'Rehras Sahib', time: 'Evening (Sunset)' },
    { id: 7, name: 'ਕੀਰਤਨ ਸੋਹਿਲਾ', english: 'Kirtan Sohila', time: 'Bedtime (Night)' },
  ];

  return (
    <div style={{ padding: 'var(--space-10) 0' }}>
      <div className="container" style={{ maxWidth: '1120px' }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: 'var(--space-10)' }}>
          <div className="badge badge-gold" style={{ marginBottom: 'var(--space-2)' }}>
            ਨਿਤਨੇਮ • Nitnem
          </div>
          <h1 style={{ fontSize: 'var(--font-size-3xl)', marginBottom: 'var(--space-2)' }}>
            Daily Nitnem Prayers
          </h1>
          <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.95rem', maxWidth: '600px', margin: '0 auto' }}>
            Daily devotional prayers recited by Sikhs at designated times throughout the day for mindfulness and devotion.
          </p>
        </div>

        {loading ? (
          <LoadingState message="Loading Nitnem Banis..." />
        ) : error ? (
          <ErrorState message={error} />
        ) : (
          <div>
            {/* Core Nitnem Section */}
            <section style={{ marginBottom: 'var(--space-10)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: 'var(--space-6)' }}>
                <Layers  size={22} style={{ color: 'var(--color-accent)' }} />
                <h2 style={{ fontSize: '1.45rem', margin: 0 }}>Essential Daily Nitnem</h2>
              </div>

              <div className="nitnem-grid">
                {coreNitnem.map((bani) => (
                  <Link
                    key={bani.id}
                    to={`/nitnem/bani/${bani.id}`}
                    className="nitnem-card"
                  >
                    <div className="nitnem-card-icon">
                      <BookOpen size={24} />
                    </div>

                    <div className="nitnem-card-content">
                      <h3 className="gurbani-text nitnem-card-title-punjabi">
                        {bani.name}
                      </h3>
                      <p className="nitnem-card-title-english">
                        {bani.english}
                      </p>
                      <span className="nitnem-card-time-pill">
                        {bani.time}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </section>

            {/* Banner linking to Sundar Gutka */}
            <section
              className="panel"
              style={{
                backgroundColor: 'var(--color-surface-hover)',
                border: '1px solid var(--color-border)',
                padding: 'var(--space-6)',
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '1rem',
              }}
            >
              <div>
                <div className="badge badge-gold" style={{ marginBottom: '0.4rem', fontSize: '0.75rem' }}>
                  ਸੁੰਦਰ ਗੁਟਕਾ ਸਾਹਿਬ
                </div>
                <h2 style={{ fontSize: '1.25rem', marginBottom: '0.25rem', color: 'var(--color-primary)' }}>
                  Looking for more Banis?
                </h2>
                <p style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)', maxWidth: '580px' }}>
                  Explore our complete Sundar Gutka containing all 17 traditional compositions including{' '}
                  <Link to="/sundargutka/bani/8">Sukhmani Sahib</Link>,{' '}
                  <Link to="/sundargutka/bani/9">Asa Ki Vaar</Link>,{' '}
                  <Link to="/sundargutka/bani/12">Salok Mahalla 9</Link>,{' '}
                  <Link to="/sundargutka/bani/13">Dukh Bhanjani Sahib</Link>,{' '}
                  <Link to="/sundargutka/bani/15">Ardaas</Link>, or listen to{' '}
                  <Link to="/audio">Audio Paath</Link>.
                </p>
              </div>
              <Link to="/sundargutka" className="btn btn-primary" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
                <IconBook size={16} /> Open Sundar Gutka
              </Link>
            </section>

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
                { to: '/sundargutka', label: 'Sundar Gutka' },
                { to: '/audio', label: 'Audio Paath' },
              ]}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default NitnemPage;
