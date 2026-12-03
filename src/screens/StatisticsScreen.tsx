import { Ionicons } from '@expo/vector-icons';
import { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { AppCard } from '../components/AppCard';
import { ProgressBar } from '../components/ProgressBar';
import { PRAYER_LIST } from '../constants/qazaDefaults';
import { useQaza } from '../context/QazaContext';
import { FONT_SIZES, FONT_WEIGHTS, RADII, SPACING } from '../theme/spacing';
import {
  getCurrentStreak,
  getOverallProgress,
  getTotalCompleted,
  getTotalRemaining,
  toLocalDateKey,
} from '../utils/qazaCalculations';

interface DaySummary {
  key: string;
  dayLabel: string;
  count: number;
}

export function StatisticsScreen() {
  const { state, colors } = useQaza();

  const totalRemaining = useMemo(
    () => getTotalRemaining(state.counts),
    [state.counts],
  );
  const totalCompleted = useMemo(
    () => getTotalCompleted(state.counts),
    [state.counts],
  );
  const overallProgress = useMemo(
    () => getOverallProgress(state.counts),
    [state.counts],
  );
  const streak = useMemo(
    () => getCurrentStreak(state.history),
    [state.history],
  );

  const dailyTarget = state.settings.dailyTarget;
  const estimatedDaysLeft =
    totalRemaining === 0
      ? 0
      : dailyTarget > 0
        ? Math.ceil(totalRemaining / dailyTarget)
        : 0;

  // Build last 7 calendar days activity summary
  const last7Days: DaySummary[] = useMemo(() => {
    const countsByDay: Record<string, number> = {};
    for (const entry of state.history) {
      const key = toLocalDateKey(new Date(entry.completedAt));
      countsByDay[key] = (countsByDay[key] ?? 0) + entry.count;
    }

    const days: DaySummary[] = [];
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    for (let offset = 6; offset >= 0; offset -= 1) {
      const date = new Date();
      date.setDate(date.getDate() - offset);
      const key = toLocalDateKey(date);
      days.push({
        key,
        dayLabel: offset === 0 ? 'Today' : dayNames[date.getDay()],
        count: countsByDay[key] ?? 0,
      });
    }

    return days;
  }, [state.history]);

  const maxDailyCount = useMemo(
    () => Math.max(dailyTarget, ...last7Days.map((d) => d.count), 1),
    [last7Days, dailyTarget],
  );

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}
    >
      {/* Overall Progress Hero Card */}
      <AppCard colors={colors} style={styles.card}>
        <View style={styles.rowBetween}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
            Overall Completion
          </Text>
          <Text style={[styles.percentText, { color: colors.primary }]}>
            {overallProgress}%
          </Text>
        </View>
        <ProgressBar progress={overallProgress} height={12} colors={colors} />
        <Text style={[styles.caption, { color: colors.textSecondary }]}>
          {totalCompleted.toLocaleString()} completed out of{' '}
          {(totalCompleted + totalRemaining).toLocaleString()} total tracked prayers
        </Text>
      </AppCard>

      {/* 2x2 Key Metrics Grid */}
      <View style={styles.grid}>
        <AppCard colors={colors} style={styles.gridItem}>
          <Ionicons name="checkmark-circle-outline" size={20} color={colors.primary} />
          <Text style={[styles.metricValue, { color: colors.textPrimary }]}>
            {totalCompleted.toLocaleString()}
          </Text>
          <Text style={[styles.metricLabel, { color: colors.textSecondary }]}>
            Total Completed
          </Text>
        </AppCard>

        <AppCard colors={colors} style={styles.gridItem}>
          <Ionicons name="hourglass-outline" size={20} color={colors.accent} />
          <Text style={[styles.metricValue, { color: colors.textPrimary }]}>
            {totalRemaining.toLocaleString()}
          </Text>
          <Text style={[styles.metricLabel, { color: colors.textSecondary }]}>
            Remaining
          </Text>
        </AppCard>

        <AppCard colors={colors} style={styles.gridItem}>
          <Ionicons name="flame-outline" size={20} color={colors.accent} />
          <Text style={[styles.metricValue, { color: colors.textPrimary }]}>
            {streak} {streak === 1 ? 'Day' : 'Days'}
          </Text>
          <Text style={[styles.metricLabel, { color: colors.textSecondary }]}>
            Current Streak
          </Text>
        </AppCard>

        <AppCard colors={colors} style={styles.gridItem}>
          <Ionicons name="calendar-outline" size={20} color={colors.primary} />
          <Text style={[styles.metricValue, { color: colors.textPrimary }]}>
            {estimatedDaysLeft === 0 ? 'Done' : `${estimatedDaysLeft}d`}
          </Text>
          <Text style={[styles.metricLabel, { color: colors.textSecondary }]}>
            Est. at {dailyTarget}/day
          </Text>
        </AppCard>
      </View>

      {/* Last 7 Days Bar Chart */}
      <AppCard colors={colors} style={styles.card}>
        <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
          Last 7 Days Activity
        </Text>
        <View style={styles.chartRow}>
          {last7Days.map((day) => {
            const barHeightPercent = Math.round((day.count / maxDailyCount) * 100);
            return (
              <View key={day.key} style={styles.barColumn}>
                <Text style={[styles.barValue, { color: colors.textSecondary }]}>
                  {day.count}
                </Text>
                <View
                  style={[
                    styles.barTrack,
                    { backgroundColor: colors.primarySoft },
                  ]}
                >
                  <View
                    style={[
                      styles.barFill,
                      {
                        height: `${Math.max(day.count > 0 ? 10 : 0, barHeightPercent)}%`,
                        backgroundColor:
                          day.count >= dailyTarget ? colors.accent : colors.primary,
                      },
                    ]}
                  />
                </View>
                <Text style={[styles.barLabel, { color: colors.textSecondary }]}>
                  {day.dayLabel}
                </Text>
              </View>
            );
          })}
        </View>
      </AppCard>

      {/* Per-Prayer Breakdown */}
      <AppCard colors={colors} style={styles.card}>
        <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
          Progress by Prayer
        </Text>
        {PRAYER_LIST.map((prayer) => {
          const item = state.counts[prayer];
          const total = item.completed + item.remaining;
          const pct = total > 0 ? Math.round((item.completed / total) * 100) : 0;

          return (
            <View key={prayer} style={styles.prayerRow}>
              <View style={styles.rowBetween}>
                <Text style={[styles.prayerName, { color: colors.textPrimary }]}>
                  {prayer}
                </Text>
                <Text style={[styles.caption, { color: colors.textSecondary }]}>
                  {item.completed} done / {item.remaining} left ({pct}%)
                </Text>
              </View>
              <ProgressBar progress={pct} height={8} colors={colors} />
            </View>
          );
        })}
      </AppCard>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: SPACING.md, gap: SPACING.md, paddingBottom: SPACING.xl },
  card: { gap: SPACING.sm },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: { fontSize: FONT_SIZES.h2, fontWeight: FONT_WEIGHTS.semiBold },
  percentText: { fontSize: FONT_SIZES.h2, fontWeight: FONT_WEIGHTS.bold },
  caption: { fontSize: FONT_SIZES.caption },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  gridItem: {
    width: '48.5%',
    gap: 4,
  },
  metricValue: { fontSize: FONT_SIZES.h1, fontWeight: FONT_WEIGHTS.bold },
  metricLabel: { fontSize: FONT_SIZES.caption },
  chartRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 150,
    paddingTop: SPACING.sm,
    gap: SPACING.xs,
  },
  barColumn: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  barValue: { fontSize: FONT_SIZES.caption, fontWeight: FONT_WEIGHTS.medium },
  barTrack: {
    width: '70%',
    height: 96,
    borderRadius: RADII.sm,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  barFill: {
    width: '100%',
    borderRadius: RADII.sm,
  },
  barLabel: { fontSize: 11 },
  prayerRow: {
    gap: 6,
    paddingVertical: SPACING.xs,
  },
  prayerName: { fontSize: FONT_SIZES.body, fontWeight: FONT_WEIGHTS.semiBold },
});