import {
    Pressable,
    StyleProp,
    StyleSheet,
    Text,
    ViewStyle,
} from 'react-native';
import { AppThemeColors, LIGHT_COLORS } from '../theme/colors';
import { FONT_SIZES, FONT_WEIGHTS, RADII, SPACING } from '../theme/spacing';

type ButtonVariant = 'primary' | 'secondary' | 'danger';

interface PrimaryButtonProps {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  colors?: AppThemeColors;
}

export function PrimaryButton({
  title,
  onPress,
  variant = 'primary',
  disabled = false,
  style,
  colors = LIGHT_COLORS,
}: PrimaryButtonProps) {
  const backgroundColor =
    variant === 'primary'
      ? colors.primary
      : variant === 'danger'
        ? colors.danger
        : colors.primarySoft;

  const textColor =
    variant === 'secondary' ? colors.primary : colors.white;

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor,
          opacity: disabled ? 0.45 : pressed ? 0.85 : 1,
        },
        style,
      ]}
    >
      <Text style={[styles.label, { color: textColor }]}>{title}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    borderRadius: RADII.md,
    paddingVertical: SPACING.md - 2,
    paddingHorizontal: SPACING.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontSize: FONT_SIZES.body,
    fontWeight: FONT_WEIGHTS.semiBold,
  },
});