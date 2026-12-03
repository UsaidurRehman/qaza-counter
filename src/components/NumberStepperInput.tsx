import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { AppThemeColors, LIGHT_COLORS } from '../theme/colors';
import { FONT_SIZES, FONT_WEIGHTS, RADII, SPACING } from '../theme/spacing';

interface NumberStepperInputProps {
  value: number;
  onChange: (nextValue: number) => void;
  min?: number;
  max?: number;
  colors?: AppThemeColors;
}

export function NumberStepperInput({
  value,
  onChange,
  min = 0,
  max = 99999,
  colors = LIGHT_COLORS,
}: NumberStepperInputProps) {
  const clamp = (num: number) => Math.min(max, Math.max(min, Math.floor(num)));

  const handleTextChange = (text: string) => {
    const digitsOnly = text.replace(/[^0-9]/g, '');
    if (digitsOnly === '') {
      onChange(min);
      return;
    }
    onChange(clamp(parseInt(digitsOnly, 10)));
  };

  return (
    <View style={styles.row}>
      <Pressable
        onPress={() => onChange(clamp(value - 1))}
        disabled={value <= min}
        style={[
          styles.stepBtn,
          {
            backgroundColor: colors.primarySoft,
            opacity: value <= min ? 0.4 : 1,
          },
        ]}
      >
        <Text style={[styles.stepText, { color: colors.primary }]}>−</Text>
      </Pressable>

      <TextInput
        value={String(value)}
        onChangeText={handleTextChange}
        keyboardType="number-pad"
        selectTextOnFocus
        style={[
          styles.input,
          {
            color: colors.textPrimary,
            borderColor: colors.border,
            backgroundColor: colors.background,
          },
        ]}
      />

      <Pressable
        onPress={() => onChange(clamp(value + 1))}
        disabled={value >= max}
        style={[
          styles.stepBtn,
          {
            backgroundColor: colors.primarySoft,
            opacity: value >= max ? 0.4 : 1,
          },
        ]}
      >
        <Text style={[styles.stepText, { color: colors.primary }]}>+</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  stepBtn: {
    width: 38,
    height: 38,
    borderRadius: RADII.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepText: {
    fontSize: FONT_SIZES.h2,
    fontWeight: FONT_WEIGHTS.bold,
  },
  input: {
    minWidth: 74,
    height: 38,
    borderWidth: 1,
    borderRadius: RADII.sm,
    textAlign: 'center',
    fontSize: FONT_SIZES.body,
    fontWeight: FONT_WEIGHTS.semiBold,
    paddingHorizontal: SPACING.sm,
  },
});