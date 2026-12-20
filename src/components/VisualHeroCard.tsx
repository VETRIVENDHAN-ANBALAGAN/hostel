import React from 'react';
import {
  Image,
  ImageSourcePropType,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ViewStyle,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { cardShadow, colors, radius, spacing } from '../theme';

export type HeroTint = 'rose' | 'sky' | 'mint' | 'sand' | 'slate';

const TINT_MAP: Record<HeroTint, { bg: string; ink: string; orb: string }> = {
  rose: { bg: colors.tintRose, ink: colors.tintRoseInk, orb: 'rgba(225, 29, 72, 0.10)' },
  sky: { bg: colors.tintSky, ink: colors.tintSkyInk, orb: 'rgba(30, 64, 175, 0.09)' },
  mint: { bg: colors.tintMint, ink: colors.tintMintInk, orb: 'rgba(6, 95, 70, 0.09)' },
  sand: { bg: colors.tintSand, ink: colors.tintSandInk, orb: 'rgba(180, 83, 9, 0.10)' },
  slate: { bg: colors.tintSlate, ink: colors.tintSlateInk, orb: 'rgba(51, 65, 85, 0.08)' },
};

interface VisualHeroCardProps {
  image?: ImageSourcePropType;
  tint?: HeroTint;
  icon: keyof typeof Ionicons.glyphMap;
  cornerBadge?: string;
  eyebrow?: string;
  title: string;
  subtitle: string;
  metricValue: string;
  metricLabel?: string;
  onPress?: () => void;
  style?: ViewStyle;
}

/**
 * Airbnb-inspired editorial showcase card.
 * Renders a crisp bundled architectural photograph when `image` is provided,
 * or falls back to a calm pastel geometric banner.
 */
export function VisualHeroCard({
  image,
  tint = 'slate',
  icon,
  cornerBadge,
  eyebrow,
  title,
  subtitle,
  metricValue,
  metricLabel,
  onPress,
  style,
}: VisualHeroCardProps) {
  const palette = TINT_MAP[tint];
  const Wrapper = onPress ? TouchableOpacity : View;

  return (
    <Wrapper activeOpacity={0.86} onPress={onPress} style={[styles.card, style]}>
      {image ? (
        <View style={styles.mediaWrap}>
          <Image source={image} style={styles.photo} resizeMode="cover" />
          <View style={styles.photoScrim} />
          {cornerBadge ? (
            <View style={styles.badge}>
              <Text style={styles.badgeText} numberOfLines={1}>
                {cornerBadge}
              </Text>
            </View>
          ) : null}
        </View>
      ) : (
        <View style={[styles.banner, { backgroundColor: palette.bg }]}>
          <View style={[styles.orbLarge, { backgroundColor: palette.orb }]} />
          <View style={[styles.orbSmall, { backgroundColor: palette.orb }]} />
          <View style={styles.iconCircle}>
            <Ionicons name={icon} size={26} color={palette.ink} />
          </View>
          {cornerBadge ? (
            <View style={styles.badge}>
              <Text style={styles.badgeText} numberOfLines={1}>
                {cornerBadge}
              </Text>
            </View>
          ) : null}
        </View>
      )}

      <View style={styles.body}>
        <View style={styles.left}>
          {eyebrow ? (
            <Text style={styles.eyebrow} numberOfLines={1}>
              {eyebrow}
            </Text>
          ) : null}
          <Text style={styles.title} numberOfLines={1}>
            {title}
          </Text>
          <Text style={styles.subtitle} numberOfLines={1}>
            {subtitle}
          </Text>
        </View>
        <View style={styles.right}>
          <Text style={styles.metricValue} numberOfLines={1}>
            {metricValue}
          </Text>
          {metricLabel ? (
            <Text style={styles.metricLabel} numberOfLines={1}>
              {metricLabel}
            </Text>
          ) : null}
        </View>
      </View>
    </Wrapper>
  );
}

const styles = StyleSheet.create({
  card: {
    width: 288,
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.borderSoft,
    overflow: 'hidden',
    ...cardShadow,
  },
  mediaWrap: {
    height: 144,
    width: '100%',
    position: 'relative',
    backgroundColor: colors.surfaceAlt,
  },
  photo: {
    width: '100%',
    height: '100%',
  },
  photoScrim: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.08)',
  },
  banner: {
    height: 136,
    padding: spacing.md,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  orbLarge: {
    position: 'absolute',
    width: 160,
    height: 160,
    borderRadius: 80,
    right: -40,
    top: -50,
  },
  orbSmall: {
    position: 'absolute',
    width: 96,
    height: 96,
    borderRadius: 48,
    left: -26,
    bottom: -34,
  },
  iconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(255,255,255,0.9)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    position: 'absolute',
    top: spacing.md,
    left: spacing.md,
    backgroundColor: 'rgba(255,255,255,0.95)',
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: radius.pill,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  body: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.lg - 1,
    gap: spacing.md,
  },
  left: {
    flex: 1,
  },
  eyebrow: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.primary,
    letterSpacing: 0.7,
    textTransform: 'uppercase',
    marginBottom: 3,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  subtitle: {
    fontSize: 13,
    color: colors.textMuted,
    marginTop: 3,
  },
  right: {
    alignItems: 'flex-end',
  },
  metricValue: {
    fontSize: 19,
    fontWeight: '700',
    color: colors.textPrimary,
    fontVariant: ['tabular-nums'],
  },
  metricLabel: {
    fontSize: 11,
    color: colors.textMuted,
    marginTop: 2,
  },
});
