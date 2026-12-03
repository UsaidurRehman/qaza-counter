export type PrayerName = 'Fajr' | 'Dhuhr' | 'Asr' | 'Maghrib' | 'Isha';

export type ThemeMode = 'light' | 'dark';

export interface PrayerCounterItem {
  prayer: PrayerName;
  remaining: number;
  completed: number;
}

export type PrayerCountsMap = Record<PrayerName, PrayerCounterItem>;

export interface PrayerLogEntry {
  id: string;
  prayer: PrayerName;
  completedAt: string; // ISO 8601 timestamp string, e.g. "2026-12-02T14:30:00.000Z"
  count: number; // Usually 1, supports batch logging if user logs multiple at once
}

export interface ReminderSchedule {
  id: string;
  label: string;
  hour: number; // 0-23
  minute: number; // 0-59
  enabled: boolean;
  prayer?: PrayerName; // Optional: tie reminder to a specific prayer or general daily Qaza
}

export interface ReminderPreferences {
  masterEnabled: boolean;
  schedules: ReminderSchedule[];
}

export interface AppSettings {
  dailyTarget: number;
  themeMode: ThemeMode;
  hasCompletedOnboarding: boolean;
  hasCompletedInitialSetup: boolean;
}

export interface QazaAppState {
  counts: PrayerCountsMap;
  history: PrayerLogEntry[];
  reminders: ReminderPreferences;
  settings: AppSettings;
}