import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { MealSessionKey } from '../types';
import { MESS_SCHEDULE } from '../constants';

export const MEAL_CHANNEL_ID = 'meal-alerts';
export const MEAL_CATEGORY_ID = 'MEAL_SESSION';
export const MEAL_ACTION_CHECK_IN = 'MEAL_CHECK_IN';

// Display foreground notifications with sound & banner on Android/iOS
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    priority: Notifications.AndroidNotificationPriority.MAX,
  }),
});

const MEAL_TIMES: Record<MealSessionKey, { hour: number; minute: number }> = {
  coffee: { hour: 6, minute: 0 },
  breakfast: { hour: 7, minute: 0 },
  lunch: { hour: 12, minute: 0 },
  snacks: { hour: 17, minute: 30 },
  dinner: { hour: 19, minute: 30 },
};

/**
 * Configures Android MAX-importance notification channel with sound/vibration
 * and interactive "I'm In" notification action button.
 *
 * Note: Uses 'default' system ring/notification sound so it works inside Expo Go.
 * Custom bundled .wav hostel bell sounds can be added via the expo-notifications
 * config plugin when moving to a standalone/EAS development build.
 */
export async function initializeMealNotifications(): Promise<boolean> {
  try {
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync(MEAL_CHANNEL_ID, {
        name: 'PMIST Meal Alerts',
        description: 'Daily dining hall rings for Coffee, Breakfast, Lunch, Snacks & Dinner',
        importance: Notifications.AndroidImportance.MAX,
        sound: 'default',
        vibrationPattern: [0, 350, 200, 350, 200, 350],
        enableVibrate: true,
        lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
        lightColor: '#E11D48',
      });
    }

    await Notifications.setNotificationCategoryAsync(MEAL_CATEGORY_ID, [
      {
        identifier: MEAL_ACTION_CHECK_IN,
        buttonTitle: "I'm In",
        options: { opensAppToForeground: true },
      },
    ]);

    const { status: existing } = await Notifications.getPermissionsAsync();
    let finalStatus = existing;
    if (existing !== 'granted') {
      const req = await Notifications.requestPermissionsAsync();
      finalStatus = req.status;
    }
    return finalStatus === 'granted';
  } catch {
    return false;
  }
}

/**
 * Schedules daily repeating local notifications for all 5 confirmed PMIST sessions.
 */
export async function scheduleDailyMealAlerts(): Promise<number> {
  try {
    const granted = await initializeMealNotifications();
    if (!granted) return 0;

    // Clear previous meal alerts to avoid duplicates
    const existing = await Notifications.getAllScheduledNotificationsAsync();
    for (const item of existing) {
      if (item.content.data?.kind === 'meal_alert') {
        await Notifications.cancelScheduledNotificationAsync(item.identifier);
      }
    }

    let scheduled = 0;
    for (const s of MESS_SCHEDULE) {
      const time = MEAL_TIMES[s.key];
      await Notifications.scheduleNotificationAsync({
        content: {
          title: `${s.label} is Ready · ${s.time}`,
          body: "Tap \"I'm In\" to confirm your meal attendance and notify your parent.",
          sound: 'default',
          categoryIdentifier: MEAL_CATEGORY_ID,
          priority: Notifications.AndroidNotificationPriority.MAX,
          data: { kind: 'meal_alert', session: s.key },
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DAILY,
          hour: time.hour,
          minute: time.minute,
          channelId: MEAL_CHANNEL_ID,
        },
      });
      scheduled += 1;
    }
    return scheduled;
  } catch {
    return 0;
  }
}

/**
 * Fires an immediate local meal ring notification (1s delay) for live stakeholder demos.
 */
export async function triggerTestMealRing(session: MealSessionKey = 'lunch'): Promise<boolean> {
  try {
    const granted = await initializeMealNotifications();
    if (!granted) return false;
    const sched = MESS_SCHEDULE.find((s) => s.key === session) ?? MESS_SCHEDULE[2];

    await Notifications.scheduleNotificationAsync({
      content: {
        title: `🔔 ${sched.label} Time · ${sched.time}`,
        body: "Dining hall is open. Tap \"I'm In\" to record attendance & alert your parent.",
        sound: 'default',
        categoryIdentifier: MEAL_CATEGORY_ID,
        priority: Notifications.AndroidNotificationPriority.MAX,
        data: { kind: 'meal_alert', session: sched.key },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds: 1,
        channelId: MEAL_CHANNEL_ID,
      },
    });
    return true;
  } catch {
    return false;
  }
}
