import React, { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useTranslation } from 'react-i18next';

import { colors } from '../../theme/colors';
import { fonts } from '../../theme/fonts';
import {
  TEAM_NAME_ADJECTIVES,
  TEAM_NAME_NOUNS,
  generateRandomTeamName,
} from '../teamNameWords';

export interface TeamNameBuilderProps {
  initialAdjective?: string;
  initialNoun?: string;
  onChangeName: (fullName: string) => void;
}

/**
 * Officiell namnbyggare för lag i SkillStreak (Krav K2).
 * Barn under 13 år väljer lagnamn uteslutande via tvådelade fördefinierade ord:
 * [Adjektiv] + [Substantiv/Maskot].
 *
 * Fullt WCAG AA-anpassad med 44 px touchytor och skärmläsaranpassning.
 */
export function TeamNameBuilder({
  initialAdjective = TEAM_NAME_ADJECTIVES[0],
  initialNoun = TEAM_NAME_NOUNS[0],
  onChangeName,
}: TeamNameBuilderProps) {
  const { t } = useTranslation('onboarding');
  const [selectedAdj, setSelectedAdj] = useState<string>(initialAdjective);
  const [selectedNoun, setSelectedNoun] = useState<string>(initialNoun);

  const updateAdj = (adj: string) => {
    setSelectedAdj(adj);
    onChangeName(`${adj} ${selectedNoun}`);
  };

  const updateNoun = (noun: string) => {
    setSelectedNoun(noun);
    onChangeName(`${selectedAdj} ${noun}`);
  };

  const handleRandomize = () => {
    const random = generateRandomTeamName();
    setSelectedAdj(random.adjective);
    setSelectedNoun(random.noun);
    onChangeName(random.fullName);
  };

  const currentFullName = `${selectedAdj} ${selectedNoun}`;

  return (
    <View style={styles.container}>
      {/* Förhandsgranskning av lagnamn */}
      <View
        style={styles.previewCard}
        accessible
        accessibilityRole="summary"
        accessibilityLabel={t('nameBuilder.previewLabel', {
          name: currentFullName,
          defaultValue: `Valt lagnamn: ${currentFullName}`,
        })}
      >
        <Text style={styles.previewSubtitle}>
          {t('nameBuilder.previewTitle', 'Ert lagnamn blir:')}
        </Text>
        <Text style={styles.previewName} numberOfLines={1}>
          ⚡ {currentFullName}
        </Text>
      </View>

      {/* Slumpknapp */}
      <Pressable
        style={({ pressed }) => [styles.randomButton, pressed && styles.pressed]}
        onPress={handleRandomize}
        accessible
        accessibilityRole="button"
        accessibilityLabel={t('nameBuilder.randomButtonLabel', 'Slumpa ett lagnamn')}
        accessibilityHint={t(
          'nameBuilder.randomButtonHint',
          'Väljer ett slumpmässigt djur och adjektiv',
        )}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      >
        <Text style={styles.randomButtonText}>
          🎲 {t('nameBuilder.randomButton', 'Slumpa ett kul namn!')}
        </Text>
      </Pressable>

      {/* Väljare 1: Adjektiv */}
      <View style={styles.section}>
        <Text style={styles.sectionLabel}>
          {t('nameBuilder.adjLabel', '1. Välj första ordet:')}
        </Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsRow}
        >
          {TEAM_NAME_ADJECTIVES.map((adj) => {
            const isSelected = adj === selectedAdj;
            return (
              <Pressable
                key={adj}
                style={[styles.chip, isSelected && styles.chipSelected]}
                onPress={() => updateAdj(adj)}
                accessible
                accessibilityRole="button"
                accessibilityState={{ selected: isSelected }}
                accessibilityLabel={adj}
              >
                <Text
                  style={[styles.chipText, isSelected && styles.chipTextSelected]}
                >
                  {adj}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      {/* Väljare 2: Substantiv */}
      <View style={styles.section}>
        <Text style={styles.sectionLabel}>
          {t('nameBuilder.nounLabel', '2. Välj lagfigur:')}
        </Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsRow}
        >
          {TEAM_NAME_NOUNS.map((noun) => {
            const isSelected = noun === selectedNoun;
            return (
              <Pressable
                key={noun}
                style={[styles.chip, isSelected && styles.chipSelected]}
                onPress={() => updateNoun(noun)}
                accessible
                accessibilityRole="button"
                accessibilityState={{ selected: isSelected }}
                accessibilityLabel={noun}
              >
                <Text
                  style={[styles.chipText, isSelected && styles.chipTextSelected]}
                >
                  {noun}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 16,
    marginVertical: 8,
  },
  previewCard: {
    backgroundColor: colors.goldRowTint,
    borderColor: colors.goldRowBorder,
    borderWidth: 1.5,
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    gap: 4,
  },
  previewSubtitle: {
    fontFamily: fonts.bodyBold,
    fontSize: 13,
    color: colors.goldText,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  previewName: {
    fontFamily: fonts.headingBold,
    fontSize: 24,
    color: colors.ink,
    textAlign: 'center',
  },
  randomButton: {
    backgroundColor: colors.tipBg,
    borderColor: colors.tipBorder,
    borderWidth: 1,
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
    minHeight: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  randomButtonText: {
    fontFamily: fonts.bodyBold,
    fontSize: 15,
    color: colors.ink,
  },
  pressed: {
    opacity: 0.75,
  },
  section: {
    gap: 8,
  },
  sectionLabel: {
    fontFamily: fonts.bodyBold,
    fontSize: 14,
    color: colors.textBody,
  },
  chipsRow: {
    gap: 8,
    paddingVertical: 4,
  },
  chip: {
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 20,
    paddingVertical: 8,
    paddingHorizontal: 16,
    minHeight: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  chipSelected: {
    backgroundColor: colors.flameTint,
    borderColor: colors.flame,
    borderWidth: 1.5,
  },
  chipText: {
    fontFamily: fonts.body,
    fontSize: 14,
    color: colors.textBody,
  },
  chipTextSelected: {
    fontFamily: fonts.bodyBold,
    color: colors.flame,
  },
});
