import { Platform, TextStyle, ViewStyle } from 'react-native';
import { colors } from './colors';

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

export const radius = {
  sm: 10,
  md: 14,
  lg: 18,
  xl: 22,
  pill: 999,
} as const;

/** Soft diffused card shadow (Airbnb shadow-first cards on pure white canvas) */
export const cardShadow: ViewStyle = Platform.select({
  ios: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.07,
    shadowRadius: 14,
  },
  android: {
    elevation: 3,
  },
  default: {},
}) as ViewStyle;

/** Slightly crisper elevation for floating search pill & sticky bottom bars */
export const floatingShadow: ViewStyle = Platform.select({
  ios: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.1,
    shadowRadius: 18,
  },
  android: {
    elevation: 5,
  },
  default: {},
}) as ViewStyle;

export const typography: Record<string, TextStyle> = {
  display: {
    fontSize: 28,
    fontWeight: '700',
    lineHeight: 34,
    color: colors.textPrimary,
    letterSpacing: -0.6,
  },
  h1: {
    fontSize: 22,
    fontWeight: '700',
    lineHeight: 28,
    color: colors.textPrimary,
    letterSpacing: -0.4,
  },
  h2: {
    fontSize: 18,
    fontWeight: '600',
    lineHeight: 24,
    color: colors.textPrimary,
    letterSpacing: -0.2,
  },
  h3: {
    fontSize: 15,
    fontWeight: '600',
    lineHeight: 21,
    color: colors.textPrimary,
    letterSpacing: -0.1,
  },
  body: {
    fontSize: 14,
    fontWeight: '400',
    lineHeight: 21,
    color: colors.textPrimary,
  },
  bodyMuted: {
    fontSize: 13,
    fontWeight: '400',
    lineHeight: 19,
    color: colors.textMuted,
  },
  caption: {
    fontSize: 12,
    fontWeight: '500',
    lineHeight: 16,
    color: colors.textMuted,
  },
  label: {
    fontSize: 11,
    fontWeight: '700',
    lineHeight: 14,
    color: colors.textMuted,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  kpi: {
    fontSize: 26,
    fontWeight: '700',
    lineHeight: 30,
    color: colors.textPrimary,
    fontVariant: ['tabular-nums'],
    letterSpacing: -0.4,
  },
};
