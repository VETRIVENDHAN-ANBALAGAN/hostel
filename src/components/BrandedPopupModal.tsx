import React from 'react';
import { Modal, Pressable, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, floatingShadow, radius, spacing, typography } from '../theme';

export type PopupTone = 'success' | 'info' | 'warning' | 'danger' | 'assigned';

export interface BrandedPopupConfig {
  tone?: PopupTone;
  icon?: keyof typeof Ionicons.glyphMap;
  title: string;
  message: string;
  meta?: string;
  primaryLabel?: string;
  onPrimary?: () => void;
  secondaryLabel?: string;
  onSecondary?: () => void;
}

const TONE_PALETTE: Record<
  PopupTone,
  { bg: string; iconColor: string; defaultIcon: keyof typeof Ionicons.glyphMap; btnBg: string }
> = {
  success: {
    bg: colors.successBg,
    iconColor: colors.success,
    defaultIcon: 'checkmark-circle',
    btnBg: colors.ink,
  },
  assigned: {
    bg: colors.moodyIndigoSoft,
    iconColor: colors.moodyIndigo,
    defaultIcon: 'person-add',
    btnBg: colors.moodyIndigo,
  },
  info: {
    bg: colors.infoBg,
    iconColor: colors.info,
    defaultIcon: 'information-circle',
    btnBg: colors.ink,
  },
  warning: {
    bg: colors.warningBg,
    iconColor: colors.warning,
    defaultIcon: 'alert-circle',
    btnBg: colors.primary,
  },
  danger: {
    bg: colors.dangerBg,
    iconColor: colors.danger,
    defaultIcon: 'close-circle',
    btnBg: colors.danger,
  },
};

interface BrandedPopupModalProps {
  config: BrandedPopupConfig | null;
  onDismiss: () => void;
}

/**
 * Custom PMIST-branded modal popup replacing static Android Alert.alert dialogs.
 */
export function BrandedPopupModal({ config, onDismiss }: BrandedPopupModalProps) {
  if (!config) return null;
  const tone = config.tone ?? 'success';
  const palette = TONE_PALETTE[tone];

  return (
    <Modal visible transparent animationType="fade" onRequestClose={onDismiss}>
      <Pressable style={styles.backdrop} onPress={onDismiss}>
        <Pressable style={styles.card} onPress={() => {}}>
          <View style={styles.brandTag}>
            <View style={styles.brandDot} />
            <Text style={styles.brandText}>PMIST HOSTEL</Text>
          </View>

          <View style={[styles.iconHalo, { backgroundColor: palette.bg }]}>
            <Ionicons
              name={config.icon ?? palette.defaultIcon}
              size={30}
              color={palette.iconColor}
            />
          </View>

          <Text style={styles.title}>{config.title}</Text>
          <Text style={styles.message}>{config.message}</Text>

          {config.meta ? (
            <View style={styles.metaPill}>
              <Text style={styles.metaText} numberOfLines={1}>
                {config.meta}
              </Text>
            </View>
          ) : null}

          <View style={styles.actions}>
            {config.secondaryLabel ? (
              <TouchableOpacity
                activeOpacity={0.8}
                style={styles.secondaryBtn}
                onPress={() => {
                  const cb = config.onSecondary;
                  onDismiss();
                  cb?.();
                }}
              >
                <Text style={styles.secondaryText}>{config.secondaryLabel}</Text>
              </TouchableOpacity>
            ) : null}
            <TouchableOpacity
              activeOpacity={0.85}
              style={[styles.primaryBtn, { backgroundColor: palette.btnBg }]}
              onPress={() => {
                const cb = config.onPrimary;
                onDismiss();
                cb?.();
              }}
            >
              <Text style={styles.primaryText}>{config.primaryLabel ?? 'Done'}</Text>
            </TouchableOpacity>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.52)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
  },
  card: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: colors.surface,
    borderRadius: radius.xl + 2,
    paddingHorizontal: spacing.xl + 2,
    paddingTop: spacing.lg + 2,
    paddingBottom: spacing.xl,
    alignItems: 'center',
    ...floatingShadow,
  },
  brandTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: spacing.md,
  },
  brandDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.primary,
  },
  brandText: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.textMuted,
    letterSpacing: 1.1,
  },
  iconHalo: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md + 2,
  },
  title: {
    ...typography.h1,
    textAlign: 'center',
    marginBottom: spacing.xs + 2,
  },
  message: {
    ...typography.bodyMuted,
    textAlign: 'center',
    lineHeight: 20,
  },
  metaPill: {
    marginTop: spacing.md,
    backgroundColor: colors.surfaceAlt,
    paddingHorizontal: spacing.md + 2,
    paddingVertical: 7,
    borderRadius: radius.pill,
  },
  metaText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.sm + 2,
    marginTop: spacing.xl,
    width: '100%',
  },
  secondaryBtn: {
    flex: 1,
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.pill,
    paddingVertical: 13,
    alignItems: 'center',
  },
  secondaryText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  primaryBtn: {
    flex: 1,
    borderRadius: radius.pill,
    paddingVertical: 13,
    alignItems: 'center',
  },
  primaryText: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.textInverse,
  },
});
