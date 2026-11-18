import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { colors } from '../theme/colors';
import { fonts } from '../theme/fonts';

export interface TimerFinishDialogProps {
  visible: boolean;
  drillName: string;
  sportIcon?: string;
  durationMinutes: number;
  durationSeconds: number;
  earnedPoints: number;
  teamPotCurrent?: number;
  teamPotTarget?: number;
  teamStreakDays?: number;
  onToVillage: () => void;
  onToHome: () => void;
}

/**
 * TimerFinishDialog (I-010 / Village v1-alpha)
 *
 * Completion and point presentation dialog for Village home training drills.
 * Points are directed to the team's collective pot towards "VM-Guld".
 * Tonal design is entirely free of individual performance pressure or guilt (F7).
 * Under 1 minute is handled with friendly encouragement without penalty (F1).
 */
export function TimerFinishDialog({
  visible,
  drillName,
  sportIcon = '🏅',
  durationMinutes,
  durationSeconds,
  earnedPoints,
  teamPotCurrent = 1424,
  teamPotTarget = 5000,
  teamStreakDays = 14,
  onToVillage,
  onToHome,
}: TimerFinishDialogProps) {
  const { t } = useTranslation('village');

  const secondsRemainder = durationSeconds % 60;
  const newPotCurrent = teamPotCurrent + earnedPoints;
  const progressPercent = Math.min(100, (newPotCurrent / teamPotTarget) * 100);
  const isShortSession = earnedPoints === 0;

  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent
      accessibilityRole="alert"
    >
      <View style={styles.backdrop}>
        <View style={styles.card}>
          {/* Header celebration */}
          <View style={styles.header}>
            <Text style={styles.celebrationIcon}>{isShortSession ? '👏' : '🎉'}</Text>
            <Text style={styles.title} accessibilityRole="header">
              {isShortSession
                ? t('finishCelebration.underOneMinuteTitle', 'Grymt att du kom igång!')
                : t('finishCelebration.title', 'BRA KÖRT!')}
            </Text>
            <Text style={styles.subTitle}>
              {sportIcon} {drillName}
            </Text>
          </View>

          {/* Time & Points Presentation */}
          <View style={styles.statContainer}>
            {!isShortSession ? (
              <View
                style={styles.pointsBadge}
                accessible
                accessibilityLabel={t('finishCelebration.yourPoints', {
                  points: earnedPoints,
                  defaultValue: `+${earnedPoints} POÄNG`,
                })}
              >
                <Text style={styles.pointsBadgeText}>
                  +{earnedPoints} {earnedPoints === 1 ? 'POÄNG' : 'POÄNG'}
                </Text>
              </View>
            ) : null}

            <Text style={styles.durationText}>
              {t('finishCelebration.durationLabel', {
                minutes: durationMinutes,
                seconds: secondsRemainder,
                defaultValue: `Tid: ${durationMinutes} min ${secondsRemainder} s`,
              })}
            </Text>

            {isShortSession && (
              <View style={styles.shortNotice}>
                <Text style={styles.shortNoticeText}>
                  {t(
                    'finishCelebration.underOneMinuteNote',
                    'Träningen var kortare än 1 minut så inga poäng registrerades denna gång. Alla minuter räknas – ta nya tag när du vill!',
                  )}
                </Text>
              </View>
            )}
          </View>

          {/* Collective Team Pot */}
          {!isShortSession && (
            <View
              style={styles.teamPotBox}
              accessible
              accessibilityRole="summary"
              accessibilityLabel={`${t('finishCelebration.teamPotHeader', 'LAGETS GEMENSAMMA POTT MOT VM-GULD')}: ${newPotCurrent} av ${teamPotTarget} poäng.`}
            >
              <Text style={styles.teamPotHeader}>
                {t('finishCelebration.teamPotHeader', 'LAGETS GEMENSAMMA POTT MOT VM-GULD')}
              </Text>
              <View style={styles.potProgressTrack}>
                <View
                  style={[styles.potProgressBar, { width: `${progressPercent}%` }]}
                />
              </View>
              <View style={styles.potRow}>
                <Text style={styles.potCurrentText}>
                  {t('finishCelebration.teamPotProgress', {
                    current: newPotCurrent.toLocaleString('sv-SE'),
                    target: teamPotTarget.toLocaleString('sv-SE'),
                    defaultValue: `${newPotCurrent.toLocaleString('sv-SE')} / ${teamPotTarget.toLocaleString('sv-SE')} poäng`,
                  })}
                </Text>
                <Text style={styles.potAddedText}>
                  +{earnedPoints} p
                </Text>
              </View>
            </View>
          )}

          {/* Team Streak Card (F7: non-pressuring tone) */}
          <View
            style={styles.streakBox}
            accessible
            accessibilityRole="summary"
            accessibilityLabel={`${t('finishCelebration.streakTitle', { days: teamStreakDays, defaultValue: `LAGETS STREAK: ${teamStreakDays} DAGAR I RAD!` })} ${t('finishCelebration.streakDescription', 'Ditt pass stärker lagets streak! 🔥')}`}
          >
            <View style={styles.streakRow}>
              <Text style={styles.streakFlame}>🔥</Text>
              <Text style={styles.streakTitle}>
                {t('finishCelebration.streakTitle', {
                  days: teamStreakDays,
                  defaultValue: `LAGETS STREAK: ${teamStreakDays} DAGAR I RAD!`,
                })}
              </Text>
            </View>
            <Text style={styles.streakDescription}>
              {t(
                'finishCelebration.streakDescription',
                'Ditt pass stärker lagets streak! 🔥',
              )}
            </Text>
          </View>

          {/* Action buttons */}
          <View style={styles.actions}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('finishCelebration.toVillageButton', 'Gå till arenan i Village →')}
              onPress={onToVillage}
              style={styles.primaryButton}
            >
              <Text style={styles.primaryButtonText}>
                {t('finishCelebration.toVillageButton', 'Gå till arenan i Village →')}
              </Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('finishCelebration.toHomeButton', 'Klar för idag / Hemskärmen')}
              onPress={onToHome}
              style={styles.secondaryLink}
              hitSlop={{ top: 12, bottom: 12, left: 16, right: 16 }}
            >
              <Text style={styles.secondaryLinkText}>
                {t('finishCelebration.toHomeButton', 'Klar för idag / Hemskärmen')}
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(27, 27, 58, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  card: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: colors.white,
    borderRadius: 24,
    borderWidth: 1.5,
    borderColor: colors.border,
    padding: 24,
    gap: 18,
    shadowColor: colors.ink,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 8,
  },
  header: {
    alignItems: 'center',
    gap: 4,
  },
  celebrationIcon: {
    fontSize: 48,
    marginBottom: 4,
  },
  title: {
    fontFamily: fonts.headingBold,
    fontSize: 26,
    color: colors.ink,
    textAlign: 'center',
  },
  subTitle: {
    fontFamily: fonts.bodyBold,
    fontSize: 15,
    color: colors.textBody,
    textAlign: 'center',
  },
  statContainer: {
    alignItems: 'center',
    gap: 8,
  },
  pointsBadge: {
    backgroundColor: colors.flameTint,
    borderColor: colors.flame,
    borderWidth: 1.5,
    borderRadius: 20,
    paddingHorizontal: 20,
    paddingVertical: 8,
  },
  pointsBadgeText: {
    fontFamily: fonts.headingBold,
    fontSize: 22,
    color: colors.flameText,
  },
  durationText: {
    fontFamily: fonts.body,
    fontSize: 14,
    color: colors.textMuted,
  },
  shortNotice: {
    backgroundColor: colors.tipBg,
    borderColor: colors.tipBorder,
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    marginTop: 4,
  },
  shortNoticeText: {
    fontFamily: fonts.body,
    fontSize: 13,
    color: colors.textBody,
    textAlign: 'center',
    lineHeight: 18,
  },
  teamPotBox: {
    backgroundColor: colors.goldRowTint,
    borderColor: colors.goldRowBorder,
    borderWidth: 1,
    borderRadius: 14,
    padding: 14,
    gap: 8,
  },
  teamPotHeader: {
    fontFamily: fonts.bodyBold,
    fontSize: 12,
    color: colors.goldText,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  potProgressTrack: {
    width: '100%',
    height: 10,
    backgroundColor: 'rgba(255, 184, 0, 0.25)',
    borderRadius: 5,
    overflow: 'hidden',
  },
  potProgressBar: {
    height: '100%',
    backgroundColor: colors.gold,
    borderRadius: 5,
  },
  potRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  potCurrentText: {
    fontFamily: fonts.headingBold,
    fontSize: 15,
    color: colors.ink,
  },
  potAddedText: {
    fontFamily: fonts.bodyBold,
    fontSize: 13,
    color: colors.goldText,
  },
  streakBox: {
    backgroundColor: colors.paper,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 14,
    padding: 12,
    gap: 4,
  },
  streakRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  streakFlame: {
    fontSize: 18,
  },
  streakTitle: {
    fontFamily: fonts.bodyBold,
    fontSize: 14,
    color: colors.ink,
  },
  streakDescription: {
    fontFamily: fonts.body,
    fontSize: 13,
    color: colors.textBody,
    marginLeft: 24,
  },
  actions: {
    gap: 10,
    marginTop: 6,
  },
  primaryButton: {
    height: 52,
    borderRadius: 16,
    backgroundColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButtonText: {
    fontFamily: fonts.headingBold,
    fontSize: 16,
    color: colors.white,
  },
  secondaryLink: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  secondaryLinkText: {
    fontFamily: fonts.body,
    fontSize: 14,
    color: colors.textMuted,
  },
});
