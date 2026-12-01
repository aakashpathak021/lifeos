import type { LifeOSState } from '../types/lifeos';

export const LIFEOS_STORAGE_KEY = 'lifeos.state.v1';
export const LIFEOS_SCHEMA_VERSION = 1;

export function normalizeLifeOSState(
  rawObj: Partial<LifeOSState>,
  fallback: () => LifeOSState,
): LifeOSState {
  const base = fallback();
  return {
    ...base,
    ...rawObj,
    schemaVersion: LIFEOS_SCHEMA_VERSION,
    user: {
      ...base.user,
      ...(rawObj.user ?? {}),
      preferences: {
        ...base.user.preferences,
        ...(rawObj.user?.preferences ?? {}),
        pomodoro: {
          ...base.user.preferences.pomodoro,
          ...(rawObj.user?.preferences?.pomodoro ?? {}),
        },
      },
    },
    progress: {
      ...base.progress,
      ...(rawObj.progress ?? {}),
    },
    examDeadlines: Array.isArray(rawObj.examDeadlines) ? rawObj.examDeadlines : [],
  };
}

export function loadLifeOSState(fallback: () => LifeOSState): LifeOSState {
  try {
    const raw = window.localStorage.getItem(LIFEOS_STORAGE_KEY);
    if (!raw) return fallback();
    const parsed = JSON.parse(raw) as Partial<LifeOSState>;
    if (
      !parsed ||
      typeof parsed !== 'object' ||
      parsed.schemaVersion !== LIFEOS_SCHEMA_VERSION ||
      !parsed.user
    ) {
      return fallback();
    }
    return normalizeLifeOSState(parsed, fallback);
  } catch {
    return fallback();
  }
}

export function saveLifeOSState(state: LifeOSState): void {
  try {
    window.localStorage.setItem(LIFEOS_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function exportLifeOSState(state: LifeOSState): string {
  return JSON.stringify(state, null, 2);
}
