import type {
  Attempt,
  SkillProfile,
  Skill,
  AnimationSpeed,
  DailySession,
  AttemptSummaryStats,
  PracticeRecommendation,
  ReasoningSettings,
} from '@math-archer/learning-engine';

export interface Env {
  DB: D1Database;
  ASSETS?: Fetcher;
  JWT_SECRET?: string;
}

export interface ParentRecord {
  id: string;
  email: string;
  password_hash: string;
  salt: string;
  name: string;
  parent_pin?: string | null;
  parent_pin_hash?: string | null;
  parent_pin_salt?: string | null;
  pin_fail_count?: number;
  pin_locked_until?: number | null;
  created_at: string;
  updated_at: string;
}

export interface ParentPublic {
  id: string;
  email: string;
  name: string;
  hasPin: boolean;
}

export interface ChildProfileRecord {
  disabled_skills?: string;
  animation_speed?: AnimationSpeed;
  reasoning_settings?: string;
  id: string;
  name: string;
  parent_id?: string | null;
  pin?: string | null;
  avatar: string;
  grade: string;
  created_at: string;
  updated_at: string;
}

export interface ChildPublicProfile {
  disabledSkills?: Skill[];
  animationSpeed?: AnimationSpeed;
  reasoningSettings?: ReasoningSettings;
  id: string;
  name: string;
  avatar: string;
  grade: string;
  parentId?: string;
  hasPin: boolean;
}

export interface ParentRegisterRequest {
  email: string;
  password: string;
  name: string;
  parentPin?: string;
}

export interface ParentRegisterResponse {
  token: string;
  parent: ParentPublic;
}

export interface ParentLoginRequest {
  email: string;
  password: string;
}

export interface ParentLoginResponse {
  token: string;
  parent: ParentPublic;
  children: ChildPublicProfile[];
}

export interface ParentVerifyPinRequest {
  parentPin: string;
  parentId?: string;
}

export interface ParentVerifyPinResponse {
  valid: boolean;
  parent?: ParentPublic;
}

export interface ParentChangePinRequest {
  currentPin?: string;
  newPin: string;
}

export interface ParentChangePinResponse {
  success: boolean;
  parent: ParentPublic;
}

export interface ChildLoginRequest {
  childId: string;
  pin?: string;
}

export interface ChildLoginResponse {
  token: string;
  child: ChildPublicProfile;
}

export interface ChildProfilesResponse {
  children: ChildPublicProfile[];
}

export interface AuthMeResponse {
  role: 'parent' | 'child';
  parent?: ParentPublic;
  child?: ChildPublicProfile;
}

export interface ParentCreateChildRequest {
  name: string;
  pin?: string;
  avatar?: string;
  grade?: string;
}

export interface ParentUpdateChildRequest {
  disabledSkills?: Skill[];
  animationSpeed?: AnimationSpeed;
  reasoningSettings?: ReasoningSettings;
  name?: string;
  pin?: string;
  avatar?: string;
  grade?: string;
}

export interface StartSessionRequest {
  playerId?: string;
  date?: string;
  arrowsAllowed?: number;
}

export interface StartSessionResponse {
  session: DailySession;
}

export interface PostAttemptsRequest {
  playerId: string;
  attempt?: Attempt;
  attempts?: Attempt[];
}

export interface PostAttemptsResponse {
  success: boolean;
  accepted: number;
  /** Batch attempts the server already had (idempotent retries). */
  duplicates?: number;
  /** Batch attempts the server refused for good, by index into the request. */
  rejected?: { index: number; code: string }[];
  session?: DailySession;
  remainingArrows?: number;
  error?: string;
}

export interface TodaySessionResponse {
  session: DailySession | null;
}

export interface ProgressResponse {
  profile: SkillProfile;
  stats: AttemptSummaryStats;
  currentSession: DailySession | null;
}

export interface RecommendationsResponse {
  recommendation: PracticeRecommendation;
}

export interface ErrorResponse {
  error: string;
  message: string;
  details?: unknown;
}

export type {
  StoredMissionAttempt,
  MissionSaveRequest,
  MissionSaveResponse,
  MissionAttemptPage,
} from '@math-archer/learning-engine';
