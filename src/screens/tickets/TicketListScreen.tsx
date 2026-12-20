import React, { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAppState } from '../../context/AppStateContext';
import { TICKET_CATEGORIES } from '../../constants';
import {
  AppButton,
  Card,
  EmptyState,
  FilterChips,
  FloatingSearchBar,
  StatusBadge,
} from '../../components';
import { colors, radius, spacing, typography } from '../../theme';

export function TicketListScreen({ filterCategory }: { filterCategory?: string }) {
  const navigation = useNavigation<any>();
  const { activeRole, currentUserName, tickets } = useAppState();
  const [statusFilter, setStatusFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState(filterCategory ?? 'All');
  const [search, setSearch] = useState('');

  const scopedTickets = useMemo(() => {
    return tickets.filter((t) => {
      // Role-scoped default visibility
      if (activeRole === 'student' && t.raisedBy !== currentUserName) return false;
      if (activeRole === 'maintenance_staff' && t.category !== 'Maintenance' && t.assignedRole !== 'maintenance_staff')
        return false;
      if (activeRole === 'housekeeping_staff' && t.category !== 'Cleaning' && t.assignedRole !== 'housekeeping_staff')
        return false;
      if (activeRole === 'laundry_staff' && t.category !== 'Laundry' && t.assignedRole !== 'laundry_staff')
        return false;
      if (statusFilter !== 'All' && t.status !== statusFilter) return false;
      if (categoryFilter !== 'All' && t.category !== categoryFilter) return false;
      if (
        search.trim() &&
        !`${t.ticketCode} ${t.title} ${t.location}`.toLowerCase().includes(search.toLowerCase())
      )
        return false;
      return true;
    });
  }, [tickets, activeRole, currentUserName, statusFilter, categoryFilter, search]);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.topBar}>
        <Text style={styles.subtitle}>
          {scopedTickets.length} ticket{scopedTickets.length === 1 ? '' : 's'}
        </Text>
        <AppButton
          title="+ New"
          onPress={() => navigation.navigate('TicketCreate', { defaultCategory: filterCategory })}
          style={{ paddingVertical: 8, paddingHorizontal: 14 }}
        />
      </View>

      <View style={{ marginBottom: spacing.sm }}>
        <FloatingSearchBar
          placeholder="Search ticket ID, title, or location…"
          value={search}
          onChangeText={setSearch}
        />
      </View>

      <FilterChips
        options={[
          { label: 'All', value: 'All' },
          { label: 'New', value: 'New' },
          { label: 'Assigned', value: 'Assigned' },
          { label: 'In Progress', value: 'In Progress' },
          { label: 'Resolved', value: 'Resolved' },
        ]}
        selected={statusFilter}
        onSelect={setStatusFilter}
      />

      {!filterCategory ? (
        <FilterChips
          options={[
            { label: 'All Categories', value: 'All' },
            ...TICKET_CATEGORIES.map((c) => ({ label: c, value: c })),
          ]}
          selected={categoryFilter}
          onSelect={setCategoryFilter}
        />
      ) : null}

      <View style={{ gap: spacing.sm, marginTop: spacing.sm }}>
        {scopedTickets.length === 0 ? (
          <EmptyState
            icon="clipboard-outline"
            title="No tickets match"
            subtitle="Create a new request or adjust your active filters."
          />
        ) : (
          scopedTickets.map((t) => (
            <Card
              key={t.id}
              onPress={() => navigation.navigate('TicketDetail', { ticketId: t.id })}
            >
              <View style={styles.rowBetween}>
                <Text style={styles.code}>{t.ticketCode}</Text>
                <View style={styles.badgeRow}>
                  <StatusBadge label={t.priority} />
                  <StatusBadge label={t.status} />
                </View>
              </View>
              <Text style={styles.cardTitle}>{t.title}</Text>
              <Text style={styles.meta}>
                {t.category}
                {t.subCategory ? ` · ${t.subCategory}` : ''} · {t.location}
              </Text>
              <View style={[styles.rowBetween, { marginTop: spacing.sm }]}>
                <Text style={styles.footerText}>
                  {t.assignedTo ? `Assigned: ${t.assignedTo}` : 'Unassigned'}
                </Text>
                <Text style={styles.footerText}>{t.createdAt}</Text>
              </View>
            </Card>
          ))
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, paddingBottom: spacing.xxxl },
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.md, marginBottom: spacing.md },
  title: { ...typography.h1 },
  subtitle: { ...typography.caption, marginTop: 2 },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 9,
    marginBottom: spacing.sm,
  },
  searchInput: { flex: 1, fontSize: 13, color: colors.textPrimary, padding: 0 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: spacing.sm },
  badgeRow: { flexDirection: 'row', gap: 6 },
  code: { fontSize: 12, fontWeight: '700', color: colors.primary },
  cardTitle: { ...typography.h3, marginTop: 6 },
  meta: { ...typography.caption, marginTop: 3 },
  footerText: { fontSize: 11, color: colors.textMuted },
});
