/**
 * PMIST Hostel Design System — Airbnb / MakeMyTrip Aesthetic
 * Airy pure-white canvas, deep charcoal ink, soft pill surfaces,
 * minimal hairline dividers, and a signature warm coral-crimson accent.
 */
export const colors = {
  // Signature warm accent (Airbnb-inspired coral-crimson)
  primary: '#E11D48',
  primaryLight: '#FFF1F2',
  primaryBorder: '#FECDD3',
  primaryDark: '#BE123C',

  // Secondary subtle dark ink CTA option
  ink: '#222222',

  // Pure white airy canvas & soft pill surfaces
  background: '#FFFFFF',
  surface: '#FFFFFF',
  surfaceAlt: '#F7F7F7',
  surfaceSubtle: '#F7F7F7',

  // Typography
  textPrimary: '#222222',
  textSecondary: '#484848',
  textMuted: '#717171',
  textInverse: '#FFFFFF',

  // Hairline borders & dividers (minimalist — shadow-first UI)
  border: '#EBEBEB',
  borderSoft: '#F2F2F2',
  divider: '#EBEBEB',

  // Soft architectural tints for VisualHeroCard banners
  tintSlate: '#F1F5F9',
  tintSlateInk: '#334155',
  tintMint: '#ECFDF5',
  tintMintInk: '#065F46',
  tintSky: '#EFF6FF',
  tintSkyInk: '#1E40AF',
  tintSand: '#FEF3C7',
  tintSandInk: '#92400E',
  tintRose: '#FFF1F2',
  tintRoseInk: '#9F1239',

  // Editorial moody tones for interactive Student tiles & hero surfaces
  moodyMidnight: '#1E293B',
  moodyMidnightSoft: '#334155',
  moodyTerracotta: '#7C2D12',
  moodyTerracottaSoft: '#FFEDD5',
  moodyPine: '#064E3B',
  moodyPineSoft: '#D1FAE5',
  moodyPlum: '#4C1D95',
  moodyPlumSoft: '#EDE9FE',
  moodyEspresso: '#292524',
  moodyIndigo: '#1E3A5F',
  moodyIndigoSoft: '#E0E7FF',
  moodyCrimson: '#881337',
  moodyCrimsonSoft: '#FFE4E6',

  // Semantic status tones (calm soft pills)
  success: '#065F46',
  successBg: '#ECFDF5',
  successBorder: '#A7F3D0',

  warning: '#92400E',
  warningBg: '#FFFBEB',
  warningBorder: '#FDE68A',

  danger: '#B91C1C',
  dangerBg: '#FEF2F2',
  dangerBorder: '#FECACA',

  info: '#1D4ED8',
  infoBg: '#EFF6FF',
  infoBorder: '#BFDBFE',

  neutral: '#374151',
  neutralBg: '#F7F7F7',
  neutralBorder: '#EBEBEB',

  overlay: 'rgba(34, 34, 34, 0.45)',
} as const;

export type StatusTone = 'success' | 'warning' | 'danger' | 'info' | 'neutral' | 'primary';

export function getToneColors(tone: StatusTone) {
  switch (tone) {
    case 'success':
      return { text: colors.success, bg: colors.successBg, border: colors.successBorder };
    case 'warning':
      return { text: colors.warning, bg: colors.warningBg, border: colors.warningBorder };
    case 'danger':
      return { text: colors.danger, bg: colors.dangerBg, border: colors.dangerBorder };
    case 'info':
      return { text: colors.info, bg: colors.infoBg, border: colors.infoBorder };
    case 'primary':
      return { text: colors.primary, bg: colors.primaryLight, border: colors.primaryBorder };
    default:
      return { text: colors.neutral, bg: colors.neutralBg, border: colors.neutralBorder };
  }
}
