import { useCallback, useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import type { SportArenaCardLabels } from './SportArenaCard';
import type { VillageScreenLabels } from './VillageScreen';
import type { VillageSport } from './villageTypes';
import { VILLAGE_NAME, arenaNameKey, levelKey, neutralSportName } from './villageLabels';

/** Narrow view of i18next's `t`: the village keys are built at runtime. */
type LooseT = (key: string, options?: { defaultValue?: string }) => string;

/**
 * All texts for VillageScreen, from the `village` i18n namespace
 * (`mobile/src/i18n/locales/<lng>/village.json`, which must be registered in
 * `i18n/index.ts` and `react-i18next.d.ts` first). Returns the exact
 * `VillageScreenLabels` shape, so `<VillageScreen view={...} labels={labels} />`
 * needs nothing else.
 *
 * - Level: CALM/SOME/MANY/VERY_MANY -> `village.level.*`, unknown -> calm.
 * - Sport: `arenas.<sport>.name`; without a translation a neutral name from
 *   `neutralSportName`, never the raw backend value.
 */
export function useVillageLabels(): VillageScreenLabels {
  const { t } = useTranslation('village');
  const tt = t as unknown as LooseT;

  const cardLabels = useCallback(
    (item: VillageSport): SportArenaCardLabels => {
      const key = arenaNameKey(item.sport);
      const fallback = neutralSportName(item.sport);
      const sportName = key ? tt(`arenas.${key}.name`, { defaultValue: fallback }) : fallback;
      return {
        sportName,
        levelText: tt(`village.level.${levelKey(item.level)}`),
        emptyText: tt('village.empty'),
      };
    },
    [tt],
  );

  return useMemo(
    () => ({
      title: tt('village.title', { defaultValue: VILLAGE_NAME }),
      intro: tt('village.intro'),
      ownHeading: tt('village.ownHeading'),
      cardLabels,
      backButton: tt('village.backButton', { defaultValue: '← Tillbaka till träningen' }),
      trainNowTitle: tt('village.trainNowTitle', { defaultValue: 'Vill du väcka arenan idag?' }),
      trainNowBody: tt('village.trainNowBody', {
        defaultValue:
          'Kör ett pass när det passar dig – varje minut lyser upp arenan och ger poäng till lagets VM-Guld.',
      }),
      trainNowCta: tt('village.trainNowCta', { defaultValue: 'Kör ett pass ⏱️ →' }),
      loading: tt('village.loading', { defaultValue: 'Laddar arenabyn...' }),
      offlineTitle: tt('village.offlineTitle', { defaultValue: 'Kunde inte nå arenabyn' }),
      offlineBody: tt('village.offlineBody', {
        defaultValue: 'Kolla din internetanslutning och försök igen.',
      }),
      retryButton: tt('village.retryButton', { defaultValue: 'Försök igen 🔄' }),
      cachedNotice: tt('village.cachedNotice', {
        defaultValue: 'Visar senast sparade vyn från arenan (offline)',
      }),
    }),
    [tt, cardLabels],
  );
}
