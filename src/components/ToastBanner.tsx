import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors, floatingShadow, radius, spacing } from '../theme';
import { PopupTone } from './BrandedPopupModal';

export interface ToastConfig {
  tone?: PopupTone;
  title: string;
  subtitle?: string;
}

interface ToastBannerProps {
  config: ToastConfig | null;
  onDismiss: () => void;
}

const ICON_COLOR: Record<PopupTone, string> = {
  success: '#34D399',
  assigned: '#93C5FD',
  info: '#60A5FA',
  warning: '#FBBF24',
  danger: '#F87171',
};

const ICON_NAME: Record<PopupTone, keyof typeof Ionicons.glyphMap> = {
  success: 'checkmark-circle',
  assigned: 'person-add',
  info: 'information-circle',
  warning: 'alert-circle',
  danger: 'close-circle',
};

/**
 * Floating moody top toast for crisp non-blocking status feedback.
 */
export function ToastBanner({ config, onDismiss }: ToastBannerProps) {
  const insets = useSafeAreaInsets();
  if (!config) return null;
  const tone = config.tone ?? 'success';

  return (
    <View style={[styles.wrap, { top: Math.max(insets.top + 8, 16) }]} pointerEvents="box-none">
      <TouchableOpacity activeOpacity={0.9} onPress={onDismiss} style={styles.pill}>
        <Ionicons name={ICON_NAME[tone]} size={20} color={ICON_COLOR[tone]} />
        <View style={{ flex: 1 }}>
          <Text style={styles.title} numberOfLines={1}>
            {config.title}
          </Text>
          {config.subtitle ? (
            <Text style={styles.subtitle} numberOfLines={1}>
              {config.subtitle}
            </Text>
          ) : null}
        </View>
        <Ionicons name="close" size={16} color="rgba(255,255,255,0.55)" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    left: spacing.lg,
    right: spacing.lg,
    zIndex: 9999,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.moodyMidnight,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    ...floatingShadow,
  },
  title: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textInverse,
  },
  subtitle: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.75)',
    marginTop: 1,
  },
});
