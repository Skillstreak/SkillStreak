import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, AppState, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { HomeScreen } from './home/HomeScreen';
import { TeamScreen } from './team/TeamScreen';
import { GoalScreen } from './goal/GoalScreen';
import { ChatScreen } from './chat/ChatScreen';
import { ClipsScreen } from './clips/ClipsScreen';
import { VillageScreen } from './village';
import { TabBar, TabKey } from './navigation/TabBar';
import { initUiMetrics, trackScreen, type UiCounterKey } from './api/uiMetricsClient';

// I-003 (ADR-0039 Decision 4): one fixed key per tab, never per team/clip.
// The Arena tab has no counter key yet (adding one is a backend allow-list change).
const TAB_METRIC_KEY: Record<TabKey, Extract<UiCounterKey, `screen_${string}`> | null> = {
  home: 'screen_home',
  clips: 'screen_shorts',
  goal: 'screen_goal',
  team: 'screen_team',
  chat: 'screen_chat',
  arena: null,
};
import { Toast } from './components/Toast';
import { CaptainBanner } from './components/CaptainBanner';
import { TeamJoinWaitingView } from './team/TeamJoinWaitingView';
import {
  getChatMessages,
  getClips,
  getMe,
  getVillageAccess,
  getPendingClipChallenges,
  getTeamDashboard,
  getWeeklyGoal,
} from './api/endpoints';
import {
  getChatLastViewedAt,
  getClipLastViewedAt,
  getLastKnownIsCaptain,
  getLastSeenBonusAwardedAt,
  setLastKnownIsCaptain,
  setLastSeenBonusAwardedAt,
} from './api/localFlags';
import { ApiError } from './api/ApiError';
import { VILLAGE_ENABLED } from './api/config';
import type { ConsentStatus, TeamJoinStatus } from './api/types';
import { rearmReminder } from './api/trainingReminder';
import i18n from './i18n';
import { colors } from './theme/colors';

interface AppShellProps {
  onSessionInvalid: () => void;
}

type CaptainBannerState = { variant: 'promoted' | 'demoted' };

/** Wraps the tab bar (Hem / Chatt / Klipp / Mål / Laget, Fas 3 inserting
 * "Klipp" third) around a plain `activeTab` state — same "not a navigation
 * library" posture as AppRoot and OnboardingFlow, appropriate for this
 * app's size per CLAUDE.md.
 *
 * Owns several cross-tab concerns no single tab screen can own by itself:
 * - `teamId`/`playerId`, which every tab besides Home needs (for its own
 *   `/teams/:teamId/...` calls, or — for `playerId` — to tell "is this my
 *   own message/row") but which only `GET /players/me` provides (fetched
 *   once here, lazily, rather than duplicated per tab).
 * - Screen G3's "catch-up" bonus-banner check, Screen K5's captaincy-
 *   change check, and the "Chatt" tab's unread-dot check, all of which
 *   have to run on every app open/foreground regardless of which tab
 *   happens to be open (the flow docs: "most likely Home"), so none of
 *   them can live inside a single tab screen.
 *
 * The G2/G3 bonus-celebration split, end to end (read this if
 * `suppressNextCatchUp` below is confusing): when a team's weekly goal is
 * first crossed, exactly one training-log request is the one that crossed
 * it — the backend flags *that* response's `goalBonus` field, and nobody
 * else's. `HomeScreen` shows that one player the big `GoalBonusTakeover`
 * (Screen G2) locally, from the response it already has in hand — no
 * extra fetch. Every other teammate finds out passively: `checkForCatchUp`
 * below runs on every app open/foreground, and shows everyone (once each,
 * tracked per-device via `localFlags`) the smaller Screen G3 catch-up
 * banner (a `Toast` in its 'gold' variant) the first time it notices the
 * goal now has a `bonusAwardedAt`.
 * Without `suppressNextCatchUp`, the *triggering* player would see both:
 * G2 immediately (from their own response), then G3 on their very next
 * foreground check (since the goal now looks "newly bonused" to
 * `checkForCatchUp` too, which has no way to know it was this same device
 * that caused it). `handleGoalBonusTriggered` — called by `HomeScreen`
 * right when it shows G2 — sets this one-shot flag so the *next*
 * `checkForCatchUp` run suppresses G3 once, then clears itself.
 *
 * Screen K5 (Fas 2.6a) reuses this exact diff-against-a-locally-persisted-
 * value mechanism for captaincy changes: `checkForCaptainBanner` compares
 * the dashboard's fresh `viewerIsCaptain` against this device's last-known
 * value. `handleCaptainTransferred` — called by `TeamScreen` right when
 * Screen K4's own transfer confirmation lands — suppresses the (optional,
 * cuttable) "handed off" banner on the device that just performed the
 * transfer, since that device already got its own toast directly from K4.
 */
