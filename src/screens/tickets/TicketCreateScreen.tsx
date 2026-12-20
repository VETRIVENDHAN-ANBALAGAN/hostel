import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useAppState } from '../../context/AppStateContext';
import { useFeedback } from '../../context/FeedbackContext';
import {
  MAINTENANCE_SUB_CATEGORIES,
  TICKET_CATEGORIES,
  TICKET_PRIORITIES,
} from '../../constants';
import { MaintenanceSubCategory, TicketCategory, TicketPriority } from '../../types';
import { AppButton, Card, ChipSelect, FormField } from '../../components';
import { colors, spacing, typography } from '../../theme';

export function TicketCreateScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { createTicket, linkedStudent, activeRole } = useAppState();
  const { showPopup } = useFeedback();

  const defaultCat: TicketCategory = route.params?.defaultCategory ?? 'Maintenance';
  const defaultSub: MaintenanceSubCategory = route.params?.defaultSubCategory ?? 'Plumbing';
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<TicketCategory>(defaultCat);
  const [subCategory, setSubCategory] = useState<MaintenanceSubCategory>(defaultSub);
  const [priority, setPriority] = useState<TicketPriority>('Medium');
  const [location, setLocation] = useState(
    activeRole === 'student'
      ? `${linkedStudent.hostelName} · ${linkedStudent.block} · ${linkedStudent.roomNumber}`
      : 'Kaveri Hostel · Block B'
  );

  const handleSubmit = () => {
    if (!title.trim() || !description.trim() || !location.trim()) {
      showPopup({
        tone: 'warning',
        title: 'Missing Details',
        message: 'Please fill in the title, description, and location.',
      });
      return;
    }
    const created = createTicket({
      title: title.trim(),
      description: description.trim(),
      category,
      subCategory: category === 'Maintenance' ? subCategory : undefined,
      location: location.trim(),
      priority,
    });
    showPopup({
      tone: 'success',
      icon: 'checkmark-circle',
      title: 'Ticket Submitted',
      message: 'Your request is now visible to the authorized staff queue.',
      meta: `${created.ticketCode} · ${created.category}`,
      primaryLabel: 'Done',
      onPrimary: () => navigation.goBack(),
    });
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Raise Service Ticket</Text>
      <Text style={styles.subtitle}>
        Unified request framework routed to the authorized operations team.
      </Text>

      <Card style={{ marginTop: spacing.md }}>
        <ChipSelect
          label="Category"
          options={TICKET_CATEGORIES.map((c) => ({ label: c, value: c }))}
          selected={category}
          onSelect={setCategory}
        />

        {category === 'Maintenance' ? (
          <ChipSelect
            label="Maintenance Type"
            options={MAINTENANCE_SUB_CATEGORIES.map((c) => ({ label: c, value: c }))}
            selected={subCategory}
            onSelect={setSubCategory}
          />
        ) : null}

        <ChipSelect
          label="Priority"
          options={TICKET_PRIORITIES.map((p) => ({ label: p, value: p }))}
          selected={priority}
          onSelect={setPriority}
        />

        <FormField
          label="Request Title"
          placeholder="e.g., Tap leaking in washroom #2"
          value={title}
          onChangeText={setTitle}
        />

        <FormField
          label="Location"
          placeholder="Hostel / Block / Room"
          value={location}
          onChangeText={setLocation}
        />

        <FormField
          label="Description"
          placeholder="Describe the issue clearly so staff can attend quickly..."
          value={description}
          onChangeText={setDescription}
          multiline
        />

        <AppButton title="Submit Ticket" onPress={handleSubmit} style={{ marginTop: spacing.xs }} />
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, paddingBottom: spacing.xxxl },
  title: { ...typography.h1 },
  subtitle: { ...typography.bodyMuted, marginTop: 4 },
});
