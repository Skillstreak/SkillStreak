import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Trans, useTranslation } from 'react-i18next';

import { colors } from '../../theme/colors';
import { fonts } from '../../theme/fonts';
import { Avatar } from '../../components/Avatar';

interface AppHeaderProps {
  screenName: string;
  avatarId: string;
  /** Fas 4.1 (docs/adr/0012-profile-page-and-contact-email-change.md) —
   * the top-right avatar circle is the profile page's entry point,
   * exactly where that roadmap item asked for a "profile icon." Optional
   * so AppHeader stays usable/testable standalone without wiring a
   * profile screen through every call site. */
  onAvatarPress?: () => void;
  /** Ingång till Skillstreak Village i v1-alpha (Koncept 1 Sportmetropolen). */
  onVillagePress?: () => void;
}

/** Home tab's top banner: wordmark + working-title note, the player's own
 * avatar (rendered by the shared `<Avatar>` from its id — the API only
 * ever sends `avatarId`, never the emoji itself), and a screen-name-only
 * greeting (never the real name, per the "screen names in any player-facing
 * UI" rule). Updated for Koncept 1 (Sportmetropolen) with a dedicated
 * actions row for Village and Profile. */
export function AppHeader({
  screenName,
  avatarId,
  onAvatarPress,
  onVillagePress,
}: AppHeaderProps) {
  const { t } = useTranslation('home');

  return (
    <View style={styles.container}>
      <View style={styles.topRow}>
        <View style={styles.brandBlock}>
          <Text style={styles.wordmark}>SkillStreak</Text>
          <Text style={styles.workingTitle}>{t('appHeader.workingTitle')}</Text>
        </View>

        <View style={styles.actionsRow}>
          {onVillagePress ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('appHeader.villageAccessibilityLabel', {
                defaultValue: 'Skillstreak Village, arenabyn',
              })}
              accessibilityHint={t('appHeader.villageAccessibilityHint', {
                defaultValue: 'Öppnar arenabyn där du ser ditt lag och andras arenor',
              })}
              onPress={onVillagePress}
              hitSlop={{ top: 6, bottom: 6, left: 4, right: 4 }}
              style={({ pressed }) => [styles.villageButton, pressed && styles.actionPressed]}
            >
              <Text style={styles.villageIcon}>🏟️</Text>
            </Pressable>
          ) : null}

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('appHeader.profileAccessibilityLabel')}
            accessibilityHint={t('appHeader.profileAccessibilityHint', {
              defaultValue: 'Öppnar din profil och inställningar',
            })}
            onPress={onAvatarPress}
            disabled={!onAvatarPress}
            hitSlop={{ top: 6, bottom: 6, left: 4, right: 4 }}
            style={({ pressed }) => [styles.avatarCircle, pressed && styles.actionPressed]}
          >
            <Avatar avatarId={avatarId} size={24} />
          </Pressable>
        </View>
      </View>

      <Text style={styles.greeting}>
        {/* Pilot t()/Trans wiring (docs/adr/0014-multi-language-support.md
         * Decision 2's part-(a) pilot) — the `bold` tag in the `home`
         * namespace's "greeting" key maps to this Text component by name,
         * no wrapping element injected (no `parent` prop passed), so this
         * stays valid React Native output. */}
        <Trans
          i18nKey="greeting"
          ns="home"
          values={{ screenName }}
          components={{ bold: <Text style={styles.greetingName} /> }}
        />
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 6,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  brandBlock: {
    gap: 2,
  },
  wordmark: {
    fontFamily: fonts.headingBold,
    fontSize: 18,
    color: colors.ink,
  },
  workingTitle: {
    fontFamily: fonts.body,
    fontSize: 9,
    color: colors.textMuted,
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  villageButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.goldRowTint,
    borderWidth: 1,
    borderColor: colors.goldRowBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  villageIcon: {
    fontSize: 18,
    lineHeight: 22,
  },
  avatarCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.flameTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionPressed: {
    opacity: 0.7,
  },
  greeting: {
    fontFamily: fonts.body,
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 8,
  },
  greetingName: {
    fontFamily: fonts.bodyBold,
    color: colors.ink,
  },
});
