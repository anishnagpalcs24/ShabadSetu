import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  IconArrowRight,
  IconBook,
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

const WEEKDAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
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
    () => Object.keys(paathState.dailyLogs).sort((a, b) => b.localeCompare(a)).slice(0, 10),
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
  const fillPct = rawPct > 0 ? Math.max(1.5, rawPct) : 0;
  const displayPct =
    rawPct > 0 && rawPct < 1
      ? `${Number(rawPct.toFixed(1))}%`
      : `${Math.round(rawPct)}%`;

  return (
    <div className="sehaj-page">
      <div className="container sehaj-container">
        <header className="sehaj-header">
          <div>
            <h1 id="sehaj-heading" className="sehaj-title">
              Sehaj Paath
            </h1>
            <p className="sehaj-subtitle">
              Track your reading of Sri Guru Granth Sahib Ji across 1,430 Angs. Progress is saved locally in this browser.
            </p>
          </div>
          {(stats.isCompleted || stats.completedPaaths > 0) && (
            <div className="sehaj-header-meta">
              {stats.isCompleted && (
                <span className="sehaj-tag">Sampooran</span>
              )}
              {stats.completedPaaths > 0 && (
                <span className="sehaj-tag is-subtle">
                  {stats.completedPaaths} completed
                </span>
              )}
            </div>
          )}
        </header>

        {/* Main Progress Panel */}
        <section className="sehaj-surface" aria-labelledby="sehaj-heading">
          <div className="sehaj-progress-head">
            <div className="sehaj-progress-count">
              <span className="sehaj-count-num">{stats.completedCount.toLocaleString()}</span>
              <span className="sehaj-count-denom">of {TOTAL_ANGS.toLocaleString()} Angs</span>
            </div>
            <span className="sehaj-progress-pct">{displayPct}</span>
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
              style={{ width: `${fillPct}%` }}
            />
          </div>

          <dl className="sehaj-metrics">
            <div className="sehaj-metric-item">
              <dt className="sehaj-metric-label">Remaining</dt>
              <dd className="sehaj-metric-value">{stats.remainingCount.toLocaleString()}</dd>
            </div>
            <div className="sehaj-metric-item">
              <dt className="sehaj-metric-label">Days Read</dt>
              <dd className="sehaj-metric-value">{stats.daysActive}</dd>
            </div>
            <div className="sehaj-metric-item">
              <dt className="sehaj-metric-label">Next Ang</dt>
              <dd className="sehaj-metric-value">
                {stats.isCompleted ? 'Done' : stats.nextUnreadAng}
              </dd>
            </div>
          </dl>

          <div className="sehaj-actions">
            <button
              type="button"
              onClick={handlePrimaryRead}
              className="btn btn-primary sehaj-action-btn"
            >
              <IconBook size={16} />
              <span>
                {stats.isCompleted
                  ? 'Review Ang 1'
                  : stats.hasStarted
                    ? `Continue Ang ${stats.nextUnreadAng}`
                    : 'Start Reading'}
              </span>
              <IconArrowRight size={15} />
            </button>

            {!stats.isCompleted && (
              <button
                type="button"
                onClick={() => handleMarkAng(stats.nextUnreadAng, true)}
                className="btn btn-secondary sehaj-action-btn"
              >
                <IconCheck size={16} />
                <span>Mark Ang {stats.nextUnreadAng} Complete</span>
              </button>
            )}
          </div>

          <div className="sehaj-divider" />

          {/* Jump or Mark Any Ang */}
          <div className="sehaj-jump-block">
            <label htmlFor="sehaj-ang-input" className="sehaj-block-label">
              Jump to or mark a specific Ang
            </label>
            <form onSubmit={handleCustomAngOpen} className="sehaj-jump-form">
              <input
                id="sehaj-ang-input"
                type="text"
                inputMode="numeric"
                maxLength={4}
                value={angInput}
                onChange={(e) => {
                  setAngInput(e.target.value.replace(/[^0-9]/g, ''));
                  if (feedback) setFeedback('');
                }}
                placeholder="Enter Ang (1–1430)"
                className="input-field sehaj-ang-input"
              />
              <button type="submit" className="btn btn-secondary sehaj-jump-btn">
                Open
              </button>
              <button
                type="button"
                onClick={handleCustomAngToggle}
                className="btn btn-secondary sehaj-jump-btn"
              >
                Mark / Unmark
              </button>
            </form>
            {feedback && (
              <p role="alert" className="sehaj-feedback">
                {feedback}
              </p>
            )}
          </div>
        </section>

        {/* Calendar & Activity */}
        <section className="sehaj-surface" aria-labelledby="sehaj-calendar-heading">
          <div className="sehaj-calendar-header">
            <h2 id="sehaj-calendar-heading" className="sehaj-section-title">
              {MONTH_NAMES[viewMonth.month]} {viewMonth.year}
            </h2>
            <div className="sehaj-month-nav">
              <button
                type="button"
                onClick={() => handleShiftMonth(-1)}
                aria-label="Previous month"
                className="btn btn-secondary btn-icon btn-sm"
              >
                <IconChevronLeft size={16} />
              </button>
              <button
                type="button"
                onClick={() => handleShiftMonth(1)}
                aria-label="Next month"
                className="btn btn-secondary btn-icon btn-sm"
              >
                <IconChevronRight size={16} />
              </button>
            </div>
          </div>

          <div className="sehaj-week-row" aria-hidden="true">
            {WEEKDAY_LABELS.map((label) => (
              <span key={label} className="sehaj-weekday">
                {label}
              </span>
            ))}
          </div>

          <div className="sehaj-calendar-grid">
            {calendarCells.map((cell) => {
              if (!cell.day) {
                return <div key={cell.key} className="sehaj-day is-empty" />;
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
                    'sehaj-day',
                    count > 0 ? 'has-logs' : '',
                    isSelected ? 'is-selected' : '',
                    isToday ? 'is-today' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                >
                  <span>{cell.day}</span>
                  {count > 0 && <span className="sehaj-day-dot" aria-hidden="true" />}
                </button>
              );
            })}
          </div>

          <div className="sehaj-day-detail">
            <div className="sehaj-day-detail-head">
              <span className="sehaj-day-detail-date">
                {selectedDateKey === todayKey ? 'Today' : selectedDateKey}
              </span>
              <span className="sehaj-day-detail-count">
                {selectedDayAngs.length} {selectedDayAngs.length === 1 ? 'Ang' : 'Angs'}
              </span>
            </div>
            {selectedDayAngs.length === 0 ? (
              <p className="sehaj-empty-text">No Angs recorded on this date.</p>
            ) : (
              <div className="sehaj-ang-list">
                {selectedDayAngs.map((ang) => (
                  <button
                    key={`sel-${ang}`}
                    type="button"
                    onClick={() => openAngInReader(ang)}
                    className="sehaj-ang-link"
                  >
                    Ang {ang}
                  </button>
                ))}
              </div>
            )}
          </div>

          {recentLogDates.length > 0 && (
            <>
              <div className="sehaj-divider" />
              <div>
                <h3 className="sehaj-subsection-title">Recent History</h3>
                <ul className="sehaj-history-list">
                  {recentLogDates.map((dateKey) => {
                    const angs = paathState.dailyLogs[dateKey] || [];
                    return (
                      <li key={dateKey} className="sehaj-history-row">
                        <span className="sehaj-history-date">{dateKey}</span>
                        <span className="sehaj-history-angs">
                          {angs.length} {angs.length === 1 ? 'Ang' : 'Angs'} ·{' '}
                          {angs.slice(0, 6).join(', ')}
                          {angs.length > 6 ? '…' : ''}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </>
          )}
        </section>

        {/* Quiet Footer */}
        <footer className="sehaj-footer">
          <p className="sehaj-footer-note">
            <Link to="/simran" className="sehaj-text-link">
              Waheguru Simran Counter
            </Link>
            <span aria-hidden="true"> · </span>
            <Link to="/faq" className="sehaj-text-link">
              Guide &amp; FAQ
            </Link>
          </p>

          {stats.hasStarted && (
            <button
              type="button"
              onClick={() => setConfirmOpen(true)}
              className="sehaj-reset-link"
            >
              {stats.isCompleted ? <IconRefresh size={14} /> : <IconTrash size={14} />}
              <span>
                {stats.isCompleted
                  ? 'Archive & start new Sehaj Paath'
                  : 'Reset progress'}
              </span>
            </button>
          )}
        </footer>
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
                ? 'Start a new Sehaj Paath?'
                : 'Reset Sehaj Paath progress?'}
            </h2>
            <p className="sehaj-modal-body">
              {stats.isCompleted
                ? 'Your completed Paath will be saved to your history and a fresh 1,430-Ang tracker will start.'
                : 'This clears all completed Angs and daily logs for the current Sehaj Paath.'}
            </p>
            <div className="sehaj-modal-actions">
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setConfirmOpen(false)}
              >
                Cancel
              </button>
              <button
                type="button"
                className={`btn btn-sm ${stats.isCompleted ? 'btn-primary' : 'sehaj-danger-btn'}`}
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
