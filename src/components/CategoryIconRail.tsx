import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing } from '../theme';

export interface CategoryRailItem {
  key: string;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
}

interface CategoryIconRailProps {
  items: CategoryRailItem[];
  activeKey: string;
  onSelect: (key: string) => void;
}

/**
 * Airbnb's signature horizontal icon-above-label category strip
 * with a clean bottom underline indicator on the active item.
 */
export function CategoryIconRail({
  items,
  activeKey,
  onSelect,
}: CategoryIconRailProps) {
  return (
    <View style={styles.wrapper}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.rail}
      >
        {items.map((item) => {
          const active = item.key === activeKey;
          return (
            <TouchableOpacity
              key={item.key}
              activeOpacity={0.72}
              onPress={() => onSelect(item.key)}
              style={styles.tab}
            >
              <Ionicons
                name={item.icon}
                size={22}
                color={active ? colors.textPrimary : colors.textMuted}
              />
              <Text
                style={[styles.label, active && styles.labelActive]}
                numberOfLines={1}
              >
                {item.label}
              </Text>
              <View style={[styles.underline, active && styles.underlineActive]} />
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
    marginHorizontal: -spacing.xl,
    marginBottom: spacing.xl,
  },
  rail: {
    paddingHorizontal: spacing.xl,
    gap: spacing.xl + 4,
    flexDirection: 'row',
  },
  tab: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: spacing.xs,
    minWidth: 48,
  },
  label: {
    fontSize: 12,
    fontWeight: '500',
    color: colors.textMuted,
    marginTop: 6,
    marginBottom: spacing.sm + 2,
  },
  labelActive: {
    fontWeight: '700',
    color: colors.textPrimary,
  },
  underline: {
    height: 2.5,
    width: '100%',
    borderRadius: 2,
    backgroundColor: 'transparent',
  },
  underlineActive: {
    backgroundColor: colors.textPrimary,
  },
});
