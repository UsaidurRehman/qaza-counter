import Constants from 'expo-constants';
import * as Notifications from 'expo-notifications';
import { ReminderPreferences, ReminderSchedule } from '../types/qaza';
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export function isRunningInExpoGo(): boolean {
  return Constants.appOwnership === 'expo';
}

export async function requestNotificationPermission(): Promise<{
  granted: boolean;
  reason?: string;
}> {
  try {
    const existing = await Notifications.getPermissionsAsync();
    if (existing.granted || existing.status === 'granted') {
      return { granted: true };
    }

    const requested = await Notifications.requestPermissionsAsync({
      ios: {
        allowAlert: true,
        allowBadge: true,
        allowSound: true,
      },
    });

    if (requested.granted || requested.status === 'granted') {
      return { granted: true };
    }

    return {
      granted: false,
      reason: `OS permission status: "${requested.status}"`,
    };
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    return {
      granted: false,
      reason: msg,
    };
  }
}

export function formatTime12Hour(hour: number, minute: number): string {
  const safeHour = Math.min(23, Math.max(0, Math.floor(hour)));
  const safeMinute = Math.min(59, Math.max(0, Math.floor(minute)));
  const period = safeHour >= 12 ? 'PM' : 'AM';
  const hour12 = safeHour % 12 === 0 ? 12 : safeHour % 12;
  const paddedMinute = String(safeMinute).padStart(2, '0');
  return `${hour12}:${paddedMinute} ${period}`;
}

// export async function sendTestNotificationNow(): Promise<{
//   ok: boolean;
//   message: string;
// }> {
//   const perm = await requestNotificationPermission();
//   if (!perm.granted) {
//     return {
//       ok: false,
//       message: `Cannot send test notification (${perm.reason ?? 'permission denied'}).`,
//     };
//   }

//   try {
//     await Notifications.scheduleNotificationAsync({
//       content: {
//         title: 'Qaza Counter Test',
//         body: 'Local notifications are working on your device!',
//         sound: true,
//       },
//       trigger: null,
//     });
//     return {
//       ok: true,
//       message: 'Test notification sent! Check your notification shade.',
//     };
//   } catch (error) {
//     const msg = error instanceof Error ? error.message : String(error);
//     return {
//       ok: false,
//       message: `Notification trigger failed: ${msg}`,
//     };
//   }
// }

export async function syncReminderNotifications(
  preferences: ReminderPreferences,
): Promise<{ ok: boolean; message: string }> {
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();

    if (!preferences.masterEnabled) {
      return {
        ok: true,
        message: 'All Qaza reminders paused and scheduled notifications cleared.',
      };
    }

    const activeSchedules: ReminderSchedule[] = preferences.schedules.filter(
      (item) => item.enabled,
    );

    if (activeSchedules.length === 0) {
      return {
        ok: true,
        message: 'Master reminders enabled, but no individual schedule is active.',
      };
    }

    const perm = await requestNotificationPermission();
    if (!perm.granted) {
      const expoGoNote = isRunningInExpoGo()
        ? ' (Note: Expo Go on newer Android SDKs restricts expo-notifications; build an APK / Dev Build to enable system alarms.)'
        : '';
      return {
        ok: false,
        message: `Saved schedules, but permission failed (${perm.reason ?? 'not granted'}).${expoGoNote}`,
      };
    }

    for (const schedule of activeSchedules) {
      const bodyText = schedule.prayer
        ? `Time to log or complete your ${schedule.prayer} Qaza prayer.`
        : 'A gentle reminder to complete your daily Qaza prayer target.';

      await Notifications.scheduleNotificationAsync({
        content: {
          title: schedule.label || 'Qaza Prayer Reminder',
          body: bodyText,
          sound: true,
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DAILY,
          hour: schedule.hour,
          minute: schedule.minute,
        },
      });
    }

    return {
      ok: true,
      message: `Synced ${activeSchedules.length} daily reminder${activeSchedules.length === 1 ? '' : 's'}.`,
    };
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    return {
      ok: false,
      message: `Saved schedule settings, but scheduling returned: ${msg}`,
    };
  }
}