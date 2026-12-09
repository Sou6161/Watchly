import type {
  Decision,
  Region,
  SessionMode,
  SessionStatus,
  TitleType,
  Voter,
} from '@watchly/shared';

export type WatchProviders = Partial<Record<Region, { flatrate: string[] }>>;

export interface PublicTitle {
  id: string;
  tmdbId: number;
  type: TitleType;
  title: string;
  posterUrl: string | null;
  trailerYoutubeIds: string[];
  genres: string[];
  releaseYear: number | null;
  runtime: number | null;
  rating: number | null;
  watchProviders: WatchProviders;
  // No `overview`: plot synopses are spoilers.
}

export interface CastMember {
  name: string;
  character: string;
  profileUrl: string | null;
}

export interface TitleRecommendation {
  tmdbId: number;
  type: TitleType;
  title: string;
  posterUrl: string | null;
}

export interface TitleDetail extends PublicTitle {
  overview: string | null;
  language: string | null;
  backdropUrl: string | null;
  topCast: CastMember[];
  certifications: Partial<Record<Region, string>>;
  recommendations: TitleRecommendation[];
}

export interface PublicSession {
  id: string;
  code: string;
  mode: SessionMode;
  isAsync: boolean;
  status: SessionStatus;
  personALabel: string;
  personBLabel: string;
  region: Region;
  services: string[];
  titleType: TitleType;
  mood: string | null;
  maxRuntime: number | null;
  queueLength: number;
  createdAt: string;
  completedAt: string | null;
  watchLoggedAt: string | null;
  watchedTitleId: string | null;
}

export interface WatchCheck {
  session: PublicSession;
  matches: PublicTitle[];
  partnerLabel: string;
}

export interface WatchCheckResponse {
  check: WatchCheck | null;
}

export interface ActiveSession {
  session: PublicSession;
  partnerLabel: string;
  progress: SessionProgress;
  yourTurn: boolean;
  waitingOnPartner: boolean;
}

export interface ActiveResponse {
  active: ActiveSession[];
}

export interface TasteProfile {
  nights: number;
  swiped: number;
  yes: number;
  seen: number;
  /** 0..1 — share of the user's own swipes that were a yes. */
  yesRate: number;
  /** 0..1 — of everything either person liked, how much both did. Null if none yet. */
  agreement: number | null;
  watchedTogether: number;
  lastWatched: { id: string; title: string; posterUrl: string | null } | null;
  thisWeek: number;
  streakWeeks: number;
  loves: { genre: string; count: number }[];
}

export interface SessionProgress {
  total: number;
  personA: number;
  personB: number;
  personADone: boolean;
  personBDone: boolean;
  bothDone: boolean;
}

export interface NearMiss {
  title: PublicTitle;
  likedBy: Voter;
  otherDecision: Decision | null;
}

export interface ResultsResponse {
  session: PublicSession;
  matches: PublicTitle[];
  nearMisses: NearMiss[];
  progress: SessionProgress;
  partnerUserId: string | null;
}
