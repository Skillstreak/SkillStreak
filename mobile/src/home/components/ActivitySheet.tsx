import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { PrimaryButton } from '../../components/PrimaryButton';
import { SecondaryButton } from '../../components/SecondaryButton';
import { colors } from '../../theme/colors';
import { fonts } from '../../theme/fonts';
import type { ClickOnlyAllowance, EvidenceChoice } from '../../api/types';

type AfterwardsEvidence = Exclude<EvidenceChoice, 'timer'>;

interface ActivitySheetProps {
  visible: boolean;
  loading: boolean;
  errorText?: string | null;
  clickOnlyAllowance?: ClickOnlyAllowance | null;
  onClose: () => void;
  /** The main path: start the up-counting clock, 1 point per minute. */
  onStartTimer: () => void;
  onExerciseIdea?: () => void;
  onLogAfterwards?: (durationMinutes: number, evidence: AfterwardsEvidence) => void;
}

/**
 * State H2 — ADR-0038 amendment 2026-11-17 (owner): the player no longer
 * picks a kind of training or a length up front. One big button starts a
 * clock that counts up and pays 1 point per minute.
 *
 * Efterregistrering av tid borttagen enligt grundarens beslut 2026-12-01:
 * endast tidtagaren används för registrering av träning.
 */
export function ActivitySheet({
  visible,
  loading,
  errorText,
  onClose,
  onStartTimer,
  onExerciseIdea,
}: ActivitySheetProps) {
  const { t } = useTranslation('home');

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <Pressable style={styles.backdrop} onPress={onClose} />
      <View style={styles.sheet}>
        <Text style={styles.heading}>{t('activitySheet.startHeading')}</Text>

        <View style={styles.timerStartContainer}>
          <PrimaryButton
            label={t('activitySheet.startTimerButton')}
            loading={loading}
            disabled={loading}
            onPress={onStartTimer}
          />
          <Text style={styles.timerStartHelp}>{t('activitySheet.startTimerHelp')}</Text>

          {onExerciseIdea ? (
            <View style={styles.exerciseIdeaContainer}>
              <SecondaryButton
                label={t('activitySheet.exerciseIdeaButton', '💡 Ge mig en övningsidé')}
                disabled={loading}
                onPress={onExerciseIdea}
              />
            </View>
          ) : null}
        </View>

        {errorText ? <Text style={styles.error}>{errorText}</Text> : null}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(27,27,58,0.35)',
  },
  sheet: {
    backgroundColor: colors.paper,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    gap: 12,
  },
  heading: {
    fontFamily: fonts.headingBold,
    fontSize: 18,
    color: colors.ink,
    textAlign: 'center',
  },
  error: {
    fontFamily: fonts.body,
    fontSize: 12.5,
    color: colors.error,
    textAlign: 'center',
  },
  timerStartContainer: {
    gap: 6,
    marginTop: 6,
  },
  exerciseIdeaContainer: {
    marginTop: 6,
  },
  timerStartHelp: {
    fontFamily: fonts.body,
    fontSize: 12.5,
    color: colors.textMuted,
    textAlign: 'center',
  },
});
