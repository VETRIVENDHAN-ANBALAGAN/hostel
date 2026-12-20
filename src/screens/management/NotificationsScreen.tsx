import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAppState } from '../../context/AppStateContext';
import { useFeedback } from '../../context/FeedbackContext';
import { triggerTestMealRing } from '../../services/mealNotificationService';
import { AppButton, Card, EmptyState } from '../../components';
import { colors, radius, spacing, typography } from '../../theme';

export function NotificationsScreen() {
  const { activeRole, notifications, markNotificationRead, markAllNotificationsRead } =
    useAppState();
  const { showMealAlert, showToast } = useFeedback();

  const relevant = notifications.filter(
    (n) => n.targetRoles === 'all' || (activeRole && n.targetRoles.includes(activeRole))
  );
  const unreadCount = relevant.filter((n) => !n.read).length;

  const handleTestRing = async () => {
    const sent = await triggerTestMealRing('lunch');
    showToast({
      tone: sent ? 'success' : 'info',
      title: sent ? 'Meal Ring Scheduled' : 'In-App Meal Alert',
      subtitle: sent
        ? 'Notification sound will ring in ~1 second.'
        : 'Showing branded check-in popup directly.',
    });
    showMealAlert('lunch');
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {(activeRole === 'student' || activeRole === 'hostel_manager') ? (
        <Card style={styles.ringCard}>
          <View style={styles.ringRow}>
            <View style={styles.ringIcon}>
              <Ionicons name="notifications" size={20} color={colors.textInverse} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.ringTitle}>Daily Meal Ring Alerts</Text>
              <Text style={styles.ringSub}>
                5 sessions scheduled (6 AM, 7 AM, 12 PM, 5:30 PM, 7:30 PM)
              </Text>
            </View>
          </View>
          <AppButton
            title="Test Lunch Ring & I'm In Popup"
            variant="ink"
            onPress={handleTestRing}
            style={{ marginTop: spacing.md, paddingVertical: 11 }}
          />
        </Card>
      ) : null}

      <View style={styles.headerRow}>
        <Text style={styles.subtitle}>
          {unreadCount} unread alert{unreadCount === 1 ? '' : 's'}
        </Text>
        {unreadCount > 0 ? (
          <AppButton
            title="Mark all read"
            variant="secondary"
            onPress={markAllNotificationsRead}
            style={{ paddingVertical: 8, paddingHorizontal: 14 }}
          />
        ) : null}
      </View>

      {relevant.length === 0 ? (
        <EmptyState
          icon="notifications-off-outline"
          title="All caught up"
          subtitle="Updates for your role will appear here."
        />
      ) : (
        <View>
          {relevant.map((item, idx) => (
            <TouchableOpacity
              key={item.id}
              activeOpacity={0.72}
              onPress={() => markNotificationRead(item.id)}
              style={[
                styles.row,
                idx < relevant.length - 1 && styles.rowBorder,
              ]}
            >
              <View style={[styles.iconBox, !item.read && styles.iconBoxUnread]}>
                <Ionicons
                  name={
                    item.category === 'Gatepass'
                      ? 'ticket-outline'
                      : item.category === 'Inventory'
                      ? 'cube-outline'
                      : item.category === 'Health'
                      ? 'medkit-outline'
                      : item.category === 'Visitor'
                      ? 'id-card-outline'
                      : item.category === 'Mess'
                      ? 'restaurant-outline'
                      : item.category === 'Fees'
                      ? 'card-outline'
                      : 'notifications-outline'
                  }
                  size={19}
                  color={!item.read ? colors.primary : colors.textMuted}
                />
              </View>
              <View style={{ flex: 1 }}>
                <View style={styles.titleLine}>
                  <Text
                    style={[styles.itemTitle, !item.read && styles.itemTitleUnread]}
                    numberOfLines={1}
                  >
                    {item.title}
                  </Text>
                  <Text style={styles.time}>{item.timestamp}</Text>
                </View>
                <Text style={styles.msg}>{item.message}</Text>
              </View>
              {!item.read ? <View style={styles.dot} /> : null}
            </TouchableOpacity>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { paddingHorizontal: spacing.xl, paddingTop: spacing.lg, paddingBottom: 70 },
  ringCard: {
    backgroundColor: colors.surfaceAlt,
    marginBottom: spacing.lg,
  },
  ringRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  ringIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringTitle: { ...typography.h3 },
  ringSub: { fontSize: 12, color: colors.textMuted, marginTop: 1 },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  subtitle: { ...typography.bodyMuted, fontWeight: '500' },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
    paddingVertical: spacing.md + 3,
  },
  rowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBoxUnread: {
    backgroundColor: colors.primaryLight,
  },
  titleLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.sm,
  },
  itemTitle: { fontSize: 14, fontWeight: '500', color: colors.textPrimary, flex: 1 },
  itemTitleUnread: { fontWeight: '700' },
  time: { fontSize: 11, color: colors.textMuted },
  msg: { fontSize: 13, color: colors.textMuted, marginTop: 3, lineHeight: 19 },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.primary,
    marginTop: 6,
  },
});
