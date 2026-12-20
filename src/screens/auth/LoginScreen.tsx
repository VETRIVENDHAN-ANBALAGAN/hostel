import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { ACTIVE_DEMO_ROLES, DEMO_LOGIN_DEFAULTS, ROLES } from '../../constants';
import { useAppState } from '../../context/AppStateContext';
import { UserRole } from '../../types';
import { AppButton, FormField, PortalPickerModal } from '../../components';
import { colors, floatingShadow, radius, spacing, typography } from '../../theme';

const OTHER_PORTAL_ROLES = ACTIVE_DEMO_ROLES.filter((r) => r.id !== 'student');

export function LoginScreen() {
  const { setActiveRole } = useAppState();
  const [mode, setMode] = useState<'student' | 'other'>('student');
  const [otherRole, setOtherRole] = useState<UserRole>('hostel_manager');
  const [pickerVisible, setPickerVisible] = useState(false);

  const selectedRole: UserRole = mode === 'student' ? 'student' : otherRole;
  const defaults = DEMO_LOGIN_DEFAULTS[selectedRole] ?? {
    identifier: 'user@pmist.edu',
    password: '••••••••',
    label: 'ID or Email',
  };

  const [identifier, setIdentifier] = useState(defaults.identifier);
  const [password, setPassword] = useState(defaults.password);

  const switchMode = (nextMode: 'student' | 'other') => {
    setMode(nextMode);
    const targetRole: UserRole = nextMode === 'student' ? 'student' : otherRole;
    const d = DEMO_LOGIN_DEFAULTS[targetRole];
    if (d) {
      setIdentifier(d.identifier);
      setPassword(d.password);
    }
  };

  const selectOtherRole = (role: UserRole) => {
    setOtherRole(role);
    const d = DEMO_LOGIN_DEFAULTS[role];
    if (d) {
      setIdentifier(d.identifier);
      setPassword(d.password);
    }
  };

  const roleDef = ROLES[selectedRole];

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.container}>
          {/* Airy Airbnb-inspired Brand Header */}
          <View style={styles.brand}>
            <View style={styles.emblem}>
              <Ionicons name="home" size={24} color={colors.textInverse} />
            </View>
            <Text style={styles.brandTitle}>PMIST Hostel</Text>
            <Text style={styles.brandSub}>Welcome back. Sign in to continue.</Text>
          </View>

          {/* Soft Floating Pill Switch (RBAC Hideout) */}
          <View style={styles.segmented}>
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => switchMode('student')}
              style={[styles.segBtn, mode === 'student' && styles.segBtnActive]}
            >
              <Text style={[styles.segText, mode === 'student' && styles.segTextActive]}>
                Student
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => switchMode('other')}
              style={[styles.segBtn, mode === 'other' && styles.segBtnActive]}
            >
              <Text style={[styles.segText, mode === 'other' && styles.segTextActive]}>
                Other Portals
              </Text>
            </TouchableOpacity>
          </View>

          {/* Borderless Spacious Form */}
          <View style={styles.form}>
            {mode === 'other' ? (
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => setPickerVisible(true)}
                style={styles.portalSelector}
              >
                <View style={styles.portalIcon}>
                  <Ionicons
                    name={roleDef.icon as keyof typeof Ionicons.glyphMap}
                    size={18}
                    color={colors.primary}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.portalLabel}>Selected Portal</Text>
                  <Text style={styles.portalValue} numberOfLines={1}>
                    {roleDef.label}
                  </Text>
                </View>
                <Ionicons name="chevron-down" size={18} color={colors.textMuted} />
              </TouchableOpacity>
            ) : null}

            <FormField
              label={defaults.label}
              value={identifier}
              onChangeText={setIdentifier}
              autoCapitalize="none"
              autoCorrect={false}
              placeholder={defaults.identifier}
            />

            <FormField
              label="Password"
              value={password}
              onChangeText={setPassword}
              isPassword
              placeholder="Enter password"
            />

            <AppButton
              title={mode === 'student' ? 'Continue' : `Continue as ${roleDef.shortLabel}`}
              onPress={() => setActiveRole(selectedRole)}
              style={{ marginTop: spacing.sm }}
            />
          </View>

          <Text style={styles.footer}>
            Demo credentials pre-filled · Fictional data
          </Text>
        </View>
      </KeyboardAvoidingView>

      <PortalPickerModal
        visible={pickerVisible}
        title="Choose Authorized Portal"
        roles={OTHER_PORTAL_ROLES}
        selectedRole={otherRole}
        onSelect={selectOtherRole}
        onClose={() => setPickerVisible(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
  },
  flex: {
    flex: 1,
  },
  container: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: spacing.xxl,
  },
  brand: {
    alignItems: 'flex-start',
    marginBottom: spacing.xxl + 4,
  },
  emblem: {
    width: 50,
    height: 50,
    borderRadius: radius.md + 2,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  brandTitle: {
    ...typography.display,
  },
  brandSub: {
    fontSize: 15,
    color: colors.textMuted,
    marginTop: 4,
  },
  segmented: {
    flexDirection: 'row',
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.pill,
    padding: 4,
    marginBottom: spacing.xl,
  },
  segBtn: {
    flex: 1,
    paddingVertical: 11,
    borderRadius: radius.pill,
    alignItems: 'center',
  },
  segBtnActive: {
    backgroundColor: colors.surface,
    ...floatingShadow,
  },
  segText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textMuted,
  },
  segTextActive: {
    color: colors.textPrimary,
  },
  form: {
    width: '100%',
  },
  portalSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.primaryLight,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md + 2,
    paddingVertical: 12,
    marginBottom: spacing.md + 2,
  },
  portalIcon: {
    width: 36,
    height: 36,
    borderRadius: radius.sm + 2,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  portalLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.primary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  portalValue: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textPrimary,
    marginTop: 1,
  },
  footer: {
    textAlign: 'center',
    fontSize: 12,
    color: colors.textMuted,
    marginTop: spacing.xxl + 4,
  },
});
