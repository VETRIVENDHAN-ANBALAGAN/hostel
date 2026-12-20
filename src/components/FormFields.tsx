import React, { useState } from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  TouchableOpacity,
  View,
  ViewStyle,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, spacing } from '../theme';

interface FormFieldProps extends TextInputProps {
  label: string;
  helperText?: string;
  isPassword?: boolean;
}

export function FormField({
  label,
  helperText,
  isPassword,
  style,
  multiline,
  ...props
}: FormFieldProps) {
  const [hidden, setHidden] = useState(Boolean(isPassword));

  return (
    <View style={styles.fieldWrap}>
      <Text style={styles.label}>{label}</Text>
      <View style={[styles.inputBox, multiline && styles.multilineBox]}>
        <TextInput
          placeholderTextColor={colors.textMuted}
          multiline={multiline}
          secureTextEntry={isPassword ? hidden : false}
          textAlignVertical={multiline ? 'top' : 'center'}
          style={[styles.input, multiline && styles.multiline, style]}
          {...props}
        />
        {isPassword ? (
          <TouchableOpacity
            onPress={() => setHidden((h) => !h)}
            hitSlop={10}
            style={styles.eyeBtn}
          >
            <Ionicons
              name={hidden ? 'eye-outline' : 'eye-off-outline'}
              size={19}
              color={colors.textMuted}
            />
          </TouchableOpacity>
        ) : null}
      </View>
      {helperText ? <Text style={styles.helper}>{helperText}</Text> : null}
    </View>
  );
}

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'danger' | 'outline' | 'ink';
  disabled?: boolean;
  loading?: boolean;
  style?: ViewStyle;
}

export function AppButton({
  title,
  onPress,
  variant = 'primary',
  disabled,
  loading,
  style,
}: ButtonProps) {
  const containerStyle = [
    styles.button,
    variant === 'primary' && styles.primaryBtn,
    variant === 'ink' && styles.inkBtn,
    variant === 'secondary' && styles.secondaryBtn,
    variant === 'outline' && styles.outlineBtn,
    variant === 'danger' && styles.dangerBtn,
    disabled && styles.disabledBtn,
    style,
  ];
  const textStyle = [
    styles.buttonText,
    variant === 'secondary' && styles.secondaryBtnText,
    variant === 'outline' && styles.outlineBtnText,
    variant === 'danger' && styles.dangerBtnText,
  ];

  return (
    <TouchableOpacity
      activeOpacity={0.82}
      disabled={disabled || loading}
      onPress={onPress}
      style={containerStyle}
    >
      {loading ? (
        <ActivityIndicator
          color={variant === 'primary' || variant === 'ink' ? colors.textInverse : colors.primary}
          size="small"
        />
      ) : (
        <Text style={textStyle} numberOfLines={1}>
          {title}
        </Text>
      )}
    </TouchableOpacity>
  );
}

interface ChipSelectProps<T extends string> {
  label: string;
  options: { label: string; value: T }[];
  selected: T;
  onSelect: (val: T) => void;
}

export function ChipSelect<T extends string>({
  label,
  options,
  selected,
  onSelect,
}: ChipSelectProps<T>) {
  return (
    <View style={styles.fieldWrap}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.chipWrap}>
        {options.map((opt) => {
          const active = opt.value === selected;
          return (
            <TouchableOpacity
              key={opt.value}
              activeOpacity={0.78}
              onPress={() => onSelect(opt.value)}
              style={[styles.selectChip, active && styles.selectChipActive]}
            >
              <Text style={[styles.selectChipText, active && styles.selectChipTextActive]}>
                {opt.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fieldWrap: {
    marginBottom: spacing.md + 2,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textSecondary,
    marginBottom: 6,
  },
  inputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: '#D6D6D6',
    borderRadius: radius.md,
    paddingHorizontal: spacing.md + 2,
  },
  multilineBox: {
    alignItems: 'flex-start',
  },
  input: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 14,
    color: colors.textPrimary,
  },
  multiline: {
    minHeight: 88,
    paddingTop: 12,
  },
  eyeBtn: {
    paddingLeft: spacing.sm,
  },
  helper: {
    fontSize: 11,
    color: colors.textMuted,
    marginTop: 4,
  },
  button: {
    paddingVertical: 14,
    paddingHorizontal: spacing.xl,
    borderRadius: radius.pill, // Full pill CTA (Airbnb / MakeMyTrip feel)
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  primaryBtn: {
    backgroundColor: colors.primary,
  },
  inkBtn: {
    backgroundColor: colors.ink,
  },
  secondaryBtn: {
    backgroundColor: colors.surfaceAlt,
  },
  outlineBtn: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.textPrimary,
  },
  dangerBtn: {
    backgroundColor: colors.dangerBg,
  },
  disabledBtn: {
    opacity: 0.45,
  },
  buttonText: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.textInverse,
  },
  secondaryBtnText: {
    color: colors.textPrimary,
  },
  outlineBtnText: {
    color: colors.textPrimary,
  },
  dangerBtnText: {
    color: colors.danger,
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  selectChip: {
    paddingHorizontal: spacing.md + 2,
    paddingVertical: 8,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  selectChipActive: {
    backgroundColor: colors.ink,
    borderColor: colors.ink,
  },
  selectChipText: {
    fontSize: 12,
    fontWeight: '500',
    color: colors.textSecondary,
  },
  selectChipTextActive: {
    color: colors.textInverse,
    fontWeight: '600',
  },
});
