import AsyncStorage from '@react-native-async-storage/async-storage';
import { DEFAULT_QAZA_STATE, PRAYER_LIST } from '../constants/qazaDefaults';
import { QazaAppState } from '../types/qaza';

const STORAGE_KEY = '@qaza_counter_state_v1';

function mergeWithDefaults(parsed: Partial<QazaAppState>): QazaAppState {
  const mergedCounts = { ...DEFAULT_QAZA_STATE.counts };

  if (parsed.counts) {
    for (const prayer of PRAYER_LIST) {
      const item = parsed.counts[prayer];
      if (item) {
        mergedCounts[prayer] = {
          prayer,
          remaining: Math.max(0, Number(item.remaining) || 0),
          completed: Math.max(0, Number(item.completed) || 0),
        };
      }
    }
  }

  return {
    counts: mergedCounts,
    history: Array.isArray(parsed.history) ? parsed.history : [],
    reminders: {
      masterEnabled:
        parsed.reminders?.masterEnabled ??
        DEFAULT_QAZA_STATE.reminders.masterEnabled,
      schedules: Array.isArray(parsed.reminders?.schedules)
        ? parsed.reminders.schedules
        : DEFAULT_QAZA_STATE.reminders.schedules,
    },
    settings: {
      ...DEFAULT_QAZA_STATE.settings,
      ...(parsed.settings ?? {}),
    },
  };
}

export async function loadQazaState(): Promise<QazaAppState> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return DEFAULT_QAZA_STATE;
    }
    const parsed = JSON.parse(raw) as Partial<QazaAppState>;
    return mergeWithDefaults(parsed);
  } catch (error) {
    console.error('Failed to load Qaza state:', error);
    return DEFAULT_QAZA_STATE;
  }
}

export async function saveQazaState(state: QazaAppState): Promise<void> {
  try {
    const serialized = JSON.stringify(state);
    await AsyncStorage.setItem(STORAGE_KEY, serialized);
  } catch (error) {
    console.error('Failed to save Qaza state:', error);
  }
}

export async function clearQazaState(): Promise<void> {
  try {
    await AsyncStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    console.error('Failed to clear Qaza state:', error);
  }
}

export function serializeBackup(state: QazaAppState): string {
  return JSON.stringify(state, null, 2);
}

export function parseBackupJson(rawJson: string): QazaAppState | null {
  try {
    const parsed = JSON.parse(rawJson) as Partial<QazaAppState>;
    if (!parsed || typeof parsed !== 'object' || !parsed.counts) {
      return null;
    }
    return mergeWithDefaults(parsed);
  } catch {
    return null;
  }
}