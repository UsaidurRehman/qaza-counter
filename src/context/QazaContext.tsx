import React, {
    createContext,
    useContext,
    useEffect,
    useMemo,
    useRef,
    useState,
} from 'react';
import { DEFAULT_QAZA_STATE, PRAYER_LIST } from '../constants/qazaDefaults';
import {
    clearQazaState,
    loadQazaState,
    parseBackupJson,
    saveQazaState,
    serializeBackup,
} from '../services/qazaStorage';
import { AppThemeColors, THEME_COLORS } from '../theme/colors';
import {
    PrayerCountsMap,
    PrayerLogEntry,
    PrayerName,
    QazaAppState,
    ReminderPreferences,
} from '../types/qaza';

interface QazaContextValue {
  state: QazaAppState;
  isLoading: boolean;
  colors: AppThemeColors;
  completeOnboarding: () => void;
  setInitialPrayerCounts: (remainingByPrayer: Record<PrayerName, number>) => void;
  updateSinglePrayerRemaining: (prayer: PrayerName, newRemaining: number) => void;
  markPrayerCompleted: (prayer: PrayerName, count?: number) => void;
  undoLastPrayerEntry: (prayer?: PrayerName) => boolean;
  deleteHistoryEntry: (entryId: string) => void;
  setDailyTarget: (target: number) => void;
  toggleTheme: () => void;
  updateReminders: (reminders: ReminderPreferences) => void;
  resetAllData: () => Promise<void>;
  exportBackup: () => string;
  importBackup: (rawJson: string) => boolean;
}

const QazaContext = createContext<QazaContextValue | undefined>(undefined);

export function QazaProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<QazaAppState>(DEFAULT_QAZA_STATE);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const hasHydrated = useRef<boolean>(false);

  // 1. Load saved state from AsyncStorage on app launch
  useEffect(() => {
    let isMounted = true;

    async function hydrate() {
      const loaded = await loadQazaState();
      if (isMounted) {
        setState(loaded);
        hasHydrated.current = true;
        setIsLoading(false);
      }
    }

    hydrate();
    return () => {
      isMounted = false;
    };
  }, []);

  // 2. Auto-save whenever state changes AFTER initial load completes
  useEffect(() => {
    if (!hasHydrated.current) {
      return;
    }
    saveQazaState(state);
  }, [state]);

  const colors = useMemo(
    () => THEME_COLORS[state.settings.themeMode],
    [state.settings.themeMode],
  );

  const completeOnboarding = () => {
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        hasCompletedOnboarding: true,
      },
    }));
  };

  const setInitialPrayerCounts = (remainingByPrayer: Record<PrayerName, number>) => {
    setState((prev) => {
      const updatedCounts: PrayerCountsMap = { ...prev.counts };
      for (const prayer of PRAYER_LIST) {
        const cleanRemaining = Math.max(0, Math.floor(remainingByPrayer[prayer] ?? 0));
        updatedCounts[prayer] = {
          prayer,
          remaining: cleanRemaining,
          completed: prev.counts[prayer].completed,
        };
      }
      return {
        ...prev,
        counts: updatedCounts,
        settings: {
          ...prev.settings,
          hasCompletedOnboarding: true,
          hasCompletedInitialSetup: true,
        },
      };
    });
  };

  const updateSinglePrayerRemaining = (prayer: PrayerName, newRemaining: number) => {
    const cleanRemaining = Math.max(0, Math.floor(newRemaining));
    setState((prev) => ({
      ...prev,
      counts: {
        ...prev.counts,
        [prayer]: {
          ...prev.counts[prayer],
          remaining: cleanRemaining,
        },
      },
    }));
  };

  const markPrayerCompleted = (prayer: PrayerName, count = 1) => {
    const step = Math.max(1, Math.floor(count));

    setState((prev) => {
      const current = prev.counts[prayer];
      const actualCompleted = current.remaining > 0 ? Math.min(step, current.remaining) : step;
      const nextRemaining = Math.max(0, current.remaining - actualCompleted);
      const nextCompleted = current.completed + actualCompleted;

      const newEntry: PrayerLogEntry = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        prayer,
        completedAt: new Date().toISOString(),
        count: actualCompleted,
      };

      return {
        ...prev,
        counts: {
          ...prev.counts,
          [prayer]: {
            prayer,
            remaining: nextRemaining,
            completed: nextCompleted,
          },
        },
        history: [newEntry, ...prev.history],
      };
    });
  };

  const undoLastPrayerEntry = (prayer?: PrayerName): boolean => {
    const targetEntry = prayer
      ? state.history.find((item) => item.prayer === prayer)
      : state.history[0];

    if (!targetEntry) {
      return false;
    }

    setState((prev) => {
      const current = prev.counts[targetEntry.prayer];
      return {
        ...prev,
        counts: {
          ...prev.counts,
          [targetEntry.prayer]: {
            prayer: targetEntry.prayer,
            remaining: current.remaining + targetEntry.count,
            completed: Math.max(0, current.completed - targetEntry.count),
          },
        },
        history: prev.history.filter((item) => item.id !== targetEntry.id),
      };
    });

    return true;
  };

  const deleteHistoryEntry = (entryId: string) => {
    setState((prev) => {
      const entry = prev.history.find((item) => item.id === entryId);
      if (!entry) {
        return prev;
      }

      const current = prev.counts[entry.prayer];
      return {
        ...prev,
        counts: {
          ...prev.counts,
          [entry.prayer]: {
            prayer: entry.prayer,
            remaining: current.remaining + entry.count,
            completed: Math.max(0, current.completed - entry.count),
          },
        },
        history: prev.history.filter((item) => item.id !== entryId),
      };
    });
  };

  const setDailyTarget = (target: number) => {
    const cleanTarget = Math.min(50, Math.max(1, Math.floor(target)));
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        dailyTarget: cleanTarget,
      },
    }));
  };

  const toggleTheme = () => {
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        themeMode: prev.settings.themeMode === 'light' ? 'dark' : 'light',
      },
    }));
  };

  const updateReminders = (reminders: ReminderPreferences) => {
    setState((prev) => ({
      ...prev,
      reminders,
    }));
  };

  const resetAllData = async () => {
    await clearQazaState();
    setState({
      ...DEFAULT_QAZA_STATE,
      settings: {
        ...DEFAULT_QAZA_STATE.settings,
        hasCompletedOnboarding: true,
        hasCompletedInitialSetup: false,
      },
    });
  };

  const exportBackup = () => serializeBackup(state);

  const importBackup = (rawJson: string): boolean => {
    const restored = parseBackupJson(rawJson);
    if (!restored) {
      return false;
    }
    setState(restored);
    return true;
  };

  return (
    <QazaContext.Provider
      value={{
        state,
        isLoading,
        colors,
        completeOnboarding,
        setInitialPrayerCounts,
        updateSinglePrayerRemaining,
        markPrayerCompleted,
        undoLastPrayerEntry,
        deleteHistoryEntry,
        setDailyTarget,
        toggleTheme,
        updateReminders,
        resetAllData,
        exportBackup,
        importBackup,
      }}
    >
      {children}
    </QazaContext.Provider>
  );
}

export function useQaza(): QazaContextValue {
  const ctx = useContext(QazaContext);
  if (!ctx) {
    throw new Error('useQaza must be used inside a QazaProvider');
  }
  return ctx;
}