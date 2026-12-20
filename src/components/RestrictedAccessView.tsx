import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, spacing, typography } from '../theme';

interface RestrictedAccessViewProps {
  title?: string;
  message: string;
  roleLabel?: string;
}

export function RestrictedAccessView({
  title = 'Restricted Access',
  message,
  roleLabel,
}: RestrictedAccessViewProps) {
  return (
    <View style={styles.wrap}>
      <View style={styles.iconCircle}>
        <Ionicons name="lock-closed-outline" size={28} color={colors.danger} />
      </View>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.message}>{message}</Text>
      {roleLabel ? (
        <View style={styles.roleNote}>
          <Text style={styles.roleNoteText}>Current Role: {roleLabel}</Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.dangerBorder,
    borderRadius: radius.lg,
    padding: spacing.xxl,
    alignItems: 'center',
    marginTop: spacing.lg,
  },
  iconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.dangerBg,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  title: {
    ...typography.h2,
    color: colors.danger,
    marginBottom: spacing.xs,
  },
  message: {
    ...typography.bodyMuted,
    textAlign: 'center',
    marginBottom: spacing.md,
  },
  roleNote: {
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radius.pill,
    backgroundColor: colors.neutralBg,
  },
  roleNoteText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textSecondary,
  },
});
