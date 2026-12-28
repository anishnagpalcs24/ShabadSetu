export const SIMRAN_STORAGE_KEY = 'shabadsetu_simran_counter';
export const PRESET_GOALS = [13, 130, 1300];
export const MAX_CUSTOM_GOAL = 99999;

export function getLocalDateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function parseGoalValue(value) {
  const numeric = typeof value === 'number' ? value : Number(String(value).trim());
  if (!Number.isInteger(numeric) || numeric < 1 || numeric > MAX_CUSTOM_GOAL) {
    return null;
  }
  return numeric;
}

export function getDefaultSimranState() {
  return {
    date: getLocalDateKey(),
    count: 0,
    goal: PRESET_GOALS[0],
  };
}

export function loadSimranState() {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return { state: getDefaultSimranState(), error: '' };
    }
    const saved = window.localStorage.getItem(SIMRAN_STORAGE_KEY);
    if (!saved) {
      return { state: getDefaultSimranState(), error: '' };
    }
    const parsed = JSON.parse(saved);
    const validGoal = parseGoalValue(parsed?.goal);
    if (
      !parsed ||
      !Number.isInteger(parsed.count) ||
      parsed.count < 0 ||
      validGoal === null
    ) {
      return { state: getDefaultSimranState(), error: 'Your counter could not be loaded.' };
    }
    const today = getLocalDateKey();
    const next = {
      date: today,
      count: parsed.date === today ? parsed.count : 0,
      goal: validGoal,
    };
    if (parsed.date !== today) {
      window.localStorage.setItem(SIMRAN_STORAGE_KEY, JSON.stringify(next));
    }
    return { state: next, error: '' };
  } catch {
    return { state: getDefaultSimranState(), error: 'Your counter could not be loaded.' };
  }
}

export function saveSimranState(next) {
  if (typeof window === 'undefined' || !window.localStorage) {
    return false;
  }
  window.localStorage.setItem(SIMRAN_STORAGE_KEY, JSON.stringify(next));
  return true;
}
