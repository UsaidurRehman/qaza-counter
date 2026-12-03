import {
    PrayerCountsMap,
    PrayerName,
    QazaAppState,
} from '../types/qaza';

export const PRAYER_LIST: PrayerName[] = [
  'Fajr',
  'Dhuhr',
  'Asr',
  'Maghrib',
  'Isha',
];

export const MOTIVATIONAL_MESSAGES: string[] = [
  'Every single prayer you make up brings you one step closer. Consistency matters most.',
  'Small, steady steps every day build lasting habit and peace of mind.',
  'Focus on today’s target first—progress is built one prayer at a time.',
  'You are moving forward intentionally. Keep going at a steady, sustainable pace.',
];

export function createInitialCounts(initialRemaining = 0): PrayerCountsMap {
  return {
    Fajr: { prayer: 'Fajr', remaining: initialRemaining, completed: 0 },
    Dhuhr: { prayer: 'Dhuhr', remaining: initialRemaining, completed: 0 },
    Asr: { prayer: 'Asr', remaining: initialRemaining, completed: 0 },
    Maghrib: { prayer: 'Maghrib', remaining: initialRemaining, completed: 0 },
    Isha: { prayer: 'Isha', remaining: initialRemaining, completed: 0 },
  };
}

export const DEFAULT_QAZA_STATE: QazaAppState = {
  counts: createInitialCounts(0),
  history: [],
  reminders: {
    masterEnabled: false,
    schedules: [
      {
        id: 'reminder-daily-evening',
        label: 'Daily Qaza Reminder',
        hour: 20,
        minute: 30,
        enabled: true,
      },
    ],
  },
  settings: {
    dailyTarget: 2,
    themeMode: 'light',
    hasCompletedOnboarding: false,
    hasCompletedInitialSetup: false,
  },
};

