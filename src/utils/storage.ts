import {
  PrepAttempt,
  PrepUnit,
  SavedTarget,
  TaskSelectionPref,
  TaskTimerState,
} from '../types/prep';

const KEYS = {
  TARGETS: 'vpt_targets_v1',
  ATTEMPTS: 'vpt_attempts_v1',
  TIMERS: 'vpt_timers_v1',
  TASK_PREFS: 'vpt_task_prefs_v1',
} as const;

export function makeTargetKey(
  taskId: string,
  quantity: number | string,
  unit: PrepUnit
): string {
  const parsed = typeof quantity === 'number' ? quantity : parseFloat(quantity);
  const normalizedQty = Number.isFinite(parsed) && parsed > 0 ? String(parsed) : String(quantity).trim();
  return `${taskId}::${normalizedQty}::${unit}`;
}

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function loadSavedTargets(): Record<string, SavedTarget> {
  if (typeof window === 'undefined') return {};
  return safeParse<Record<string, SavedTarget>>(
    window.localStorage.getItem(KEYS.TARGETS),
    {}
  );
}

export function saveSavedTargets(targets: Record<string, SavedTarget>): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(KEYS.TARGETS, JSON.stringify(targets));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function loadAttempts(): PrepAttempt[] {
  if (typeof window === 'undefined') return [];
  const data = safeParse<PrepAttempt[]>(
    window.localStorage.getItem(KEYS.ATTEMPTS),
    []
  );
  return Array.isArray(data) ? data : [];
}

export function saveAttempts(attempts: PrepAttempt[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(KEYS.ATTEMPTS, JSON.stringify(attempts));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function loadTimers(): Record<string, TaskTimerState> {
  if (typeof window === 'undefined') return {};
  return safeParse<Record<string, TaskTimerState>>(
    window.localStorage.getItem(KEYS.TIMERS),
    {}
  );
}

export function saveTimers(timers: Record<string, TaskTimerState>): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(KEYS.TIMERS, JSON.stringify(timers));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function loadTaskPrefs(): Record<string, TaskSelectionPref> {
  if (typeof window === 'undefined') return {};
  return safeParse<Record<string, TaskSelectionPref>>(
    window.localStorage.getItem(KEYS.TASK_PREFS),
    {}
  );
}

export function saveTaskPrefs(prefs: Record<string, TaskSelectionPref>): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(KEYS.TASK_PREFS, JSON.stringify(prefs));
  } catch {
    // Ignore storage quota errors cleanly
  }
}
