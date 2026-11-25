import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { HealthSafetySheet } from '../components/HealthSafetySheet';
import { colors } from '../theme/colors';
import { fonts } from '../theme/fonts';

export interface RestBannerProps {
  /** Daily accumulated minutes logged today (default: 60) */
  dailyMinutes?: number;
  /** Compact mode for exercise card/modal instead of full width in Village */
  compact?: boolean;
}

/**
 * RestBanner (I-010 / Village v1-alpha)
 *
 * Friendly, stigma-free rest reminder displayed when daily training limit (60 min)
 * is reached. Emphasizes rest, hydration, and snacks without guilt or disqualification.
 * Complies with WCAG 2.1 AA (contrast > 4.5:1) and zero PII.
 */
export function RestBanner({ dailyMinutes = 60, compact = false }: RestBannerProps) {
  const { t } = useTranslation('village');
  const [infoVisible, setInfoVisible] = useState(false);

  return (
    <View
      style={[styles.banner, compact && styles.bannerCompact]}
      accessible
      accessibilityRole="summary"
      accessibilityLiveRegion="polite"
      accessibilityLabel={t('restBanner.accessibilityLabel', {
        minutes: dailyMinutes,
        defaultValue: `Kroppen behöver vila! Du har fixat maxpoäng till laget idag (${dailyMinutes} poäng). Du kan göra övningen på skoj, men laget får inga fler poäng idag.`,
      })}
    >
      <View style={styles.iconContainer}>
        <Text style={styles.icon}>🧘</Text>
      </View>

      <View style={styles.textContainer}>
        <View style={styles.headerRow}>
          <Text style={styles.heading}>
            {t('restBanner.heading', 'Kroppen behöver vila!')}
          </Text>
          <View style={styles.headerRight}>
            <View style={styles.pointsBadge}>
              <Text style={styles.pointsBadgeText}>
                {t('restBanner.pointsBadge', {
                  points: dailyMinutes,
                  defaultValue: `${dailyMinutes} p klara 🌟`,
                })}
              </Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('restBanner.whyCapLink', 'Varför 60 minuter?')}
              onPress={() => setInfoVisible(true)}
              style={styles.infoButton}
            >
              <Text style={styles.infoButtonText}>ℹ️</Text>
            </Pressable>
          </View>
        </View>

        <Text style={styles.body}>
          {t(
            'restBanner.body',
            'Du har fixat maxpoäng till laget idag (60 p)! 🌟 Kroppen behöver vila, dricka vatten och äta mellis. Du kan göra övningen på skoj om du vill, men laget får inga fler poäng idag.',
          )}
        </Text>

        <Pressable
          accessibilityRole="button"
          onPress={() => setInfoVisible(true)}
          style={styles.whyLink}
        >
          <Text style={styles.whyLinkText}>
            {t('restBanner.whyCapLink', 'Varför 60 minuter?')} →
          </Text>
        </Pressable>
      </View>

      <HealthSafetySheet
        visible={infoVisible}
        onClose={() => setInfoVisible(false)}
        mode="restCap"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    backgroundColor: colors.freshStartBg,
    borderColor: colors.freshStartBorder,
    borderWidth: 1.5,
    borderRadius: 16,
    padding: 16,
    gap: 14,
    alignItems: 'flex-start',
    marginVertical: 8,
  },
  bannerCompact: {
    padding: 12,
    borderRadius: 12,
    gap: 10,
    marginVertical: 4,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.white,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.freshStartBorder,
  },
  icon: {
    fontSize: 22,
  },
  textContainer: {
    flex: 1,
    gap: 4,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },
  heading: {
    fontFamily: fonts.headingBold,
    fontSize: 16,
    color: colors.ink,
  },
  pointsBadge: {
    backgroundColor: colors.goldRowTint,
    borderColor: colors.goldRowBorder,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  pointsBadgeText: {
    fontFamily: fonts.bodyBold,
    fontSize: 11.5,
    color: colors.goldText,
  },
  body: {
    fontFamily: fonts.body,
    fontSize: 13.5,
    color: colors.textBody,
    lineHeight: 19,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  infoButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.freshStartBorder,
    justifyContent: 'center',
    alignItems: 'center',
  },
  infoButtonText: {
    fontSize: 14,
  },
  whyLink: {
    marginTop: 4,
    alignSelf: 'flex-start',
    paddingVertical: 2,
  },
  whyLinkText: {
    fontFamily: fonts.bodyBold,
    fontSize: 12.5,
    color: colors.goldText,
  },
});
