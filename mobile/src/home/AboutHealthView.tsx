import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { SecondaryLink } from '../components/SecondaryLink';
import { colors } from '../theme/colors';
import { fonts } from '../theme/fonts';

interface AboutHealthViewProps {
  onBack: () => void;
  onOpenExternalUrl: (url: string) => void;
}

export function AboutHealthView({ onBack, onOpenExternalUrl }: AboutHealthViewProps) {
  const { t } = useTranslation('home');
  const [activeTab, setActiveTab] = useState<'player' | 'guardian'>('player');

  const rawRules = t('aboutHealth.player.section4Rules', { returnObjects: true });
  const rules = Array.isArray(rawRules) ? (rawRules as string[]) : [];

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.headerRow}>
        <Pressable
          accessibilityRole="button"
          onPress={onBack}
          style={styles.backButton}
        >
          <Text style={styles.backButtonText}>← {t('profileScreen.view.back')}</Text>
        </Pressable>
        <Text style={styles.heading}>{t('aboutHealth.title')}</Text>
      </View>

      <View style={styles.tabRow}>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ selected: activeTab === 'player' }}
          onPress={() => setActiveTab('player')}
          style={[styles.tabSegment, activeTab === 'player' && styles.tabSegmentActive]}
        >
          <Text style={[styles.tabLabel, activeTab === 'player' && styles.tabLabelActive]}>
            {t('aboutHealth.tabPlayers')}
          </Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ selected: activeTab === 'guardian' }}
          onPress={() => setActiveTab('guardian')}
          style={[styles.tabSegment, activeTab === 'guardian' && styles.tabSegmentActive]}
        >
          <Text style={[styles.tabLabel, activeTab === 'guardian' && styles.tabLabelActive]}>
            {t('aboutHealth.tabGuardians')}
          </Text>
        </Pressable>
      </View>

      {activeTab === 'player' ? (
        <View style={styles.sectionList}>
          <View style={styles.card}>
            <Text style={styles.cardTitle}>{t('aboutHealth.player.section1Title')}</Text>
            <Text style={styles.cardBody}>{t('aboutHealth.player.section1Body')}</Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>{t('aboutHealth.player.section2Title')}</Text>
            <Text style={styles.cardBody}>{t('aboutHealth.player.section2Body')}</Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>{t('aboutHealth.player.section3Title')}</Text>
            <Text style={styles.cardBody}>{t('aboutHealth.player.section3Body')}</Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>{t('aboutHealth.player.section4Title')}</Text>
            <View style={styles.rulesList}>
              {rules.map((rule, idx) => (
                <Text key={idx} style={styles.ruleItem}>• {rule}</Text>
              ))}
            </View>
          </View>
        </View>
      ) : (
        <View style={styles.sectionList}>
          <View style={styles.card}>
            <Text style={styles.cardTitle}>{t('aboutHealth.guardian.section1Title')}</Text>
            <Text style={styles.cardBody}>{t('aboutHealth.guardian.section1Body')}</Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>{t('aboutHealth.guardian.section2Title')}</Text>
            <Text style={styles.cardBody}>{t('aboutHealth.guardian.section2Body')}</Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>{t('aboutHealth.guardian.section3Title')}</Text>
            <Text style={styles.cardBody}>{t('aboutHealth.guardian.section3Body')}</Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>{t('aboutHealth.guardian.section4Title')}</Text>
            <Text style={styles.cardBody}>{t('aboutHealth.guardian.section4Body')}</Text>
          </View>

          <View style={styles.termsCard}>
            <SecondaryLink
              label={t('aboutHealth.guardian.termsLink')}
              onPress={() => onOpenExternalUrl(t('aboutHealth.guardian.termsUrl'))}
            />
          </View>
        </View>
      )}

      <SecondaryLink label={t('aboutHealth.back')} onPress={onBack} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.paper,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 56,
    paddingBottom: 36,
    gap: 16,
  },
  headerRow: {
    gap: 8,
  },
  backButton: {
    alignSelf: 'flex-start',
    paddingVertical: 4,
  },
  backButtonText: {
    fontFamily: fonts.bodyBold,
    fontSize: 14,
    color: colors.textMuted,
  },
  heading: {
    fontFamily: fonts.headingBold,
    fontSize: 22,
    color: colors.ink,
  },
  tabRow: {
    flexDirection: 'row',
    gap: 8,
  },
  tabSegment: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
  },
  tabSegmentActive: {
    backgroundColor: colors.gold,
    borderColor: colors.gold,
  },
  tabLabel: {
    fontFamily: fonts.bodyBold,
    fontSize: 13.5,
    color: colors.ink,
  },
  tabLabelActive: {
    color: colors.ink,
  },
  sectionList: {
    gap: 12,
  },
  card: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    padding: 16,
    gap: 6,
  },
  cardTitle: {
    fontFamily: fonts.headingBold,
    fontSize: 16,
    color: colors.ink,
  },
  cardBody: {
    fontFamily: fonts.body,
    fontSize: 14,
    color: colors.textBody,
    lineHeight: 20,
  },
  rulesList: {
    gap: 6,
    marginTop: 4,
  },
  ruleItem: {
    fontFamily: fonts.body,
    fontSize: 13.5,
    color: colors.textBody,
    lineHeight: 19,
    paddingLeft: 4,
  },
  termsCard: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    padding: 12,
    alignItems: 'center',
  },
});
