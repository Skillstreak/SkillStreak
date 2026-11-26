import React, { useEffect, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useTranslation } from 'react-i18next';

import { MAX_TIMER_MINUTES } from '../../api/trainingTimer';
import { colors } from '../../theme/colors';
import { fonts } from '../../theme/fonts';
import { RestBanner } from '../RestBanner';
import { SportMascot } from '../SportMascot';
import { HomeDrillDto, sportKey } from '../villageTypes';

export interface DrillCardViewProps {
  drill: HomeDrillDto;
  dailyMinutesAlreadyLogged?: number;
  onStartTimer: () => void;
}

/**
 * DrillCardView (I-004 v4 / I-010 - v2)
 *
 * Detailed exercise view for 0-5 min home drills with:
 * - F1: Full accessibilityState={{ disabled: isLocked }} and accessibilityHint on start button.
 * - F2: Sticky anchored footer (styles.stickyFooter) keeping the 6s countdown & start button visible at all snap points (48% & 90%).
 * - F4: Mascot lookup with sportKey.
 * - F6: Fully localized accessibilityLabel via i18n keys with Swedish fallbacks.
 * - 0 kr household equipment, no commercial branding.
 * - Zero PII, no video prompts for under 13 years.
 * - WCAG 2.1 AA compliant target size (>= 44x44 pt).
 */
