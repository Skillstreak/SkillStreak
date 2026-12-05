import { useEffect, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useTranslation } from 'react-i18next';

import { colors } from '../theme/colors';
import { fonts } from '../theme/fonts';
import { RestBanner } from './RestBanner';
import { MAX_TIMER_MINUTES } from '../api/trainingTimer';

export interface VillageDrillModalProps {
  visible: boolean;
  drillNumber: number;
  drillTitle: string;
  sportName: string;
  sportIcon?: string;
  equipment: string;
  instructions: string[];
  safetyPoints?: string[];
  dailyMinutesAlreadyLogged?: number;
  timerAlreadyRunning?: boolean;
  onStartTimer: () => void;
  onClose: () => void;
}

/**
 * VillageDrillModal (I-010 / Village v1-alpha)
 *
 * Exercise card and preview modal before starting the training stopwatch.
 * Implements Granskning findings:
 * - F4: 6-second safety countdown lock on the start button.
 * - Displays RestBanner if daily cap (60 min) is already reached.
 * - Enforces zero PII, 0 kr household equipment, and WCAG AA accessibility.
 */
export function VillageDrillModal({
  visible,
  drillNumber,
  drillTitle,
  sportName,
  sportIcon = '🏅',
  equipment,
  instructions,
  safetyPoints,
  dailyMinutesAlreadyLogged = 0,
  timerAlreadyRunning = false,
  onStartTimer,
  onClose,
}: VillageDrillModalProps) {
  const { t } = useTranslation('village');

  // F4: 6-sekunders teknisk säkerhetsspärr före start
  const [safetyCountdown, setSafetyCountdown] = useState(6);

  useEffect(() => {
    if (!visible) {
      setSafetyCountdown(6);
      return;
    }

    setSafetyCountdown(6);
    const interval = setInterval(() => {
      setSafetyCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [visible]);

  const isDailyCapped = dailyMinutesAlreadyLogged >= MAX_TIMER_MINUTES;
  const isSafetyLocked = safetyCountdown > 0;

  const defaultSafety = [
    t(
      'villageDrill.safetyWarning',
      'Avbryt omedelbart om det gör ont eller känns yr!',
    ),
    t(
      'villageDrill.safetyZone',
      'Fri yta minst 2 x 2 meter. Inga glasbord eller vassa hörn.',
    ),
    t(
      'villageDrill.safetyFootwear',
      'Träna barfota eller i inneskor med bra grepp. Hoppa aldrig i vanliga strumpor på hala golv!',
    ),
  ];

  const safetyItems = safetyPoints && safetyPoints.length > 0 ? safetyPoints : defaultSafety;

  const getButtonLabel = () => {
    if (isSafetyLocked) {
      return t('villageDrill.safetyCountdown', {
        seconds: safetyCountdown,
        defaultValue: `Starta träningsklockan (${safetyCountdown}s)`,
      });
    }
    if (isDailyCapped) {
      return t('villageDrill.startPlayOnlyButton', 'Starta övningen på skoj ⏱️');
    }
    return t('villageDrill.startButton', 'Starta träningsklockan (1 p/min) ⏱️');
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View style={styles.container}>
        {/* Header navigation */}
        <View style={styles.header}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('villageDrill.closeButton', 'Stäng övningsvy')}
            onPress={onClose}
            style={styles.closeButton}
            hitSlop={{ top: 12, bottom: 12, left: 16, right: 16 }}
          >
            <Text style={styles.closeButtonText}>✕</Text>
          </Pressable>
          <Text style={styles.sportTag}>
            {sportIcon} {sportName}
          </Text>
        </View>

        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Rubrik */}
          <View style={styles.titleSection}>
            <Text style={styles.drillNumber}>ÖVNING {drillNumber}</Text>
            <Text style={styles.title} accessibilityRole="header">
              {drillTitle}
            </Text>
          </View>

          {/* Vilobanner om dygnsmax nåtts */}
          {isDailyCapped && (
            <RestBanner dailyMinutes={dailyMinutesAlreadyLogged} compact />
          )}

          {/* Utrustningsbricka (0 kr-principen) */}
          <View style={styles.equipmentBox}>
            <Text style={styles.equipmentLabel}>HUSHÅLLSREDSKAP (0 KR):</Text>
            <Text style={styles.equipmentText}>{equipment}</Text>
          </View>

          {/* Obligatorisk säkerhetsruta (J1–J3) */}
          <View
            style={styles.safetyBox}
            accessible
            accessibilityRole="alert"
            accessibilityLabel={`${t('villageDrill.safetyTitle', 'SÄKERHET FÖRST')}: ${safetyItems.join('. ')}`}
          >
            <View style={styles.safetyHeader}>
              <Text style={styles.safetyIcon}>⚠️</Text>
              <Text style={styles.safetyTitle}>
                {t('villageDrill.safetyTitle', 'SÄKERHET FÖRST')}
              </Text>
            </View>
            <View style={styles.safetyList}>
              {safetyItems.map((point, index) => (
                <View key={index} style={styles.safetyRow}>
                  <Text style={styles.safetyBullet}>•</Text>
                  <Text style={styles.safetyPointText}>{point}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* Instruktioner */}
          <View style={styles.instructionSection}>
            <Text style={styles.instructionTitle}>
              {t('villageDrill.instructionsTitle', 'SÅ HÄR GÖR DU:')}
            </Text>
            {instructions.map((step, idx) => (
              <View key={idx} style={styles.stepRow}>
                <View style={styles.stepBadge}>
                  <Text style={styles.stepBadgeText}>{idx + 1}</Text>
                </View>
                <Text style={styles.stepText}>{step}</Text>
              </View>
            ))}
          </View>
        </ScrollView>

        {/* Start-knapp med säkerhetsspärr (F4) */}
        <View style={styles.footer}>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ disabled: isSafetyLocked }}
            accessibilityLabel={getButtonLabel()}
            disabled={isSafetyLocked}
            onPress={onStartTimer}
            style={[
              styles.startButton,
              isSafetyLocked && styles.startButtonDisabled,
              isDailyCapped && !isSafetyLocked && styles.startButtonCapped,
            ]}
          >
            <Text
              style={[
                styles.startButtonText,
                isSafetyLocked && styles.startButtonTextDisabled,
              ]}
            >
              {getButtonLabel()}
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
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  closeButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeButtonText: {
    fontSize: 16,
    color: colors.ink,
    fontFamily: fonts.bodyBold,
  },
  sportTag: {
    fontFamily: fonts.bodyBold,
    fontSize: 14,
    color: colors.textBody,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    gap: 16,
  },
  titleSection: {
    gap: 4,
  },
  drillNumber: {
    fontFamily: fonts.bodyBold,
    fontSize: 12,
    color: colors.flameText,
    letterSpacing: 0.8,
  },
  title: {
    fontFamily: fonts.headingBold,
    fontSize: 24,
    color: colors.ink,
    lineHeight: 30,
  },
  equipmentBox: {
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    gap: 2,
  },
  equipmentLabel: {
    fontFamily: fonts.bodyBold,
    fontSize: 11,
    color: colors.textMuted,
    letterSpacing: 0.5,
  },
  equipmentText: {
    fontFamily: fonts.bodyBold,
    fontSize: 14,
    color: colors.ink,
  },
  safetyBox: {
    backgroundColor: colors.tipBg,
    borderColor: colors.tipBorder,
    borderWidth: 1.5,
    borderRadius: 14,
    padding: 14,
    gap: 8,
  },
  safetyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  safetyIcon: {
    fontSize: 18,
  },
  safetyTitle: {
    fontFamily: fonts.headingBold,
    fontSize: 14,
    color: colors.ink,
    letterSpacing: 0.5,
  },
  safetyList: {
    gap: 6,
  },
  safetyRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 6,
  },
  safetyBullet: {
    color: colors.flameText,
    fontSize: 16,
    lineHeight: 20,
  },
  safetyPointText: {
    flex: 1,
    fontFamily: fonts.body,
    fontSize: 13,
    color: colors.textBody,
    lineHeight: 18,
  },
  instructionSection: {
    gap: 10,
    marginTop: 4,
  },
  instructionTitle: {
    fontFamily: fonts.headingBold,
    fontSize: 16,
    color: colors.ink,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  stepBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.flameTint,
    borderWidth: 1,
    borderColor: colors.flame,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  stepBadgeText: {
    fontFamily: fonts.bodyBold,
    fontSize: 12,
    color: colors.flameText,
  },
  stepText: {
    flex: 1,
    fontFamily: fonts.body,
    fontSize: 14,
    color: colors.textBody,
    lineHeight: 20,
  },
  footer: {
    padding: 16,
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  startButton: {
    height: 56,
    borderRadius: 16,
    backgroundColor: colors.flame,
    alignItems: 'center',
    justifyContent: 'center',
  },
  startButtonDisabled: {
    backgroundColor: colors.disabledBg,
  },
  startButtonCapped: {
    backgroundColor: colors.ink,
  },
  startButtonText: {
    fontFamily: fonts.headingBold,
    fontSize: 17,
    color: colors.white,
  },
  startButtonTextDisabled: {
    color: colors.disabledText,
  },
});
