import { STORAGE_KEY, createSeedState } from '../data/demo';
import type { AppState } from '../types';

export function loadState(): AppState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createSeedState();
    const parsed = JSON.parse(raw) as Partial<AppState> | null;
    if (
      parsed &&
      parsed.version === 1 &&
      Array.isArray(parsed.reports) &&
      Array.isArray(parsed.alerts)
    ) {
      return { version: 1, reports: parsed.reports, alerts: parsed.alerts };
    }
  } catch {
    // Storage can be unavailable or hold invalid data. Fall back to the demo seed.
  }
  return createSeedState();
}

export function saveState(state: AppState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // The app still works in memory when browser storage is unavailable.
  }
}

export function makeId(prefix: string): string {
  const randomPart =
    typeof crypto !== 'undefined' && 'randomUUID' in crypto
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  return `${prefix}-${randomPart}`;
}
