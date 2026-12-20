import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, spacing } from '../theme';

interface InfoRowProps {
  label: string;
  value: string | number | undefined;
  last?: boolean;
}

export function InfoRow({ label, value, last }: InfoRowProps) {
  return (
    <View style={[styles.row, !last && styles.bordered]}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value} numberOfLines={2}>
        {value ?? '—'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingVertical: spacing.sm + 1,
    gap: spacing.md,
  },
  bordered: {
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },
  label: {
    fontSize: 13,
    color: colors.textMuted,
    flex: 0.42,
  },
  value: {
    fontSize: 13,
    fontWeight: '500',
    color: colors.textPrimary,
    flex: 0.58,
    textAlign: 'right',
  },
});
