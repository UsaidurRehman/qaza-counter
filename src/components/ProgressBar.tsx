import { StyleSheet, View } from 'react-native';
import { AppThemeColors, LIGHT_COLORS } from '../theme/colors';
import { RADII } from '../theme/spacing';

interface ProgressBarProps {
  progress: number; // Expected 0 to 100
  height?: number;
  colors?: AppThemeColors;
  fillColor?: string;
}

export function ProgressBar({
  progress,
  height = 10,
  colors = LIGHT_COLORS,
  fillColor,
}: ProgressBarProps) {
  const clamped = Math.min(100, Math.max(0, progress));

  return (
    <View
      style={[
        styles.track,
        {
          height,
          backgroundColor: colors.primarySoft,
        },
      ]}
    >
      <View
        style={[
          styles.fill,
          {
            width: `${clamped}%`,
            backgroundColor: fillColor ?? colors.primary,
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    width: '100%',
    borderRadius: RADII.full,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: RADII.full,
  },
});