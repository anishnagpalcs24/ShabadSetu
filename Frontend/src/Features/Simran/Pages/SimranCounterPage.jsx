import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { IconCheck } from '../../../Shared/Components/Icons';
import {
  PRESET_GOALS,
  SIMRAN_STORAGE_KEY,
  getLocalDateKey,
  loadSimranState,
  parseGoalValue,
  saveSimranState,
} from '../services/simranStorage';
import { trackEvent } from '../../../Shared/Utils/analytics';
import '../Styles/simran.scss';

const RING_SIZE = 236;
const RING_STROKE = 6;
const RING_RADIUS = (RING_SIZE - RING_STROKE) / 2;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;
const SPARK_ANGLES = [0, 45, 90, 135, 180, 225, 270, 315];

export const SimranCounterPage = () => {
  const [initial] = useState(() => loadSimranState());
  const [counter, setCounter] = useState(initial.state);
  const [customGoalInput, setCustomGoalInput] = useState(() =>
    PRESET_GOALS.includes(initial.state.goal) ? '' : String(initial.state.goal)
  );
  const [isEditingCustomGoal, setIsEditingCustomGoal] = useState(false);
  const [error, setError] = useState(initial.error);
  const [pulseKey, setPulseKey] = useState(0);
  const [burstKey, setBurstKey] = useState(0);
  const [badgePulseKey, setBadgePulseKey] = useState(0);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  const customInputRef = useRef(null);
  const committedGoalRef = useRef(initial.state.goal);
  const skipNextBlurCommitRef = useRef(false);

  // Sync across tabs when localStorage changes
  useEffect(() => {
    const handleStorage = (e) => {
      if (!e.key || e.key === SIMRAN_STORAGE_KEY) {
        const loaded = loadSimranState();
        setCounter(loaded.state);
        committedGoalRef.current = loaded.state.goal;
        setCustomGoalInput(
          PRESET_GOALS.includes(loaded.state.goal) ? '' : String(loaded.state.goal)
        );
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const persistCounter = useCallback((next) => {
    try {
      setError('');
      saveSimranState(next);
      setCounter(next);
    } catch {
      setError('Your counter could not be saved. Please try again.');
    }
  }, []);

  const today = getLocalDateKey();
  const todayCount = counter.date === today ? counter.count : 0;
  const progress = Math.min(100, (todayCount / counter.goal) * 100);
  const goalReached = todayCount >= counter.goal;
  const isCustomGoalSelected =
    isEditingCustomGoal || !PRESET_GOALS.includes(counter.goal);
  const ringOffset = RING_CIRCUMFERENCE * (1 - progress / 100);

  const increment = useCallback(() => {
    setPulseKey((k) => k + 1);
    const localToday = getLocalDateKey();
    const count = counter.date === localToday ? counter.count : 0;
    const nextCount = count + 1;

    const pendingCustom = isEditingCustomGoal ? parseGoalValue(customGoalInput) : null;
    const activeGoal = pendingCustom ?? counter.goal;

    if (isEditingCustomGoal) {
      skipNextBlurCommitRef.current = true;
      customInputRef.current?.blur();
      setIsEditingCustomGoal(false);
      setCustomGoalInput(PRESET_GOALS.includes(activeGoal) ? '' : String(activeGoal));
    }

    committedGoalRef.current = activeGoal;

    if (nextCount >= activeGoal) {
      setBurstKey((k) => k + 1);
      if (count >= activeGoal) {
        setBadgePulseKey((k) => k + 1);
      } else {
        trackEvent('simran_goal_completed', { goal: activeGoal });
      }
    }

    persistCounter({
      ...counter,
      goal: activeGoal,
      date: localToday,
      count: nextCount,
    });
  }, [counter, customGoalInput, isEditingCustomGoal, persistCounter]);

  const selectPresetGoal = (goal) => {
    if (isEditingCustomGoal) {
      skipNextBlurCommitRef.current = true;
      customInputRef.current?.blur();
    }
    setIsEditingCustomGoal(false);
    setCustomGoalInput('');
    if (todayCount >= goal && committedGoalRef.current > todayCount) {
      setBurstKey((k) => k + 1);
    }
    committedGoalRef.current = goal;
    persistCounter({ ...counter, goal });
  };

  const handleCustomGoalChange = (e) => {
    const digitsOnly = e.target.value.replace(/[^0-9]/g, '');
    setCustomGoalInput(digitsOnly);
    const parsed = parseGoalValue(digitsOnly);
    if (parsed !== null) {
      setCounter((prev) => ({ ...prev, goal: parsed }));
    }
  };

  const commitCustomGoal = () => {
    if (skipNextBlurCommitRef.current) {
      skipNextBlurCommitRef.current = false;
      setIsEditingCustomGoal(false);
      return;
    }
    setIsEditingCustomGoal(false);
    const parsed = parseGoalValue(customGoalInput);
    if (parsed === null) {
      const fallbackGoal = committedGoalRef.current;
      setCounter((prev) => ({ ...prev, goal: fallbackGoal }));
      setCustomGoalInput(PRESET_GOALS.includes(fallbackGoal) ? '' : String(fallbackGoal));
      return;
    }
    if (todayCount >= parsed && committedGoalRef.current > todayCount) {
      setBurstKey((k) => k + 1);
    }
    committedGoalRef.current = parsed;
    setCustomGoalInput(PRESET_GOALS.includes(parsed) ? '' : String(parsed));
    persistCounter({ ...counter, goal: parsed });
  };

  const handleConfirmReset = () => {
    persistCounter({ ...counter, date: getLocalDateKey(), count: 0 });
    setConfirmResetOpen(false);
  };

  // Optional desktop keyboard convenience: press Space when focus is not on an input/button
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (confirmResetOpen || e.repeat) return;
      const tag = e.target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'button' || tag === 'a') {
        return;
      }
      if (e.code === 'Space') {
        e.preventDefault();
        increment();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [confirmResetOpen, increment]);

  return (
    <div className="simran-page">
      <div className="container simran-container">
        <section className="simran-card" aria-labelledby="simran-heading">
          <div className="simran-eyebrow-pill">
            <span className="simran-eyebrow">WAHEGURU SIMRAN</span>
          </div>

          <h1 id="simran-heading" className="simran-title">
            Pause and remember
          </h1>
          <p className="simran-subtitle">
            Tap once after each repetition. Your count is saved on this device
            and starts fresh each local day.
          </p>

          <div className="simran-ring-stage">
            {/* Celebration halo pulse rings on goal completion */}
            {burstKey > 0 && (
              <div key={`burst-${burstKey}`} className="simran-burst-layer" aria-hidden="true">
                <span className="simran-celebration-halo halo-1" />
                <span className="simran-celebration-halo halo-2" />
                {SPARK_ANGLES.map((deg, idx) => (
                  <span
                    key={deg}
                    className={`simran-spark-dot ${idx % 2 === 0 ? 'is-gold' : 'is-green'}`}
                    style={{ '--spark-angle': `${deg}deg` }}
                  />
                ))}
              </div>
            )}

            <div
              key={pulseKey > 0 ? `ring-${pulseKey}` : 'ring-init'}
              className={`simran-ring-container ${pulseKey > 0 ? 'is-pulsing' : ''}`}
            >
              <svg
                width={RING_SIZE}
                height={RING_SIZE}
                viewBox={`0 0 ${RING_SIZE} ${RING_SIZE}`}
                className="simran-ring-svg"
                aria-hidden="true"
              >
                <circle
                  cx={RING_SIZE / 2}
                  cy={RING_SIZE / 2}
                  r={RING_RADIUS}
                  className="simran-ring-track"
                  strokeWidth={RING_STROKE}
                  fill="none"
                />
                <circle
                  cx={RING_SIZE / 2}
                  cy={RING_SIZE / 2}
                  r={RING_RADIUS}
                  className={`simran-ring-progress ${goalReached ? 'is-complete' : ''}`}
                  strokeWidth={RING_STROKE}
                  strokeDasharray={`${RING_CIRCUMFERENCE} ${RING_CIRCUMFERENCE}`}
                  strokeDashoffset={ringOffset}
                  strokeLinecap="round"
                  fill="none"
                  transform={`rotate(-90 ${RING_SIZE / 2} ${RING_SIZE / 2})`}
                />
              </svg>

              <button
                type="button"
                onClick={increment}
                aria-label="Tap counter circle for Waheguru repetition"
                className={`simran-counter-circle ${goalReached ? 'is-complete' : ''}`}
              >
                <span className="simran-mantra gurbani-text" lang="pa">
                  ਵਾਹਿਗੁਰੂ
                </span>
                <span className="simran-count">{todayCount}</span>
                <span className="simran-count-label">repetitions today</span>
              </button>
            </div>
          </div>

          {goalReached && (
            <div
              key={badgePulseKey > 0 ? `badge-${badgePulseKey}` : 'badge-init'}
              className="simran-goal-banner"
              role="status"
            >
              <IconCheck size={15} />
              <span>Daily Goal Complete · ਸਤਿਨਾਮੁ ਵਾਹਿਗੁਰੂ</span>
            </div>
          )}

          <div className={`simran-goal-panel ${goalReached ? 'is-complete' : ''}`}>
            <div className="simran-goal-header">
              <span className="simran-goal-label">TODAY&apos;S GOAL</span>
              <span className={`simran-goal-value ${goalReached ? 'is-complete' : ''}`}>
                {todayCount} / {counter.goal}
                {goalReached ? ' · Complete' : ''}
              </span>
            </div>

            <div
              className="simran-track"
              role="progressbar"
              aria-valuenow={Math.round(progress)}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Daily Simran goal progress"
            >
              <div
                className={`simran-fill ${goalReached ? 'is-complete' : ''}`}
                style={{ width: `${progress}%` }}
              />
            </div>

            <div className="simran-goal-options" role="radiogroup" aria-label="Daily Simran goal presets">
              {PRESET_GOALS.map((goal) => {
                const selected = !isEditingCustomGoal && counter.goal === goal;
                return (
                  <button
                    key={goal}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => selectPresetGoal(goal)}
                    className={`simran-goal-option ${selected ? 'is-selected' : ''}`}
                  >
                    {goal}
                  </button>
                );
              })}

              <input
                ref={customInputRef}
                type="text"
                inputMode="numeric"
                maxLength={5}
                value={customGoalInput}
                placeholder="Custom"
                aria-label="Custom daily Simran goal"
                onFocus={() => setIsEditingCustomGoal(true)}
                onBlur={commitCustomGoal}
                onChange={handleCustomGoalChange}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.currentTarget.blur();
                    commitCustomGoal();
                  }
                }}
                className={`simran-goal-option simran-custom-input ${
                  isCustomGoalSelected ? 'is-selected' : ''
                }`}
              />
            </div>
          </div>

          <button
            type="button"
            onClick={increment}
            aria-label="Count one Waheguru repetition"
            className="simran-count-btn"
          >
            Count Waheguru
          </button>

          <button
            type="button"
            onClick={() => setConfirmResetOpen(true)}
            disabled={todayCount === 0}
            className="simran-reset-btn"
          >
            Reset today&apos;s count
          </button>
        </section>

        {error && (
          <p role="alert" className="simran-error">
            {error}
          </p>
        )}

        <p className="simran-footer-note">
          Tip: Press <strong>Space</strong> on desktop to count. Explore{' '}
          <Link to="/progress" className="simran-inline-link">
            Sehaj Paath Tracker
          </Link>{' '}
          or{' '}
          <Link to="/nitnem" className="simran-inline-link">
            Daily Nitnem
          </Link>
          .
        </p>
      </div>

      {/* Confirmation Modal */}
      {confirmResetOpen && (
        <div
          className="simran-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="simran-reset-title"
          onClick={() => setConfirmResetOpen(false)}
        >
          <div className="simran-modal-card" onClick={(e) => e.stopPropagation()}>
            <h2 id="simran-reset-title" className="simran-modal-title">
              Reset today&apos;s count?
            </h2>
            <p className="simran-modal-body">
              This clears today&apos;s Waheguru Simran count and cannot be undone.
            </p>
            <div className="simran-modal-actions">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setConfirmResetOpen(false)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn simran-danger-btn"
                onClick={handleConfirmReset}
              >
                Reset
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SimranCounterPage;
