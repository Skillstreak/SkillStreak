import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { colors } from '../../theme/colors';
import { fonts } from '../../theme/fonts';

interface VillageRewardCardProps {
  onPress: () => void;
}

/**
 * Contextual reward card for Skillstreak Village (Koncept 1 Sportmetropolen).
 * Displayed on HomeScreen below TeamPoolCard once today's workout has been logged.
 */
export function VillageRewardCard({ onPress }: VillageRewardCardProps) {
  const { t } = useTranslation('home');

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={styles.iconCircle}>
          <Text style={styles.icon}>🏟️</Text>
        </View>
        <View style={styles.headerText}>
          <Text style={styles.title}>
            {t('villageReward.title', { defaultValue: 'Skillstreak Village är igång!' })}
          </Text>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>
              {t('villageReward.badge', { defaultValue: 'Loggat idag ✓' })}
            </Text>
          </View>
        </View>
      </View>

      <Text style={styles.body}>
        {t('villageReward.body', {
          defaultValue:
            'Ditt lag har tränat idag! Se er arena lysa upp i Sportmetropolen och se lagets samlade poäng rulla in.',
        })}
      </Text>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('villageReward.cta', { defaultValue: 'Besök Skillstreak Village →' })}
        accessibilityHint={t('villageReward.a11yHint', {
          defaultValue: 'Öppnar Skillstreak Village där du ser ditt lag i arenan',
        })}
        onPress={onPress}
        style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]}
      >
        <Text style={styles.buttonText}>
          {t('villageReward.cta', { defaultValue: 'Besök Skillstreak Village →' })}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.white,
    borderWidth: 1.5,
    borderColor: colors.goldRowBorder,
    borderRadius: 16,
    padding: 16,
    gap: 12,
    shadowColor: colors.ink,
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.goldRowTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    fontSize: 20,
    lineHeight: 24,
  },
  headerText: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 6,
  },
  title: {
    fontFamily: fonts.headingBold,
    fontSize: 16,
    color: colors.ink,
  },
  badge: {
    backgroundColor: colors.goldRowTint,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  badgeText: {
    fontFamily: fonts.bodyBold,
    fontSize: 11,
    color: colors.goldText,
  },
  body: {
    fontFamily: fonts.body,
    fontSize: 13,
    lineHeight: 18,
    color: colors.textBody,
  },
  button: {
    height: 44,
    backgroundColor: colors.ink,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonPressed: {
    opacity: 0.85,
  },
  buttonText: {
    fontFamily: fonts.bodyBold,
    fontSize: 14,
    color: colors.white,
  },
});
