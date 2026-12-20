import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAppState } from '../../context/AppStateContext';
import { useFeedback } from '../../context/FeedbackContext';
import { MESS_SCHEDULE } from '../../constants';
import { formatCurrencyINR } from '../../utils/formatters';
import {
  AppButton,
  Card,
  FormField,
  InfoRow,
  ListRow,
  SectionHeader,
  StatusBadge,
} from '../../components';
import { colors, spacing, typography } from '../../theme';

export function ParentCommunicationScreen() {
  const navigation = useNavigation<any>();
  const {
    activeRole,
    linkedStudent,
    announcements,
    parentMessages,
    mealCheckIns,
    feeBills,
    sendParentMessage,
  } = useAppState();
  const { showPopup, showToast } = useFeedback();
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');

  const wardMeals = mealCheckIns.filter((m) => m.studentId === linkedStudent.studentId);
  const pendingFees = feeBills
    .filter((b) => b.studentId === linkedStudent.studentId && b.status !== 'Paid')
    .reduce((s, b) => s + b.amount, 0);

  const handleSend = () => {
    if (!subject.trim() || !body.trim()) {
      showPopup({
        tone: 'warning',
        title: 'Missing Details',
        message: 'Enter both a subject and a message before sending.',
      });
      return;
    }
    sendParentMessage(
      subject.trim(),
      body.trim(),
      activeRole === 'parent' ? 'Parent' : 'Hostel Office'
    );
    setSubject('');
    setBody('');
    showToast({
      tone: 'success',
      title: 'Message Sent',
      subtitle: 'Saved to communication history.',
    });
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <SectionHeader title="Linked Student" />
      <Card>
        <InfoRow label="Student" value={`${linkedStudent.name} (${linkedStudent.studentId})`} />
        <InfoRow label="Department" value={`${linkedStudent.department} · Year ${linkedStudent.yearOfStudy}`} />
        <InfoRow label="Hostel & Room" value={`${linkedStudent.hostelName} · ${linkedStudent.block} · ${linkedStudent.roomNumber}`} />
        <InfoRow label="Pending Fees" value={formatCurrencyINR(pendingFees)} />
        <InfoRow label="Warden Line" value="+91 4362 264 600" last />
        <AppButton
          title="View Hostel & Mess Bills"
          variant="secondary"
          onPress={() => navigation.navigate('StudentFees')}
          style={{ marginTop: spacing.md }}
        />
      </Card>

      <SectionHeader title="Today's Meal Tracker" />
      <Card padded={false} style={{ paddingHorizontal: spacing.lg }}>
        {MESS_SCHEDULE.map((sched, idx) => {
          const entry = wardMeals.find((m) => m.session === sched.key);
          const status = entry?.status ?? 'Pending';
          const sourceLabel =
            entry?.status === 'Checked In'
              ? entry.source === 'biometric_device'
                ? 'Biometric (Demo)'
                : "Manual I'm In"
              : undefined;
          const subtitle =
            entry?.status === 'Checked In'
              ? `${sched.time} · Checked in ${entry.checkedInAt}${sourceLabel ? ` · ${sourceLabel}` : ''}`
              : entry?.status === 'Missed'
              ? `${sched.time} · Not recorded`
              : `${sched.time} · Awaiting check-in`;

          return (
            <ListRow
              key={sched.key}
              icon={
                status === 'Checked In'
                  ? 'checkmark-circle-outline'
                  : status === 'Missed'
                  ? 'alert-circle-outline'
                  : 'time-outline'
              }
              title={sched.label}
              subtitle={subtitle}
              badge={status}
              chevron={false}
              last={idx === MESS_SCHEDULE.length - 1}
            />
          );
        })}
      </Card>
      <Text style={styles.bioNote}>
        Biometric device sync is not connected in this prototype. Manual check-ins from the
        Student's meal alert popup appear here live.
      </Text>

      <SectionHeader title="Announcements" />
      <View style={{ gap: spacing.md }}>
        {announcements.map((a) => (
          <Card key={a.id}>
            <View style={styles.rowBetween}>
              <Text style={styles.annTitle}>{a.title}</Text>
              {a.isUrgent ? <StatusBadge label="Urgent" tone="danger" /> : null}
            </View>
            <Text style={styles.annBody}>{a.body}</Text>
            <Text style={styles.annMeta}>
              {a.publishedBy} · {a.date}
            </Text>
          </Card>
        ))}
      </View>

      <SectionHeader title="Communication History" />
      <View style={{ gap: spacing.md }}>
        {parentMessages.map((m) => (
          <Card key={m.id}>
            <View style={styles.rowBetween}>
              <Text style={styles.annTitle}>{m.subject}</Text>
              <StatusBadge
                label={m.sender}
                tone={m.sender === 'Hostel Office' ? 'primary' : 'neutral'}
              />
            </View>
            <Text style={styles.annBody}>{m.body}</Text>
            <Text style={styles.annMeta}>{m.timestamp}</Text>
          </Card>
        ))}
      </View>

      <SectionHeader title="Send Message" />
      <Card>
        <FormField
          label="Subject"
          placeholder="e.g., Weekend travel confirmation"
          value={subject}
          onChangeText={setSubject}
        />
        <FormField
          label="Message"
          placeholder="Write your message to the hostel office..."
          value={body}
          onChangeText={setBody}
          multiline
        />
        <AppButton title="Send Message" onPress={handleSend} />
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { paddingHorizontal: spacing.xl, paddingTop: spacing.sm, paddingBottom: 70 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: spacing.sm },
  annTitle: { ...typography.h3, flex: 1 },
  annBody: { ...typography.bodyMuted, marginTop: 4 },
  annMeta: { fontSize: 11, color: colors.textMuted, marginTop: 6 },
  bioNote: {
    fontSize: 11,
    color: colors.textMuted,
    marginTop: spacing.sm,
    fontStyle: 'italic',
  },
});
