import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useAppState } from '../../context/AppStateContext';
import { useFeedback } from '../../context/FeedbackContext';
import {
  AppButton,
  Card,
  ChipSelect,
  FilterChips,
  FormField,
  InfoRow,
  StatusBadge,
} from '../../components';
import { VisitorRecord } from '../../types';
import { colors, spacing, typography } from '../../theme';

export function VisitorListScreen() {
  const { visitors, addVisitor, updateVisitorStatus, currentUserName } = useAppState();
  const { showPopup } = useFeedback();
  const [filter, setFilter] = useState('All');
  const [showForm, setShowForm] = useState(false);

  const [name, setName] = useState('');
  const [visitorType, setVisitorType] = useState<VisitorRecord['visitorType']>('Guest Lecturer');
  const [org, setOrg] = useState('');
  const [phone, setPhone] = useState('');
  const [purpose, setPurpose] = useState('');
  const [guestRoom, setGuestRoom] = useState('');

  const filtered = visitors.filter((v) => filter === 'All' || v.visitorType === filter);

  const handleAdd = () => {
    if (!name.trim() || !purpose.trim()) {
      showPopup({
        tone: 'warning',
        title: 'Missing Details',
        message: 'Please enter the visitor name and purpose of visit.',
      });
      return;
    }
    addVisitor({
      name: name.trim(),
      visitorType,
      organizationOrRelation: org.trim() || 'Institutional Referral',
      phone: phone.trim() || '+91 98400 00000',
      referredBy: currentUserName,
      purpose: purpose.trim(),
      expectedDate: '21 Dec 2026',
      allocatedGuestRoom: guestRoom.trim() || undefined,
      hostStudentOrDept: 'PMIST Hostel Office',
    });
    setName('');
    setOrg('');
    setPhone('');
    setPurpose('');
    setGuestRoom('');
    setShowForm(false);
    showPopup({
      tone: 'success',
      icon: 'id-card',
      title: 'Visitor Logged',
      message: 'Details have been shared with the Hostel Manager, Security & Guest Coordinator.',
    });
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.headerRow}>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>Visitors & Guest Lecturers</Text>
          <Text style={styles.subtitle}>Digital referral log, suite allocation & check-in/out</Text>
        </View>
        <AppButton
          title={showForm ? 'Close' : '+ Register'}
          variant={showForm ? 'outline' : 'primary'}
          onPress={() => setShowForm((s) => !s)}
          style={{ paddingVertical: 8, paddingHorizontal: 14 }}
        />
      </View>

      {showForm ? (
        <Card style={{ marginTop: spacing.md, marginBottom: spacing.md }}>
          <ChipSelect
            label="Visitor Type"
            options={[
              { label: 'Guest Lecturer', value: 'Guest Lecturer' },
              { label: 'Parent/Family', value: 'Parent/Family' },
              { label: 'Official Visitor', value: 'Official Visitor' },
              { label: 'Vendor/Contractor', value: 'Vendor/Contractor' },
            ]}
            selected={visitorType}
            onSelect={setVisitorType}
          />
          <FormField label="Full Name" placeholder="e.g., Dr. Kavitha Sundar" value={name} onChangeText={setName} />
          <FormField label="Organization / Relation" placeholder="e.g., Anna University" value={org} onChangeText={setOrg} />
          <FormField label="Phone" placeholder="+91 ..." value={phone} onChangeText={setPhone} />
          <FormField label="Purpose of Visit" placeholder="Guest lecture / Parent meeting..." value={purpose} onChangeText={setPurpose} />
          {visitorType === 'Guest Lecturer' ? (
            <FormField label="Requested Guest Suite (Optional)" placeholder="e.g., G-102" value={guestRoom} onChangeText={setGuestRoom} />
          ) : null}
          <AppButton title="Submit Visitor Referral" onPress={handleAdd} />
        </Card>
      ) : null}

      <FilterChips
        options={[
          { label: 'All', value: 'All' },
          { label: 'Guest Lecturer', value: 'Guest Lecturer' },
          { label: 'Parent/Family', value: 'Parent/Family' },
          { label: 'Official Visitor', value: 'Official Visitor' },
          { label: 'Vendor/Contractor', value: 'Vendor/Contractor' },
        ]}
        selected={filter}
        onSelect={setFilter}
      />

      <View style={{ gap: spacing.sm, marginTop: spacing.sm }}>
        {filtered.map((v) => (
          <Card key={v.id}>
            <View style={styles.headerRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.name}>{v.name}</Text>
                <Text style={styles.meta}>{v.visitorType} · {v.organizationOrRelation}</Text>
              </View>
              <StatusBadge label={v.status} />
            </View>
            <View style={{ marginTop: spacing.sm }}>
              <InfoRow label="Referred By" value={v.referredBy} />
              <InfoRow label="Purpose" value={v.purpose} />
              <InfoRow label="Expected" value={v.expectedDate} />
              {v.allocatedGuestRoom ? <InfoRow label="Guest Suite" value={v.allocatedGuestRoom} /> : null}
              {v.checkInTime ? <InfoRow label="Check-In" value={v.checkInTime} last={!v.checkOutTime} /> : null}
              {v.checkOutTime ? <InfoRow label="Check-Out" value={v.checkOutTime} last /> : null}
            </View>

            {v.status === 'Pre-Registered' ? (
              <AppButton
                title="Record Check-In"
                variant="secondary"
                onPress={() => updateVisitorStatus(v.id, 'Checked In')}
                style={{ marginTop: spacing.md }}
              />
            ) : null}
            {v.status === 'Checked In' ? (
              <AppButton
                title="Record Check-Out"
                variant="outline"
                onPress={() => updateVisitorStatus(v.id, 'Checked Out')}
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
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: spacing.sm },
  title: { ...typography.h1 },
  subtitle: { ...typography.caption, marginTop: 2 },
  name: { ...typography.h3 },
  meta: { ...typography.caption, marginTop: 2 },
});
