import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { colors, floatingShadow, radius, spacing } from '../theme';

interface StickyActionBarProps {
  title: string;
  subtitle?: string;
  ctaLabel: string;
  onPress: () => void;
  disabled?: boolean;
  secondaryLabel?: string;
  onSecondaryPress?: () => void;
}

/**
 * MakeMyTrip / Airbnb-style sticky bottom confirmation bar.
 * Anchors the primary call-to-action cleanly while keeping the page airy.
 */
export function StickyActionBar({
  title,
  subtitle,
  ctaLabel,
  onPress,
  disabled,
  secondaryLabel,
  onSecondaryPress,
}: StickyActionBarProps) {
  return (
    <View style={styles.bar}>
      <View style={styles.left}>
        <Text style={styles.title} numberOfLines={1}>
          {title}
        </Text>
        {subtitle ? (
          <Text style={styles.subtitle} numberOfLines={1}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      <View style={styles.actions}>
        {secondaryLabel && onSecondaryPress ? (
          <TouchableOpacity
            activeOpacity={0.75}
            onPress={onSecondaryPress}
            style={styles.secondaryBtn}
          >
            <Text style={styles.secondaryText}>{secondaryLabel}</Text>
          </TouchableOpacity>
        ) : null}
        <TouchableOpacity
          activeOpacity={0.85}
          disabled={disabled}
          onPress={onPress}
          style={[styles.cta, disabled && { opacity: 0.45 }]}
        >
          <Text style={styles.ctaText} numberOfLines={1}>
            {ctaLabel}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.divider,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md + 2,
    ...floatingShadow,
  },
  left: {
    flex: 1,
  },
  title: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  subtitle: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 1,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  secondaryBtn: {
    paddingHorizontal: spacing.md,
    paddingVertical: 11,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
  },
  secondaryText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  cta: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.xl,
    paddingVertical: 12,
    borderRadius: radius.pill,
  },
  ctaText: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.textInverse,
  },
});
