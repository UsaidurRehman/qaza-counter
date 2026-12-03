import { Ionicons } from '@expo/vector-icons';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { AppCard } from '../components/AppCard';
import { PRAYER_LIST } from '../constants/qazaDefaults';
import { useQaza } from '../context/QazaContext';
import { FONT_SIZES, FONT_WEIGHTS, RADII, SPACING } from '../theme/spacing';
import { PrayerName } from '../types/qaza';
import { toLocalDateKey } from '../utils/qazaCalculations';

type PeriodFilter = 'all' | 'today' | 'week' | 'month';
type PrayerFilter = 'All' | PrayerName;

const PERIOD_OPTIONS: { key: PeriodFilter; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'today', label: 'Today' },
  { key: 'week', label: 'This Week' },
  { key: 'month', label: 'This Month' },
];

export function PrayerHistoryScreen() {
  const { state, colors, deleteHistoryEntry } = useQaza();
  const [periodFilter, setPeriodFilter] = useState<PeriodFilter>('all');
  const [prayerFilter, setPrayerFilter] = useState<PrayerFilter>('All');

  const filteredEntries = useMemo(() => {
    const now = new Date();
    const todayKey = toLocalDateKey(now);
    const sevenDaysAgo = new Date(now);
    sevenDaysAgo.setDate(now.getDate() - 7);
    const thirtyDaysAgo = new Date(now);
    thirtyDaysAgo.setDate(now.getDate() - 30);

    return state.history.filter((entry) => {
      if (prayerFilter !== 'All' && entry.prayer !== prayerFilter) {
        return false;
      }

      const entryDate = new Date(entry.completedAt);
      if (periodFilter === 'today') {
        return toLocalDateKey(entryDate) === todayKey;
      }
      if (periodFilter === 'week') {
        return entryDate >= sevenDaysAgo;
      }
      if (periodFilter === 'month') {
        return entryDate >= thirtyDaysAgo;
      }
      return true;
    });
  }, [state.history, periodFilter, prayerFilter]);

  const totalInFilter = useMemo(
    () => filteredEntries.reduce((sum, item) => sum + item.count, 0),
    [filteredEntries],
  );

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}
    >
      {/* Summary Card */}
      <AppCard colors={colors} style={styles.summaryCard}>
        <Text style={[styles.label, { color: colors.textSecondary }]}>
          Completed in Selected View
        </Text>
        <Text style={[styles.totalValue, { color: colors.primary }]}>
          {totalInFilter.toLocaleString()} Prayers
        </Text>
        <Text style={[styles.caption, { color: colors.textSecondary }]}>
          Showing {filteredEntries.length} log {filteredEntries.length === 1 ? 'entry' : 'entries'}
        </Text>
      </AppCard>

      {/* Time Period Filter Chips */}
      <View style={styles.chipRow}>
        {PERIOD_OPTIONS.map((option) => {
          const active = periodFilter === option.key;
          return (
            <Pressable
              key={option.key}
              onPress={() => setPeriodFilter(option.key)}
              style={[
                styles.chip,
                {
                  backgroundColor: active ? colors.primary : colors.surface,
                  borderColor: active ? colors.primary : colors.border,
                },
              ]}
            >
              <Text
                style={[
                  styles.chipText,
                  { color: active ? colors.white : colors.textSecondary },
                ]}
              >
                {option.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* Prayer Filter Chips */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.horizontalChips}
      >
        {(['All', ...PRAYER_LIST] as PrayerFilter[]).map((prayer) => {
          const active = prayerFilter === prayer;
          return (
            <Pressable
              key={prayer}
              onPress={() => setPrayerFilter(prayer)}
              style={[
                styles.chip,
                {
                  backgroundColor: active ? colors.primarySoft : colors.surface,
                  borderColor: active ? colors.primary : colors.border,
                },
              ]}
            >
              <Text
                style={[
                  styles.chipText,
                  { color: active ? colors.primary : colors.textSecondary },
                ]}
              >
                {prayer}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {/* History Entries */}
      {filteredEntries.length === 0 ? (
        <AppCard colors={colors}>
          <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
            No completed Qaza entries match this filter yet.
          </Text>
        </AppCard>
      ) : (
        filteredEntries.map((entry) => (
          <AppCard key={entry.id} colors={colors} style={styles.logCard}>
            <View style={styles.logLeft}>
              <Text style={[styles.logTitle, { color: colors.textPrimary }]}>
                {entry.prayer} (+{entry.count})
              </Text>
              <Text style={[styles.logMeta, { color: colors.textSecondary }]}>
                {new Date(entry.completedAt).toLocaleString()}
              </Text>
            </View>

            <Pressable
              onPress={() => deleteHistoryEntry(entry.id)}
              hitSlop={8}
              style={[styles.deleteBtn, { backgroundColor: colors.primarySoft }]}
            >
              <Ionicons name="trash-outline" size={18} color={colors.danger} />
            </Pressable>
          </AppCard>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: SPACING.md, gap: SPACING.md, paddingBottom: SPACING.xl },
  summaryCard: { gap: SPACING.xs },
  label: { fontSize: FONT_SIZES.caption, fontWeight: FONT_WEIGHTS.medium },
  totalValue: { fontSize: FONT_SIZES.h1, fontWeight: FONT_WEIGHTS.bold },
  caption: { fontSize: FONT_SIZES.caption },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.xs },
  horizontalChips: { gap: SPACING.xs, paddingVertical: 2 },
  chip: {
    paddingHorizontal: SPACING.sm + 4,
    paddingVertical: SPACING.xs + 3,
    borderRadius: RADII.full,
    borderWidth: 1,
  },
  chipText: { fontSize: FONT_SIZES.caption, fontWeight: FONT_WEIGHTS.semiBold },
  emptyText: { fontSize: FONT_SIZES.body },
  logCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },
  logLeft: { flex: 1, gap: 3 },
  logTitle: { fontSize: FONT_SIZES.body, fontWeight: FONT_WEIGHTS.semiBold },
  logMeta: { fontSize: FONT_SIZES.caption },
  deleteBtn: {
    width: 36,
    height: 36,
    borderRadius: RADII.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
});