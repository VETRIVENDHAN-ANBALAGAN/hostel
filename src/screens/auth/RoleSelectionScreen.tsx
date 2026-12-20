import React, { useMemo, useState } from 'react';
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ROLE_GROUPS, ROLE_LIST } from '../../constants';
import { useAppState } from '../../context/AppStateContext';
import { colors, radius, spacing, typography } from '../../theme';

export function RoleSelectionScreen() {
  const { setActiveRole } = useAppState();
  const [query, setQuery] = useState('');

  const filteredGroups = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ROLE_GROUPS.map((group) => ({
      group,
      roles: ROLE_LIST.filter(
        (r) =>
          r.group === group &&
          (!q ||
            r.label.toLowerCase().includes(q) ||
            r.description.toLowerCase().includes(q) ||
            r.demoUserName.toLowerCase().includes(q))
      ),
    })).filter((g) => g.roles.length > 0);
  }, [query]);

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View style={styles.brandRow}>
            <View style={styles.emblem}>
              <Ionicons name="business" size={22} color={colors.textInverse} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.institution}>PMIST</Text>
              <Text style={styles.subtitle}>
                Periyar Maniammai Institute of Science & Technology
              </Text>
            </View>
          </View>
          <Text style={styles.title}>Hostel Management System</Text>
          <Text style={styles.caption}>
            Interactive prototype demonstrating 18 role-based dashboards and operational workflows.
            Select any role below to sign in (no password required).
          </Text>
        </View>

        <View style={styles.searchBox}>
          <Ionicons name="search-outline" size={18} color={colors.textMuted} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search roles (e.g., Warden, Security, Mess, Medical)..."
            placeholderTextColor={colors.textMuted}
            style={styles.searchInput}
          />
          {query ? (
            <TouchableOpacity onPress={() => setQuery('')}>
              <Ionicons name="close-circle" size={18} color={colors.textMuted} />
            </TouchableOpacity>
          ) : null}
        </View>

        {filteredGroups.map(({ group, roles }) => (
          <View key={group} style={styles.groupBlock}>
            <Text style={styles.groupLabel}>{group}</Text>
            <View style={styles.groupCard}>
              {roles.map((role, idx) => (
                <TouchableOpacity
                  key={role.id}
                  activeOpacity={0.72}
                  onPress={() => setActiveRole(role.id)}
                  style={[
                    styles.roleRow,
                    idx < roles.length - 1 && styles.rowBorder,
                  ]}
                >
                  <View style={styles.roleIcon}>
                    <Ionicons
                      name={role.icon as keyof typeof Ionicons.glyphMap}
                      size={20}
                      color={colors.primary}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.roleTitle}>{role.label}</Text>
                    <Text style={styles.roleMeta} numberOfLines={1}>
                      {role.demoUserName} · {role.description}
                    </Text>
                  </View>
                  <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
                </TouchableOpacity>
              ))}
            </View>
          </View>
        ))}

        <View style={styles.footerNote}>
          <Ionicons name="information-circle-outline" size={16} color={colors.textMuted} />
          <Text style={styles.footerText}>
            Prototype uses fictional mock data and local state to simulate cross-role updates. No
            production backend, BRAIN, or biometric hardware is connected.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scroll: {
    padding: spacing.lg,
    paddingBottom: spacing.xxxl,
  },
  header: {
    marginBottom: spacing.lg,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  emblem: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  institution: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.primary,
    letterSpacing: 0.6,
  },
  subtitle: {
    fontSize: 11,
    color: colors.textSecondary,
    marginTop: 1,
  },
  title: {
    ...typography.display,
    marginBottom: spacing.xs,
  },
  caption: {
    ...typography.bodyMuted,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    marginBottom: spacing.lg,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: colors.textPrimary,
    padding: 0,
  },
  groupBlock: {
    marginBottom: spacing.lg,
  },
  groupLabel: {
    ...typography.label,
    marginBottom: spacing.sm,
    marginLeft: 2,
  },
  groupCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  roleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
  },
  rowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },
  roleIcon: {
    width: 38,
    height: 38,
    borderRadius: radius.md,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  roleTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  roleMeta: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 2,
  },
  footerNote: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    padding: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  footerText: {
    flex: 1,
    fontSize: 11,
    lineHeight: 16,
    color: colors.textMuted,
  },
});
