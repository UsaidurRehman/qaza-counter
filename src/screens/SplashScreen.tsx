import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useEffect } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { useQaza } from '../context/QazaContext';
import { RootStackParamList } from '../navigation/types';
import { FONT_SIZES, FONT_WEIGHTS, SPACING } from '../theme/spacing';

type Props = NativeStackScreenProps<RootStackParamList, 'Splash'>;

export function SplashScreen({ navigation }: Props) {
  const { state, isLoading, colors } = useQaza();

  useEffect(() => {
    if (isLoading) {
      return;
    }

    const timer = setTimeout(() => {
      if (state.settings.hasCompletedInitialSetup) {
        navigation.replace('MainTabs');
      } else if (state.settings.hasCompletedOnboarding) {
        navigation.replace('InitialSetup');
      } else {
        navigation.replace('Onboarding');
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [
    isLoading,
    navigation,
    state.settings.hasCompletedInitialSetup,
    state.settings.hasCompletedOnboarding,
  ]);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Text style={[styles.title, { color: colors.primary }]}>Qaza Counter</Text>
      <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
        Track your missed prayers calmly and consistently
      </Text>
      <ActivityIndicator
        size="small"
        color={colors.primary}
        style={styles.loader}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.lg,
  },
  title: {
    fontSize: FONT_SIZES.display,
    fontWeight: FONT_WEIGHTS.bold,
    marginBottom: SPACING.sm,
  },
  subtitle: {
    fontSize: FONT_SIZES.body,
    textAlign: 'center',
  },
  loader: {
    marginTop: SPACING.lg,
  },
});