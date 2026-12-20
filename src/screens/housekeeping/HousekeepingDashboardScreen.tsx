import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useAppState } from '../../context/AppStateContext';
import { TaskStatus } from '../../types';
import { AppButton, Card, FilterChips, InfoRow, StatusBadge } from '../../components';
import { colors, spacing, typography } from '../../theme';

const NEXT_STATUS: Record<TaskStatus, TaskStatus> = {
  Pending: 'Assigned',
  Assigned: 'In Progress',
  'In Progress': 'Completed',
  Completed: 'Completed',
};

export function HousekeepingDashboardScreen() {
  const { housekeepingTasks, updateHousekeepingStatus } = useAppState();
  const [filter, setFilter] = useState('All');

  const tasks = housekeepingTasks.filter((t) => filter === 'All' || t.status === filter);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Housekeeping & Cleaning</Text>
      <Text style={styles.subtitle}>
        Room cleaning, common-area schedules & shift assignments
      </Text>

      <FilterChips
        options={[
          { label: 'All', value: 'All' },
          { label: 'Pending', value: 'Pending' },
          { label: 'Assigned', value: 'Assigned' },
          { label: 'In Progress', value: 'In Progress' },
          { label: 'Completed', value: 'Completed' },
        ]}
        selected={filter}
        onSelect={setFilter}
      />

      <View style={{ gap: spacing.sm, marginTop: spacing.sm }}>
        {tasks.map((t) => (
          <Card key={t.id}>
            <View style={styles.rowBetween}>
              <Text style={styles.area}>{t.area}</Text>
              <StatusBadge label={t.status} />
            </View>
            <View style={{ marginTop: spacing.sm }}>
              <InfoRow label="Task Type" value={t.taskType} />
              <InfoRow label="Block & Time" value={`${t.block} · ${t.scheduledTime}`} />
              <InfoRow label="Assigned Staff" value={t.assignedStaff} last={!t.notes} />
              {t.notes ? <InfoRow label="Notes" value={t.notes} last /> : null}
            </View>
            {t.status !== 'Completed' ? (
              <AppButton
                title={`Mark as ${NEXT_STATUS[t.status]}`}
                variant="secondary"
                onPress={() => updateHousekeepingStatus(t.id, NEXT_STATUS[t.status])}
                style={{ marginTop: spacing.md }}
              />
            ) : null}
          </Card>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, paddingBottom: spacing.xxxl },
  title: { ...typography.h1 },
  subtitle: { ...typography.caption, marginTop: 2, marginBottom: spacing.md },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: spacing.sm },
  area: { ...typography.h3, flex: 1 },
});
