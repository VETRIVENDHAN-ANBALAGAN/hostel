import React from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, floatingShadow, radius, spacing } from '../theme';

interface FloatingSearchBarProps {
  placeholder?: string;
  subPlaceholder?: string;
  value?: string;
  onChangeText?: (text: string) => void;
  onPress?: () => void;
  rightIcon?: keyof typeof Ionicons.glyphMap;
  onRightPress?: () => void;
}

/**
 * Iconic Airbnb-style floating search pill with soft diffused shadow.
 * Supports either direct typing (`value`/`onChangeText`) or tap-to-open (`onPress`).
 */
export function FloatingSearchBar({
  placeholder = 'Search hostel services',
  subPlaceholder,
  value,
  onChangeText,
  onPress,
  rightIcon = 'options-outline',
  onRightPress,
}: FloatingSearchBarProps) {
  const isInteractiveInput = typeof onChangeText === 'function';

  return (
    <View style={styles.row}>
      {isInteractiveInput ? (
        <View style={styles.pill}>
          <Ionicons name="search" size={18} color={colors.textPrimary} />
          <TextInput
            value={value}
            onChangeText={onChangeText}
            placeholder={placeholder}
            placeholderTextColor={colors.textMuted}
            style={styles.input}
            returnKeyType="search"
          />
          {value ? (
            <TouchableOpacity onPress={() => onChangeText('')} hitSlop={8}>
              <Ionicons name="close-circle" size={18} color={colors.textMuted} />
            </TouchableOpacity>
          ) : null}
        </View>
      ) : (
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={onPress}
          style={styles.pill}
        >
          <Ionicons name="search" size={18} color={colors.textPrimary} />
          <View style={styles.textWrap}>
            <Text style={styles.placeholderTitle} numberOfLines={1}>
              {placeholder}
            </Text>
            {subPlaceholder ? (
              <Text style={styles.placeholderSub} numberOfLines={1}>
                {subPlaceholder}
              </Text>
            ) : null}
          </View>
        </TouchableOpacity>
      )}

      {onRightPress ? (
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={onRightPress}
          style={styles.filterBtn}
        >
          <Ionicons name={rightIcon} size={18} color={colors.textPrimary} />
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm + 2,
  },
  pill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.borderSoft,
    paddingHorizontal: spacing.lg,
    minHeight: 52,
    ...floatingShadow,
  },
  textWrap: {
    flex: 1,
    justifyContent: 'center',
  },
  placeholderTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  placeholderSub: {
    fontSize: 11,
    color: colors.textMuted,
    marginTop: 1,
  },
  input: {
    flex: 1,
    fontSize: 14,
    fontWeight: '500',
    color: colors.textPrimary,
    paddingVertical: 10,
  },
  filterBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
