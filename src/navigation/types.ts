import { PrayerName } from '../types/qaza';

export type MainTabParamList = {
  Dashboard: undefined;
  PrayerHistory: undefined;
  Statistics: undefined;
  AppSettings: undefined;
};

export type RootStackParamList = {
  Splash: undefined;
  Onboarding: undefined;
  InitialSetup: { isEditing?: boolean } | undefined;
  MainTabs: undefined;
  PrayerDetail: { prayer: PrayerName };
  ReminderSettings: undefined;
};