import { useEffect, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  AppState,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useTranslation } from 'react-i18next';

import { colors } from '../theme/colors';
import { fonts } from '../theme/fonts';
import {
  elapsedMs,
  formatStopwatch,
  MAX_TIMER_MINUTES,
  type ActiveTimer,
} from '../api/trainingTimer';

export interface TrainingTimerModalProps {
  visible: boolean;
  /** Active server-backed timer, or null if local fallback */
  timer?: ActiveTimer | null;
  drillTitle: string;
  sportIcon?: string;
  /** Minutes already accumulated during this calendar day */
  dailyMinutesAlreadyLogged?: number;
  loading?: boolean;
  /** Called when workout is concluded with valid elapsed whole minutes and points earned */
  onFinish: (elapsedMinutes: number, earnedPoints: number) => void;
  /** Called if user cancels the session without logging */
  onCancel: () => void;
}

/**
 * TrainingTimerModal (I-010 / Village v1-alpha)
 *
 * Fullscreen training stopwatch that counts up from 00:00 when starting
 * a Village home exercise. Earns 1 point per whole minute up to the daily cap (60 min).
 *
 * Implements Granskning findings F1–F6:
 * - F1: Strictly 1 min = 1 point. < 60s yields 0 points.
 * - F2: Auto-pauses and shows rest mode when dailyMinutesAlreadyLogged + minutes >= 60.
 * - F3: Accurate pause duration tracking including currently active pauses.
 * - F5: Full i18n localization via village.json keys.
 * - F6: WCAG 2.1 AA accessibility with live regions and reduce-motion awareness.
 */
