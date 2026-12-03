import { ThemeMode } from '../types/qaza';

export interface AppThemeColors {
  primary: string;
  primarySoft: string;
  accent: string;
  background: string;
  surface: string;
  textPrimary: string;
  textSecondary: string;
  border: string;
  danger: string;
  white: string;
}

export const LIGHT_COLORS: AppThemeColors = {
  primary: '#1B6B50',
  primarySoft: '#E6F3EE',
  accent: '#C59B27',
  background: '#F7F9F8',
  surface: '#FFFFFF',
  textPrimary: '#14241E',
  textSecondary: '#5A6E66',
  border: '#DCE6E2',
  danger: '#C84B4B',
  white: '#FFFFFF',
};

export const DARK_COLORS: AppThemeColors = {
  primary: '#34A87E',
  primarySoft: '#163329',
  accent: '#E2B94B',
  background: '#0F1714',
  surface: '#182420',
  textPrimary: '#F1F6F4',
  textSecondary: '#9DB0A8',
  border: '#283A34',
  danger: '#E06C6C',
  white: '#FFFFFF',
};

export const THEME_COLORS: Record<ThemeMode, AppThemeColors> = {
  light: LIGHT_COLORS,
  dark: DARK_COLORS,
};