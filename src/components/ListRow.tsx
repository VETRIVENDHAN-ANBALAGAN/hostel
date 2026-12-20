import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, spacing } from '../theme';
import { StatusBadge } from './StatusBadge';

interface ListRowProps {
  icon?: keyof typeof Ionicons.glyphMap;
  title: string;
  subtitle?: string;
  badge?: string;
  rightText?: string;
  onPress?: () => void;
  last?: boolean;
  chevron?: boolean;
}

/**
 * Airy borderless Airbnb-style list row with generous vertical breathing room.
 */
export function ListRow({
  icon,
  title,
  subtitle,
  badge,
  rightText,
  onPress,
  last,
  chevron = true,
}: ListRowProps) {
  const Wrapper = onPress ? TouchableOpacity : View;
  return (
    <Wrapper
      activeOpacity={0.72}
      onPress={onPress}
      style={[styles.row, !last && styles.bordered]}
    >
      {icon ? (
        <View style={styles.iconBox}>
          <Ionicons name={icon} size={20} color={colors.textPrimary} />
        </View>
      ) : null}
      <View style={styles.body}>
        <Text style={styles.title} numberOfLines={1}>
          {title}
        </Text>
        {subtitle ? (
          <Text style={styles.subtitle} numberOfLines={1}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      <View style={styles.right}>
        {badge ? <StatusBadge label={badge} /> : null}
        {rightText ? <Text style={styles.rightText}>{rightText}</Text> : null}
        {onPress && chevron ? (
          <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
        ) : null}
      </View>
    </Wrapper>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.md + 3,
    gap: spacing.md + 2,
  },
  bordered: {
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    flex: 1,
    justifyContent: 'center',
  },
  title: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  subtitle: {
    fontSize: 13,
    color: colors.textMuted,
    marginTop: 2,
  },
  right: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  rightText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textSecondary,
  },
});
