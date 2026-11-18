import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { ScreenContainer } from '../../components/ScreenContainer';
import { PrimaryButton } from '../../components/PrimaryButton';
import { SecondaryLink } from '../../components/SecondaryLink';
import { TextField } from '../../components/TextField';
import { TeamNameBuilder } from '../components/TeamNameBuilder';
import { TEAM_NAME_ADJECTIVES, TEAM_NAME_NOUNS } from '../teamNameWords';
import { colors } from '../../theme/colors';
import { fonts } from '../../theme/fonts';

interface O1aCreateTeamProps {
  /** What the player typed at O1 before landing here — empty when they
   * tapped "start a new team" instead. Only ever used to explain why
   * they're here; it is NOT the new team's code (ADR-0009's 2026-11-08
   * amendment: the server generates that, and O6 shows it). */
  inviteCode: string;
  initialTeamName: string;
  /** Födelseår samlat från O4 i lagskaparflödet. Används för att avgöra om
   * lagnamnsinmatning ska låsas till namnbyggaren (under 13 år). */
  birthYear: number | null;
  /** Set when arriving here after a 422 team_name_rejected_by_filter from
   * O5's final submit. */
  externalError?: string | null;
  focusNameOnMount?: boolean;
  onCreate: (teamName: string) => void;
  /** "Jag skrev nog fel" — back to O1 with the code selected, so retyping
   * replaces it in one gesture. */
  onWrongCode: () => void;
}

/**
 * Screen O1a — "the team doesn't exist; is it a new one?"
 *
 * Krav K2 (Juridisk kontroll 2026-11-17 & Beslut 2026-10-23):
 * - För barn under 13 år (isUnder13) låses lagnamnsvalet STRIKT till den
 *   officiella namnbyggaren. Inget fritextfält visas överhuvudtaget.
 * - För användare 13 år och äldre är namnbyggaren förvald som standard,
 *   med möjlighet att skriva fri text efter aktivt val, validerat mot
 *   det skärpta mönsterfiltret (inga ålderskoder P15/F13, inga årtal).
 */
