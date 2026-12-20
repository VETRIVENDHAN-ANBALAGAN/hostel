import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useAppState } from '../../context/AppStateContext';
import {
  canViewAllStudents,
  canViewConfidentialHealth,
  HOSTEL_IMAGES,
  ROLES,
} from '../../constants';
import {
  AppButton,
  Card,
  EmptyState,
  InfoRow,
  RestrictedAccessView,
  SectionHeader,
  VisualHeroCard,
} from '../../components';
import { colors, spacing, typography } from '../../theme';

export function StudentDetailScreen() {
  const route = useRoute<any>();
  const navigation = useNavigation<any>();
  const { students, gatepasses, tickets, activeRole, linkedStudent } = useAppState();
  const targetId = route.params?.studentId ?? linkedStudent.studentId;
  const student = students.find((s) => s.studentId === targetId);

  const isOwnStudentProfile = activeRole === 'student' && targetId === linkedStudent.studentId;
  const canInspectOthers = activeRole ? canViewAllStudents(activeRole) : false;

  if (activeRole && !isOwnStudentProfile && !canInspectOthers) {
    return (
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        <RestrictedAccessView
          title="Student Record Restricted"
          message="You do not have permission to view this student's personal details or emergency contacts."
          roleLabel={ROLES[activeRole].label}
        />
      </ScrollView>
    );
  }

  if (!student) {
    return (
      <View style={styles.container}>
        <EmptyState title="Student not found" />
      </View>
    );
  }

  const studentPasses = gatepasses.filter((g) => g.studentId === student.studentId);
  const studentTickets = tickets.filter((t) => t.raisedBy === student.name);
  const medicalAccess = activeRole ? canViewConfidentialHealth(activeRole) : false;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <VisualHeroCard
        image={HOSTEL_IMAGES.room}
        icon="bed-outline"
        cornerBadge={student.status}
        eyebrow={`${student.studentId} · Year ${student.yearOfStudy}`}
        title={student.name}
        subtitle={`${student.hostelName} · ${student.block} · ${student.roomNumber}`}
        metricValue={student.bedNumber}
        metricLabel={student.roomNumber}
        style={{ width: '100%', marginBottom: spacing.sm }}
      />

      <SectionHeader title="Hostel & Room Allocation" />
      <Card>
        <InfoRow label="Hostel Name" value={student.hostelName} />
        <InfoRow label="Block" value={student.block} />
        <InfoRow label="Room Number" value={student.roomNumber} />
        <InfoRow label="Bed Number" value={student.bedNumber} />
        <InfoRow label="Admission Date" value={student.admissionDate} last />
      </Card>

      <SectionHeader title="Personal & Contact Information" />
      <Card>
        <InfoRow label="Phone" value={student.phone} />
        <InfoRow label="Email" value={student.email} />
        <InfoRow label="Home City" value={student.homeCity} />
        <InfoRow label="Blood Group" value={student.bloodGroup} last />
      </Card>

      <SectionHeader title="Parent / Guardian & Emergency Contact" />
      <Card>
        <InfoRow label="Parent / Guardian" value={`${student.parentName} (${student.parentRelation})`} />
        <InfoRow label="Parent Phone" value={student.parentPhone} />
        <InfoRow label="Parent Email" value={student.parentEmail} />
        <InfoRow
          label="Emergency Contact"
          value={`${student.emergencyContactName} · ${student.emergencyContactPhone}`}
          last
        />
      </Card>

      <SectionHeader title="Recent Hostel Records" />
      <Card>
        <InfoRow label="Gatepass Requests" value={`${studentPasses.length} records`} />
        <InfoRow label="Service Tickets Raised" value={`${studentTickets.length} tickets`} last />
      </Card>

      {medicalAccess ? (
        <View style={{ marginTop: spacing.lg }}>
          <AppButton
            title="View Restricted Health Profile"
            onPress={() => navigation.navigate('HealthProfile', { studentId: student.studentId })}
          />
        </View>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { paddingHorizontal: spacing.xl, paddingTop: spacing.lg, paddingBottom: 60 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: spacing.sm },
  name: { ...typography.h1 },
  id: { fontSize: 13, fontWeight: '600', color: colors.primary, marginTop: 2 },
  dept: { ...typography.bodyMuted, marginTop: spacing.xs },
});
