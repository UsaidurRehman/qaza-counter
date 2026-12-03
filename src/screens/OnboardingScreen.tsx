import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { AppCard } from '../components/AppCard';
import { PrimaryButton } from '../components/PrimaryButton';
import { useQaza } from '../context/QazaContext';
import { RootStackParamList } from '../navigation/types';
import { FONT_SIZES, FONT_WEIGHTS, RADII, SPACING } from '../theme/spacing';

type Props = NativeStackScreenProps<RootStackParamList, 'Onboarding'>;

const SLIDES = [
  {
    title: 'Track Every Prayer Clearly',
    description:
      'Keep separate, accurate counters for Fajr, Dhuhr, Asr, Maghrib, and Isha based on your own calculation.',
  },
  {
    title: 'Build Steady Daily Habits',
    description:
      'Set a realistic daily Qaza goal, track your streak, and watch your remaining total decrease step by step.',
  },
  {
    title: 'Private & Always Saved',
    description:
      'All counts, history logs, and reminders stay saved on your device with optional backup and restore.',
  },
];

export function OnboardingScreen({ navigation }: Props) {
  const { colors, completeOnboarding } = useQaza();
  const [step, setStep] = useState(0);

  const isLast = step === SLIDES.length - 1;
  const currentSlide = SLIDES[step];

  const handleContinue = () => {
    if (!isLast) {
      setStep((prev) => prev + 1);
      return;
    }
    completeOnboarding();
    navigation.navigate('InitialSetup');
  };

  const handleSkip = () => {
    completeOnboarding();
    navigation.navigate('InitialSetup');
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.topRow}>
        <Text style={[styles.stepLabel, { color: colors.textSecondary }]}>
          Step {step + 1} of {SLIDES.length}
        </Text>
        {!isLast && (
          <Pressable onPress={handleSkip}>
            <Text style={[styles.skipText, { color: colors.primary }]}>Skip</Text>
          </Pressable>
        )}
      </View>

      <AppCard colors={colors} style={styles.card}>
        <Text style={[styles.heading, { color: colors.textPrimary }]}>
          {currentSlide.title}
        </Text>
        <Text style={[styles.text, { color: colors.textSecondary }]}>
          {currentSlide.description}
        </Text>

        <View style={styles.dotsRow}>
          {SLIDES.map((_, idx) => (
            <View
              key={idx}
              style={[
                styles.dot,
                {
                  backgroundColor:
                    idx === step ? colors.primary : colors.border,
                  width: idx === step ? 20 : 8,
                },
              ]}
            />
          ))}
        </View>
      </AppCard>

      <PrimaryButton
        title={isLast ? 'Set My Qaza Counts' : 'Next'}
        onPress={handleContinue}
        colors={colors}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'space-between',
    padding: SPACING.lg,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  stepLabel: {
    fontSize: FONT_SIZES.caption,
    fontWeight: FONT_WEIGHTS.medium,
  },
  skipText: {
    fontSize: FONT_SIZES.body,
    fontWeight: FONT_WEIGHTS.semiBold,
  },
  card: {
    padding: SPACING.lg,
    gap: SPACING.md,
  },
  heading: {
    fontSize: FONT_SIZES.h1,
    fontWeight: FONT_WEIGHTS.bold,
  },
  text: {
    fontSize: FONT_SIZES.body,
    lineHeight: 22,
  },
  dotsRow: {
    flexDirection: 'row',
    gap: SPACING.xs,
    marginTop: SPACING.sm,
  },
  dot: {
    height: 8,
    borderRadius: RADII.full,
  },
});