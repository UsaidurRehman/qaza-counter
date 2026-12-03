import { PRAYER_LIST } from '../constants/qazaDefaults';
import { PrayerCountsMap, PrayerLogEntry } from '../types/qaza';

export function getTotalRemaining(counts: PrayerCountsMap): number {
  let total = 0;
  for (const prayer of PRAYER_LIST) {
    total += counts[prayer].remaining;
  }
  return total;
}

export function getTotalCompleted(counts: PrayerCountsMap): number {
  let total = 0;
  for (const prayer of PRAYER_LIST) {
    total += counts[prayer].completed;
  }
  return total;
}

export function getOverallProgress(counts: PrayerCountsMap): number {
  const remaining = getTotalRemaining(counts);
  const completed = getTotalCompleted(counts);
  const total = remaining + completed;
  if (total === 0) {
    return 0;
  }
  return Math.round((completed / total) * 100);
}

export function toLocalDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getTodayCompletedCount(history: PrayerLogEntry[]): number {
  const todayKey = toLocalDateKey(new Date());
  let total = 0;

  for (const entry of history) {
    const entryKey = toLocalDateKey(new Date(entry.completedAt));
    if (entryKey === todayKey) {
      total += entry.count;
    }
  }

  return total;
}

export function getCurrentStreak(history: PrayerLogEntry[]): number {
  if (history.length === 0) {
    return 0;
  }

  const activeDays = new Set<string>();
  for (const entry of history) {
    if (entry.count > 0) {
      activeDays.add(toLocalDateKey(new Date(entry.completedAt)));
    }
  }

  const cursor = new Date();
  const todayKey = toLocalDateKey(cursor);

  // If user hasn't logged today yet, check if streak is still alive from yesterday
  if (!activeDays.has(todayKey)) {
    cursor.setDate(cursor.getDate() - 1);
    if (!activeDays.has(toLocalDateKey(cursor))) {
      return 0;
    }
  }

  let streak = 0;
  while (activeDays.has(toLocalDateKey(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }

  return streak;
}