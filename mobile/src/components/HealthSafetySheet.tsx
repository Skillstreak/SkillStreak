import { Modal, Pressable, StyleSheet, Text, View, ScrollView } from 'react-native';
import { useTranslation } from 'react-i18next';
import { PrimaryButton } from './PrimaryButton';
import { colors } from '../theme/colors';
import { fonts } from '../theme/fonts';

export interface HealthSafetySheetProps {
  visible: boolean;
  onClose: () => void;
  mode?: 'general' | 'restCap';
}

export function HealthSafetySheet({ visible, onClose, mode = 'general' }: HealthSafetySheetProps) {
  const { t } = useTranslation(['home', 'village']);

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable
        style={styles.backdrop}
        onPress={onClose}
        accessibilityLabel={t('home:healthSafetySheet.close', 'Stäng')}
      />
      <View style={styles.sheet}>
        <View style={styles.handleBar} />
        <Text style={styles.heading}>
          {mode === 'restCap'
            ? t('village:restBanner.whyCapHeading', 'Varför finns vilobannern?')
            : t('home:healthSafetySheet.title')}
        </Text>

        <ScrollView style={styles.scroll}>
          {mode === 'restCap' ? (
            <View style={styles.restCapBox}>
              <Text style={styles.restCapBody}>
                {t('village:restBanner.whyCapBody')}
              </Text>
            </View>
          ) : null}

          <Text style={styles.body}>{t('home:healthSafetySheet.body1')}</Text>
          <Text style={styles.body}>{t('home:healthSafetySheet.body2')}</Text>

          <Text style={styles.listHeading}>{t('home:healthSafetySheet.safetyListTitle')}</Text>
          <Text style={styles.bulletItem}>• {t('home:healthSafetySheet.safetyItem1')}</Text>
          <Text style={styles.bulletItem}>• {t('home:healthSafetySheet.safetyItem2')}</Text>
          <Text style={styles.bulletItem}>• {t('home:healthSafetySheet.safetyItem3')}</Text>

          <View style={styles.guardianBox}>
            <Text style={styles.guardianText}>{t('home:healthSafetySheet.guardianNotice')}</Text>
          </View>
        </ScrollView>

        <PrimaryButton
          label={
            mode === 'restCap'
              ? t('village:restBanner.whyCapGotIt', t('home:healthSafetySheet.close'))
              : t('home:healthSafetySheet.close')
          }
          onPress={onClose}
        />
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
    paddingHorizontal: 22,
    paddingTop: 12,
    paddingBottom: 32,
    maxHeight: '80%',
    gap: 12,
  },
  handleBar: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.border,
    alignSelf: 'center',
    marginBottom: 8,
  },
  heading: {
    fontFamily: fonts.headingBold,
    fontSize: 18,
    color: colors.ink,
    textAlign: 'center',
  },
  scroll: {
    marginVertical: 4,
  },
  restCapBox: {
    backgroundColor: colors.freshStartBg,
    borderColor: colors.freshStartBorder,
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
  },
  restCapBody: {
    fontFamily: fonts.bodyBold,
    fontSize: 13.5,
    color: colors.ink,
    lineHeight: 19,
  },
  body: {
    fontFamily: fonts.body,
    fontSize: 14,
    color: colors.textBody,
    lineHeight: 20,
    marginBottom: 8,
  },
  listHeading: {
    fontFamily: fonts.bodyBold,
    fontSize: 14,
    color: colors.ink,
    marginTop: 6,
    marginBottom: 4,
  },
  bulletItem: {
    fontFamily: fonts.body,
    fontSize: 13.5,
    color: colors.textBody,
    lineHeight: 19,
    marginLeft: 6,
    marginBottom: 3,
  },
  guardianBox: {
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 10,
    padding: 10,
    marginTop: 12,
    marginBottom: 10,
  },
  guardianText: {
    fontFamily: fonts.body,
    fontSize: 12,
    color: colors.textMuted,
    lineHeight: 16,
    textAlign: 'center',
  },
});
