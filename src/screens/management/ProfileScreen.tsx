import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useAppState } from '../../context/AppStateContext';
import { ACTIVE_DEMO_ROLES, ROLES } from '../../constants';
import {
  AppButton,
  Card,
  ListRow,
  PortalPickerModal,
  SectionHeader,
} from '../../components';
import { colors, spacing, typography } from '../../theme';

function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/);
  return ((parts[0]?.[0] ?? '') + (parts[1]?.[0] ?? '')).toUpperCase();
}

export function ProfileScreen() {
  const navigation = useNavigation<any>();
  const { activeRole, setActiveRole, linkedStudent } = useAppState();
  const [pickerVisible, setPickerVisible] = useState(false);

  const role = activeRole ?? 'student';
  const roleDef = ROLES[role];

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.pageTitle}>Profile</Text>

      <Card style={styles.hero}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{initialsOf(roleDef.demoUserName)}</Text>
        </View>
        <Text style={styles.name}>{roleDef.demoUserName}</Text>
        <Text style={styles.role}>{roleDef.label}</Text>
        <Text style={styles.id}>{roleDef.demoUserId}</Text>
      </Card>

      <SectionHeader title="Account" />
      <View>
        <ListRow
          icon="shield-checkmark-outline"
          title="Active Portal"
          subtitle={roleDef.departmentOrUnit}
          rightText={roleDef.shortLabel}
          chevron={false}
        />
        {role === 'student' ? (
          <>
            <ListRow
              icon="bed-outline"
              title="Room Allocation"
              subtitle={`${linkedStudent.hostelName} · ${linkedStudent.block}`}
              rightText={`${linkedStudent.roomNumber} · ${linkedStudent.bedNumber}`}
              onPress={() =>
                navigation.navigate('StudentDetail', { studentId: linkedStudent.studentId })
              }
            />
            <ListRow
              icon="call-outline"
              title="Emergency Contact"
              subtitle={linkedStudent.emergencyContactName}
              rightText={linkedStudent.emergencyContactPhone}
              chevron={false}
              last
            />
          </>
        ) : (
          <ListRow
            icon="swap-horizontal-outline"
            title="Switch Demo Portal"
            subtitle="Preview another authorized role"
            onPress={() => setPickerVisible(true)}
            last={role !== 'hostel_manager'}
          />
        )}
        {role === 'hostel_manager' ? (
          <ListRow
            icon="settings-outline"
            title="Hostel Rules & Settings"
            subtitle="Curfew, 1st-year policy, alerts"
            onPress={() => navigation.navigate('SystemSettings')}
            last
          />
        ) : null}
      </View>

      <View style={styles.actions}>
        {role === 'student' ? (
          <AppButton
            title="Switch Demo Portal"
            variant="secondary"
            onPress={() => setPickerVisible(true)}
          />
        ) : null}
        <AppButton
          title="Log out"
          variant="outline"
          onPress={() => setActiveRole(null)}
        />
      </View>

      <PortalPickerModal
        visible={pickerVisible}
        title="Switch Demo Portal"
        roles={ACTIVE_DEMO_ROLES}
        selectedRole={role}
        onSelect={(nextRole) => setActiveRole(nextRole)}
        onClose={() => setPickerVisible(false)}
      />
    </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.xl, paddingBottom: spacing.xxxl },
  pageTitle: { ...typography.display, marginBottom: spacing.lg },
  hero: {
    alignItems: 'center',
    paddingVertical: spacing.xxl,
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  avatarText: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.textInverse,
  },
  name: { ...typography.h1 },
  role: { fontSize: 14, fontWeight: '600', color: colors.primary, marginTop: 2 },
  id: { ...typography.caption, marginTop: 2 },
  actions: {
    gap: spacing.md,
    marginTop: spacing.xxl,
  },
});
