import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  IconArrowRight,
  IconBook,
  IconCalendar,
  IconCheck,
  IconChevronLeft,
  IconChevronRight,
  IconRefresh,
  IconTrash,
} from '../../../Shared/Components/Icons';
import {
  SEHAJ_PAATH_STORAGE_KEY,
  TOTAL_ANGS,
  getLocalDateKey,
  getSehajPaathStats,
  loadSehajPaathState,
  normalizeAng,
  resetSehajPaath,
  startSehajPaath,
  toggleAngCompleted,
} from '../services/sehajPaathStorage';
import { trackEvent } from '../../../Shared/Utils/analytics';
import '../Styles/progress.scss';

const WEEKDAY_LABELS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
const RING_SIZE = 72;
const RING_STROKE = 5;
const RING_RADIUS = (RING_SIZE - RING_STROKE) / 2;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;
const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

function formatDateKey(year, monthIndex, day) {
  return `${year}-${String(monthIndex + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

function buildMonthCells(year, monthIndex) {
  const firstDayOfWeek = new Date(year, monthIndex, 1).getDay();
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const cells = [];

  for (let i = 0; i < firstDayOfWeek; i += 1) {
    cells.push({ key: `empty-pre-${i}`, day: null, dateKey: null });
  }
  for (let d = 1; d <= daysInMonth; d += 1) {
    cells.push({
      key: `day-${d}`,
      day: d,
      dateKey: formatDateKey(year, monthIndex, d),
    });
  }
  while (cells.length % 7 !== 0) {
    cells.push({ key: `empty-post-${cells.length}`, day: null, dateKey: null });
  }
  return cells;
}

export const ProgressPage = () => {
  const navigate = useNavigate();

  const [paathState, setPaathState] = useState(() => loadSehajPaathState());
  const [angInput, setAngInput] = useState('');
  const [feedback, setFeedback] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);

  const [today] = useState(() => new Date());
  const todayKey = useMemo(() => getLocalDateKey(today), [today]);
  const [viewMonth, setViewMonth] = useState({
    year: today.getFullYear(),
    month: today.getMonth(),
  });
  const [selectedDateKey, setSelectedDateKey] = useState(todayKey);

  // Sync across tabs when localStorage changes
  useEffect(() => {
    const handleStorage = (e) => {
      if (!e.key || e.key === SEHAJ_PAATH_STORAGE_KEY) {
        setPaathState(loadSehajPaathState());
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const stats = useMemo(() => getSehajPaathStats(paathState), [paathState]);
  const completedSet = useMemo(
    () => new Set(paathState.completedAngs),
    [paathState.completedAngs]
  );
  const calendarCells = useMemo(
    () => buildMonthCells(viewMonth.year, viewMonth.month),
    [viewMonth.year, viewMonth.month]
  );
  const selectedDayAngs = useMemo(
    () => paathState.dailyLogs[selectedDateKey] || [],
    [paathState.dailyLogs, selectedDateKey]
  );
  const recentLogDates = useMemo(
    () => Object.keys(paathState.dailyLogs).sort((a, b) => b.localeCompare(a)).slice(0, 14),
    [paathState.dailyLogs]
  );

  const openAngInReader = useCallback(
    (ang) => {
      const targetAng = normalizeAng(ang) || 1;
      const updated = startSehajPaath({ startAng: targetAng });
      setPaathState(updated);
      navigate(`/reader?source=G&ang=${targetAng}`);
    },
    [navigate]
  );

  const handlePrimaryRead = () => {
    const targetAng = stats.isCompleted ? 1 : stats.nextUnreadAng;
    openAngInReader(targetAng);
  };

  const handleMarkAng = (ang, completed = true) => {
    const valid = normalizeAng(ang);
    if (valid === null) {
      setFeedback(`Enter an Ang number between 1 and ${TOTAL_ANGS}.`);
      return;
    }
    setFeedback('');
    const updated = toggleAngCompleted(valid, completed);
    setPaathState(updated);
    if (completed) {
      setSelectedDateKey(getLocalDateKey());
    }
    trackEvent('sehaj_paath_ang_toggled', {
      ang: valid,
      completed,
    });
  };

  const handleCustomAngOpen = (e) => {
    if (e) e.preventDefault();
    const valid = normalizeAng(angInput.trim());
    if (valid === null) {
      setFeedback(`Please enter a valid Ang between 1 and ${TOTAL_ANGS}.`);
      return;
    }
    setFeedback('');
    setAngInput('');
    openAngInReader(valid);
  };

  const handleCustomAngToggle = () => {
    const valid = normalizeAng(angInput.trim());
    if (valid === null) {
      setFeedback(`Please enter a valid Ang between 1 and ${TOTAL_ANGS}.`);
      return;
    }
    const alreadyDone = completedSet.has(valid);
    setAngInput('');
    handleMarkAng(valid, !alreadyDone);
  };

  const handleShiftMonth = (delta) => {
    setViewMonth((prev) => {
      const next = new Date(prev.year, prev.month + delta, 1);
      return { year: next.getFullYear(), month: next.getMonth() };
    });
  };

  const handleConfirmReset = () => {
    const archive = stats.isCompleted;
    const reset = resetSehajPaath({ archiveCompleted: archive });
    setPaathState(reset);
    setFeedback('');
    setConfirmOpen(false);
    trackEvent('sehaj_paath_reset', { archived: archive });
  };

  const rawPct = Math.min(100, Math.max(0, Number(stats.percentage || 0)));
  const ringArcPct = rawPct > 0 ? Math.max(3, rawPct) : 0;
  const ringOffset = RING_CIRCUMFERENCE * (1 - ringArcPct / 100);
  const displayPct =
    rawPct > 0 && rawPct < 1
      ? `${Number(rawPct.toFixed(1))}%`
      : `${Math.round(rawPct)}%`;

  return (
    <div className="sehaj-page">
      <div className="container sehaj-container">
        {/* Overview Progress Card */}
        <section className="sehaj-card" aria-labelledby="sehaj-heading">
          <div className="sehaj-overview-header">
            <div className="sehaj-overview-title-wrap">
              <div className="sehaj-eyebrow-row">
                <span className="sehaj-eyebrow">SEHAJ PAATH TRACKER</span>
                <span className="sehaj-eyebrow-bar" aria-hidden="true" />
              </div>
              <h1 id="sehaj-heading" className="sehaj-title">
                Sri Guru Granth Sahib Ji
              </h1>
              <p className="sehaj-subtitle">
                Track all 1,430 Angs at your own pace. Saved privately in this browser.
              </p>
            </div>

            <div className="sehaj-ring-wrap" aria-label={`${displayPct} completed`}>
              <svg width={RING_SIZE} height={RING_SIZE} viewBox={`0 0 ${RING_SIZE} ${RING_SIZE}`}>
                <circle
                  cx={RING_SIZE / 2}
                  cy={RING_SIZE / 2}
                  r={RING_RADIUS}
                  className="sehaj-ring-track"
                  strokeWidth={RING_STROKE}
                  fill="none"
                />
                <circle
                  cx={RING_SIZE / 2}
                  cy={RING_SIZE / 2}
                  r={RING_RADIUS}
                  className={`sehaj-ring-progress ${stats.isCompleted ? 'is-complete' : ''}`}
                  strokeWidth={RING_STROKE}
                  strokeDasharray={`${RING_CIRCUMFERENCE} ${RING_CIRCUMFERENCE}`}
                  strokeDashoffset={ringOffset}
                  strokeLinecap="round"
                  fill="none"
                  transform={`rotate(-90 ${RING_SIZE / 2} ${RING_SIZE / 2})`}
                />
              </svg>
              <span
                className="sehaj-ring-text"
                style={{ fontSize: displayPct.length >= 4 ? '0.78rem' : '0.9rem' }}
              >
                {displayPct}
              </span>
            </div>
          </div>

          {(stats.isCompleted || stats.completedPaaths > 0) && (
            <div className="sehaj-badge-row">
              {stats.isCompleted && (
                <span className="sehaj-status-badge is-gold">SAMPOORAN</span>
              )}
              {stats.completedPaaths > 0 && (
                <span className="sehaj-status-badge is-green">
                  {stats.completedPaaths} COMPLETED
                </span>
              )}
            </div>
          )}

          <div className="sehaj-count-row">
            <div className="sehaj-big-count">
              {stats.completedCount.toLocaleString()}{' '}
              <span className="sehaj-total-text">/ {TOTAL_ANGS.toLocaleString()} Angs</span>
            </div>
            <span className="sehaj-percent">{displayPct}</span>
          </div>

          <div
            className="sehaj-progress-track"
            role="progressbar"
            aria-valuenow={Math.round(rawPct)}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Sehaj Paath completion"
          >
            <div
              className={`sehaj-progress-fill ${stats.isCompleted ? 'is-complete' : ''}`}
              style={{ width: `${ringArcPct}%` }}
            />
          </div>

          <div className="sehaj-stat-grid">
            <div className="sehaj-stat-tile">
              <span className="sehaj-stat-value">{stats.remainingCount.toLocaleString()}</span>
              <span className="sehaj-stat-label">Remaining</span>
            </div>
            <div className="sehaj-stat-tile">
              <span className="sehaj-stat-value">{stats.daysActive}</span>
              <span className="sehaj-stat-label">Days Read</span>
            </div>
            <div className="sehaj-stat-tile">
              <span className="sehaj-stat-value is-accent">
                {stats.isCompleted ? 'Done' : stats.nextUnreadAng}
              </span>
              <span className="sehaj-stat-label">Next Ang</span>
            </div>
          </div>

          <div className="sehaj-action-row">
            <button
              type="button"
              onClick={handlePrimaryRead}
              className="sehaj-primary-btn"
            >
              <IconBook size={17} />
              <span>
                {stats.isCompleted
                  ? 'Review Ang 1'
                  : stats.hasStarted
                  ? `Continue Ang ${stats.nextUnreadAng}`
                  : 'Start Sehaj Paath'}
              </span>
              <IconArrowRight size={16} />
            </button>

            {!stats.isCompleted && (
              <button
                type="button"
                onClick={() => handleMarkAng(stats.nextUnreadAng, true)}
                className="sehaj-secondary-btn"
              >
                <IconCheck size={16} />
                <span>Mark Ang {stats.nextUnreadAng} Complete</span>
              </button>
            )}
          </div>
        </section>

        {/* Jump / Out-of-order Ang Tracker */}
        <section className="sehaj-card" aria-labelledby="sehaj-jump-heading">
          <h2 id="sehaj-jump-heading" className="sehaj-section-heading">
            Jump or Mark Any Ang
          </h2>
          <p className="sehaj-section-sub">
            Open any Ang (1–1,430) in the Reader or record out-of-order reading.
          </p>

          <form onSubmit={handleCustomAngOpen} className="sehaj-input-row">
            <input
              type="text"
              inputMode="numeric"
              maxLength={4}
              value={angInput}
              onChange={(e) => {
                setAngInput(e.target.value.replace(/[^0-9]/g, ''));
                if (feedback) setFeedback('');
              }}
              placeholder="Ang 1–1430"
              aria-label="Enter Ang number between 1 and 1430"
              className="sehaj-ang-input"
            />
            <button type="submit" className="sehaj-small-btn">
              Read
            </button>
            <button
              type="button"
              onClick={handleCustomAngToggle}
              className="sehaj-small-btn is-accent"
            >
              <IconCheck size={15} />
              <span>Toggle</span>
            </button>
          </form>

          {feedback && (
            <p role="alert" className="sehaj-feedback">
              {feedback}
            </p>
          )}
        </section>

        {/* Monthly Calendar View */}
        <section className="sehaj-card" aria-labelledby="sehaj-calendar-heading">
          <div className="sehaj-calendar-top">
            <div className="sehaj-calendar-title-row">
              <IconCalendar size={18} className="sehaj-accent-icon" />
              <h2 id="sehaj-calendar-heading" className="sehaj-section-heading">
                {MONTH_NAMES[viewMonth.month]} {viewMonth.year}
              </h2>
            </div>
            <div className="sehaj-month-arrows">
              <button
                type="button"
                onClick={() => handleShiftMonth(-1)}
                aria-label="Previous month"
                className="sehaj-month-nav-btn"
              >
                <IconChevronLeft size={16} />
              </button>
              <button
                type="button"
                onClick={() => handleShiftMonth(1)}
                aria-label="Next month"
                className="sehaj-month-nav-btn"
              >
                <IconChevronRight size={16} />
              </button>
            </div>
          </div>

          <div className="sehaj-week-row" aria-hidden="true">
            {WEEKDAY_LABELS.map((label, idx) => (
              <span key={`wk-${idx}`} className="sehaj-weekday-label">
                {label}
              </span>
            ))}
          </div>

          <div className="sehaj-calendar-grid">
            {calendarCells.map((cell) => {
              if (!cell.day) {
                return <div key={cell.key} className="sehaj-day-cell is-empty" />;
              }
              const count = (paathState.dailyLogs[cell.dateKey] || []).length;
              const isSelected = cell.dateKey === selectedDateKey;
              const isToday = cell.dateKey === todayKey;

              return (
                <button
                  key={cell.key}
                  type="button"
                  onClick={() => setSelectedDateKey(cell.dateKey)}
                  aria-label={`${cell.dateKey}: ${count} ${count === 1 ? 'Ang' : 'Angs'} completed`}
                  aria-pressed={isSelected}
                  className={[
                    'sehaj-day-cell',
                    count > 0 ? 'has-logs' : '',
                    isSelected ? 'is-selected' : '',
                    isToday ? 'is-today' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                >
                  <span className="sehaj-day-text">{cell.day}</span>
                  {count > 0 && <span className="sehaj-day-dot" aria-hidden="true" />}
                </button>
              );
            })}
          </div>

          <div className="sehaj-selected-day-panel">
            <h3 className="sehaj-selected-day-title">
              {selectedDateKey === todayKey ? 'Today' : selectedDateKey} ·{' '}
              {selectedDayAngs.length} {selectedDayAngs.length === 1 ? 'Ang' : 'Angs'}
            </h3>
            {selectedDayAngs.length === 0 ? (
              <p className="sehaj-empty-day-text">
                No Angs completed on this day yet.
              </p>
            ) : (
              <div className="sehaj-chip-wrap">
                {selectedDayAngs.map((ang) => (
                  <button
                    key={`sel-${ang}`}
                    type="button"
                    onClick={() => openAngInReader(ang)}
                    className="sehaj-ang-chip"
                  >
                    Ang {ang}
                  </button>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Daily History Summary */}
        {recentLogDates.length > 0 && (
          <section className="sehaj-card" aria-labelledby="sehaj-history-heading">
            <h2 id="sehaj-history-heading" className="sehaj-section-heading">
              Recent Daily History
            </h2>
            <div className="sehaj-history-list">
              {recentLogDates.map((dateKey) => {
                const angs = paathState.dailyLogs[dateKey] || [];
                return (
                  <div key={dateKey} className="sehaj-history-row">
                    <span className="sehaj-history-date">{dateKey}</span>
                    <span className="sehaj-history-angs">
                      {angs.length} {angs.length === 1 ? 'Ang' : 'Angs'} (
                      {angs.slice(0, 6).join(', ')}
                      {angs.length > 6 ? '…' : ''})
                    </span>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Reset Footer Control */}
        {stats.hasStarted && (
          <button
            type="button"
            onClick={() => setConfirmOpen(true)}
            className={`sehaj-reset-btn ${stats.isCompleted ? 'is-complete' : ''}`}
          >
            {stats.isCompleted ? <IconRefresh size={16} /> : <IconTrash size={16} />}
            <span>
              {stats.isCompleted
                ? 'Archive Sampooran & Start New Sehaj Paath'
                : 'Reset Sehaj Paath Progress'}
            </span>
          </button>
        )}

        {/* Calm Cross-Link */}
        <p className="sehaj-footer-note">
          Looking for daily remembrance? Open the{' '}
          <Link to="/simran" className="sehaj-inline-link">
            Waheguru Simran Counter
          </Link>{' '}
          or read the{' '}
          <Link to="/faq" className="sehaj-inline-link">
            Gurbani &amp; Sehaj Paath guide
          </Link>
          .
        </p>
      </div>

      {/* Confirmation Modal */}
      {confirmOpen && (
        <div
          className="sehaj-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="sehaj-reset-title"
          onClick={() => setConfirmOpen(false)}
        >
          <div className="sehaj-modal-card" onClick={(e) => e.stopPropagation()}>
            <h2 id="sehaj-reset-title" className="sehaj-modal-title">
              {stats.isCompleted
                ? 'Complete & Start New Sehaj Paath?'
                : 'Reset Sehaj Paath?'}
            </h2>
            <p className="sehaj-modal-body">
              {stats.isCompleted
                ? 'Your Sampooran completion will be saved to your completed Paaths count, and a fresh 1,430-Ang tracker will begin.'
                : 'This clears your completed Angs and daily history for the current Sehaj Paath.'}
            </p>
            <div className="sehaj-modal-actions">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setConfirmOpen(false)}
              >
                Cancel
              </button>
              <button
                type="button"
                className={`btn ${stats.isCompleted ? 'btn-primary' : 'sehaj-danger-btn'}`}
                onClick={handleConfirmReset}
              >
                {stats.isCompleted ? 'Start New Paath' : 'Reset Progress'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProgressPage;
