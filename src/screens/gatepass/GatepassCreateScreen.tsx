import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useAppState } from '../../context/AppStateContext';
import { useFeedback } from '../../context/FeedbackContext';
import { GatepassType } from '../../types';
import { AppButton, Card, ChipSelect, FormField } from '../../components';
import { colors, radius, spacing, typography } from '../../theme';

export function GatepassCreateScreen() {
  const navigation = useNavigation<any>();
  const { students, linkedStudent, activeRole, rules, createGatepass } = useAppState();
  const { showPopup } = useFeedback();

  const selectableStudents =
    activeRole === 'student' ? [linkedStudent] : students;

  const [studentId, setStudentId] = useState(selectableStudents[0].studentId);
  const [type, setType] = useState<GatepassType>('Home Outpass');
  const [destination, setDestination] = useState('');
  const [reason, setReason] = useState('');
  const [fromDate, setFromDate] = useState('22 Dec 2026, 09:00 AM');
  const [toDate, setToDate] = useState('22 Dec 2026, 06:30 PM');

  const selectedStudent = students.find((s) => s.studentId === studentId);
  const blockedByRule =
    selectedStudent?.yearOfStudy === 1 &&
    type === 'Daily Outing' &&
    !rules.firstYearDailyOutingAllowed;

  const handleSubmit = () => {
    if (!destination.trim() || !reason.trim()) {
      showPopup({
        tone: 'warning',
        title: 'Missing Details',
        message: 'Please enter both your destination and reason.',
      });
      return;
    }
    const res = createGatepass({
      studentId,
      type,
      destination: destination.trim(),
      reason: reason.trim(),
      fromDate: fromDate.trim(),
      toDate: toDate.trim(),
    });
    if (!res.ok) {
      showPopup({
        tone: 'danger',
        icon: 'shield-outline',
        title: 'Policy Restriction',
        message: res.message,
      });
      return;
    }
    showPopup({
      tone: 'success',
      icon: 'ticket',
      title: 'Gatepass Submitted',
      message: res.message,
      primaryLabel: 'Done',
      onPrimary: () => navigation.goBack(),
    });
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>New Gatepass Request</Text>
      <Text style={styles.subtitle}>
        Workflow: Request → Warden Review → Approved Pass → Gate Exit → Gate Return.
      </Text>

      <Card style={{ marginTop: spacing.md }}>
        {activeRole !== 'student' ? (
          <ChipSelect
            label="Select Student (Test 1st-year rule with Harishankar)"
            options={selectableStudents.map((s) => ({
              label: `${s.name} (Yr ${s.yearOfStudy})`,
              value: s.studentId,
            }))}
            selected={studentId}
            onSelect={setStudentId}
          />
        ) : null}

        <ChipSelect
          label="Pass Type"
          options={[
            { label: 'Home Outpass', value: 'Home Outpass' },
            { label: 'Daily Outing', value: 'Daily Outing' },
          ]}
          selected={type}
          onSelect={setType}
        />

        {blockedByRule ? (
          <View style={styles.warningBox}>
            <Ionicons name="alert-circle-outline" size={18} color={colors.danger} />
            <Text style={styles.warningText}>
              PMIST Rule: First-year students are not permitted to submit Daily Outing requests.
              Switch to Home Outpass to continue.
            </Text>
          </View>
        ) : null}

        <FormField
          label="Destination"
          placeholder="e.g., Vallam / Thanjavur / Home City"
          value={destination}
          onChangeText={setDestination}
        />
        <FormField
          label="Reason"
          placeholder="Briefly state the purpose of travel..."
          value={reason}
          onChangeText={setReason}
          multiline
        />
        <FormField label="Departure Date & Time" value={fromDate} onChangeText={setFromDate} />
        <FormField label="Expected Return Date & Time" value={toDate} onChangeText={setToDate} />

        <AppButton
          title="Submit Request"
          onPress={handleSubmit}
          disabled={blockedByRule}
          style={{ marginTop: spacing.xs }}
        />
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, paddingBottom: spacing.xxxl },
  title: { ...typography.h1 },
  subtitle: { ...typography.bodyMuted, marginTop: 4 },
  warningBox: {
    flexDirection: 'row',
    gap: spacing.sm,
    backgroundColor: colors.dangerBg,
    borderWidth: 1,
    borderColor: colors.dangerBorder,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  warningText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 17,
    color: colors.danger,
    fontWeight: '500',
  },
});
