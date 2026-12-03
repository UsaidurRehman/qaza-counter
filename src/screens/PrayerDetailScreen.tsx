import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { AppCard } from '../components/AppCard';
import { NumberStepperInput } from '../components/NumberStepperInput';
import { PrimaryButton } from '../components/PrimaryButton';
import { ProgressBar } from '../components/ProgressBar';
import { useQaza } from '../context/QazaContext';
import { RootStackParamList } from '../navigation/types';
import { FONT_SIZES, FONT_WEIGHTS, SPACING } from '../theme/spacing';

type Props = NativeStackScreenProps<RootStackParamList, 'PrayerDetail'>;

export function PrayerDetailScreen({ route, navigation }: Props) {
  const { prayer } = route.params;
  const {
    state,
    colors,
    markPrayerCompleted,
    undoLastPrayerEntry,
    updateSinglePrayerRemaining,
  } = useQaza();

  const item = state.counts[prayer];
  const [isEditingRemaining, setIsEditingRemaining] = useState(false);
  const [draftRemaining, setDraftRemaining] = useState(item.remaining);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);

  const totalForPrayer = item.remaining + item.completed;
  const prayerProgress =
    totalForPrayer > 0 ? Math.round((item.completed / totalForPrayer) * 100) : 0;

  const recentLogs = useMemo(
    () => state.history.filter((entry) => entry.prayer === prayer).slice(0, 6),
    [state.history, prayer],
  );

  const handleMarkDone = (amount: number) => {
    markPrayerCompleted(prayer, amount);
    setFeedbackMessage(`Logged ${amount} ${prayer} Qaza prayer${amount > 1 ? 's' : ''}.`);
  };

  const handleUndo = () => {
    const undone = undoLastPrayerEntry(prayer);
    setFeedbackMessage(
      undone
        ? `Undid the latest ${prayer} entry.`
        : `No ${prayer} history entry available to undo.`,
    );
  };

  const handleOpenEdit = () => {
    setDraftRemaining(item.remaining);
    setIsEditingRemaining(true);
    setFeedbackMessage(null);
  };

  const handleSaveRemaining = () => {
    updateSinglePrayerRemaining(prayer, draftRemaining);
    setIsEditingRemaining(false);
    setFeedbackMessage(`Updated remaining ${prayer} count to ${draftRemaining}.`);
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}
    >
      <AppCard colors={colors} style={styles.heroCard}>
        <Text style={[styles.label, { color: colors.textSecondary }]}>
          {prayer} Remaining Qaza
        </Text>
        <Text style={[styles.heroNumber, { color: colors.primary }]}>
          {item.remaining.toLocaleString()}
        </Text>

        <View style={styles.statsRow}>
          <Text style={[styles.statText, { color: colors.textPrimary }]}>
            Completed: {item.completed.toLocaleString()}
          </Text>
          <Text style={[styles.statText, { color: colors.textSecondary }]}>
            Progress: {prayerProgress}%
          </Text>
        </View>

        <ProgressBar progress={prayerProgress} colors={colors} />
      </AppCard>

      {feedbackMessage && (
        <AppCard colors={colors} style={styles.bannerCard}>
          <Text style={[styles.bannerText, { color: colors.primary }]}>
            {feedbackMessage}
          </Text>
        </AppCard>
      )}

      <AppCard colors={colors} style={styles.actionsCard}>
        <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
          Quick Actions
        </Text>

        <PrimaryButton
          title={`Mark 1 ${prayer} Completed`}
          onPress={() => handleMarkDone(1)}
          colors={colors}
        />

        <PrimaryButton
          title={`Mark 5 ${prayer} Completed`}
          variant="secondary"
          onPress={() => handleMarkDone(5)}
          colors={colors}
        />

        <View style={styles.twoBtnRow}>
          <PrimaryButton
            title="Undo Last"
            variant="secondary"
            onPress={handleUndo}
            style={styles.halfBtn}
            colors={colors}
          />
          <PrimaryButton
            title={isEditingRemaining ? 'Cancel Edit' : 'Edit Remaining'}
            variant="secondary"
            onPress={() => {
              if (isEditingRemaining) {
                setIsEditingRemaining(false);
              } else {
                handleOpenEdit();
              }
            }}
            style={styles.halfBtn}
            colors={colors}
          />
        </View>

        {isEditingRemaining && (
          <View
            style={[
              styles.editBox,
              {
                borderColor: colors.border,
                backgroundColor: colors.background,
              },
            ]}
          >
            <Text style={[styles.label, { color: colors.textPrimary }]}>
              Set Remaining {prayer} Count:
            </Text>
            <NumberStepperInput
              value={draftRemaining}
              onChange={setDraftRemaining}
              colors={colors}
            />
            <PrimaryButton
              title="Save Remaining Count"
              onPress={handleSaveRemaining}
              colors={colors}
            />
          </View>
        )}
      </AppCard>

      <AppCard colors={colors} style={styles.historyCard}>
        <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
          Recent {prayer} Logs
        </Text>
        {recentLogs.length === 0 ? (
          <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
            No completed {prayer} logs recorded yet.
          </Text>
        ) : (
          recentLogs.map((entry) => (
            <View
              key={entry.id}
              style={[styles.logRow, { borderBottomColor: colors.border }]}
            >
              <Text style={[styles.logCount, { color: colors.textPrimary }]}>
                +{entry.count} {prayer}
              </Text>
              <Text style={[styles.logDate, { color: colors.textSecondary }]}>
                {new Date(entry.completedAt).toLocaleString()}
              </Text>
            </View>
          ))
        )}
      </AppCard>

      <PrimaryButton
        title="Back"
        variant="secondary"
        onPress={() => navigation.goBack()}
        colors={colors}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: SPACING.md, gap: SPACING.md, paddingBottom: SPACING.xl },
  heroCard: { gap: SPACING.sm },
  label: { fontSize: FONT_SIZES.caption, fontWeight: FONT_WEIGHTS.medium },
  heroNumber: { fontSize: FONT_SIZES.display, fontWeight: FONT_WEIGHTS.bold },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SPACING.xs,
  },
  statText: { fontSize: FONT_SIZES.body, fontWeight: FONT_WEIGHTS.medium },
  bannerCard: { paddingVertical: SPACING.sm + 2 },
  bannerText: { fontSize: FONT_SIZES.caption, fontWeight: FONT_WEIGHTS.semiBold },
  actionsCard: { gap: SPACING.sm },
  sectionTitle: { fontSize: FONT_SIZES.h2, fontWeight: FONT_WEIGHTS.semiBold },
  twoBtnRow: { flexDirection: 'row', gap: SPACING.sm },
  halfBtn: { flex: 1 },
  editBox: {
    marginTop: SPACING.xs,
    padding: SPACING.md,
    borderWidth: 1,
    borderRadius: 10,
    gap: SPACING.sm,
  },
  historyCard: { gap: SPACING.sm },
  emptyText: { fontSize: FONT_SIZES.body },
  logRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: SPACING.sm,
    borderBottomWidth: 1,
  },
  logCount: { fontSize: FONT_SIZES.body, fontWeight: FONT_WEIGHTS.semiBold },
  logDate: { fontSize: FONT_SIZES.caption },
});