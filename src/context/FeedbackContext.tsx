import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import * as Notifications from 'expo-notifications';
import { MealSessionKey } from '../types';
import { useAppState } from './AppStateContext';
import {
  BrandedPopupConfig,
  BrandedPopupModal,
} from '../components/BrandedPopupModal';
import { ToastBanner, ToastConfig } from '../components/ToastBanner';
import { MealCheckInModal } from '../components/MealCheckInModal';
import {
  MEAL_ACTION_CHECK_IN,
  scheduleDailyMealAlerts,
} from '../services/mealNotificationService';

interface FeedbackContextValue {
  showPopup: (config: BrandedPopupConfig) => void;
  showToast: (config: ToastConfig & { durationMs?: number }) => void;
  showMealAlert: (session: MealSessionKey) => void;
}

const FeedbackContext = createContext<FeedbackContextValue | null>(null);

export function FeedbackProvider({ children }: { children: React.ReactNode }) {
  const { mealSessions, linkedStudent, recordMealCheckIn, markMealMissed } = useAppState();
  const [popup, setPopup] = useState<BrandedPopupConfig | null>(null);
  const [toast, setToast] = useState<ToastConfig | null>(null);
  const [mealAlertKey, setMealAlertKey] = useState<MealSessionKey | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showPopup = useCallback((config: BrandedPopupConfig) => {
    setPopup(config);
  }, []);

  const showToast = useCallback((config: ToastConfig & { durationMs?: number }) => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setToast({ tone: config.tone, title: config.title, subtitle: config.subtitle });
    timerRef.current = setTimeout(() => setToast(null), config.durationMs ?? 2800);
  }, []);

  const showMealAlert = useCallback((session: MealSessionKey) => {
    setMealAlertKey(session);
  }, []);

  // Configure daily meal ring notifications + interactive "I'm In" listener
  useEffect(() => {
    scheduleDailyMealAlerts().catch(() => {});

    const recvSub = Notifications.addNotificationReceivedListener((notification) => {
      const data = notification.request.content.data as { kind?: string; session?: MealSessionKey };
      if (data?.kind === 'meal_alert' && data.session) {
        setMealAlertKey(data.session);
      }
    });

    const respSub = Notifications.addNotificationResponseReceivedListener((response) => {
      const data = response.notification.request.content.data as {
        kind?: string;
        session?: MealSessionKey;
      };
      if (data?.kind === 'meal_alert' && data.session) {
        if (response.actionIdentifier === MEAL_ACTION_CHECK_IN) {
          recordMealCheckIn(linkedStudent.studentId, data.session, 'manual_checkin');
          showToast({
            tone: 'success',
            title: "Checked In — I'm In",
            subtitle: 'Meal attendance recorded & parent notified.',
          });
        } else {
          setMealAlertKey(data.session);
        }
      }
    });

    return () => {
      recvSub.remove();
      respSub.remove();
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [linkedStudent.studentId, recordMealCheckIn, showToast]);

  const activeSession = mealAlertKey
    ? mealSessions.find((m) => m.session === mealAlertKey) ?? null
    : null;

  return (
    <FeedbackContext.Provider value={{ showPopup, showToast, showMealAlert }}>
      {children}
      <BrandedPopupModal config={popup} onDismiss={() => setPopup(null)} />
      <ToastBanner config={toast} onDismiss={() => setToast(null)} />
      <MealCheckInModal
        visible={Boolean(mealAlertKey)}
        session={activeSession}
        onCheckIn={() => {
          if (!mealAlertKey) return;
          recordMealCheckIn(linkedStudent.studentId, mealAlertKey, 'manual_checkin');
          setMealAlertKey(null);
          showToast({
            tone: 'success',
            title: `Checked in for ${activeSession?.label ?? 'meal'}`,
            subtitle: 'Parent Portal notified automatically.',
          });
        }}
        onSkip={() => {
          if (!mealAlertKey) return;
          markMealMissed(linkedStudent.studentId, mealAlertKey);
          setMealAlertKey(null);
          showToast({
            tone: 'warning',
            title: 'Marked as skipped',
            subtitle: 'Parent notified that meal was not recorded.',
          });
        }}
        onClose={() => setMealAlertKey(null)}
      />
    </FeedbackContext.Provider>
  );
}

export function useFeedback() {
  const ctx = useContext(FeedbackContext);
  if (!ctx) throw new Error('useFeedback must be used inside FeedbackProvider');
  return ctx;
}
