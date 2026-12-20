import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useAppState } from '../../context/AppStateContext';
import { useFeedback } from '../../context/FeedbackContext';
import { canViewConfidentialHealth, HOSTEL_IMAGES, ROLES } from '../../constants';
import {
  AppButton,
  Card,
  FormField,
  InfoRow,
  RestrictedAccessView,
  SectionHeader,
  StatusBadge,
  VisualHeroCard,
} from '../../components';
import { colors, radius, spacing, typography } from '../../theme';

export function HealthDashboardScreen() {
  const {
    activeRole,
    linkedStudent,
    healthProfiles,
    medicalIncidents,
    addHealthAssistanceRequest,
    updateMedicalIncidentStatus,
  } = useAppState();
  const { showPopup } = useFeedback();
  const [reqSummary, setReqSummary] = useState('');

  const isMedicalStaff = activeRole ? canViewConfidentialHealth(activeRole) : false;

  // Students can submit a Health Assistance Request, but NEVER view confidential medical history
  if (activeRole === 'student') {
    const myRequests = medicalIncidents.filter(
      (m) => m.studentId === linkedStudent.studentId && m.type === 'Health Assistance Request'
    );
    return (
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        <Text style={styles.title}>Health Assistance</Text>
        <Text style={styles.subtitle}>
          Submit an assistance request directly to PMIST Health Centre. Clinical notes remain
          confidential to medical staff.
        </Text>

        <Card style={{ marginTop: spacing.md }}>
          <FormField
            label="How can the medical team assist you?"
            placeholder="Briefly describe symptoms or support needed..."
            value={reqSummary}
            onChangeText={setReqSummary}
            multiline
          />
          <AppButton
            title="Send Health Assistance Request"
            onPress={() => {
              if (!reqSummary.trim()) {
                showPopup({
                  tone: 'warning',
                  title: 'Missing Details',
                  message: 'Please briefly describe your assistance request.',
                });
                return;
              }
              addHealthAssistanceRequest(
                linkedStudent.studentId,
                linkedStudent.name,
                linkedStudent.roomNumber,
                reqSummary.trim()
              );
              setReqSummary('');
              showPopup({
                tone: 'success',
                icon: 'medkit',
                title: 'Assistance Request Sent',
                message: 'PMIST Health Centre staff have been notified. Clinical notes remain confidential.',
              });
            }}
          />
        </Card>

        <SectionHeader title="My Assistance Requests" />
        {myRequests.length === 0 ? (
          <Card>
            <Text style={styles.mutedText}>No open health assistance requests.</Text>
          </Card>
        ) : (
          <View style={{ gap: spacing.sm }}>
            {myRequests.map((r) => (
              <Card key={r.id}>
                <View style={styles.rowBetween}>
                  <Text style={styles.name}>{r.type}</Text>
                  <StatusBadge label={r.status} />
                </View>
                <Text style={styles.mutedText}>{r.summary}</Text>
                <Text style={styles.time}>{r.date}</Text>
              </Card>
            ))}
          </View>
        )}
      </ScrollView>
    );
  }

  // All non-medical roles are strictly blocked from viewing confidential health records
  if (!isMedicalStaff) {
    return (
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        <Text style={styles.title}>Health & Student Welfare</Text>
        <RestrictedAccessView
          title="Confidential Medical Records"
          message="Health profiles, allergies, visit records, and clinical notes are strictly restricted to authorized Medical Staff. Other roles cannot view confidential student health history."
          roleLabel={activeRole ? ROLES[activeRole].label : undefined}
        />
      </ScrollView>
    );
  }

  // Authorized Medical Staff view
  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <VisualHeroCard
        image={HOSTEL_IMAGES.clinic}
        icon="medkit-outline"
        cornerBadge="Restricted Access"
        eyebrow="PMIST Health Centre"
        title="Clinical Care Desk"
        subtitle="Fictional demo records · Medical staff only"
        metricValue={`${medicalIncidents.filter((m) => m.status !== 'Resolved').length}`}
        metricLabel="active"
        style={{ width: '100%', marginBottom: spacing.md }}
      />

      <SectionHeader title="Medical Incidents & Assistance Queue" />
      <View style={{ gap: spacing.sm }}>
        {medicalIncidents.map((inc) => (
          <Card key={inc.id}>
            <View style={styles.rowBetween}>
              <Text style={styles.name}>
                {inc.studentName} · Room {inc.room}
              </Text>
              <StatusBadge label={inc.status} />
            </View>
            <Text style={styles.meta}>{inc.type} · {inc.date}</Text>
            <View style={{ marginTop: spacing.sm }}>
              <InfoRow label="Summary" value={inc.summary} />
              <InfoRow label="Confidential Notes" value={inc.confidentialNotes} />
              <InfoRow label="Attended By" value={inc.attendedBy} last={!inc.followUpDate} />
              {inc.followUpDate ? <InfoRow label="Follow-up Date" value={inc.followUpDate} last /> : null}
            </View>
            {inc.status !== 'Resolved' ? (
              <View style={styles.btnRow}>
                <AppButton
                  title="Mark Follow-up"
                  variant="outline"
                  onPress={() => updateMedicalIncidentStatus(inc.id, 'Follow-up Required')}
                  style={{ flex: 1 }}
                />
                <AppButton
                  title="Mark Resolved"
                  onPress={() => updateMedicalIncidentStatus(inc.id, 'Resolved')}
                  style={{ flex: 1 }}
                />
              </View>
            ) : null}
          </Card>
        ))}
      </View>

      <SectionHeader title="Restricted Student Health Profiles" />
      <View style={{ gap: spacing.sm }}>
        {healthProfiles.map((hp) => (
          <Card key={hp.studentId}>
            <Text style={styles.name}>{hp.studentName} ({hp.studentId})</Text>
            <View style={{ marginTop: spacing.sm }}>
              <InfoRow label="Blood Group" value={hp.bloodGroup} />
              <InfoRow label="Allergies" value={hp.allergies.join(', ')} />
              <InfoRow label="Conditions" value={hp.chronicConditions.join(', ')} />
              <InfoRow label="Medications" value={hp.currentMedications.join(', ')} />
              <InfoRow label="Emergency Contact" value={hp.emergencyContact} />
              <InfoRow label="Last Checkup" value={hp.lastCheckupDate} last />
            </View>
          </Card>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { paddingHorizontal: spacing.xl, paddingTop: spacing.lg, paddingBottom: 60 },
  authBanner: {
    backgroundColor: colors.primaryLight,
    borderWidth: 1,
    borderColor: colors.primaryBorder,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    marginBottom: spacing.md,
  },
  authBannerText: { fontSize: 12, fontWeight: '600', color: colors.primary },
  title: { ...typography.h1 },
  subtitle: { ...typography.caption, marginTop: 2 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: spacing.sm },
  name: { ...typography.h3, flex: 1 },
  meta: { ...typography.caption, marginTop: 2 },
  mutedText: { ...typography.bodyMuted, marginTop: 4 },
  time: { fontSize: 11, color: colors.textMuted, marginTop: 4 },
  btnRow: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.md },
});
