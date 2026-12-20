import React from 'react';
import { Image, Modal, Pressable, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { HOSTEL_IMAGES } from '../constants';
import { MealSessionRecord } from '../types';
import { colors, floatingShadow, radius, spacing } from '../theme';

interface MealCheckInModalProps {
  visible: boolean;
  session: MealSessionRecord | null;
  onCheckIn: () => void;
  onSkip: () => void;
  onClose: () => void;
}

/**
 * Interactive branded popup shown when a meal alert arrives.
 * Student taps "I'm In" to confirm meal attendance & immediately notify their Parent.
 * Never shows kitchen cooking quantities, leftovers, or waste.
 */
export function MealCheckInModal({
  visible,
  session,
  onCheckIn,
  onSkip,
  onClose,
}: MealCheckInModalProps) {
  if (!visible || !session) return null;

  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable style={styles.card} onPress={() => {}}>
          <View style={styles.heroWrap}>
            <Image source={HOSTEL_IMAGES.dining} style={styles.heroImg} resizeMode="cover" />
            <View style={styles.heroScrim} />
            <View style={styles.ringBadge}>
              <Ionicons name="notifications" size={14} color={colors.textInverse} />
              <Text style={styles.ringBadgeText}>MEAL ALERT · {session.time}</Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn} hitSlop={8}>
              <Ionicons name="close" size={18} color={colors.textInverse} />
            </TouchableOpacity>
            <View style={styles.heroText}>
              <Text style={styles.heroTitle}>{session.label} is Ready</Text>
              <Text style={styles.heroSub}>Dining hall is now serving</Text>
            </View>
          </View>

          <View style={styles.body}>
            <Text style={styles.menuLabel}>TODAY'S MENU</Text>
            <View style={styles.chips}>
              {session.menuItems.map((dish) => (
                <View key={dish} style={styles.chip}>
                  <Text style={styles.chipText}>{dish}</Text>
                </View>
              ))}
            </View>

            <View style={styles.parentNote}>
              <Ionicons name="shield-checkmark-outline" size={16} color={colors.moodyPine} />
              <Text style={styles.parentNoteText}>
                Tapping "I'm In" logs your attendance and sends a live update to your Parent Portal.
              </Text>
            </View>

            <TouchableOpacity activeOpacity={0.85} style={styles.checkInBtn} onPress={onCheckIn}>
              <Ionicons name="checkmark-circle" size={20} color={colors.textInverse} />
              <Text style={styles.checkInText}>I'm In — Had My Meal</Text>
            </TouchableOpacity>

            <TouchableOpacity activeOpacity={0.75} style={styles.skipBtn} onPress={onSkip}>
              <Text style={styles.skipText}>Not Attending / Skip</Text>
            </TouchableOpacity>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.58)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
  },
  card: {
    width: '100%',
    maxWidth: 380,
    backgroundColor: colors.surface,
    borderRadius: radius.xl + 4,
    overflow: 'hidden',
    ...floatingShadow,
  },
  heroWrap: {
    height: 170,
    position: 'relative',
    justifyContent: 'flex-end',
    padding: spacing.lg,
  },
  heroImg: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    width: '100%',
    height: '100%',
  },
  heroScrim: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(28, 25, 23, 0.54)',
  },
  ringBadge: {
    position: 'absolute',
    top: spacing.md,
    left: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.primary,
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: radius.pill,
  },
  ringBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.textInverse,
    letterSpacing: 0.6,
  },
  closeBtn: {
    position: 'absolute',
    top: spacing.md,
    right: spacing.md,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: 'rgba(0,0,0,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroText: {},
  heroTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.textInverse,
    letterSpacing: -0.3,
  },
  heroSub: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.88)',
    marginTop: 2,
  },
  body: {
    padding: spacing.lg + 2,
  },
  menuLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.textMuted,
    letterSpacing: 0.7,
    marginBottom: spacing.sm,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs + 2,
    marginBottom: spacing.lg,
  },
  chip: {
    backgroundColor: colors.moodyTerracottaSoft,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radius.pill,
  },
  chipText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.moodyTerracotta,
  },
  parentNote: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    backgroundColor: colors.moodyPineSoft,
    padding: spacing.md,
    borderRadius: radius.md,
    marginBottom: spacing.lg,
  },
  parentNoteText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 17,
    color: colors.moodyPine,
    fontWeight: '500',
  },
  checkInBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    backgroundColor: colors.moodyPine,
    borderRadius: radius.pill,
    paddingVertical: 14,
  },
  checkInText: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.textInverse,
  },
  skipBtn: {
    marginTop: spacing.sm + 2,
    paddingVertical: 11,
    alignItems: 'center',
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceAlt,
  },
  skipText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textSecondary,
  },
});
