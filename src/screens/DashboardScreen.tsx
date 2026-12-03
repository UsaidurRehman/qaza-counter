import { Ionicons } from '@expo/vector-icons';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { CompositeScreenProps } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { AppCard } from '../components/AppCard';
import { PrimaryButton } from '../components/PrimaryButton';
import { ProgressBar } from '../components/ProgressBar';
import { MOTIVATIONAL_MESSAGES, PRAYER_LIST } from '../constants/qazaDefaults';
import { useQaza } from '../context/QazaContext';
import { MainTabParamList, RootStackParamList } from '../navigation/types';
import { FONT_SIZES, FONT_WEIGHTS, RADII, SPACING } from '../theme/spacing';
import {
  getCurrentStreak,
  getOverallProgress,
  getTodayCompletedCount,
  getTotalCompleted,
  getTotalRemaining,
} from '../utils/qazaCalculations';

type Props = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, 'Dashboard'>,
  NativeStackScreenProps<RootStackParamList>
>;

export function DashboardScreen({ navigation }: Props) {
  const { state, colors, markPrayerCompleted } = useQaza();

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
  const todayCompleted = useMemo(
    () => getTodayCompletedCount(state.history),
    [state.history],
  );
  const streak = useMemo(
    () => getCurrentStreak(state.history),
    [state.history],
  );

  const dailyTarget = state.settings.dailyTarget;
  const dailyProgress =
    dailyTarget > 0 ? Math.min(100, Math.round((todayCompleted / dailyTarget) * 100)) : 0;

  const motivationalMessage =
    MOTIVATIONAL_MESSAGES[totalCompleted % MOTIVATIONAL_MESSAGES.length];

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}
    >
      {/* Top Greeting + Streak Pill */}
      <View style={styles.headerRow}>
        <View>
          <Text style={[styles.heading, { color: colors.textPrimary }]}>
            Assalamu Alaikum
          </Text>
          <Text style={[styles.subheading, { color: colors.textSecondary }]}>
            Keep going, one prayer at a time
          </Text>
        </View>

        <View style={[styles.streakPill, { backgroundColor: colors.primarySoft }]}>
          <Ionicons name="flame" size={16} color={colors.accent} />
          <Text style={[styles.streakText, { color: colors.primary }]}>
            {streak}d Streak
          </Text>
        </View>
      </View>

      {/* Hero Summary Card */}
      <AppCard colors={colors} style={styles.heroCard}>
        <Text style={[styles.label, { color: colors.textSecondary }]}>
          Total Remaining Qaza Prayers
        </Text>
        <Text style={[styles.heroCount, { color: colors.primary }]}>
          {totalRemaining.toLocaleString()}
        </Text>

        <View style={styles.heroStatsRow}>
          <Text style={[styles.statText, { color: colors.textPrimary }]}>
            Completed: {totalCompleted.toLocaleString()}
          </Text>
          <Text style={[styles.statText, { color: colors.textSecondary }]}>
            Overall: {overallProgress}%
          </Text>
        </View>

        <ProgressBar progress={overallProgress} colors={colors} />
      </AppCard>

      {/* Daily Goal & Motivational Message Card */}
      <AppCard colors={colors} style={styles.card}>
        <View style={styles.goalHeader}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
            Today’s Qaza Goal
          </Text>
          <Text style={[styles.goalRatio, { color: colors.primary }]}>
            {todayCompleted} / {dailyTarget} done
          </Text>
        </View>
        <ProgressBar
          progress={dailyProgress}
          height={8}
          colors={colors}
          fillColor={todayCompleted >= dailyTarget ? colors.accent : colors.primary}
        />
        <Text style={[styles.motivationText, { color: colors.textSecondary }]}>
          {motivationalMessage}
        </Text>
      </AppCard>

      {/* Individual Prayer Counters */}
      <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
        Prayers Breakdown
      </Text>

      {PRAYER_LIST.map((prayer) => {
        const item = state.counts[prayer];
        return (
          <AppCard key={prayer} colors={colors} style={styles.prayerCard}>
            <Pressable
              onPress={() => navigation.navigate('PrayerDetail', { prayer })}
              style={styles.prayerInfo}
            >
              <Text style={[styles.prayerTitle, { color: colors.textPrimary }]}>
                {prayer}
              </Text>
              <Text style={[styles.prayerSub, { color: colors.textSecondary }]}>
                Remaining: {item.remaining.toLocaleString()} • Done:{' '}
                {item.completed.toLocaleString()}
              </Text>
            </Pressable>

            <View style={styles.prayerActions}>
              <PrimaryButton
                title="+1 Done"
                onPress={() => markPrayerCompleted(prayer, 1)}
                style={styles.quickBtn}
                colors={colors}
              />
              <Pressable
                onPress={() => navigation.navigate('PrayerDetail', { prayer })}
                style={[styles.detailBtn, { backgroundColor: colors.primarySoft }]}
              >
                <Ionicons name="chevron-forward" size={18} color={colors.primary} />
              </Pressable>
            </View>
          </AppCard>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: SPACING.md, gap: SPACING.md, paddingBottom: SPACING.xl },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  heading: { fontSize: FONT_SIZES.h1, fontWeight: FONT_WEIGHTS.bold },
  subheading: { fontSize: FONT_SIZES.caption, marginTop: 2 },
  streakPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: SPACING.sm + 4,
    paddingVertical: SPACING.xs + 2,
    borderRadius: RADII.full,
  },
  streakText: { fontSize: FONT_SIZES.caption, fontWeight: FONT_WEIGHTS.bold },
  heroCard: { gap: SPACING.sm },
  label: { fontSize: FONT_SIZES.caption, fontWeight: FONT_WEIGHTS.medium },
  heroCount: { fontSize: FONT_SIZES.display, fontWeight: FONT_WEIGHTS.bold },
  heroStatsRow: { flexDirection: 'row', justifyContent: 'space-between' },
  statText: { fontSize: FONT_SIZES.body, fontWeight: FONT_WEIGHTS.medium },
  card: { gap: SPACING.sm },
  goalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: { fontSize: FONT_SIZES.h2, fontWeight: FONT_WEIGHTS.semiBold },
  goalRatio: { fontSize: FONT_SIZES.body, fontWeight: FONT_WEIGHTS.bold },
  motivationText: { fontSize: FONT_SIZES.caption, lineHeight: 18 },
  prayerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },
  prayerInfo: { flex: 1, gap: 4 },
  prayerTitle: { fontSize: FONT_SIZES.h2, fontWeight: FONT_WEIGHTS.semiBold },
  prayerSub: { fontSize: FONT_SIZES.caption },
  prayerActions: { flexDirection: 'row', alignItems: 'center', gap: SPACING.xs },
  quickBtn: { paddingVertical: SPACING.sm, paddingHorizontal: SPACING.md },
  detailBtn: {
    width: 36,
    height: 36,
    borderRadius: RADII.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
});