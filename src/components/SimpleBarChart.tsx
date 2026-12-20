import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing } from '../theme';

export interface BarDatum {
  label: string;
  value: number;
  unit?: string;
  color?: string;
}

interface SimpleBarChartProps {
  data: BarDatum[];
  maxOverride?: number;
}

export function SimpleBarChart({ data, maxOverride }: SimpleBarChartProps) {
  const maxVal = maxOverride ?? Math.max(...data.map((d) => d.value), 1);

  return (
    <View style={styles.wrap}>
      {data.map((item) => {
        const pct = Math.min(100, Math.max(2, (item.value / maxVal) * 100));
        return (
          <View key={item.label} style={styles.row}>
            <View style={styles.labelRow}>
              <Text style={styles.label}>{item.label}</Text>
              <Text style={styles.value}>
                {item.value}
                {item.unit ? ` ${item.unit}` : ''}
              </Text>
            </View>
            <View style={styles.track}>
              <View
                style={[
                  styles.fill,
                  { width: `${pct}%`, backgroundColor: item.color ?? colors.primary },
                ]}
              />
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: spacing.md,
  },
  row: {
    gap: 5,
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  label: {
    fontSize: 12,
    fontWeight: '500',
    color: colors.textSecondary,
  },
  value: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textPrimary,
    fontVariant: ['tabular-nums'],
  },
  track: {
    height: 8,
    borderRadius: radius.pill,
    backgroundColor: colors.neutralBg,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: radius.pill,
  },
});
