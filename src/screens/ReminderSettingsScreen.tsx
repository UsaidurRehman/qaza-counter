import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { AppCard } from '../components/AppCard';
import { NumberStepperInput } from '../components/NumberStepperInput';
import { PrimaryButton } from '../components/PrimaryButton';
import { useQaza } from '../context/QazaContext';
import {
  formatTime12Hour,
  // sendTestNotificationNow,
  syncReminderNotifications,
} from '../services/qazaNotifications';
import { FONT_SIZES, FONT_WEIGHTS, RADII, SPACING } from '../theme/spacing';
import { ReminderPreferences, ReminderSchedule } from '../types/qaza';

type Period = 'AM' | 'PM';

function to12HourParts(hour24: number): { hour12: number; period: Period } {
  const period: Period = hour24 >= 12 ? 'PM' : 'AM';
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  return { hour12, period };
}

function to24Hour(hour12: number, period: Period): number {
  const clamped = Math.min(12, Math.max(1, Math.floor(hour12)));
  if (period === 'AM') {
    return clamped === 12 ? 0 : clamped;
  }
  return clamped === 12 ? 12 : clamped + 12;
}

export function ReminderSettingsScreen() {
  const { state, colors, updateReminders } = useQaza();

  const [draft, setDraft] = useState<ReminderPreferences>(() => ({
    masterEnabled: state.reminders.masterEnabled,
    schedules: state.reminders.schedules.map((item) => ({ ...item })),
  }));
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);

  const toggleMaster = (value: boolean) => {
    setDraft((prev) => ({ ...prev, masterEnabled: value }));
    setStatusMessage(null);
  };

  const toggleScheduleEnabled = (id: string, enabled: boolean) => {
    setDraft((prev) => ({
      ...prev,
      schedules: prev.schedules.map((item) =>
        item.id === id ? { ...item, enabled } : item,
      ),
    }));
  };

  const updateScheduleTime = (id: string, hour: number, minute: number) => {
    setDraft((prev) => ({
      ...prev,
      schedules: prev.schedules.map((item) =>
        item.id === id ? { ...item, hour, minute } : item,
      ),
    }));
  };

  const handleAddSchedule = () => {
    const newItem: ReminderSchedule = {
      id: `reminder-${Date.now()}`,
      label: `Daily Qaza Reminder #${draft.schedules.length + 1}`,
      hour: 21, // 9:00 PM
      minute: 0,
      enabled: true,
    };
    setDraft((prev) => ({
      ...prev,
      schedules: [...prev.schedules, newItem],
    }));
  };

  const handleDeleteSchedule = (id: string) => {
    setDraft((prev) => ({
      ...prev,
      schedules: prev.schedules.filter((item) => item.id !== id),
    }));
  };

  const handleSaveAndSync = async () => {
    setIsSyncing(true);
    updateReminders(draft);
    const result = await syncReminderNotifications(draft);
    setStatusMessage(result.message);
    setIsSyncing(false);
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}
    >
      {/* Master Toggle Card */}
      <AppCard colors={colors} style={styles.masterCard}>
        <View style={styles.masterTextCol}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
            Enable Qaza Reminders
          </Text>
          <Text style={[styles.caption, { color: colors.textSecondary }]}>
            Receive gentle daily nudges at your preferred times
          </Text>
        </View>
        <Switch
          value={draft.masterEnabled}
          onValueChange={toggleMaster}
          trackColor={{ false: colors.border, true: colors.primarySoft }}
          thumbColor={draft.masterEnabled ? colors.primary : colors.textSecondary}
        />
      </AppCard>

      {statusMessage && (
        <AppCard colors={colors} style={styles.statusCard}>
          <Text style={[styles.statusText, { color: colors.primary }]}>
            {statusMessage}
          </Text>
        </AppCard>
      )}

      {/* Reminder Schedules List */}
      {draft.schedules.map((schedule) => {
        const { hour12, period } = to12HourParts(schedule.hour);

        return (
          <AppCard key={schedule.id} colors={colors} style={styles.scheduleCard}>
            <View style={styles.scheduleTopRow}>
              <View>
                <Text style={[styles.scheduleTitle, { color: colors.textPrimary }]}>
                  {schedule.label}
                </Text>
                <Text style={[styles.timeBadge, { color: colors.primary }]}>
                  {formatTime12Hour(schedule.hour, schedule.minute)}
                </Text>
              </View>

              <View style={styles.rightControls}>
                <Switch
                  value={schedule.enabled}
                  onValueChange={(val) => toggleScheduleEnabled(schedule.id, val)}
                  disabled={!draft.masterEnabled}
                  trackColor={{ false: colors.border, true: colors.primarySoft }}
                  thumbColor={schedule.enabled ? colors.primary : colors.textSecondary}
                />
                <Pressable
                  onPress={() => handleDeleteSchedule(schedule.id)}
                  hitSlop={8}
                  style={[styles.iconBtn, { backgroundColor: colors.primarySoft }]}
                >
                  <Ionicons name="trash-outline" size={16} color={colors.danger} />
                </Pressable>
              </View>
            </View>

            <View style={styles.pickerRow}>
              <Text style={[styles.pickerLabel, { color: colors.textSecondary }]}>
                Hour (1–12)
              </Text>
              <NumberStepperInput
                value={hour12}
                min={1}
                max={12}
                onChange={(nextHour12) =>
                  updateScheduleTime(
                    schedule.id,
                    to24Hour(nextHour12, period),
                    schedule.minute,
                  )
                }
                colors={colors}
              />
            </View>

            <View style={styles.pickerRow}>
              <Text style={[styles.pickerLabel, { color: colors.textSecondary }]}>
                Minute (0–59)
              </Text>
              <NumberStepperInput
                value={schedule.minute}
                min={0}
                max={59}
                onChange={(nextMinute) =>
                  updateScheduleTime(schedule.id, schedule.hour, nextMinute)
                }
                colors={colors}
              />
            </View>

            <View style={styles.pickerRow}>
              <Text style={[styles.pickerLabel, { color: colors.textSecondary }]}>
                AM / PM
              </Text>
              <View style={styles.periodGroup}>
                {(['AM', 'PM'] as Period[]).map((option) => {
                  const isActive = period === option;
                  return (
                    <Pressable
                      key={option}
                      onPress={() =>
                        updateScheduleTime(
                          schedule.id,
                          to24Hour(hour12, option),
                          schedule.minute,
                        )
                      }
                      style={[
                        styles.periodBtn,
                        {
                          backgroundColor: isActive
                            ? colors.primary
                            : colors.primarySoft,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.periodText,
                          {
                            color: isActive ? colors.white : colors.primary,
                          },
                        ]}
                      >
                        {option}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          </AppCard>
        );
      })}

      <PrimaryButton
        title="Add Reminder Schedule"
        variant="secondary"
        onPress={handleAddSchedule}
        colors={colors}
      />

      <PrimaryButton
        title={isSyncing ? 'Saving & Syncing...' : 'Save & Sync Reminders'}
        onPress={handleSaveAndSync}
        disabled={isSyncing}
        colors={colors}
      />
      {/* <PrimaryButton
        title="Send Test Notification Now"
        variant="secondary"
        onPress={async () => {
          const res = await sendTestNotificationNow();
          setStatusMessage(res.message);
        }}
        colors={colors}
      /> */}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: SPACING.md, gap: SPACING.md, paddingBottom: SPACING.xl },
  masterCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.md,
  },
  masterTextCol: { flex: 1, gap: 4 },
  sectionTitle: { fontSize: FONT_SIZES.h2, fontWeight: FONT_WEIGHTS.semiBold },
  caption: { fontSize: FONT_SIZES.caption, lineHeight: 18 },
  statusCard: { paddingVertical: SPACING.sm + 2 },
  statusText: { fontSize: FONT_SIZES.caption, fontWeight: FONT_WEIGHTS.semiBold },
  scheduleCard: { gap: SPACING.sm },
  scheduleTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  scheduleTitle: { fontSize: FONT_SIZES.body, fontWeight: FONT_WEIGHTS.semiBold },
  timeBadge: {
    fontSize: FONT_SIZES.h2,
    fontWeight: FONT_WEIGHTS.bold,
    marginTop: 2,
  },
  rightControls: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm },
  iconBtn: {
    width: 34,
    height: 34,
    borderRadius: RADII.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pickerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  pickerLabel: { fontSize: FONT_SIZES.body },
  periodGroup: {
    flexDirection: 'row',
    gap: SPACING.xs,
  },
  periodBtn: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADII.sm,
  },
  periodText: {
    fontSize: FONT_SIZES.body,
    fontWeight: FONT_WEIGHTS.semiBold,
  },
});