export function AppShell({ onSessionInvalid }: AppShellProps) {
  const { t } = useTranslation('common');
  // A second binding for the `home` namespace: the reminder's copy lives
  // there with the rest of the training UI, and the i18n types narrow `t`
  // to whichever namespace it was created with.
  const { t: tHome } = useTranslation('home');
  const [activeTab, setActiveTab] = useState<TabKey>('home');
  const [teamId, setTeamId] = useState<string | null>(null);
  const [playerId, setPlayerId] = useState<string | null>(null);
  // Screen K1's "Se vem som är klar →" shortcut (Fas 2.10) needs the "Mål"
  // tab to mount straight onto Screen G1D, not G1's card — this tracks
  // that one-shot intent. Reset to 'card' on every *manual* tab-bar tap
  // (see `handleTabSelect`) so a later plain "Mål" tap doesn't
  // accidentally reopen G1D from a stale value.
  const [goalTabInitialView, setGoalTabInitialView] = useState<'card' | 'detail'>('card');
  const [catchUpBanner, setCatchUpBanner] = useState<{ awardedPoints: number } | null>(null);
  const [captainBanner, setCaptainBanner] = useState<CaptainBannerState | null>(null);
  const [chatUnread, setChatUnread] = useState(false);
  const [clipsUnread, setClipsUnread] = useState(false);
  const [teamChallengesPending, setTeamChallengesPending] = useState(false);

  // Set right before a G2 takeover's own weekly-goal re-check (see
  // `handleGoalBonusTriggered`) so the *triggering* player's own device
  // doesn't also show a redundant G3 catch-up banner for the bonus it just
  // watched live.
  const suppressNextCatchUp = useRef(false);
  // Same idea for Screen K5's optional "handed off" banner — set by
  // `handleCaptainTransferred`.
  const suppressNextCaptainBanner = useRef(false);
  const hasRunOnce = useRef(false);

  // The two gates a player passes before the team's own content opens up
  // (2026-11-08, ADR-0009's amendment): until the captain approves the
  // join, every `/teams/:teamId/...` route answers 403
  // `team_join_approval_required`. Chat, Mål and Laget show the waiting
  // card instead of mounting a screen whose every fetch would fail; Home
  // and Klipp already branch on these themselves.
  const [joinGate, setJoinGate] = useState<{
    consentStatus: ConsentStatus;
    isSelfVerification: boolean;
    teamJoinStatus: TeamJoinStatus;
  } | null>(null);
  const [joinGateRefreshing, setJoinGateRefreshing] = useState(false);
  // Read inside `ensureIdentity` without making it a dependency — a
  // pending join must re-ask the server on every foreground, an approved
  // one never needs to again (approval does not go back to pending).
  const joinApprovedRef = useRef(false);

  const ensureIdentity = useCallback(async (): Promise<{
    teamId: string;
    playerId: string;
    joinApproved: boolean;
  } | null> => {
    if (teamId && playerId && joinApprovedRef.current) {
      return { teamId, playerId, joinApproved: true };
    }
    try {
      const me = await getMe();
      const firstLoad = teamId === null;
      setTeamId(me.team.teamId);
      setPlayerId(me.player.id);
      const joinApproved = me.player.teamJoinStatus === 'approved';
      joinApprovedRef.current = joinApproved;
      setJoinGate({
        consentStatus: me.player.consentStatus,
        isSelfVerification: me.player.isSelfVerification,
        teamJoinStatus: me.player.teamJoinStatus,
      });
      // ADR-0014 Decision 2 — the post-auth "server value is source of
      // truth" flip. `ensureIdentity` is the one call every AppShell mount
      // already makes, so this is the actual restore point for a
      // returning player's saved locale (the device guess in
      // `src/i18n/deviceLocale.ts` only matters pre-auth, at Screen O0).
      // Fire-and-forget — a locale switch has no loading state of its own
      // and shouldn't block the rest of this fetch. Only on the first
      // load: a pending player's re-checks must not undo an in-session
      // language change.
      if (firstLoad) void i18n.changeLanguage(me.player.locale);
      return { teamId: me.team.teamId, playerId: me.player.id, joinApproved };
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        onSessionInvalid();
      }
      // Any other failure here is non-fatal for the shell itself — Home's
      // own fetch will surface its own error state, and Team/Goal/Chat
      // simply stay on their loading spinner until the next foreground
      // retry.
      return null;
    }
  }, [teamId, playerId, onSessionInvalid]);

  const checkForCatchUp = useCallback(async (resolvedTeamId: string) => {
    try {
      const response = await getWeeklyGoal(resolvedTeamId);
      const goal = response.goal;
      if (!goal || !goal.bonusAwardedAt) return;

      const lastSeen = await getLastSeenBonusAwardedAt(goal.id);
      if (lastSeen === goal.bonusAwardedAt) return;

      // Persisted immediately on first *display* (not dismissal), per the
      // flow doc's judgment call 9 — a kid who backgrounds the app
      // mid-banner should never see it twice.
      await setLastSeenBonusAwardedAt(goal.id, goal.bonusAwardedAt);

      if (suppressNextCatchUp.current) {
        // This device is the one whose training log just triggered the
        // bonus — Screen G2 already showed it there.
        suppressNextCatchUp.current = false;
        return;
      }

      setCatchUpBanner({ awardedPoints: goal.bonusPointsAwarded ?? 0 });
    } catch {
      // Non-critical — a missed check just means the banner shows on a
      // later open instead; never worth surfacing as an error.
    }
  }, []);

  // Screen K5 (Fas 2.6a) — see this file's class comment.
  const checkForCaptainBanner = useCallback(async (resolvedTeamId: string) => {
    try {
      const dashboard = await getTeamDashboard(resolvedTeamId);
      const isCaptainNow = dashboard.viewerIsCaptain;
      const lastKnown = await getLastKnownIsCaptain(resolvedTeamId);

      if (lastKnown === null) {
        // First time ever recording this team's captain status on this
        // device — just record the baseline, no banner. Without this, a
        // fresh install of an existing captain's app would mistake "always
        // was captain" for "just became captain."
        await setLastKnownIsCaptain(resolvedTeamId, isCaptainNow);
        return;
      }

      if (!lastKnown && isCaptainNow) {
        await setLastKnownIsCaptain(resolvedTeamId, true);
        setCaptainBanner({ variant: 'promoted' });
        return;
      }

      if (lastKnown && !isCaptainNow) {
        await setLastKnownIsCaptain(resolvedTeamId, false);
        if (suppressNextCaptainBanner.current) {
          suppressNextCaptainBanner.current = false;
        } else {
          setCaptainBanner({ variant: 'demoted' });
        }
      }
    } catch {
      // Non-critical — same posture as checkForCatchUp above.
    }
  }, []);

  // Fas 2.6b's "Chatt" tab unread dot — a single lightweight check per
  // foreground/open (not a continuous poll; that only runs while the
  // Chatt tab itself is mounted, per ADR-0007 Decision 5), asking "is
  // there anything newer than what this device last viewed."
  const checkForUnreadChat = useCallback(async (resolvedTeamId: string) => {
    try {
      const lastViewed = await getChatLastViewedAt(resolvedTeamId);
      const response = await getChatMessages(resolvedTeamId, {
        after: lastViewed ?? undefined,
        limit: 1,
      });
      if (response.messages.length > 0) {
        setChatUnread(true);
      }
    } catch {
      // Non-critical — same posture as the other foreground checks above.
    }
  }, []);

  // Fas 3's "Klipp" tab unread dot — identical shape/purpose to
  // checkForUnreadChat above: a single lightweight check per foreground/
  // open (not a continuous poll — Klipp only fetches on open/foreground/
  // pull-to-refresh per the flow doc, never polled), asking "is there
  // anything newer than what this device last viewed." A non-`approved`
  // consent status makes `getClips` 403 — swallowed by the same catch as
  // every other non-critical check here, same posture as `checkForUnreadChat`.
  const checkForUnreadClips = useCallback(async (resolvedTeamId: string) => {
    try {
      const lastViewed = await getClipLastViewedAt(resolvedTeamId);
      const response = await getClips(resolvedTeamId, { limit: 1 });
      const newest = response.clips[0];
      if (newest && (!lastViewed || newest.createdAt > lastViewed)) {
        setClipsUnread(true);
      }
    } catch {
      // Non-critical — same posture as the other foreground checks above.
    }
  }, []);

  // Fas 4.6's "Laget" tab dot (docs/design/clip-challenge-notifications-ui.md
  // §1.3/§1.4) — an independent check so the dot is visible *before* the
  // tab is ever opened. Unlike the two unread dots above there's no local
  // "last viewed" bookkeeping: "pending" is a real, durable, per-account
  // server state (ADR-0021 Decision 1), cleared only by an explicit ack.
  const checkForPendingChallenges = useCallback(async (resolvedTeamId: string) => {
    try {
      const response = await getPendingClipChallenges(resolvedTeamId);
      setTeamChallengesPending(response.challenges.length > 0);
    } catch {
      // Non-critical — same posture as the other foreground checks above
      // (a not-yet-consent/join-approved player just 403s here).
    }
  }, []);

  const runForegroundChecks = useCallback(async () => {
    const identity = await ensureIdentity();
    if (!identity) return;
    // Every check below reads a team route that 403s for a pending join —
    // nothing to show, so nothing to ask.
    if (!identity.joinApproved) return;
    await Promise.all([
      checkForCatchUp(identity.teamId),
      checkForCaptainBanner(identity.teamId),
      checkForUnreadChat(identity.teamId),
      checkForUnreadClips(identity.teamId),
      checkForPendingChallenges(identity.teamId),
    ]);
  }, [
    ensureIdentity,
    checkForCatchUp,
    checkForCaptainBanner,
    checkForUnreadChat,
    checkForUnreadClips,
    checkForPendingChallenges,
  ]);

  useEffect(() => {
    hasRunOnce.current = true;
    void runForegroundChecks();
  }, [runForegroundChecks]);

  /*
   * ADR-0033: restore the repeating daily reminder on every app open.
   *
   * Two things need it. `skipRemainderOfToday` replaces the daily trigger
   * with a one-off for tomorrow after a log, so without this the schedule
   * would decay into a single future notification and then silence. And a
   * child who revokes notification permission in OS settings should find
   * the switch off next time rather than on and lying.
   *
   * A no-op when the reminder is off, so it costs nothing for the children
   * who never turn it on.
   */
  useEffect(() => {
    void rearmReminder({
      title: tHome('trainingReminder.notifTitle'),
      body: tHome('trainingReminder.notifBody'),
    });
  }, [tHome]);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active' && hasRunOnce.current) {
        void runForegroundChecks();
      }
    });
    return () => subscription.remove();
  }, [runForegroundChecks]);

  const handleGoalBonusTriggered = useCallback(() => {
    suppressNextCatchUp.current = true;
    // Persist "seen" promptly (rather than waiting for the next foreground
    // check) so a killed app doesn't re-show G3 on the next cold start.
    void runForegroundChecks();
  }, [runForegroundChecks]);

  const handleCaptainTransferred = useCallback(() => {
    suppressNextCaptainBanner.current = true;
    void runForegroundChecks();
  }, [runForegroundChecks]);

  const handleNavigateToGoalTab = useCallback(() => {
    setGoalTabInitialView('card');
    setActiveTab('goal');
  }, []);

  const handleSeeGoalDetail = useCallback(() => {
    setGoalTabInitialView('detail');
    setActiveTab('goal');
  }, []);

  // I-003 (ADR-0039 Decisions 2/3): the click-statistics client stays off
  // until the signed-in account is known, then reads that account's own
  // opt-in. Under-13 accounts (isSelfVerification false) are never
  // eligible. trackScreen is a no-op unless the opt-in is on.
  const statsSelfVerified = joinGate?.isSelfVerification;
  useEffect(() => {
    if (playerId && statsSelfVerified !== undefined) {
      void initUiMetrics(playerId, statsSelfVerified);
    }
  }, [playerId, statsSelfVerified]);
  useEffect(() => {
    const metricKey = TAB_METRIC_KEY[activeTab];
    if (metricKey) trackScreen(metricKey);
  }, [activeTab]);

  // I-004 — the server decides who sees the Arena tab, so the owner preview
  // (VILLAGE_PREVIEW_PLAYER_IDS) works without a special build. The build
  // flag still turns it on for everyone. Any failure: hidden.
  const [villageAccess, setVillageAccess] = useState(false);
  useEffect(() => {
    let cancelled = false;
    getVillageAccess()
      .then((access) => {
        if (!cancelled) setVillageAccess(access.enabled);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  // Manual tab-bar taps always land on G1's card, never on a stale 'detail'
  // left over from a previous "Se vem som är klar" shortcut tap.
  const handleTabSelect = useCallback((tab: TabKey) => {
    if (tab === 'goal') setGoalTabInitialView('card');
    setActiveTab(tab);
  }, []);

  // The waiting card's "check again" — re-asks `GET /players/me`, and once
  // the captain has approved, runs the foreground checks the gate skipped.
  const handleJoinGateRefresh = useCallback(async () => {
    setJoinGateRefreshing(true);
    try {
      await runForegroundChecks();
    } finally {
      setJoinGateRefreshing(false);
    }
  }, [runForegroundChecks]);

  // A tab screen got `403 team_join_approval_required` although this shell
  // believed the join was approved. Approval never goes back to pending,
  // so this is only reachable with a stale shell state — trust the server
  // and show the waiting card rather than the screen's generic error.
  const handleTeamJoinApprovalRequired = useCallback(() => {
    joinApprovedRef.current = false;
    setJoinGate((prev) => ({
      consentStatus: prev?.consentStatus ?? 'approved',
      isSelfVerification: prev?.isSelfVerification ?? false,
      teamJoinStatus: 'pending',
    }));
  }, []);

  const joinLocked = joinGate !== null && joinGate.teamJoinStatus !== 'approved';
  const joinWaiting = joinGate ? (
    <TeamJoinWaitingView
      consentStatus={joinGate.consentStatus}
      isSelfVerification={joinGate.isSelfVerification}
      teamJoinStatus={joinGate.teamJoinStatus}
      onRefresh={() => void handleJoinGateRefresh()}
      refreshing={joinGateRefreshing}
    />
  ) : null;

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        {activeTab === 'home' ? (
          <HomeScreen
            onSessionInvalid={onSessionInvalid}
            onGoalBonusTriggered={handleGoalBonusTriggered}
          />
        ) : null}

        {activeTab === 'chat' ? (
          joinLocked ? (
            joinWaiting
          ) : teamId && playerId ? (
            <ChatScreen
              teamId={teamId}
              viewerPlayerId={playerId}
              onOpened={() => setChatUnread(false)}
              onGoToClipsTab={() => setActiveTab('clips')}
              onTeamJoinApprovalRequired={handleTeamJoinApprovalRequired}
            />
          ) : (
            <View style={styles.centered}>
              <ActivityIndicator color={colors.flame} size="large" />
            </View>
          )
        ) : null}

        {activeTab === 'clips' ? (
          teamId && playerId ? (
            <ClipsScreen
              teamId={teamId}
              viewerPlayerId={playerId}
              onOpened={() => setClipsUnread(false)}
            />
          ) : (
            <View style={styles.centered}>
              <ActivityIndicator color={colors.flame} size="large" />
            </View>
          )
        ) : null}

        {activeTab === 'goal' ? (
          joinLocked ? (
            joinWaiting
          ) : teamId ? (
            <GoalScreen
              teamId={teamId}
              initialView={goalTabInitialView}
              onTeamJoinApprovalRequired={handleTeamJoinApprovalRequired}
            />
          ) : (
            <View style={styles.centered}>
              <ActivityIndicator color={colors.flame} size="large" />
            </View>
          )
        ) : null}

        {activeTab === 'team' ? (
          joinLocked ? (
            joinWaiting
          ) : teamId && playerId ? (
            <TeamScreen
              teamId={teamId}
              viewerPlayerId={playerId}
              onManageGoal={handleNavigateToGoalTab}
              onSeeGoalDetail={handleSeeGoalDetail}
              onCaptainTransferred={handleCaptainTransferred}
              onChallengesChanged={setTeamChallengesPending}
              onTeamJoinApprovalRequired={handleTeamJoinApprovalRequired}
            />
          ) : (
            <View style={styles.centered}>
              <ActivityIndicator color={colors.flame} size="large" />
            </View>
          )
        ) : null}

        {/* Arena (Skillstreak Village) är appens interaktiva arenaby */}
        {activeTab === 'arena' ? (
          <VillageScreen
            onTrainNow={() => setActiveTab('home')}
          />
        ) : null}
      </View>

      {catchUpBanner ? (
        <Toast
          message={t('catchUpBanner.message', {
            points: new Intl.NumberFormat(i18n.language).format(catchUpBanner.awardedPoints),
          })}
          durationMs={3000}
          variant="gold"
          onDismiss={() => setCatchUpBanner(null)}
        />
      ) : captainBanner ? (
        <CaptainBanner variant={captainBanner.variant} onDismiss={() => setCaptainBanner(null)} />
      ) : null}

      <TabBar
        activeTab={activeTab}
        onSelect={handleTabSelect}
        goalTabDot={catchUpBanner !== null}
        chatTabDot={chatUnread}
        clipsTabDot={clipsUnread}
        teamTabDot={teamChallengesPending}
        showArenaTab={VILLAGE_ENABLED || villageAccess}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.paper,
  },
  content: {
    flex: 1,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
