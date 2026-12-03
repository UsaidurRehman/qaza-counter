import { TextStyle } from 'react-native';

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
} as const;

export const RADII = {
  sm: 8,
  md: 14,
  lg: 20,
  full: 999,
} as const;

export const FONT_SIZES = {
  display: 32,
  h1: 24,
  h2: 18,
  body: 15,
  caption: 12,
} as const;

export const FONT_WEIGHTS: Record<'regular' | 'medium' | 'semiBold' | 'bold', TextStyle['fontWeight']> = {
  regular: '400',
  medium: '500',
  semiBold: '600',
  bold: '700',
};