import React, { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useAppState } from '../../context/AppStateContext';
import { canViewAllStudents, ROLES } from '../../constants';
import {
  Card,
  EmptyState,
  FilterChips,
  RestrictedAccessView,
  StatusBadge,
} from '../../components';
import { colors, radius, spacing, typography } from '../../theme';

export function StudentListScreen() {
  const navigation = useNavigation<any>();
  const { students, activeRole, linkedStudent } = useAppState();
  const [search, setSearch] = useState('');
  const [yearFilter, setYearFilter] = useState('All');

  const canBrowseAll = activeRole ? canViewAllStudents(activeRole) : false;

  const visibleStudents = useMemo(() => {
    if (activeRole === 'student') return [linkedStudent];
    return students.filter((s) => {
      if (yearFilter !== 'All' && s.yearOfStudy.toString() !== yearFilter) return false;
      if (
        search.trim() &&
        !`${s.name} ${s.studentId} ${s.roomNumber} ${s.department}`
          .toLowerCase()
          .includes(search.toLowerCase())
      )
        return false;
      return true;
    });
  }, [students, activeRole, linkedStudent, search, yearFilter]);

  if (activeRole && activeRole !== 'student' && !canBrowseAll) {
    return (
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        <RestrictedAccessView
          title="Student Directory Restricted"
          message="Only authorized administration and medical staff may browse student records."
          roleLabel={ROLES[activeRole].label}
        />
      </ScrollView>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Student Records</Text>
      <Text style={styles.subtitle}>
        {activeRole === 'student'
          ? 'Your hostel allocation & personal record'
          : `${visibleStudents.length} fictional resident records`}
      </Text>

      {activeRole !== 'student' ? (
        <>
          <View style={styles.searchBox}>
            <Ionicons name="search-outline" size={17} color={colors.textMuted} />
            <TextInput
              value={search}
              onChangeText={setSearch}
              placeholder="Search name, ID, department, or room..."
              placeholderTextColor={colors.textMuted}
              style={styles.searchInput}
            />
          </View>
          <FilterChips
            options={[
              { label: 'All Years', value: 'All' },
              { label: 'Year 1', value: '1' },
              { label: 'Year 2', value: '2' },
              { label: 'Year 3', value: '3' },
              { label: 'Year 4', value: '4' },
            ]}
            selected={yearFilter}
            onSelect={setYearFilter}
          />
        </>
      ) : null}

      <View style={{ gap: spacing.sm, marginTop: spacing.sm }}>
        {visibleStudents.length === 0 ? (
          <EmptyState title="No students found" />
        ) : (
          visibleStudents.map((s) => (
            <Card
              key={s.id}
              onPress={() => navigation.navigate('StudentDetail', { studentId: s.studentId })}
            >
              <View style={styles.rowBetween}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.name}>{s.name}</Text>
                  <Text style={styles.id}>{s.studentId} · Year {s.yearOfStudy}</Text>
                </View>
                <StatusBadge label={s.status} />
              </View>
              <Text style={styles.meta}>{s.department}</Text>
              <Text style={styles.meta}>
                {s.hostelName} · {s.block} · Room {s.roomNumber} ({s.bedNumber})
              </Text>
              {s.yearOfStudy === 1 ? (
                <Text style={styles.ruleTag}>
                  1st-Year Rule: Daily outing restricted
                </Text>
              ) : null}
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
  title: { ...typography.h1 },
  subtitle: { ...typography.caption, marginTop: 2, marginBottom: spacing.md },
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
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: spacing.sm },
  name: { ...typography.h3 },
  id: { fontSize: 12, fontWeight: '600', color: colors.primary, marginTop: 2 },
  meta: { ...typography.caption, marginTop: 3 },
  ruleTag: {
    marginTop: spacing.sm,
    fontSize: 11,
    fontWeight: '600',
    color: colors.warning,
  },
});
