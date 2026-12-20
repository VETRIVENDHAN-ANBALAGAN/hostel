import React from 'react';
import { StyleSheet, Text, View, ViewStyle } from 'react-native';
import { getToneColors, radius, StatusTone } from '../theme';
import { getStatusTone } from '../constants';

interface StatusBadgeProps {
  label: string;
  tone?: StatusTone;
  style?: ViewStyle;
}

export function StatusBadge({ label, tone, style }: StatusBadgeProps) {
  const palette = getToneColors(tone ?? getStatusTone(label));
  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: palette.bg, borderColor: palette.border },
        style,
      ]}
    >
      <Text style={[styles.text, { color: palette.text }]} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: radius.pill,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  text: {
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 0.1,
  },
});
