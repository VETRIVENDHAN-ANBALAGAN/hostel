import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRoute } from '@react-navigation/native';
import { useAppState } from '../../context/AppStateContext';
import { useFeedback } from '../../context/FeedbackContext';
import {
  canAssignTickets,
  STAFF_ASSIGNEE_OPTIONS,
  TICKET_STATUSES,
} from '../../constants';
import { TicketStatus } from '../../types';
import {
  AppButton,
  Card,
  ChipSelect,
  EmptyState,
  FormField,
  InfoRow,
  SectionHeader,
  StatusBadge,
} from '../../components';
import { colors, radius, spacing, typography } from '../../theme';

export function TicketDetailScreen() {
  const route = useRoute<any>();
  const { ticketId } = route.params ?? {};
  const {
    activeRole,
    tickets,
    assignTicket,
    updateTicketStatus,
    addTicketUpdate,
  } = useAppState();

  const ticket = tickets.find((t) => t.id === ticketId);
  const { showPopup, showToast } = useFeedback();
  const [comment, setComment] = useState('');
  const [resolution, setResolution] = useState(ticket?.resolutionDetails ?? '');
  const [selectedStatus, setSelectedStatus] = useState<TicketStatus>(ticket?.status ?? 'New');

  if (!ticket) {
    return (
      <View style={styles.container}>
        <EmptyState title="Ticket not found" subtitle="It may have been removed." />
      </View>
    );
  }

  const canAssign = activeRole ? canAssignTickets(activeRole) : false;
  const canUpdateStatus =
    activeRole !== 'student' && activeRole !== 'parent';

  const handleStatusSave = () => {
    updateTicketStatus(ticket.id, selectedStatus, resolution.trim() || undefined);
    showToast({
      tone: selectedStatus === 'Resolved' || selectedStatus === 'Closed' ? 'success' : 'info',
      title: `Status Updated: ${selectedStatus}`,
      subtitle: `${ticket.ticketCode} saved & notified.`,
    });
  };

  const handleAddComment = () => {
    if (!comment.trim()) return;
    addTicketUpdate(ticket.id, comment.trim());
    setComment('');
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Card>
        <View style={styles.headerRow}>
          <Text style={styles.code}>{ticket.ticketCode}</Text>
          <View style={styles.badges}>
            <StatusBadge label={ticket.priority} />
            <StatusBadge label={ticket.status} />
          </View>
        </View>
        <Text style={styles.title}>{ticket.title}</Text>
        <Text style={styles.desc}>{ticket.description}</Text>

        <View style={{ marginTop: spacing.md }}>
          <InfoRow label="Category" value={`${ticket.category}${ticket.subCategory ? ` · ${ticket.subCategory}` : ''}`} />
          <InfoRow label="Location" value={ticket.location} />
          <InfoRow label="Raised By" value={ticket.raisedBy} />
          <InfoRow label="Created" value={ticket.createdAt} />
          <InfoRow label="Assigned To" value={ticket.assignedTo ?? 'Unassigned'} last />
        </View>
      </Card>

      {ticket.resolutionDetails ? (
        <>
          <SectionHeader title="Resolution Details" />
          <Card style={styles.resCard}>
            <Text style={styles.resText}>{ticket.resolutionDetails}</Text>
          </Card>
        </>
      ) : null}

      {canAssign ? (
        <>
          <SectionHeader title="Assign Staff Member" />
          <Card style={{ gap: spacing.sm }}>
            {STAFF_ASSIGNEE_OPTIONS.map((opt) => (
              <AppButton
                key={opt.name}
                title={ticket.assignedTo === opt.name ? `Assigned: ${opt.label}` : opt.label}
                variant={ticket.assignedTo === opt.name ? 'primary' : 'outline'}
                onPress={() => {
                  assignTicket(ticket.id, opt.name, opt.role);
                  showPopup({
                    tone: 'assigned',
                    icon: 'person-add',
                    title: 'Job Assigned',
                    message: `${opt.name} has been notified and can now track and resolve this ticket.`,
                    meta: `${ticket.ticketCode} · ${ticket.priority} Priority`,
                    primaryLabel: 'Got it',
                  });
                }}
              />
            ))}
          </Card>
        </>
      ) : null}

      {canUpdateStatus ? (
        <>
          <SectionHeader title="Update Workflow Status" />
          <Card>
            <ChipSelect
              label="Current Status"
              options={TICKET_STATUSES.map((s) => ({ label: s, value: s }))}
              selected={selectedStatus}
              onSelect={setSelectedStatus}
            />
            <FormField
              label="Resolution / Progress Note (Optional)"
              placeholder="Record action taken or spare part needed..."
              value={resolution}
              onChangeText={setResolution}
              multiline
            />
            <AppButton title="Save Status Update" onPress={handleStatusSave} />
          </Card>
        </>
      ) : null}

      <SectionHeader title="Activity Timeline" />
      <Card>
        <View style={{ gap: spacing.md }}>
          {ticket.updates.map((upd, i) => (
            <View
              key={upd.id}
              style={[
                styles.timelineItem,
                i < ticket.updates.length - 1 && styles.timelineBorder,
              ]}
            >
              <View style={styles.headerRow}>
                <Text style={styles.updAuthor}>
                  {upd.author} · <Text style={styles.updRole}>{upd.role}</Text>
                </Text>
                <Text style={styles.updTime}>{upd.timestamp}</Text>
              </View>
              <Text style={styles.updMsg}>{upd.message}</Text>
            </View>
          ))}
        </View>

        <View style={{ marginTop: spacing.lg }}>
          <FormField
            label="Add Update / Comment"
            placeholder="Write a status update or follow-up message..."
            value={comment}
            onChangeText={setComment}
          />
          <AppButton title="Post Update" variant="secondary" onPress={handleAddComment} />
        </View>
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, paddingBottom: spacing.xxxl },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: spacing.sm },
  badges: { flexDirection: 'row', gap: 6 },
  code: { fontSize: 12, fontWeight: '700', color: colors.primary },
  title: { ...typography.h1, marginTop: spacing.sm },
  desc: { ...typography.bodyMuted, marginTop: 6 },
  resCard: { backgroundColor: colors.successBg, borderColor: colors.successBorder },
  resText: { fontSize: 13, color: colors.success, lineHeight: 19 },
  timelineItem: { paddingBottom: spacing.md },
  timelineBorder: { borderBottomWidth: 1, borderBottomColor: colors.divider },
  updAuthor: { fontSize: 12, fontWeight: '600', color: colors.textPrimary, flex: 1 },
  updRole: { fontWeight: '400', color: colors.textMuted },
  updTime: { fontSize: 11, color: colors.textMuted },
  updMsg: { fontSize: 13, color: colors.textSecondary, marginTop: 4 },
});
