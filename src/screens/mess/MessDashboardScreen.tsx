import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAppState } from '../../context/AppStateContext';
import { useFeedback } from '../../context/FeedbackContext';
import {
  canEditMessLogs,
  canViewMessOperations,
  HOSTEL_IMAGES,
  MESS_SCHEDULE,
} from '../../constants';
import { MealSessionKey } from '../../types';
import {
  AppButton,
  Card,
  FormField,
  HeroTint,
  KpiTile,
  SectionHeader,
  SimpleBarChart,
  StatusBadge,
  VisualHeroCard,
} from '../../components';
import { colors, radius, spacing, typography } from '../../theme';

const SESSION_TINT: Record<MealSessionKey, { tint: HeroTint; icon: keyof typeof Ionicons.glyphMap }> = {
  coffee: { tint: 'sand', icon: 'cafe-outline' },
  breakfast: { tint: 'rose', icon: 'sunny-outline' },
  lunch: { tint: 'mint', icon: 'restaurant-outline' },
  snacks: { tint: 'sky', icon: 'fast-food-outline' },
  dinner: { tint: 'slate', icon: 'moon-outline' },
};

export function MessDashboardScreen() {
  const {
    activeRole,
    mealSessions,
    menuSuggestions,
    updateMealSession,
    addMenuSuggestion,
    upvoteSuggestion,
  } = useAppState();
  const { showPopup, showToast } = useFeedback();

  const [selectedSession, setSelectedSession] = useState<MealSessionKey>('lunch');
  const [suggestion, setSuggestion] = useState('');
  const [prepInput, setPrepInput] = useState('');
  const [wasteInput, setWasteInput] = useState('');
  const [attInput, setAttInput] = useState('');

  const session = mealSessions.find((m) => m.session === selectedSession)!;
  const canEdit = activeRole ? canEditMessLogs(activeRole) : false;
  const canViewOps = activeRole ? canViewMessOperations(activeRole) : false;

  const handleSaveLog = () => {
    const patch: Record<string, number> = {};
    if (attInput.trim() && !isNaN(Number(attInput))) patch.attendanceCount = Number(attInput);
    if (prepInput.trim() && !isNaN(Number(prepInput))) patch.foodPreparedKg = Number(prepInput);
    if (wasteInput.trim() && !isNaN(Number(wasteInput))) patch.foodWasteKg = Number(wasteInput);
    if (Object.keys(patch).length === 0) {
      showPopup({
        tone: 'warning',
        title: 'Enter a Value',
        message: 'Update attendance, prepared kg, or waste kg before saving.',
      });
      return;
    }
    updateMealSession(selectedSession, patch);
    setAttInput('');
    setPrepInput('');
    setWasteInput('');
    showToast({
      tone: 'success',
      title: 'Session Metrics Saved',
      subtitle: `${session.label} logs updated.`,
    });
  };

  const handleAddSuggestion = () => {
    if (!suggestion.trim()) return;
    addMenuSuggestion(selectedSession, suggestion.trim());
    setSuggestion('');
    showToast({
      tone: 'success',
      title: 'Suggestion Submitted',
      subtitle: 'Sent to the Mess Manager for review.',
    });
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* Horizontal 5-session Airbnb Card Carousel */}
      <Text style={styles.sectionLead}>Daily Sessions (5)</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.carousel}
      >
        {MESS_SCHEDULE.map((sched) => {
          const ms = mealSessions.find((m) => m.session === sched.key)!;
          const visual = SESSION_TINT[sched.key];
          const active = sched.key === selectedSession;
          return (
            <VisualHeroCard
              key={sched.key}
              image={sched.key === 'lunch' || sched.key === 'breakfast' ? HOSTEL_IMAGES.dining : undefined}
              tint={visual.tint}
              icon={visual.icon}
              cornerBadge={active ? `Selected · ${sched.time}` : sched.time}
              eyebrow={ms.status}
              title={sched.label}
              subtitle={ms.menuItems.slice(0, 2).join(', ')}
              metricValue={canViewOps ? `${ms.attendanceCount}` : sched.time.split(' ')[0]}
              metricLabel={canViewOps ? 'headcount' : sched.time.split(' ')[1]}
              onPress={() => setSelectedSession(sched.key)}
              style={active ? styles.activeHeroCard : undefined}
            />
          );
        })}
      </ScrollView>

      {/* Active Session Detail — Menu chips shown to everyone */}
      <Card style={{ marginTop: spacing.lg }}>
        <View style={styles.rowBetween}>
          <View>
            <Text style={styles.sessionTitle}>
              {session.label} · {session.time}
            </Text>
            <Text style={styles.sessionDate}>{session.date}</Text>
          </View>
          <StatusBadge label={session.status} />
        </View>
        <Text style={styles.menuHeading}>Today's Menu</Text>
        <View style={styles.menuChipWrap}>
          {session.menuItems.map((item) => (
            <View key={item} style={styles.menuPill}>
              <Text style={styles.menuPillText}>{item}</Text>
            </View>
          ))}
        </View>
      </Card>

      {/* Operational cooking/attendance/waste metrics — STRICTLY RESTRICTED to Mess / Manager roles */}
      {canViewOps ? (
        <>
          <View style={styles.kpiGrid}>
            <KpiTile
              label="Attendance"
              value={session.attendanceCount}
              sublabel={`of ${session.registeredCount} registered`}
              icon="people-outline"
              accent
            />
            <KpiTile
              label="Prepared"
              value={`${session.foodPreparedKg} kg`}
              sublabel="Kitchen batch"
              icon="flame-outline"
            />
            <KpiTile
              label="Served"
              value={`${session.foodServedKg} kg`}
              sublabel="Independent log"
              icon="restaurant-outline"
            />
            <KpiTile
              label="Leftover / Waste"
              value={`${session.foodLeftoversKg}/${session.foodWasteKg}`}
              sublabel="kilograms"
              icon="trash-outline"
            />
          </View>

          <View style={styles.noteBox}>
            <Ionicons name="information-circle-outline" size={16} color={colors.primary} />
            <Text style={styles.noteText}>
              Attendance headcount is separate from food prepared, served, leftovers, and waste.
            </Text>
          </View>

          <SectionHeader title="Food Breakdown (kg)" />
          <Card>
            <SimpleBarChart
              data={[
                { label: 'Prepared', value: session.foodPreparedKg, unit: 'kg', color: colors.ink },
                { label: 'Served', value: session.foodServedKg, unit: 'kg', color: colors.success },
                { label: 'Leftovers', value: session.foodLeftoversKg, unit: 'kg', color: colors.warning },
                { label: 'Waste', value: session.foodWasteKg, unit: 'kg', color: colors.primary },
              ]}
            />
          </Card>
        </>
      ) : null}

      {canEdit ? (
        <>
          <SectionHeader title="Update Session Logs" />
          <Card>
            <FormField
              label="Attendance Headcount"
              keyboardType="numeric"
              placeholder={String(session.attendanceCount)}
              value={attInput}
              onChangeText={setAttInput}
            />
            <FormField
              label="Food Prepared (kg)"
              keyboardType="numeric"
              placeholder={String(session.foodPreparedKg)}
              value={prepInput}
              onChangeText={setPrepInput}
            />
            <FormField
              label="Food Waste (kg)"
              keyboardType="numeric"
              placeholder={String(session.foodWasteKg)}
              value={wasteInput}
              onChangeText={setWasteInput}
            />
            <AppButton title="Save Session Metrics" onPress={handleSaveLog} />
          </Card>
        </>
      ) : null}

      <SectionHeader title="Menu Suggestions" />
      <Card>
        {menuSuggestions.map((ms, idx) => (
          <View
            key={ms.id}
            style={[styles.sugRow, idx < menuSuggestions.length - 1 && styles.sugBorder]}
          >
            <View style={{ flex: 1 }}>
              <Text style={styles.sugText}>{ms.suggestion}</Text>
              <Text style={styles.sugMeta}>
                {ms.submittedBy} · {ms.session}
              </Text>
            </View>
            <TouchableOpacity
              style={styles.voteBtn}
              onPress={() => upvoteSuggestion(ms.id)}
            >
              <Ionicons name="thumbs-up-outline" size={14} color={colors.textPrimary} />
              <Text style={styles.voteText}>{ms.votes}</Text>
            </TouchableOpacity>
          </View>
        ))}

        <View style={{ marginTop: spacing.lg }}>
          <FormField
            label={`Suggest for ${session.label}`}
            placeholder="Share a menu idea…"
            value={suggestion}
            onChangeText={setSuggestion}
          />
          <AppButton title="Submit Suggestion" variant="secondary" onPress={handleAddSuggestion} />
        </View>
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { paddingHorizontal: spacing.xl, paddingTop: spacing.lg, paddingBottom: 60 },
  sectionLead: { ...typography.h2, marginBottom: spacing.md + 2 },
  carousel: { gap: spacing.lg, paddingBottom: spacing.md, paddingRight: spacing.xl },
  activeHeroCard: {
    borderWidth: 2,
    borderColor: colors.primary,
  },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sessionTitle: { ...typography.h2 },
  sessionDate: { ...typography.caption, marginTop: 2 },
  menuLine: { fontSize: 13, color: colors.textSecondary, marginTop: spacing.sm, lineHeight: 19 },
  menuHeading: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },
  menuChipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  menuPill: {
    backgroundColor: colors.moodyTerracottaSoft,
    paddingHorizontal: spacing.md,
    paddingVertical: 7,
    borderRadius: radius.pill,
  },
  menuPillText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.moodyTerracotta,
  },
  kpiGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md, marginTop: spacing.lg },
  noteBox: {
    flexDirection: 'row',
    gap: spacing.sm,
    backgroundColor: colors.primaryLight,
    borderRadius: radius.md,
    padding: spacing.md,
    marginTop: spacing.lg,
  },
  noteText: { flex: 1, fontSize: 12, color: colors.primary, lineHeight: 17, fontWeight: '500' },
  sugRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.sm + 2 },
  sugBorder: { borderBottomWidth: 1, borderBottomColor: colors.divider },
  sugText: { fontSize: 13, color: colors.textPrimary, fontWeight: '500' },
  sugMeta: { fontSize: 11, color: colors.textMuted, marginTop: 2 },
  voteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceAlt,
  },
  voteText: { fontSize: 12, fontWeight: '600', color: colors.textPrimary },
});
