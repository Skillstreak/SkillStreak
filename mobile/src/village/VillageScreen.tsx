import { useCallback, useEffect, useMemo, useState } from 'react';
import { FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';

import { colors } from '../theme/colors';
import { fonts } from '../theme/fonts';
import { SportArenaCard, type SportArenaCardLabels } from './SportArenaCard';
import { sportKey, type VillageSport, type VillageView } from './villageTypes';
import { useVillageLabels } from './useVillageLabels';
import { getVillage } from '../api/endpoints';
import { LoadingOrRetry } from '../components/LoadingOrRetry';
import { secureGetItem, secureSetItem } from '../api/secureStorage';
import { VillageMapView } from './VillageMapView';
import { adaptVillageViewToOverview } from './villageMockData';

const CACHED_VILLAGE_KEY = 'skillstreak.cachedVillageView';

export interface VillageScreenLabels {
  title: string;
  /** Short line about what the village shows: team names and sport only. */
  intro: string;
  /** Own team's arena heading, e.g. "Ditt lag". */
  ownHeading: string;
  /** Translated card texts for one sport. */
  cardLabels: (sport: VillageSport) => SportArenaCardLabels;
  /** Translated text for back button (F2) */
  backButton?: string;
  /** Texts for inviting motivation banner (F1, F2) */
  trainNowTitle?: string;
  trainNowBody?: string;
  trainNowCta?: string;
  /** Loading & offline texts */
  loading?: string;
  offlineTitle?: string;
  offlineBody?: string;
  retryButton?: string;
  cachedNotice?: string;
}

export interface VillageScreenProps {
  /** Optional pre-fetched view (e.g. for testing/storybook). If omitted, VillageScreen fetches via getVillage(). */
  view?: VillageView;
  labels?: VillageScreenLabels;
  alreadyLoggedToday?: boolean;
  dailyMinutesAlreadyLogged?: number;
  onBack?: () => void;
  onTrainNow?: () => void;
  contentOffset?: { x: number; y: number };
  /** Initial view mode: 2D panning map or vertical arena list. Defaults to 'map'. */
  initialViewMode?: 'map' | 'list';
}

/**
 * The interactive Skillstreak Village (I-004, Sportmetropolen).
 *
 * Defaults to the 2D Panning Map View (VillageMapView) with all 10 sports arenas,
 * while allowing fluid toggle to the classic vertical arena card list.
 *
 * Child safety: zero personal data (k-anonymity, masked team names, no profiles).
 */
export function VillageScreen({
  view: controlledView,
  labels: controlledLabels,
  alreadyLoggedToday = false,
  dailyMinutesAlreadyLogged,
  onBack,
  onTrainNow,
  contentOffset = { x: 0, y: 0 },
  initialViewMode = 'map',
}: VillageScreenProps) {
  const hookLabels = useVillageLabels();
  const labels = controlledLabels ?? hookLabels;

  const [viewMode, setViewMode] = useState<'map' | 'list'>(initialViewMode);
  const [data, setData] = useState<VillageView | null>(controlledView ?? null);
  const [loading, setLoading] = useState<boolean>(!controlledView);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isOffline, setIsOffline] = useState<boolean>(false);

  const fetchVillageData = useCallback(async (isRefresh = false) => {
    if (controlledView) return;
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setLoadError(null);

    try {
      const response = await getVillage();
      setData(response);
      setIsOffline(false);
      void secureSetItem(CACHED_VILLAGE_KEY, JSON.stringify(response));
    } catch {
      const cached = await secureGetItem(CACHED_VILLAGE_KEY);
      if (cached) {
        try {
          const parsed = JSON.parse(cached) as VillageView;
          setData(parsed);
          setIsOffline(true);
        } catch {
          setLoadError(labels.offlineBody ?? 'Kolla din internetanslutning och försök igen.');
        }
      } else {
        setLoadError(labels.offlineBody ?? 'Kolla din internetanslutning och försök igen.');
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [controlledView, labels.offlineBody]);

  useEffect(() => {
    if (!controlledView) {
      void fetchVillageData();
    }
  }, [controlledView, fetchVillageData]);

  const activeView = controlledView ?? data;

  const overviewData = useMemo(() => {
    return activeView ? adaptVillageViewToOverview(activeView) : undefined;
  }, [activeView]);

  if (loading && !data) {
    return (
      <View style={styles.loadingContainer}>
        {onBack ? (
          <View style={styles.topBar}>
            <Pressable
              onPress={onBack}
              accessibilityRole="button"
              accessibilityLabel={labels.backButton ?? '← Tillbaka till träningen'}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Text style={styles.backButtonText}>
                {labels.backButton ?? '← Tillbaka till träningen'}
              </Text>
            </Pressable>
          </View>
        ) : null}
        <LoadingOrRetry
          loading={true}
          spinnerColor={colors.gold}
          style={styles.spinner}
        />
      </View>
    );
  }

  if (loadError && !data) {
    return (
      <View style={styles.loadingContainer}>
        {onBack ? (
          <View style={styles.topBar}>
            <Pressable
              onPress={onBack}
              accessibilityRole="button"
              accessibilityLabel={labels.backButton ?? '← Tillbaka till träningen'}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Text style={styles.backButtonText}>
                {labels.backButton ?? '← Tillbaka till träningen'}
              </Text>
            </Pressable>
          </View>
        ) : null}
        <LoadingOrRetry
          loading={false}
          errorMessage={loadError}
          retryLabel={labels.retryButton ?? 'Försök igen 🔄'}
          onRetry={() => void fetchVillageData(false)}
        />
      </View>
    );
  }

  if (viewMode === 'map') {
    return (
      <VillageMapView
        overview={overviewData}
        onBack={onBack}
        onTrainNow={onTrainNow}
        alreadyLoggedToday={alreadyLoggedToday}
        dailyMinutesAlreadyLogged={dailyMinutesAlreadyLogged}
        onToggleViewMode={() => setViewMode('list')}
      />
    );
  }

  if (!activeView) return null;

  return (
    <FlatList
      style={styles.list}
      contentContainerStyle={styles.content}
      contentOffset={contentOffset}
      data={activeView.sports}
      keyExtractor={(item) => item.sport}
      initialNumToRender={3}
      windowSize={5}
      removeClippedSubviews
      refreshControl={
        !controlledView ? (
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => void fetchVillageData(true)}
            tintColor={colors.gold}
          />
        ) : undefined
      }
      ListHeaderComponent={
        <View style={styles.header}>
          <View style={styles.topNavRow}>
            {onBack ? (
              <Pressable
                onPress={onBack}
                accessibilityRole="button"
                accessibilityLabel={labels.backButton ?? '← Tillbaka till träningen'}
                style={styles.backButton}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <Text style={styles.backButtonText}>
                  {labels.backButton ?? '← Tillbaka till träningen'}
                </Text>
              </Pressable>
            ) : null}

            <Pressable
              onPress={() => setViewMode('map')}
              accessibilityRole="button"
              accessibilityLabel="Byt till 2D-panoreringskarta"
              style={styles.toggleToMapButton}
            >
              <Text style={styles.toggleToMapText}>🗺️ 2D-Karta</Text>
            </Pressable>
          </View>

          {isOffline ? (
            <View style={styles.offlineBanner}>
              <Text style={styles.offlineText}>
                📡 {labels.cachedNotice ?? 'Visar senast sparade vyn från arenan (offline)'}
              </Text>
              <Pressable
                onPress={() => void fetchVillageData(false)}
                hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
              >
                <Text style={styles.offlineRetryText}>
                  {labels.retryButton ?? 'Försök igen 🔄'}
                </Text>
              </Pressable>
            </View>
          ) : null}

          <Text style={styles.title} accessibilityRole="header">
            {labels.title}
          </Text>
          <Text style={styles.intro}>{labels.intro}</Text>

          {!alreadyLoggedToday && onTrainNow ? (
            <View style={styles.trainNowBanner}>
              <Text style={styles.trainNowTitle}>
                ⏱️ {labels.trainNowTitle ?? 'Vill du väcka arenan idag?'}
              </Text>
              <Text style={styles.trainNowBody}>
                {labels.trainNowBody ??
                  'Kör ett pass när det passar dig – varje minut lyser upp arenan och ger poäng till lagets VM-Guld.'}
              </Text>
              <Pressable
                onPress={onTrainNow}
                style={styles.trainNowButton}
                accessibilityRole="button"
                accessibilityLabel={labels.trainNowCta ?? 'Kör ett pass ⏱️ →'}
              >
                <Text style={styles.trainNowButtonText}>
                  {labels.trainNowCta ?? 'Kör ett pass ⏱️ →'}
                </Text>
              </Pressable>
            </View>
          ) : null}

          {activeView.ownArena ? (
            <View style={styles.own}>
              <Text style={styles.ownHeading}>{labels.ownHeading}</Text>
              <Text style={styles.ownName} numberOfLines={1}>
                {activeView.ownArena.name}
              </Text>
            </View>
          ) : null}
        </View>
      }
      renderItem={({ item }) => (
        <SportArenaCard
          sport={sportKey(item.sport)}
          level={item.level}
          arenas={item.arenas}
          labels={labels.cardLabels(item)}
        />
      )}
      ItemSeparatorComponent={() => <View style={styles.gap} />}
    />
  );
}

const styles = StyleSheet.create({
  list: { flex: 1, backgroundColor: colors.paper },
  content: { paddingHorizontal: 24, paddingTop: 56, paddingBottom: 32 },
  loadingContainer: {
    flex: 1,
    backgroundColor: colors.paper,
    paddingHorizontal: 24,
    paddingTop: 56,
  },
  topBar: {
    marginBottom: 24,
  },
  spinner: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: { gap: 12, marginBottom: 16 },
  topNavRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  toggleToMapButton: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    backgroundColor: '#1E1E42',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.gold,
  },
  toggleToMapText: {
    fontFamily: fonts.bodyBold,
    fontSize: 12,
    color: colors.gold,
  },
  backButton: {
    alignSelf: 'flex-start',
    paddingVertical: 6,
    paddingHorizontal: 10,
    backgroundColor: colors.white,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  backButtonText: {
    fontFamily: fonts.bodyBold,
    fontSize: 13,
    color: colors.ink,
  },
  offlineBanner: {
    backgroundColor: colors.goldRowTint,
    borderColor: colors.goldRowBorder,
    borderWidth: 1,
    borderRadius: 10,
    padding: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  offlineText: {
    fontFamily: fonts.body,
    fontSize: 12,
    color: colors.goldText,
    flex: 1,
  },
  offlineRetryText: {
    fontFamily: fonts.bodyBold,
    fontSize: 12,
    color: colors.ink,
    textDecorationLine: 'underline',
  },
  title: { fontFamily: fonts.headingBold, fontSize: 28, color: colors.ink },
  intro: { fontFamily: fonts.body, fontSize: 15, color: colors.textBody },
  trainNowBanner: {
    backgroundColor: colors.flameTint,
    borderColor: colors.flame,
    borderWidth: 1,
    borderRadius: 14,
    padding: 14,
    gap: 8,
    marginVertical: 4,
  },
  trainNowTitle: {
    fontFamily: fonts.headingBold,
    fontSize: 15,
    color: colors.flameText,
  },
  trainNowBody: {
    fontFamily: fonts.body,
    fontSize: 13,
    lineHeight: 18,
    color: colors.ink,
  },
  trainNowButton: {
    height: 40,
    backgroundColor: colors.flame,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  trainNowButtonText: {
    fontFamily: fonts.bodyBold,
    fontSize: 14,
    color: colors.white,
  },
  own: {
    backgroundColor: colors.goldRowTint,
    borderColor: colors.goldRowBorder,
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    gap: 2,
    marginTop: 4,
  },
  ownHeading: { fontFamily: fonts.bodyBold, fontSize: 13, color: colors.goldText },
  ownName: { fontFamily: fonts.bodyBold, fontSize: 16, color: colors.ink },
  gap: { height: 12 },
});
