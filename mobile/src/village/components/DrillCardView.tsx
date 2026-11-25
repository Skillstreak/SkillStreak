import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { MAX_TIMER_MINUTES } from '../../api/trainingTimer';
import { colors } from '../../theme/colors';
import { fonts } from '../../theme/fonts';
import { RestBanner } from '../RestBanner';
import { SportMascot } from '../SportMascot';
import { HomeDrillDto } from '../villageTypes';

export interface DrillCardViewProps {
  drill: HomeDrillDto;
  dailyMinutesAlreadyLogged?: number;
  onStartTimer: () => void;
}

/**
 * DrillCardView (I-004 v4 / I-010)
 *
 * Detailed exercise view for 0-5 min home drills with:
 * - 6-second mandatory safety countdown lock on start button.
 * - RestBanner and playful 0 p mode when daily cap (60 min) is reached.
 * - 0 kr household equipment, no commercial branding.
 * - Zero PII, no video prompts for under 13 years.
 * - Accessible layout with WCAG AA compliance.
 */
export const DrillCardView = React.memo(function DrillCardView({
  drill,
  dailyMinutesAlreadyLogged = 0,
  onStartTimer,
}: DrillCardViewProps) {
  const { t } = useTranslation('village');

  // 6-second technical safety lock
  const [countdown, setCountdown] = useState(6);

  useEffect(() => {
    setCountdown(6);
    const interval = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [drill.id]);

  const isDailyCapped = dailyMinutesAlreadyLogged >= MAX_TIMER_MINUTES;
  const isLocked = countdown > 0;

  return (
    <View style={styles.container}>
      {/* RestBanner if daily cap is already reached */}
      {isDailyCapped && (
        <View style={styles.restBannerContainer}>
          <RestBanner dailyMinutes={dailyMinutesAlreadyLogged} compact />
        </View>
      )}

      {/* Meta Pills: Duration, Points to Team, Difficulty */}
      <View style={styles.metaRow}>
        <View style={styles.metaPill}>
          <Text style={styles.metaPillText}>⏱️ {drill.durationMinutes} MIN</Text>
        </View>
        <View style={[styles.metaPill, styles.pointsPill]}>
          <Text style={styles.pointsPillText}>🏆 {drill.points} P TILL LAGET</Text>
        </View>
        <View style={styles.metaPill}>
          <Text style={styles.metaPillText}>📶 {drill.difficulty.toUpperCase()}</Text>
        </View>
      </View>

      {/* Exercise Title */}
      <Text style={styles.title}>{drill.title}</Text>

      {/* Visual Mascot Animation / Demonstration Box */}
      <View style={styles.animationBox}>
        <SportMascot sport={drill.mascotId} height={68} />
        <View style={styles.animationTextCol}>
          <Text style={styles.animationMascotName}>{drill.mascotName} visar</Text>
          <Text style={styles.animationSubtext}>
            {drill.sportIcon ?? '🏅'} {drill.sportName} hemma · Mjuka rörelser
          </Text>
          <View style={styles.animationStatusPill}>
            <Text style={styles.animationStatusText}>✓ 0 kr hushållsredskap</Text>
          </View>
        </View>
      </View>

      {/* 0 kr Household Equipment Box */}
      <View style={styles.equipmentBox}>
        <Text style={styles.equipmentTitle}>
          {t('arenaDrill.equipmentTitle', '🧺 UTRUSTNING DU HAR HEMMA (0 KR):')}
        </Text>
        {drill.equipmentHousehold.map((item, idx) => (
          <Text key={idx} style={styles.equipmentItem}>
            • {item}
          </Text>
        ))}
      </View>

      {/* Mandatory Safety First Box */}
      <View style={styles.safetyBox}>
        <Text style={styles.safetyHeading}>
          {t('arenaDrill.safetyHeading', '⚠️ SÄKERHET FÖRST – KOLLA DETTA:')}
        </Text>
        <Text style={styles.safetyAlert}>
          {t('arenaDrill.safetyHaltAlert', '🛑 Avbryt omedelbart om det gör ont eller om du känner dig yr!')}
        </Text>
        {drill.safetyWarnings.map((warning, idx) => (
          <Text key={idx} style={styles.safetyItem}>
            • {warning}
          </Text>
        ))}
      </View>

      {/* Pedagogical Step Instructions */}
      <View style={styles.stepsBox}>
        <Text style={styles.stepsHeading}>
          {t('arenaDrill.stepsHeading', 'SÅ HÄR GÖR DU:')}
        </Text>
        {drill.instructions.map((step) => (
          <View key={step.stepNumber} style={styles.stepRow}>
            <View style={styles.stepNumCircle}>
              <Text style={styles.stepNumText}>{step.stepNumber}</Text>
            </View>
            <Text style={styles.stepText}>{step.instruction}</Text>
          </View>
        ))}
      </View>

      {/* Coach Tip */}
      <View style={styles.coachTipBox}>
        <Text style={styles.coachTipText}>
          💡 <Text style={styles.coachTipBold}>Tips från {drill.mascotName}:</Text>{' '}
          {drill.coachTip}
        </Text>
      </View>

      {/* Start Button with 6-second lock / normal mode / rest mode */}
      <Pressable
        onPress={onStartTimer}
        disabled={isLocked}
        style={({ pressed }) => [
          styles.startBtn,
          isLocked && styles.startBtnLocked,
          isDailyCapped && !isLocked && styles.startBtnPlayOnly,
          pressed && !isLocked && styles.startBtnPressed,
        ]}
        accessibilityRole="button"
        accessibilityLabel={
          isLocked
            ? `Läs säkerhetsråden. Kvarstår ${countdown} sekunder`
            : isDailyCapped
              ? 'Starta övningen på skoj utan poäng'
              : 'Starta träningsklockan och samla poäng till laget'
        }
      >
        <Text
          style={[
            styles.startBtnText,
            isLocked && styles.startBtnTextLocked,
            isDailyCapped && !isLocked && styles.startBtnTextPlayOnly,
          ]}
        >
          {isLocked
            ? `⏳ ${t('arenaDrill.safetyCountdown', { seconds: countdown, defaultValue: `Säkerhetskoll (${countdown}s)` })}`
            : isDailyCapped
              ? t('arenaDrill.startPlayOnly', 'Starta övningen på skoj (0 p) ⏱️')
              : t('arenaDrill.startTimer', 'Starta träningsklockan (1 p/min) ⏱️')}
        </Text>
      </Pressable>
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    paddingBottom: 28,
  },
  restBannerContainer: {
    marginBottom: 16,
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 10,
  },
  metaPill: {
    backgroundColor: '#1E1E3C',
    borderRadius: 14,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
  },
  metaPillText: {
    color: '#D8D8E8',
    fontFamily: fonts.bodyBold,
    fontSize: 12,
  },
  pointsPill: {
    backgroundColor: 'rgba(255, 184, 0, 0.15)',
    borderColor: colors.gold,
  },
  pointsPillText: {
    color: colors.gold,
    fontFamily: fonts.bodyBold,
    fontSize: 12,
  },
  title: {
    color: '#FFFFFF',
    fontFamily: fonts.headingBold,
    fontSize: 20,
    lineHeight: 26,
    marginBottom: 14,
  },
  animationBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1A1A36',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.10)',
    gap: 14,
    marginBottom: 14,
  },
  animationTextCol: {
    flex: 1,
  },
  animationMascotName: {
    color: '#FFFFFF',
    fontFamily: fonts.headingBold,
    fontSize: 16,
    marginBottom: 2,
  },
  animationSubtext: {
    color: '#B0B0C8',
    fontFamily: fonts.body,
    fontSize: 13,
    marginBottom: 6,
  },
  animationStatusPill: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(76, 175, 80, 0.15)',
    borderColor: '#4CAF50',
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  animationStatusText: {
    color: '#81C784',
    fontFamily: fonts.bodyBold,
    fontSize: 11,
  },
  equipmentBox: {
    backgroundColor: '#171B30',
    borderRadius: 14,
    padding: 14,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  equipmentTitle: {
    color: '#E0E0F0',
    fontFamily: fonts.bodyBold,
    fontSize: 13,
    marginBottom: 6,
    letterSpacing: 0.5,
  },
  equipmentItem: {
    color: '#C8C8DC',
    fontFamily: fonts.body,
    fontSize: 13,
    lineHeight: 20,
  },
  safetyBox: {
    backgroundColor: '#2A1F10',
    borderRadius: 14,
    padding: 14,
    marginBottom: 14,
    borderWidth: 1.5,
    borderColor: '#FFA000',
  },
  safetyHeading: {
    color: '#FFB300',
    fontFamily: fonts.headingBold,
    fontSize: 14,
    marginBottom: 6,
  },
  safetyAlert: {
    color: '#FF8A80',
    fontFamily: fonts.bodyBold,
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 8,
  },
  safetyItem: {
    color: '#FFE082',
    fontFamily: fonts.body,
    fontSize: 13,
    lineHeight: 19,
    marginBottom: 2,
  },
  stepsBox: {
    backgroundColor: '#181830',
    borderRadius: 14,
    padding: 14,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  stepsHeading: {
    color: '#FFFFFF',
    fontFamily: fonts.headingBold,
    fontSize: 14,
    marginBottom: 10,
    letterSpacing: 0.5,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 10,
    gap: 10,
  },
  stepNumCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.gold,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  stepNumText: {
    color: '#0A0A1E',
    fontFamily: fonts.headingBold,
    fontSize: 13,
  },
  stepText: {
    flex: 1,
    color: '#E0E0F0',
    fontFamily: fonts.body,
    fontSize: 14,
    lineHeight: 20,
  },
  coachTipBox: {
    backgroundColor: '#1B243B',
    borderRadius: 14,
    padding: 12,
    marginBottom: 18,
    borderLeftWidth: 4,
    borderLeftColor: colors.gold,
  },
  coachTipText: {
    color: '#E0E8F8',
    fontFamily: fonts.body,
    fontSize: 13,
    lineHeight: 19,
  },
  coachTipBold: {
    fontFamily: fonts.bodyBold,
    color: colors.gold,
  },
  startBtn: {
    backgroundColor: colors.gold,
    borderRadius: 16,
    paddingVertical: 15,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.gold,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  startBtnLocked: {
    backgroundColor: '#2A2A44',
    shadowOpacity: 0,
    elevation: 0,
  },
  startBtnPlayOnly: {
    backgroundColor: '#2E7D32',
    shadowColor: '#2E7D32',
  },
  startBtnPressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
  startBtnText: {
    color: '#0A0A1E',
    fontFamily: fonts.headingBold,
    fontSize: 16,
  },
  startBtnTextLocked: {
    color: '#8A8A9E',
  },
  startBtnTextPlayOnly: {
    color: '#FFFFFF',
  },
});
