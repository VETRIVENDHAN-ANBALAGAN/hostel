import React from 'react';
import { ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { useAppState } from '../../context/AppStateContext';
import { Card, InfoRow, SectionHeader } from '../../components';
import { colors, spacing, typography } from '../../theme';

export function SystemSettingsScreen() {
  const { rules, updateRules } = useAppState();

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Institutional Rules & Settings</Text>
      <Text style={styles.subtitle}>
        Configurable hostel policies stored centrally. Changes apply immediately across the
        prototype.
      </Text>

      <SectionHeader title="Gatepass Eligibility" />
      <Card>
        <View style={styles.toggleRow}>
          <View style={{ flex: 1, paddingRight: spacing.md }}>
            <Text style={styles.toggleTitle}>First-Year Daily Outing Allowed</Text>
            <Text style={styles.toggleDesc}>
              Confirmed PMIST rule defaults this to OFF. First-year students cannot submit daily
              outing requests when disabled.
            </Text>
          </View>
          <Switch
            value={rules.firstYearDailyOutingAllowed}
            onValueChange={(val) => updateRules({ firstYearDailyOutingAllowed: val })}
            trackColor={{ false: colors.border, true: colors.primary }}
          />
        </View>
        <InfoRow label="Daily Outing Curfew" value={rules.dailyOutingCurfewTime} />
        <InfoRow label="Home Outpass Min. Notice" value={`${rules.homeOutpassMinNoticeHours} hours`} last />
      </Card>

      <SectionHeader title="Operations & Alerts" />
      <Card>
        <View style={styles.toggleRow}>
          <View style={{ flex: 1, paddingRight: spacing.md }}>
            <Text style={styles.toggleTitle}>Low-Stock Auto Alerts</Text>
            <Text style={styles.toggleDesc}>
              Notify Storekeeper and Purchase Office when stock hits reorder threshold.
            </Text>
          </View>
          <Switch
            value={rules.lowStockAutoAlertEnabled}
            onValueChange={(val) => updateRules({ lowStockAutoAlertEnabled: val })}
            trackColor={{ false: colors.border, true: colors.primary }}
          />
        </View>
        <InfoRow label="Max Laundry Items / Batch" value={`${rules.maxLaundryItemsPerBatch} items`} last />
      </Card>

      <SectionHeader title="Prototype Scope Notice" />
      <Card>
        <Text style={styles.note}>
          This prototype simulates operational state locally. It does not assume live BRAIN
          integration, biometric gate hardware, or production server sync.
        </Text>
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, paddingBottom: spacing.xxxl },
  title: { ...typography.h1 },
  subtitle: { ...typography.bodyMuted, marginTop: 4 },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
    marginBottom: spacing.xs,
  },
  toggleTitle: { fontSize: 14, fontWeight: '600', color: colors.textPrimary },
  toggleDesc: { fontSize: 12, color: colors.textMuted, marginTop: 2, lineHeight: 17 },
  note: { ...typography.bodyMuted },
});
