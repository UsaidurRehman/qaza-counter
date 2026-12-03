import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { AppCard } from '../components/AppCard';
import { NumberStepperInput } from '../components/NumberStepperInput';
import { PrimaryButton } from '../components/PrimaryButton';
import { PRAYER_LIST } from '../constants/qazaDefaults';
import { useQaza } from '../context/QazaContext';
import { RootStackParamList } from '../navigation/types';
import { FONT_SIZES, FONT_WEIGHTS, SPACING } from '../theme/spacing';
import { PrayerName } from '../types/qaza';

type Props = NativeStackScreenProps<RootStackParamList, 'InitialSetup'>;

export function InitialSetupScreen({ navigation, route }: Props) {
  const isEditing = route.params?.isEditing ?? false;
  const { state, colors, setInitialPrayerCounts } = useQaza();

  const [draftCounts, setDraftCounts] = useState<Record<PrayerName, number>>({
    Fajr: state.counts.Fajr.remaining,
    Dhuhr: state.counts.Dhuhr.remaining,
    Asr: state.counts.Asr.remaining,
    Maghrib: state.counts.Maghrib.remaining,
    Isha: state.counts.Isha.remaining,
  });

  const [helperYears, setHelperYears] = useState(0);
  const [helperMonths, setHelperMonths] = useState(0);

  const totalEntered = useMemo(
    () => PRAYER_LIST.reduce((sum, p) => sum + draftCounts[p], 0),
    [draftCounts],
  );

  const handleApplyEstimate = () => {
    const estimatedPerPrayer = helperYears * 365 + helperMonths * 30;
    setDraftCounts({
      Fajr: estimatedPerPrayer,
      Dhuhr: estimatedPerPrayer,
      Asr: estimatedPerPrayer,
      Maghrib: estimatedPerPrayer,
      Isha: estimatedPerPrayer,
    });
  };

  const handleSave = () => {
    setInitialPrayerCounts(draftCounts);
    if (isEditing) {
      navigation.goBack();
    } else {
      navigation.reset({
        index: 0,
        routes: [{ name: 'MainTabs' }],
      });
    }
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}
    >
      <Text style={[styles.heading, { color: colors.textPrimary }]}>
        {isEditing ? 'Edit Remaining Counts' : 'Enter Your Qaza Counts'}
      </Text>
      <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
        Enter counts based on your own calculation. You can adjust any prayer anytime.
      </Text>

      <AppCard colors={colors} style={styles.card}>
        <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
          Optional Quick Estimator
        </Text>
        <View style={styles.helperRow}>
          <Text style={[styles.label, { color: colors.textSecondary }]}>Years</Text>
          <NumberStepperInput
            value={helperYears}
            onChange={setHelperYears}
            max={80}
            colors={colors}
          />
        </View>
        <View style={styles.helperRow}>
          <Text style={[styles.label, { color: colors.textSecondary }]}>Months</Text>
          <NumberStepperInput
            value={helperMonths}
            onChange={setHelperMonths}
            max={11}
            colors={colors}
          />
        </View>
        <PrimaryButton
          title="Fill Estimate Across All 5 Prayers"
          variant="secondary"
          onPress={handleApplyEstimate}
          colors={colors}
        />
      </AppCard>

      <AppCard colors={colors} style={styles.card}>
        <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
          Remaining Count Per Prayer
        </Text>
        {PRAYER_LIST.map((prayer) => (
          <View key={prayer} style={styles.prayerRow}>
            <Text style={[styles.prayerName, { color: colors.textPrimary }]}>
              {prayer}
            </Text>
            <NumberStepperInput
              value={draftCounts[prayer]}
              onChange={(val) =>
                setDraftCounts((prev) => ({ ...prev, [prayer]: val }))
              }
              colors={colors}
            />
          </View>
        ))}
      </AppCard>

      <AppCard colors={colors} style={styles.summaryCard}>
        <Text style={[styles.label, { color: colors.textSecondary }]}>
          Total Remaining Qaza Prayers
        </Text>
        <Text style={[styles.totalText, { color: colors.primary }]}>
          {totalEntered.toLocaleString()}
        </Text>
        <PrimaryButton
          title={isEditing ? 'Save Updated Counts' : 'Save & Start Tracking'}
          onPress={handleSave}
          colors={colors}
        />
      </AppCard>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: SPACING.md, gap: SPACING.md, paddingBottom: SPACING.xl },
  heading: { fontSize: FONT_SIZES.h1, fontWeight: FONT_WEIGHTS.bold },
  subtitle: { fontSize: FONT_SIZES.body, lineHeight: 21 },
  card: { gap: SPACING.md },
  sectionTitle: { fontSize: FONT_SIZES.h2, fontWeight: FONT_WEIGHTS.semiBold },
  helperRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  prayerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: SPACING.xs,
  },
  prayerName: { fontSize: FONT_SIZES.body, fontWeight: FONT_WEIGHTS.semiBold },
  label: { fontSize: FONT_SIZES.body },
  summaryCard: { gap: SPACING.sm },
  totalText: { fontSize: FONT_SIZES.display, fontWeight: FONT_WEIGHTS.bold },
});