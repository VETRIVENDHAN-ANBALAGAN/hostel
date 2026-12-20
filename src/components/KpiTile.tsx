import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, spacing, typography } from '../theme';

interface KpiTileProps {
  label: string;
  value: string | number;
  sublabel?: string;
  icon?: keyof typeof Ionicons.glyphMap;
  accent?: boolean;
  onPress?: () => void;
}

export function KpiTile({ label, value, sublabel, icon, accent, onPress }: KpiTileProps) {
  const Wrapper = onPress ? TouchableOpacity : View;
  return (
    <Wrapper
      activeOpacity={0.78}
      onPress={onPress}
      style={[styles.tile, accent && styles.accentTile]}
    >
      <View style={styles.topRow}>
        <Text style={[styles.label, accent && styles.accentLabel]} numberOfLines={1}>
          {label}
        </Text>
        {icon ? (
          <View style={[styles.iconPill, accent && styles.iconPillAccent]}>
            <Ionicons
              name={icon}
              size={15}
              color={accent ? colors.textInverse : colors.textPrimary}
            />
          </View>
        ) : null}
      </View>
      <Text style={[styles.value, accent && styles.accentValue]} numberOfLines={1}>
        {value}
      </Text>
      {sublabel ? (
        <Text style={[styles.sublabel, accent && styles.accentSublabel]} numberOfLines={1}>
          {sublabel}
        </Text>
      ) : null}
    </Wrapper>
  );
}

const styles = StyleSheet.create({
  tile: {
    flex: 1,
    minWidth: '46%',
    backgroundColor: colors.surfaceAlt, // Borderless calm Airbnb stat tile
    borderRadius: radius.lg,
    padding: spacing.lg,
  },
  accentTile: {
    backgroundColor: colors.ink,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textMuted,
    flex: 1,
    marginRight: spacing.xs,
  },
  accentLabel: {
    color: 'rgba(255,255,255,0.75)',
  },
  iconPill: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconPillAccent: {
    backgroundColor: 'rgba(255,255,255,0.14)',
  },
  value: {
    ...typography.kpi,
    color: colors.textPrimary,
  },
  accentValue: {
    color: colors.textInverse,
  },
  sublabel: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 4,
  },
  accentSublabel: {
    color: 'rgba(255,255,255,0.7)',
  },
});
