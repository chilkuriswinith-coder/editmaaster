import { useCallback, useEffect, useState } from 'react';
import {
  INITIAL_CHALLENGES,
  INITIAL_CHALLENGE_SUBMISSIONS,
  INITIAL_CREATORS,
  INITIAL_GIVEAWAYS,
  type ChallengeCampaign,
  type ChallengeSubmissionItem,
  type CreatorDirectoryProfile,
  type GiveawayCampaign,
} from '../data/arenaData';

const STORAGE_KEY = '2bhk_arena_store_v1';

export interface UserGiveawayTicket {
  giveawayId: string;
  ticketCode: string;
  registeredAtIso: string;
}

export interface ContentReportRecord {
  id: string;
  targetId: string;
  reason: string;
  details: string;
  createdAtIso: string;
  status: 'PENDING_ADMIN_MODERATION';
}

interface ArenaStoreState {
  giveaways: GiveawayCampaign[];
  myTickets: UserGiveawayTicket[];
  challenges: ChallengeCampaign[];
  submissions: ChallengeSubmissionItem[];
  likedSubmissionIds: string[];
  votedSubmissionIds: string[];
  reports: ContentReportRecord[];
  creators: CreatorDirectoryProfile[];
}

export function useArenaStore() {
  const [state, setState] = useState<ArenaStoreState>(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return {
          giveaways: INITIAL_GIVEAWAYS,
          myTickets: [],
          challenges: INITIAL_CHALLENGES,
          submissions: INITIAL_CHALLENGE_SUBMISSIONS,
          likedSubmissionIds: [],
          votedSubmissionIds: [],
          reports: [],
          creators: INITIAL_CREATORS,
        };
      }
      const parsed = JSON.parse(raw) as Partial<ArenaStoreState>;
      return {
        giveaways: parsed.giveaways?.length ? parsed.giveaways : INITIAL_GIVEAWAYS,
        myTickets: parsed.myTickets ?? [],
        challenges: parsed.challenges?.length ? parsed.challenges : INITIAL_CHALLENGES,
        submissions: parsed.submissions?.length
          ? parsed.submissions
          : INITIAL_CHALLENGE_SUBMISSIONS,
        likedSubmissionIds: parsed.likedSubmissionIds ?? [],
        votedSubmissionIds: parsed.votedSubmissionIds ?? [],
        reports: parsed.reports ?? [],
        creators: parsed.creators?.length ? parsed.creators : INITIAL_CREATORS,
      };
    } catch {
      return {
        giveaways: INITIAL_GIVEAWAYS,
        myTickets: [],
        challenges: INITIAL_CHALLENGES,
        submissions: INITIAL_CHALLENGE_SUBMISSIONS,
        likedSubmissionIds: [],
        votedSubmissionIds: [],
        reports: [],
        creators: INITIAL_CREATORS,
      };
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage errors
    }
  }, [state]);

  const registerGiveawayEntry = useCallback(
    (giveawayId: string): { ok: true; ticket: UserGiveawayTicket } | { ok: false; error: string } => {
      const already = state.myTickets.find((t) => t.giveawayId === giveawayId);
      if (already) {
        return {
          ok: false,
          error: `Duplicate entry blocked: you already hold ticket ${already.ticketCode}.`,
        };
      }
      const campaign = state.giveaways.find((g) => g.id === giveawayId);
      if (!campaign || campaign.status === 'COMPLETED') {
        return { ok: false, error: 'This giveaway entry window has already closed.' };
      }

      const ticket: UserGiveawayTicket = {
        giveawayId,
        ticketCode: `TICKET-2BHK-${String(Math.floor(1000 + Math.random() * 8999))}`,
        registeredAtIso: new Date().toISOString(),
      };

      setState((prev) => ({
        ...prev,
        myTickets: [ticket, ...prev.myTickets],
        giveaways: prev.giveaways.map((g) =>
          g.id === giveawayId ? { ...g, entriesCount: g.entriesCount + 1 } : g
        ),
      }));

      return { ok: true, ticket };
    },
    [state.giveaways, state.myTickets]
  );

  const addChallengeSubmission = useCallback(
    (payload: {
      challengeId: string;
      title: string;
      mediaUrl: string;
      softwareUsed: string[];
    }) => {
      const created: ChallengeSubmissionItem = {
        id: `csub-${Date.now()}`,
        challengeId: payload.challengeId,
        title: payload.title,
        creatorName: 'Preview Student',
        creatorUsername: 'arjun.edits',
        softwareUsed: payload.softwareUsed,
        mediaUrl: payload.mediaUrl,
        duration: '00:28',
        accentHex: '#A855F7',
        likes: 1,
        votes: 1,
        comments: [],
        reportCount: 0,
      };
      setState((prev) => ({
        ...prev,
        submissions: [created, ...prev.submissions],
      }));
    },
    []
  );

  const toggleLike = useCallback((submissionId: string) => {
    setState((prev) => {
      const liked = prev.likedSubmissionIds.includes(submissionId);
      return {
        ...prev,
        likedSubmissionIds: liked
          ? prev.likedSubmissionIds.filter((id) => id !== submissionId)
          : [...prev.likedSubmissionIds, submissionId],
        submissions: prev.submissions.map((sub) =>
          sub.id === submissionId
            ? { ...sub, likes: Math.max(0, sub.likes + (liked ? -1 : 1)) }
            : sub
        ),
      };
    });
  }, []);

  const toggleVote = useCallback((submissionId: string) => {
    setState((prev) => {
      const voted = prev.votedSubmissionIds.includes(submissionId);
      return {
        ...prev,
        votedSubmissionIds: voted
          ? prev.votedSubmissionIds.filter((id) => id !== submissionId)
          : [...prev.votedSubmissionIds, submissionId],
        submissions: prev.submissions.map((sub) =>
          sub.id === submissionId
            ? { ...sub, votes: Math.max(0, sub.votes + (voted ? -1 : 1)) }
            : sub
        ),
      };
    });
  }, []);

  const addComment = useCallback((submissionId: string, body: string) => {
    const clean = body.trim();
    if (!clean) return;
    setState((prev) => ({
      ...prev,
      submissions: prev.submissions.map((sub) =>
        sub.id === submissionId
          ? {
              ...sub,
              comments: [
                {
                  id: `com-${Date.now()}`,
                  author: 'Preview Student',
                  handle: '@you.creator',
                  body: clean,
                  createdAtLabel: 'Just now',
                },
                ...sub.comments,
              ],
            }
          : sub
      ),
    }));
  }, []);

  const reportContent = useCallback(
    (payload: { targetId: string; reason: string; details: string }) => {
      const report: ContentReportRecord = {
        id: `rep-${Date.now()}`,
        targetId: payload.targetId,
        reason: payload.reason,
        details: payload.details,
        createdAtIso: new Date().toISOString(),
        status: 'PENDING_ADMIN_MODERATION',
      };
      setState((prev) => ({
        ...prev,
        reports: [report, ...prev.reports],
        submissions: prev.submissions.map((sub) =>
          sub.id === payload.targetId
            ? { ...sub, reportCount: sub.reportCount + 1 }
            : sub
        ),
      }));
    },
    []
  );

  const toggleCreatorPrivacy = useCallback((username: string) => {
    setState((prev) => ({
      ...prev,
      creators: prev.creators.map((c) =>
        c.username === username ? { ...c, isPublic: !c.isPublic } : c
      ),
    }));
  }, []);

  return {
    ...state,
    registerGiveawayEntry,
    addChallengeSubmission,
    toggleLike,
    toggleVote,
    addComment,
    reportContent,
    toggleCreatorPrivacy,
  };
}