export function O1aCreateTeam({
  inviteCode,
  initialTeamName,
  birthYear,
  externalError,
  focusNameOnMount,
  onCreate,
  onWrongCode,
}: O1aCreateTeamProps) {
  const { t } = useTranslation('onboarding');

  // Barn under 13 år (Svensk dataskyddslag 2018:218 2 kap. 4 § och GDPR art. 8).
  // Defensiv fallback: Om födelseår saknas antas under 13 år för maximalt barnskydd.
  const isUnder13 =
    birthYear === null || new Date().getFullYear() - birthYear < 13;

  const defaultGeneratedName = `${TEAM_NAME_ADJECTIVES[0]} ${TEAM_NAME_NOUNS[0]}`;
  const [teamName, setTeamName] = useState<string>(
    initialTeamName.trim().length > 0 ? initialTeamName : defaultGeneratedName,
  );
  const [isUsingCustomName, setIsUsingCustomName] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(externalError ?? null);
  const inputRef = useRef<TextInput>(null);

  useEffect(() => {
    if (externalError) {
      setError(externalError);
    }
  }, [externalError]);

  useEffect(() => {
    if (!isUnder13 && isUsingCustomName && focusNameOnMount) {
      const timer = setTimeout(() => inputRef.current?.focus(), 50);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [isUnder13, isUsingCustomName, focusNameOnMount]);

  // Klientvalidering mot mönsterfilter (Krav K1) när en 13+ användare skriver fritext
  const validateCustomName = (name: string): string | null => {
    const trimmed = name.trim();
    if (trimmed.length < 3) {
      return t('o1a.nameTooShort', 'Minst 3 tecken krävs.');
    }
    if (trimmed.length > 24) {
      return t('o1a.nameTooLong', 'Högst 24 tecken.');
    }
    // Ålders- och könskoder (Krav K1, t.ex. P15, F13, P-15, HJ18, DJ)
    if (
      /(?:\b[PFpf]\s*[-_]?\s*\d{1,2}\b)|(?:\b(HJ|DJ|P|F|Flickor|Pojkar|U|J|Junior|Senior|Ungdom)\s*[-_]?\s*\d{1,2}\b)/i.test(
        trimmed,
      )
    ) {
      return t(
        'o1a.errorAgeCodes',
        'Lagnamnet får inte innehålla ålders- eller könskoder (som P15 eller F13).',
      );
    }
    // Fyrsiffriga årtal och årtalsändelser (Krav K1, t.ex. 2015, 15:orna, '15)
    if (
      /(?:\b(199\d|20[0-3]\d)\b)|(?:['’]?\d{2}:?(orna|arna|or|ar)\b)/i.test(
        trimmed,
      )
    ) {
      return t('o1a.errorYear', 'Lagnamnet får inte innehålla årtal.');
    }
    // Högst 2 siffror totalt
    const digitMatches = trimmed.match(/\d/g);
    if (digitMatches && digitMatches.length > 2) {
      return t('o1a.errorDigits', 'Högst 2 siffror är tillåtna i lagnamnet.');
    }
    return null;
  };

  const handleCreate = () => {
    const trimmed = teamName.trim();
    if (!isUnder13 && isUsingCustomName) {
      const validationError = validateCustomName(trimmed);
      if (validationError) {
        setError(validationError);
        return;
      }
    }
    onCreate(trimmed);
  };

  return (
    <ScreenContainer scroll>
      <View style={styles.spacerTop} />

      <Text style={styles.heading}>
        {inviteCode ? t('o1a.heading', { inviteCode }) : t('o1a.headingNew')}
      </Text>
      <Text style={styles.sub}>
        {isUnder13 ? t('o1a.subUnder13') : t('o1a.sub')}
      </Text>

      {/* Villkorlig rendering: Under 13 år -> Strikt låst till Namnbyggaren */}
      {isUnder13 ? (
        <TeamNameBuilder
          initialAdjective={TEAM_NAME_ADJECTIVES[0]}
          initialNoun={TEAM_NAME_NOUNS[0]}
          onChangeName={(name) => {
            setTeamName(name);
            if (error) setError(null);
          }}
        />
      ) : (
        /* För 13 år och äldre: Namnbyggare förvald, fritext bakom aktivt val */
        <View style={styles.adultWrapper}>
          {!isUsingCustomName ? (
            <>
              <TeamNameBuilder
                initialAdjective={TEAM_NAME_ADJECTIVES[0]}
                initialNoun={TEAM_NAME_NOUNS[0]}
                onChangeName={(name) => {
                  setTeamName(name);
                  if (error) setError(null);
                }}
              />
              <Pressable
                onPress={() => {
                  setIsUsingCustomName(true);
                  setTeamName('');
                  setError(null);
                }}
                style={styles.switchButton}
                accessible
                accessibilityRole="button"
                accessibilityLabel={t('o1a.useCustomNameLink')}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <Text style={styles.switchButtonText}>
                  {t('o1a.useCustomNameLink')}
                </Text>
              </Pressable>
            </>
          ) : (
            <View style={styles.customContainer}>
              <TextField
                ref={inputRef}
                label={t('o1a.nameLabel')}
                placeholder={t('o1a.namePlaceholder')}
                value={teamName}
                onChangeText={(value) => {
                  setTeamName(value);
                  if (error) setError(null);
                }}
                errorText={error ?? undefined}
              />
              <Text style={styles.customHint}>
                {t('o1a.customRulesHint')}
              </Text>
              <Pressable
                onPress={() => {
                  setIsUsingCustomName(false);
                  setTeamName(defaultGeneratedName);
                  setError(null);
                }}
                style={styles.switchButton}
                accessible
                accessibilityRole="button"
                accessibilityLabel={t('o1a.useBuilderLink')}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <Text style={styles.switchButtonText}>
                  {t('o1a.useBuilderLink')}
                </Text>
              </Pressable>
            </View>
          )}
        </View>
      )}

      {/* Lagkodsinformation */}
      <View style={styles.codeBox}>
        <Text style={styles.codeLabel}>{t('o1a.codeInfo')}</Text>
      </View>

      {/* Påminnelse om permanent lagnamn */}
      <View style={styles.tipRow}>
        <Text style={styles.tipIcon}>💡</Text>
        <Text style={styles.tipText}>{t('o1a.permanentTip')}</Text>
      </View>

      <PrimaryButton
        label={
          teamName.trim().length > 0
            ? t('o1a.createButtonWithParam', {
                name: teamName.trim(),
                defaultValue: `Skapa laget: ${teamName.trim()}`,
              })
            : t('o1a.createButton')
        }
        disabled={teamName.trim().length === 0}
        onPress={handleCreate}
      />

      <SecondaryLink
        label={inviteCode ? t('o1a.wrongCode') : t('o1a.haveCode')}
        onPress={onWrongCode}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  spacerTop: { height: 8 },
  heading: {
    fontFamily: fonts.headingBold,
    fontSize: 22,
    lineHeight: 28,
    color: colors.ink,
    marginBottom: 6,
  },
  sub: {
    fontFamily: fonts.body,
    fontSize: 14.5,
    lineHeight: 20,
    color: colors.textBody,
    marginBottom: 12,
  },
  adultWrapper: {
    gap: 8,
  },
  customContainer: {
    gap: 4,
    marginVertical: 4,
  },
  switchButton: {
    alignSelf: 'center',
    paddingVertical: 10,
    minHeight: 44,
    justifyContent: 'center',
  },
  switchButtonText: {
    fontFamily: fonts.bodyBold,
    fontSize: 13.5,
    color: colors.textMuted,
    textDecorationLine: 'underline',
  },
  customHint: {
    fontFamily: fonts.body,
    fontSize: 12,
    color: colors.textMuted,
    marginTop: -2,
    marginBottom: 6,
  },
  codeBox: {
    backgroundColor: colors.pausedBg,
    borderWidth: 1,
    borderColor: colors.pausedBorder,
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 14,
    marginTop: 14,
  },
  codeLabel: {
    fontFamily: fonts.body,
    fontSize: 12.5,
    color: colors.textMuted,
  },
  tipRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 14,
    marginBottom: 18,
  },
  tipIcon: { fontSize: 16 },
  tipText: {
    flex: 1,
    fontFamily: fonts.body,
    fontSize: 13,
    lineHeight: 18,
    color: colors.textBody,
  },
});
