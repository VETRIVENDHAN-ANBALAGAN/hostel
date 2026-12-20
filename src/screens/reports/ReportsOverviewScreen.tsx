import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useAppState } from '../../context/AppStateContext';
import { canAccessModule, ROLES } from '../../constants';
import { formatCurrencyINR } from '../../utils/formatters';
import {
  Card,
  InfoRow,
  KpiTile,
  RestrictedAccessView,
  SectionHeader,
  SimpleBarChart,
} from '../../components';
import { colors, spacing, typography } from '../../theme';

export function ReportsOverviewScreen() {
  const {
    activeRole,
    rooms,
    gatepasses,
    mealSessions,
    tickets,
    housekeepingTasks,
    inventory,
    purchases,
    medicalIncidents,
  } = useAppState();

  if (activeRole && !canAccessModule(activeRole, 'reports')) {
    return (
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        <RestrictedAccessView
          title="Reports Restricted"
          message="Consolidated occupancy, mess, and operational reports are only accessible to authorized management roles."
          roleLabel={ROLES[activeRole].label}
        />
      </ScrollView>
    );
  }

  const residentialRooms = rooms.filter((r) => !r.isGuestRoom);
  const totalCapacity = residentialRooms.reduce((s, r) => s + r.capacity, 0);
  const totalOccupied = residentialRooms.reduce((s, r) => s + r.occupants.length, 0);
  const occupancyPct = totalCapacity ? Math.round((totalOccupied / totalCapacity) * 100) : 0;

  const pendingPasses = gatepasses.filter((g) => g.status === 'Pending').length;
  const checkedOutCount = gatepasses.filter((g) => g.status === 'Checked Out').length;
  const openTickets = tickets.filter((t) => !['Resolved', 'Closed'].includes(t.status)).length;
  const lowStock = inventory.filter((i) => i.availableQty <= i.reorderLevel).length;
  const pendingPoTotal = purchases
    .filter((p) => p.paymentStatus !== 'Paid')
    .reduce((s, p) => s + p.estimatedCost, 0);
  const hkCompleted = housekeepingTasks.filter((t) => t.status === 'Completed').length;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.kpiGrid}>
        <KpiTile
          label="Occupancy Rate"
          value={`${occupancyPct}%`}
          sublabel={`${totalOccupied}/${totalCapacity} demo beds`}
          icon="bed-outline"
          accent
        />
        <KpiTile
          label="Pending Passes"
          value={pendingPasses}
          sublabel={`${checkedOutCount} currently out`}
          icon="exit-outline"
        />
        <KpiTile
          label="Open Tickets"
          value={openTickets}
          sublabel={`${tickets.length} total tickets`}
          icon="clipboard-outline"
        />
        <KpiTile
          label="Low Stock SKUs"
          value={lowStock}
          sublabel={`${formatCurrencyINR(pendingPoTotal)} open POs`}
          icon="cube-outline"
        />
      </View>

      <SectionHeader title="Mess Attendance by Session (Today)" />
      <Card>
        <SimpleBarChart
          data={mealSessions.map((m) => ({
            label: `${m.label} (${m.time})`,
            value: m.attendanceCount,
            unit: 'students',
          }))}
          maxOverride={412}
        />
      </Card>

      <SectionHeader title="Tickets by Category" />
      <Card>
        <SimpleBarChart
          data={[
            {
              label: 'Maintenance',
              value: tickets.filter((t) => t.category === 'Maintenance').length,
              color: colors.primary,
            },
            {
              label: 'Cleaning',
              value: tickets.filter((t) => t.category === 'Cleaning').length,
              color: colors.info,
            },
            {
              label: 'Laundry',
              value: tickets.filter((t) => t.category === 'Laundry').length,
              color: colors.warning,
            },
            {
              label: 'Other / Room',
              value: tickets.filter(
                (t) => !['Maintenance', 'Cleaning', 'Laundry'].includes(t.category)
              ).length,
              color: colors.neutral,
            },
          ]}
        />
      </Card>

      <SectionHeader title="Operational Summary" />
      <Card>
        <InfoRow label="Housekeeping Completed" value={`${hkCompleted} / ${housekeepingTasks.length} tasks`} />
        <InfoRow label="Purchase Orders Total" value={`${purchases.length} orders`} />
        <InfoRow label="Health Requests (Summary Only)" value={`${medicalIncidents.filter((m) => m.status !== 'Resolved').length} active`} last />
      </Card>
      <Text style={styles.privacyNote}>
        * Confidential medical details and clinical notes are excluded from institutional reports.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, paddingBottom: spacing.xxxl },
  title: { ...typography.h1 },
  subtitle: { ...typography.caption, marginTop: 2 },
  kpiGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginTop: spacing.md },
  privacyNote: {
    fontSize: 11,
    color: colors.textMuted,
    marginTop: spacing.sm,
    fontStyle: 'italic',
  },
});