export function TrainingTimerModal({
  visible,
  timer,
  drillTitle,
  sportIcon = '⏱️',
  dailyMinutesAlreadyLogged = 0,
  loading = false,
  onFinish,
  onCancel,
}: TrainingTimerModalProps) {
  const { t } = useTranslation('village');

  // Trigger state for periodic UI re-renders
  const [, setTick] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [pausedDurationMs, setPausedDurationMs] = useState(0);
  const [pauseStartedAt, setPauseStartedAt] = useState<number | null>(null);
  const [reduceMotion, setReduceMotion] = useState(false);

  // Local fallback timestamp if no server-backed timer is supplied
  const localStartRef = useRef<number>(Date.now());
  const lastAnnouncedMinuteRef = useRef<number>(0);

  // Reset timer session state when modal opens or timer changes
  useEffect(() => {
    if (visible) {
      localStartRef.current = Date.now();
      setIsPaused(false);
      setPausedDurationMs(0);
      setPauseStartedAt(null);
      lastAnnouncedMinuteRef.current = 0;
    }
  }, [visible, timer?.timerId]);

  // Check accessibility reduced motion preference (F6)
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReduceMotion);
    const sub = AccessibilityInfo.addEventListener(
      'reduceMotionChanged',
      setReduceMotion,
    );
    return () => sub.remove();
  }, []);

  // Timer interval & foreground listener
  useEffect(() => {
    if (!visible || isPaused) return;
    const interval = setInterval(() => setTick((n) => n + 1), 500);
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') setTick((n) => n + 1);
    });
    return () => {
      clearInterval(interval);
      sub.remove();
    };
  }, [visible, isPaused]);

  // F3: Calculate elapsed milliseconds with active pause deducted
  const activePauseMs = isPaused && pauseStartedAt ? Date.now() - pauseStartedAt : 0;
  const rawElapsed = timer
    ? elapsedMs(timer)
    : Math.max(0, Date.now() - localStartRef.current);
  const totalElapsedMs = Math.max(0, rawElapsed - pausedDurationMs - activePauseMs);

  const totalSeconds = Math.floor(totalElapsedMs / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const secondsInMinute = totalSeconds % 60;

  // F2: Base daily cap check on accumulated daily time
  const totalDailyMinutes = dailyMinutesAlreadyLogged + minutes;
  const isDailyCapped = totalDailyMinutes >= MAX_TIMER_MINUTES;
  const remainingDailyPoints = Math.max(0, MAX_TIMER_MINUTES - dailyMinutesAlreadyLogged);

  // F1: Poängberäkning: strikt 1 min = 1 p; under 60 sekunder ger 0 poäng
  let earnedPoints = 0;
  if (totalSeconds >= 60) {
    earnedPoints = Math.min(minutes, remainingDailyPoints);
  }

  // F2: Automatisk stoppsignal vid uppnått dygnsmax (60 minuter)
  useEffect(() => {
    if (totalDailyMinutes >= MAX_TIMER_MINUTES && !isPaused && minutes > 0) {
      setIsPaused(true);
      AccessibilityInfo.announceForAccessibility(
        t('restBanner.accessibilityLabel', {
          minutes: MAX_TIMER_MINUTES,
          defaultValue: 'Kroppen behöver vila! Du har fixat maxpoäng till laget idag.',
        }),
      );
    }
  }, [totalDailyMinutes, isPaused, minutes, t]);

  // Voice announcement on every new completed minute (F6)
  useEffect(() => {
    if (
      minutes > 0 &&
      minutes !== lastAnnouncedMinuteRef.current &&
      !isPaused
    ) {
      lastAnnouncedMinuteRef.current = minutes;
      AccessibilityInfo.announceForAccessibility(
        t('villageTimer.a11yMinuteAnnouncement', {
          minutes,
          points: earnedPoints,
          defaultValue: `${minutes} minuter genomförda. ${earnedPoints} poäng till laget.`,
        }),
      );
    }
  }, [minutes, earnedPoints, isPaused, t]);

  // F3: Toggle pause logic safely capturing timestamps
  const handleTogglePause = () => {
    if (!isPaused) {
      setPauseStartedAt(Date.now());
      setIsPaused(true);
    } else {
      if (pauseStartedAt) {
        setPausedDurationMs((prev) => prev + (Date.now() - pauseStartedAt));
      }
      setPauseStartedAt(null);
      setIsPaused(false);
    }
  };

  // Finish handler ensuring any current pause is included
  const handleFinish = () => {
    const finalPauseMs =
      pausedDurationMs +
      (isPaused && pauseStartedAt ? Date.now() - pauseStartedAt : 0);
    const finalRaw = timer
      ? elapsedMs(timer)
      : Math.max(0, Date.now() - localStartRef.current);
    const finalElapsedMs = Math.max(0, finalRaw - finalPauseMs);
    const finalSeconds = Math.floor(finalElapsedMs / 1000);
    const finalMinutes = Math.floor(finalSeconds / 60);

    let finalPoints = 0;
    if (finalSeconds >= 60) {
      finalPoints = Math.min(finalMinutes, remainingDailyPoints);
    }

    onFinish(finalMinutes, finalPoints);
  };

  const progressPercent = (secondsInMinute / 60) * 100;

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="fullScreen"
      onRequestClose={onCancel}
    >
      <View style={styles.container}>
        {/* Header med övningsnamn och skärmlåsningspåminnelse */}
        <View style={styles.header}>
          <Text
            style={styles.drillInfo}
            accessibilityRole="header"
            numberOfLines={1}
          >
            {sportIcon} {drillTitle}
          </Text>
          <View
            style={styles.lockBadge}
            accessible
            accessibilityRole="text"
            accessibilityLabel={t(
              'villageTimer.screenLockHint',
              'Skärmen kan låsas',
            )}
          >
            <Text style={styles.lockBadgeText}>
              {t('villageTimer.screenLockHint', '🔒 Skärmen kan låsas')}
            </Text>
          </View>
        </View>

        {/* Tidtagardisplay */}
        <View style={styles.clockContainer}>
          <Text
            style={styles.stopwatchText}
            accessibilityRole="timer"
            accessibilityLiveRegion="polite"
            accessibilityLabel={t('villageTimer.a11yTimerLabel', {
              time: formatStopwatch(totalElapsedMs),
              defaultValue: `Träningstid: ${formatStopwatch(totalElapsedMs)}`,
            })}
          >
            {formatStopwatch(totalElapsedMs)}
          </Text>

          {/* Poängindikator */}
          <View
            style={[
              styles.pointsPill,
              isDailyCapped && styles.pointsPillCapped,
            ]}
            accessible
            accessibilityRole="text"
            accessibilityLabel={
              isDailyCapped
                ? t(
                    'villageTimer.a11yPointsCappedLabel',
                    'Fri träning, maxpoäng nådd för idag',
                  )
                : t('villageTimer.a11yPointsLabel', {
                    count: earnedPoints,
                    defaultValue: `${earnedPoints} poäng till laget`,
                  })
            }
          >
            <Text
              style={[
                styles.pointsText,
                isDailyCapped && styles.pointsTextCapped,
              ]}
            >
              {isDailyCapped
                ? t(
                    'villageTimer.pointsPillCapped',
                    '🌟 Fri träning (Maxpoäng nådd)',
                  )
                : t('villageTimer.pointsPill', {
                    count: earnedPoints,
                    defaultValue: `🔥 +${earnedPoints} poäng till laget`,
                  })}
            </Text>
          </View>

          {/* Sekundmätare (0–60 sekunder) */}
          {!isDailyCapped && (
            <View style={styles.meterContainer}>
              <Text style={styles.nextPointText}>
                {secondsInMinute === 0 && totalSeconds > 0
                  ? t('villageTimer.pointEarnedJustNow', 'Poäng registrerad! 🎉')
                  : t('villageTimer.nextPointIn', {
                      seconds: 60 - secondsInMinute,
                      defaultValue: `Nästa poäng om ${60 - secondsInMinute} s`,
                    })}
              </Text>
              <View style={styles.progressTrack}>
                <View
                  style={[
                    styles.progressBar,
                    {
                      width: `${progressPercent}%`,
                    },
                  ]}
                />
              </View>
            </View>
          )}

          {/* Dygnsmaxtips */}
          <Text style={styles.capHint}>
            {isDailyCapped
              ? t(
                  'villageTimer.dailyCapReachedHint',
                  'Kroppen vilar – du tränar bara för att det är kul!',
                )
              : t(
                  'villageTimer.dailyCapHint',
                  'Dygnsmax: 60 minuter (max 60 p till laget)',
                )}
          </Text>
        </View>

        {/* Handlingsknappar (minst 48x48 px touchytor) */}
        <View style={styles.actions}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={
              isPaused
                ? t('villageTimer.resume', '▶️  Fortsätt träna')
                : t('villageTimer.pause', '⏸️  Pausa övning')
            }
            onPress={handleTogglePause}
            style={[styles.pauseButton, isPaused && styles.pausedButtonActive]}
          >
            <Text
              style={[
                styles.pauseButtonText,
                isPaused && styles.pausedButtonTextActive,
              ]}
            >
              {isPaused
                ? t('villageTimer.resume', '▶️  Fortsätt träna')
                : t('villageTimer.pause', '⏸️  Pausa övning')}
            </Text>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t(
              'villageTimer.finish',
              '⏹️  Avsluta och spara pass',
            )}
            disabled={loading}
            onPress={handleFinish}
            style={styles.finishButton}
          >
            <Text style={styles.finishButtonText}>
              {t('villageTimer.finish', '⏹️  Avsluta och spara pass')}
            </Text>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t(
              'villageTimer.cancel',
              'Avbryt utan att spara',
            )}
            disabled={loading}
            onPress={onCancel}
            style={styles.cancelLink}
            hitSlop={{ top: 12, bottom: 12, left: 16, right: 16 }}
          >
            <Text style={styles.cancelLinkText}>
              {t('villageTimer.cancel', 'Avbryt utan att spara')}
            </Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.paper,
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 40,
    justifyContent: 'space-between',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  drillInfo: {
    fontFamily: fonts.headingBold,
    fontSize: 16,
    color: colors.ink,
    flex: 1,
  },
  lockBadge: {
    backgroundColor: colors.tipBg,
    borderColor: colors.tipBorder,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  lockBadgeText: {
    fontFamily: fonts.bodyBold,
    fontSize: 12,
    color: colors.textBody,
  },
  clockContainer: {
    alignItems: 'center',
    gap: 16,
    marginVertical: 'auto',
  },
  stopwatchText: {
    fontFamily: fonts.headingBold,
    fontSize: 64,
    color: colors.ink,
    fontVariant: ['tabular-nums'],
    letterSpacing: -1,
  },
  pointsPill: {
    backgroundColor: colors.flameTint,
    borderColor: colors.flame,
    borderWidth: 1.5,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  pointsPillCapped: {
    backgroundColor: colors.freshStartBg,
    borderColor: colors.freshStartBorder,
  },
  pointsText: {
    fontFamily: fonts.bodyBold,
    fontSize: 16,
    color: colors.flameText,
  },
  pointsTextCapped: {
    color: colors.textBody,
  },
  meterContainer: {
    width: '100%',
    maxWidth: 280,
    alignItems: 'center',
    gap: 6,
  },
  nextPointText: {
    fontFamily: fonts.body,
    fontSize: 13,
    color: colors.textMuted,
  },
  progressTrack: {
    width: '100%',
    height: 10,
    backgroundColor: colors.border,
    borderRadius: 5,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    backgroundColor: colors.flame,
    borderRadius: 5,
  },
  capHint: {
    fontFamily: fonts.body,
    fontSize: 13,
    color: colors.textMuted,
    marginTop: 8,
    textAlign: 'center',
  },
  actions: {
    gap: 12,
  },
  pauseButton: {
    height: 50,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: colors.ink,
    backgroundColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pausedButtonActive: {
    backgroundColor: colors.tipBg,
    borderColor: colors.tipBorder,
  },
  pauseButtonText: {
    fontFamily: fonts.bodyBold,
    fontSize: 16,
    color: colors.ink,
  },
  pausedButtonTextActive: {
    color: colors.flameText,
  },
  finishButton: {
    height: 56,
    borderRadius: 16,
    backgroundColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  finishButtonText: {
    fontFamily: fonts.headingBold,
    fontSize: 18,
    color: colors.white,
  },
  cancelLink: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  cancelLinkText: {
    fontFamily: fonts.body,
    fontSize: 14,
    color: colors.textMuted,
  },
});
