import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useAppState } from '../../context/AppStateContext';
import { useFeedback } from '../../context/FeedbackContext';
import { LaundryTask, TaskStatus } from '../../types';
import { AppButton, Card, ChipSelect, FilterChips, FormField, InfoRow, StatusBadge } from '../../components';
import { colors, spacing, typography } from '../../theme';

const NEXT_STATUS: Record<TaskStatus, TaskStatus> = {
  Pending: 'Assigned',
  Assigned: 'In Progress',
  'In Progress': 'Completed',
  Completed: 'Completed',
};

export function LaundryDashboardScreen() {
  const { activeRole, laundryTasks, linkedStudent, updateLaundryStatus, createLaundryRequest } =
    useAppState();
  const { showPopup, showToast } = useFeedback();
  const [filter, setFilter] = useState('All');
  const [showForm, setShowForm] = useState(false);
  const [count, setCount] = useState('6');
  const [serviceType, setServiceType] = useState<LaundryTask['serviceType']>('Wash & Fold');

  const visible = laundryTasks.filter((t) => {
    if (activeRole === 'student' && t.studentId !== linkedStudent.studentId) return false;
    if (filter !== 'All' && t.status !== filter) return false;
    return true;
  });

  const handleSubmit = () => {
    const n = Number(count);
    if (!n || n < 1 || n > 20) {
      showPopup({
        tone: 'warning',
        title: 'Invalid Item Count',
        message: 'Please enter between 1 and 20 items per laundry batch.',
      });
      return;
    }
    createLaundryRequest(n, serviceType);
    setShowForm(false);
    showToast({
      tone: 'success',
      title: 'Laundry Request Logged',
      subtitle: `${n} items · ${serviceType}`,
    });
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.rowBetween}>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>Laundry Management</Text>
          <Text style={styles.subtitle}>Washing batches, pickup codes & completion status</Text>
        </View>
        {activeRole === 'student' ? (
          <AppButton
            title={showForm ? 'Close' : '+ Request'}
            onPress={() => setShowForm((s) => !s)}
            style={{ paddingVertical: 8, paddingHorizontal: 14 }}
          />
        ) : null}
      </View>

      {showForm ? (
        <Card style={{ marginTop: spacing.md, marginBottom: spacing.md }}>
          <FormField label="Number of Items" keyboardType="numeric" value={count} onChangeText={setCount} />
          <ChipSelect
            label="Service Type"
            options={[
              { label: 'Wash & Fold', value: 'Wash & Fold' },
              { label: 'Wash & Iron', value: 'Wash & Iron' },
              { label: 'Heavy Linen', value: 'Heavy Linen' },
            ]}
            selected={serviceType}
            onSelect={setServiceType}
          />
          <AppButton title="Submit Laundry Request" onPress={handleSubmit} />
        </Card>
      ) : null}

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
        {visible.map((t) => (
          <Card key={t.id}>
            <View style={styles.rowBetween}>
              <Text style={styles.code}>{t.pickupCode} · {t.serviceType}</Text>
              <StatusBadge label={t.status} />
            </View>
            <Text style={styles.name}>{t.studentName} (Room {t.room})</Text>
            <View style={{ marginTop: spacing.sm }}>
              <InfoRow label="Items" value={`${t.itemCount} clothes`} />
              <InfoRow label="Date" value={t.requestedDate} />
              <InfoRow label="Assigned Staff" value={t.assignedStaff} last />
            </View>
            {activeRole !== 'student' && t.status !== 'Completed' ? (
              <AppButton
                title={`Mark as ${NEXT_STATUS[t.status]}`}
                variant="secondary"
                onPress={() => updateLaundryStatus(t.id, NEXT_STATUS[t.status])}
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
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: spacing.sm },
  title: { ...typography.h1 },
  subtitle: { ...typography.caption, marginTop: 2 },
  code: { fontSize: 12, fontWeight: '700', color: colors.primary },
  name: { ...typography.h3, marginTop: 6 },
});