export const DrillCardView = React.memo(function DrillCardView({
  drill,
  dailyMinutesAlreadyLogged = 0,
  onStartTimer,
}: DrillCardViewProps) {
  const { t } = useTranslation('village');

  // 6-second technical safety lock (F1, F2)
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
      {/* Scrollable Drill Information */}
      <ScrollView
        style={styles.scrollArea}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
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

        {/* Visual Mascot Animation / Demonstration Box (F4: sportKey) */}
        <View style={styles.animationBox}>
          <SportMascot sport={sportKey(drill.mascotId)} height={60} />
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
          <Text style={styles.safetyItem}>
            • {t('arenaDrill.safetyZone', 'Fri golvyta: Minst 2 x 2 meter utan vassa bordshörn.')}
          </Text>
          <Text style={styles.safetyItem}>
            • {t('arenaDrill.safetyFootwear', 'Barfota eller i inneskor med bra grepp. Hoppa aldrig i vanliga strumpor på hala golv!')}
          </Text>
          {drill.safetyWarnings.map((warning, idx) => (
            <Text key={`drill-warn-${idx}`} style={styles.safetyItem}>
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
            💡 <Text style={styles.coachTipBold}>
              {t('arenaDrill.coachTipPrefix', {
                mascot: drill.mascotName,
                defaultValue: `Tips från ${drill.mascotName}:`,
              })}
            </Text>{' '}
            {drill.coachTip}
          </Text>
        </View>
      </ScrollView>

      {/* F2: Sticky anchored footer that stays visible at compact (48%) and expanded (90%) snap points */}
      <View style={styles.stickyFooter}>
        <Pressable
          onPress={onStartTimer}
          disabled={isLocked}
          accessibilityRole="button"
          accessibilityState={{ disabled: isLocked }} // F1: WCAG 2.1 AA state declaration
          accessibilityHint={t('arenaDrill.a11yStartHint', 'Startar stoppuret i helskärm')}
          accessibilityLabel={
            isLocked
              ? t('arenaDrill.a11yStartLocked', {
                  seconds: countdown,
                  defaultValue: `Läs säkerhetsråden. Knappen är låst i ytterligare ${countdown} sekunder`,
                })
              : isDailyCapped
              ? t('arenaDrill.a11yStartPlayOnly', 'Starta övningen på skoj utan extra poäng')
              : t('arenaDrill.a11yStartTimer', 'Starta träningsklockan och samla poäng till laget')
          }
          style={({ pressed }) => [
            styles.startBtn,
            isLocked && styles.startBtnLocked,
            isDailyCapped && !isLocked && styles.startBtnPlayOnly,
            pressed && !isLocked && styles.startBtnPressed,
          ]}
        >
          <Text
            style={[
              styles.startBtnText,
              isLocked && styles.startBtnTextLocked,
              isDailyCapped && !isLocked && styles.startBtnTextPlayOnly,
            ]}
          >
            {isLocked
              ? `⏳ ${t('arenaDrill.safetyCountdown', {
                  seconds: countdown,
                  defaultValue: `Säkerhetskoll (${countdown}s)`,
                })}`
              : isDailyCapped
              ? t('arenaDrill.startPlayOnly', 'Starta övningen på skoj (0 p) ⏱️')
              : t('arenaDrill.startTimer', 'Starta träningsklockan (1 p/min) ⏱️')}
          </Text>
        </Pressable>
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollArea: {
    flex: 1,
  },
  scrollContent: {
    paddingVertical: 12,
    paddingBottom: 20,
    gap: 12,
  },
  restBannerContainer: {
    marginBottom: 4,
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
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
  },
  animationTextCol: {
    flex: 1,
    gap: 3,
  },
  animationMascotName: {
    color: '#FFFFFF',
    fontFamily: fonts.headingBold,
    fontSize: 15,
  },
  animationSubtext: {
    color: '#B0B0C8',
    fontFamily: fonts.body,
    fontSize: 12,
  },
  animationStatusPill: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(52, 199, 89, 0.15)',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
    marginTop: 2,
  },
  animationStatusText: {
    color: '#34C759',
    fontFamily: fonts.bodyBold,
    fontSize: 11,
  },
  equipmentBox: {
    backgroundColor: '#161630',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    gap: 4,
  },
  equipmentTitle: {
    color: colors.gold,
    fontFamily: fonts.bodyBold,
    fontSize: 12,
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  equipmentItem: {
    color: '#E0E0F0',
    fontFamily: fonts.body,
    fontSize: 13,
    lineHeight: 18,
  },
  safetyBox: {
    backgroundColor: 'rgba(255, 107, 53, 0.08)',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1.5,
    borderColor: 'rgba(255, 107, 53, 0.40)',
    gap: 6,
  },
  safetyHeading: {
    color: colors.flame,
    fontFamily: fonts.headingBold,
    fontSize: 13,
    letterSpacing: 0.5,
  },
  safetyAlert: {
    color: '#FFFFFF',
    fontFamily: fonts.bodyBold,
    fontSize: 13,
    lineHeight: 18,
  },
  safetyItem: {
    color: '#E0E0F0',
    fontFamily: fonts.body,
    fontSize: 12,
    lineHeight: 17,
  },
  stepsBox: {
    backgroundColor: '#161630',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    gap: 10,
  },
  stepsHeading: {
    color: '#A0A0C0',
    fontFamily: fonts.bodyBold,
    fontSize: 12,
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  stepNumCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 107, 53, 0.20)',
    borderWidth: 1,
    borderColor: colors.flame,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  stepNumText: {
    color: colors.flame,
    fontFamily: fonts.bodyBold,
    fontSize: 12,
  },
  stepText: {
    flex: 1,
    color: '#E8E8F5',
    fontFamily: fonts.body,
    fontSize: 13,
    lineHeight: 19,
  },
  coachTipBox: {
    backgroundColor: 'rgba(255, 184, 0, 0.08)',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 184, 0, 0.25)',
  },
  coachTipText: {
    color: '#F0E0B0',
    fontFamily: fonts.body,
    fontSize: 13,
    lineHeight: 18,
  },
  coachTipBold: {
    fontFamily: fonts.bodyBold,
    color: colors.gold,
  },
  stickyFooter: {
    paddingVertical: 12,
    paddingHorizontal: 4,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.10)',
    backgroundColor: '#12122A',
  },
  startBtn: {
    height: 54,
    borderRadius: 16,
    backgroundColor: colors.flame,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.flame,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.40,
    shadowRadius: 8,
    elevation: 6,
  },
  startBtnLocked: {
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    shadowOpacity: 0,
    elevation: 0,
  },
  startBtnPlayOnly: {
    backgroundColor: '#2C2C4E',
    borderWidth: 1,
    borderColor: colors.gold,
  },
  startBtnPressed: {
    opacity: 0.88,
    transform: [{ scale: 0.98 }],
  },
  startBtnText: {
    color: '#FFFFFF',
    fontFamily: fonts.headingBold,
    fontSize: 16,
    letterSpacing: 0.3,
  },
  startBtnTextLocked: {
    color: '#A0A0B8',
  },
  startBtnTextPlayOnly: {
    color: colors.gold,
  },
});
