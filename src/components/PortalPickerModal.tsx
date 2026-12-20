import React from 'react';
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { RoleDefinition, UserRole } from '../types';
import { colors, radius, spacing, typography } from '../theme';

interface PortalPickerModalProps {
  visible: boolean;
  title?: string;
  roles: RoleDefinition[];
  selectedRole: UserRole;
  onSelect: (role: UserRole) => void;
  onClose: () => void;
}

/**
 * Clean slide-up bottom sheet used as the subtle RBAC Portal Hideout
 * on Login and for quick switching inside Profile.
 */
export function PortalPickerModal({
  visible,
  title = 'Select Portal',
  roles,
  selectedRole,
  onSelect,
  onClose,
}: PortalPickerModalProps) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable style={styles.sheet} onPress={() => {}}>
          <View style={styles.handle} />
          <View style={styles.header}>
            <Text style={styles.title}>{title}</Text>
            <TouchableOpacity onPress={onClose} hitSlop={10}>
              <Ionicons name="close" size={22} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>

          <View style={styles.list}>
            {roles.map((r, idx) => {
              const active = r.id === selectedRole;
              return (
                <TouchableOpacity
                  key={r.id}
                  activeOpacity={0.75}
                  onPress={() => {
                    onSelect(r.id);
                    onClose();
                  }}
                  style={[
                    styles.item,
                    active && styles.itemActive,
                    idx < roles.length - 1 && !active && styles.itemBorder,
                  ]}
                >
                  <View style={[styles.iconWrap, active && styles.iconWrapActive]}>
                    <Ionicons
                      name={r.icon as keyof typeof Ionicons.glyphMap}
                      size={20}
                      color={active ? colors.textInverse : colors.primary}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.itemTitle} numberOfLines={1}>
                      {r.label}
                    </Text>
                    <Text style={styles.itemSub} numberOfLines={1}>
                      {r.demoUserName}
                    </Text>
                  </View>
                  {active ? (
                    <Ionicons name="checkmark-circle" size={20} color={colors.primary} />
                  ) : null}
                </TouchableOpacity>
              );
            })}
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
    paddingBottom: spacing.xxl,
  },
  handle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.border,
    alignSelf: 'center',
    marginBottom: spacing.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  title: {
    ...typography.h2,
  },
  list: {
    gap: 6,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    borderRadius: radius.md,
  },
  itemActive: {
    backgroundColor: colors.primaryLight,
    borderWidth: 1,
    borderColor: colors.primaryBorder,
  },
  itemBorder: {
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
    borderRadius: 0,
  },
  iconWrap: {
    width: 38,
    height: 38,
    borderRadius: radius.md,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrapActive: {
    backgroundColor: colors.primary,
  },
  itemTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  itemSub: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 1,
  },
});
