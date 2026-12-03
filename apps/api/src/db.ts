import type {
  Attempt,
  SkillProfile,
  DailySession,
  AttemptSummaryStats,
  Skill,
  AnimationSpeed,
  MasteryLevel,
  Operation,
  HintLevel,
  WorldProgressionState,
  WorldAreaId,
  PlayerRewardsState,
  EquippedCosmetics,
  ReasoningSettings,
} from '@math-archer/learning-engine';
import {
  createEmptyProfile,
  defaultReasoningSettings,
  recordAttempt,
  computeAttemptStats,
  generatePracticeRecommendation,
  computeUnlockedAreas,
  calculateLevel,
  getLevelTitle,
  getDefaultTomorrowReward,
  DEFAULT_EQUIPPED,
  type PracticeRecommendation,
} from '@math-archer/learning-engine';
import type { ParentRecord, ParentPublic, ChildProfileRecord, ChildPublicProfile } from './types';
import { hashPassword, verifyPassword } from './auth';

/** Failed PIN verifications allowed before the PIN locks. */
export const PIN_MAX_FAILURES = 5;
/** How long PIN verification stays locked after too many failures. */
export const PIN_LOCK_MS = 5 * 60 * 1000;

export function parentHasPin(parent: ParentRecord): boolean {
  return Boolean(parent.parent_pin_hash || parent.parent_pin);
}

export interface PinAttemptResult {
  valid: boolean;
  locked: boolean;
}

/**
 * Verify a parent PIN attempt with throttling.
 *
 * Hashed records verify against the PBKDF2 hash. Legacy plaintext records
 * verify once against the stored PIN and are immediately migrated to a
 * hash (plaintext nulled), so existing family devices are never locked
 * out by the upgrade. Failures increment a counter; reaching
 * PIN_MAX_FAILURES locks verification for PIN_LOCK_MS. While locked,
 * attempts are rejected without comparing. Success resets the counter.
 */
export async function attemptParentPin(
  db: D1Database,
  parent: ParentRecord,
  pin: string,
  now: number = Date.now()
): Promise<PinAttemptResult> {
  if (parent.pin_locked_until && parent.pin_locked_until > now) {
    return { valid: false, locked: true };
  }

  let valid = false;
  let migrated = false;
  if (parent.parent_pin_hash && parent.parent_pin_salt) {
    valid = await verifyPassword(pin, parent.parent_pin_hash, parent.parent_pin_salt);
  } else if (parent.parent_pin) {
    valid = pin === parent.parent_pin;
    migrated = valid;
  }

  const nowIso = new Date(now).toISOString();

  if (valid) {
    if (migrated) {
      const { hash, salt } = await hashPassword(pin);
      await db
        .prepare(
          `UPDATE parents
           SET parent_pin_hash = ?, parent_pin_salt = ?, parent_pin = NULL,
               pin_fail_count = 0, pin_locked_until = NULL, updated_at = ?
           WHERE id = ?`
        )
        .bind(hash, salt, nowIso, parent.id)
        .run();
    } else if ((parent.pin_fail_count ?? 0) > 0 || parent.pin_locked_until) {
      await db
        .prepare(
          `UPDATE parents SET pin_fail_count = 0, pin_locked_until = NULL, updated_at = ? WHERE id = ?`
        )
        .bind(nowIso, parent.id)
        .run();
    }
    return { valid: true, locked: false };
  }

  const failCount = (parent.pin_fail_count ?? 0) + 1;
  if (failCount >= PIN_MAX_FAILURES) {
    await db
      .prepare(
        `UPDATE parents SET pin_fail_count = 0, pin_locked_until = ?, updated_at = ? WHERE id = ?`
      )
      .bind(now + PIN_LOCK_MS, nowIso, parent.id)
      .run();
    return { valid: false, locked: true };
  }

  await db
    .prepare(`UPDATE parents SET pin_fail_count = ?, updated_at = ? WHERE id = ?`)
    .bind(failCount, nowIso, parent.id)
    .run();
  return { valid: false, locked: false };
}

export class DailyLimitError extends Error {
  constructor(message = 'Daily limit of 50 arrows reached for this calendar day') {
    super(message);
    this.name = 'DailyLimitError';
  }
}

export async function ensurePlayer(
  db: D1Database,
  playerId: string,
  name = 'Player'
): Promise<void> {
  const now = new Date().toISOString();
  await db
    .prepare(`INSERT OR IGNORE INTO players (id, name, created_at, updated_at) VALUES (?, ?, ?, ?)`)
    .bind(playerId, name, now, now)
    .run();
}

export async function getOrCreateSession(
  db: D1Database,
  playerId: string,
  date: string,
  arrowsAllowed = 50
): Promise<DailySession> {
  await ensurePlayer(db, playerId);

  const existing = await db
    .prepare(`SELECT * FROM sessions WHERE player_id = ? AND date = ?`)
    .bind(playerId, date)
    .first<{
      id: string;
      player_id: string;
      date: string;
      arrows_allowed: number;
      arrows_used: number;
      hits: number;
      status: 'in_progress' | 'completed';
      started_at: string;
      completed_at: string | null;
    }>();

  if (existing) {
    return {
      id: existing.id,
      playerId: existing.player_id,
      date: existing.date,
      arrowsAllowed: existing.arrows_allowed,
      arrowsUsed: existing.arrows_used,
      hits: existing.hits,
      status: existing.status,
      startedAt: existing.started_at,
      completedAt: existing.completed_at ?? undefined,
    };
  }

  const newId = `session_${playerId}_${date}_${Date.now()}`;
  const now = new Date().toISOString();

  await db
    .prepare(
      `INSERT INTO sessions (id, player_id, date, arrows_allowed, arrows_used, hits, status, started_at)
       VALUES (?, ?, ?, ?, 0, 0, 'in_progress', ?)`
    )
    .bind(newId, playerId, date, arrowsAllowed, now)
    .run();

  return {
    id: newId,
    playerId,
    date,
    arrowsAllowed,
    arrowsUsed: 0,
    hits: 0,
    status: 'in_progress',
    startedAt: now,
  };
}

export async function getTodaySessionFromDb(
  db: D1Database,
  playerId: string,
  date: string
): Promise<DailySession | null> {
  const row = await db
    .prepare(`SELECT * FROM sessions WHERE player_id = ? AND date = ?`)
    .bind(playerId, date)
    .first<{
      id: string;
      player_id: string;
      date: string;
      arrows_allowed: number;
      arrows_used: number;
      hits: number;
      status: 'in_progress' | 'completed';
      started_at: string;
      completed_at: string | null;
    }>();

  if (!row) return null;

  return {
    id: row.id,
    playerId: row.player_id,
    date: row.date,
    arrowsAllowed: row.arrows_allowed,
    arrowsUsed: row.arrows_used,
    hits: row.hits,
    status: row.status,
    startedAt: row.started_at,
    completedAt: row.completed_at ?? undefined,
  };
}

export async function getAllSessionsForPlayer(
  db: D1Database,
  playerId: string
): Promise<DailySession[]> {
  const rows = await db
    .prepare(`SELECT * FROM sessions WHERE player_id = ? ORDER BY date ASC`)
    .bind(playerId)
    .all<{
      id: string;
      player_id: string;
      date: string;
      arrows_allowed: number;
      arrows_used: number;
      hits: number;
      status: 'in_progress' | 'completed';
      started_at: string;
      completed_at: string | null;
    }>();

  if (!rows.results) return [];

  return rows.results.map((row) => ({
    id: row.id,
    playerId: row.player_id,
    date: row.date,
    arrowsAllowed: row.arrows_allowed,
    arrowsUsed: row.arrows_used,
    hits: row.hits,
    status: row.status,
    startedAt: row.started_at,
    completedAt: row.completed_at ?? undefined,
  }));
}

/**
 * Spend one daily arrow for a completed Adventure reasoning mission. Callers invoke this only on
 * the transition to completed, so a mission is charged once. Never exceeds the daily allowance.
 */
export async function chargeMissionArrowInDb(
  db: D1Database,
  playerId: string,
  date: string,
  hit: boolean
): Promise<void> {
  const session = await getOrCreateSession(db, playerId, date);
  await db
    .prepare(
      `UPDATE sessions
       SET arrows_used = MIN(arrows_used + 1, arrows_allowed),
           hits = hits + ?,
           status = CASE WHEN arrows_used + 1 >= arrows_allowed THEN 'completed' ELSE status END,
           completed_at = CASE WHEN arrows_used + 1 >= arrows_allowed
             THEN COALESCE(completed_at, ?) ELSE completed_at END
       WHERE id = ? AND arrows_used < arrows_allowed`
    )
    .bind(hit ? 1 : 0, new Date().toISOString(), session.id)
    .run();
}

export async function countDailyAdventureAttempts(
  db: D1Database,
  playerId: string,
  date: string
): Promise<number> {
  // Count by matching date prefix of timestamp or session date
  const row = await db
    .prepare(
      `SELECT COUNT(*) as count FROM attempts
       WHERE player_id = ? AND substr(timestamp, 1, 10) = ? AND mode = 'adventure'`
    )
    .bind(playerId, date)
    .first<{ count: number }>();

  return row ? Number(row.count) : 0;
}

export async function loadSkillProfileFromDb(
  db: D1Database,
  playerId: string
): Promise<SkillProfile> {
  const profile = createEmptyProfile(playerId);

  const skillRows = await db
    .prepare(`SELECT * FROM skill_progress WHERE player_id = ?`)
    .bind(playerId)
    .all<{
      skill: Skill;
      attempts: number;
      correct: number;
      accuracy: number;
      recent_accuracy: number;
      recent_results: string;
      average_response_time_ms: number;
      total_response_time_ms: number;
      hints_used: number;
      hint_rate: number;
      score: number;
      mastery_level: MasteryLevel;
      updated_at: string;
    }>();

  if (skillRows.results) {
    for (const row of skillRows.results) {
      let recentResults: boolean[] = [];
      try {
        recentResults = JSON.parse(row.recent_results);
      } catch {
        recentResults = [];
      }

      profile.skills[row.skill] = {
        playerId,
        skill: row.skill,
        attempts: row.attempts,
        correct: row.correct,
        accuracy: row.accuracy,
        recentAccuracy: row.recent_accuracy,
        recentResults,
        averageResponseTimeMs: row.average_response_time_ms,
        totalResponseTimeMs: row.total_response_time_ms,
        hintsUsed: row.hints_used,
        hintRate: row.hint_rate,
        score: row.score,
        masteryLevel: row.mastery_level,
        updatedAt: row.updated_at,
      };
    }
  }

  return profile;
}

export async function saveSkillProgressToDb(
  db: D1Database,
  playerId: string,
  skill: Skill,
  progress: SkillProfile['skills'][Skill]
): Promise<void> {
  await db
    .prepare(
      `INSERT INTO skill_progress (
        player_id, skill, attempts, correct, accuracy, recent_accuracy,
        recent_results, average_response_time_ms, total_response_time_ms,
        hints_used, hint_rate, score, mastery_level, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(player_id, skill) DO UPDATE SET
        attempts = excluded.attempts,
        correct = excluded.correct,
        accuracy = excluded.accuracy,
        recent_accuracy = excluded.recent_accuracy,
        recent_results = excluded.recent_results,
        average_response_time_ms = excluded.average_response_time_ms,
        total_response_time_ms = excluded.total_response_time_ms,
        hints_used = excluded.hints_used,
        hint_rate = excluded.hint_rate,
        score = excluded.score,
        mastery_level = excluded.mastery_level,
        updated_at = excluded.updated_at`
    )
    .bind(
      playerId,
      skill,
      progress.attempts,
      progress.correct,
      progress.accuracy,
      progress.recentAccuracy,
      JSON.stringify(progress.recentResults),
      progress.averageResponseTimeMs,
      progress.totalResponseTimeMs,
      progress.hintsUsed,
      progress.hintRate,
      progress.score,
      progress.masteryLevel,
      progress.updatedAt
    )
    .run();
}

export async function recordAttemptInDb(
  db: D1Database,
  playerId: string,
  attempt: Attempt
): Promise<{ session: DailySession; remainingArrows: number; duplicate?: boolean }> {
  await ensurePlayer(db, playerId);

  const date = attempt.timestamp.slice(0, 10);
  const session = await getOrCreateSession(db, playerId, date);

  // Idempotency: a retried sync must not insert (or count against the daily limit) twice
  const existing = await db
    .prepare(
      `SELECT 1 AS found FROM attempts WHERE player_id = ? AND question_id = ? AND timestamp = ?`
    )
    .bind(playerId, attempt.questionId, attempt.timestamp)
    .first();
  if (existing) {
    return {
      session,
      remainingArrows: Math.max(0, session.arrowsAllowed - session.arrowsUsed),
      duplicate: true,
    };
  }

  // Task 6.3: Server-side daily limit enforcement for adventure mode
  const mode = attempt.mode ?? 'adventure';
  if (mode === 'adventure') {
    const dailyCount = await countDailyAdventureAttempts(db, playerId, date);
    if (dailyCount >= session.arrowsAllowed || session.arrowsUsed >= session.arrowsAllowed) {
      throw new DailyLimitError(
        `Daily limit of ${session.arrowsAllowed} arrows reached for player ${playerId} on ${date}`
      );
    }
  }

  // Generate an attempt id if not present
  const attemptId = `att_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;

  // Insert attempt
  await db
    .prepare(
      `INSERT INTO attempts (
        id, session_id, player_id, question_id, operation, left, right,
        answer, selected_answer, correct, response_time_ms, skill,
        hint_used, hint_level, category, mode, timestamp
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .bind(
      attemptId,
      session.id,
      playerId,
      attempt.questionId,
      attempt.operation,
      attempt.left,
      attempt.right,
      attempt.answer,
      attempt.selectedAnswer,
      attempt.correct ? 1 : 0,
      attempt.responseTimeMs,
      attempt.skill,
      attempt.hintUsed ? 1 : 0,
      attempt.hintLevel ?? null,
      attempt.category ?? null,
      mode,
      attempt.timestamp
    )
    .run();

  // Update session
  let updatedSession = session;
  if (mode === 'adventure') {
    const newArrowsUsed = session.arrowsUsed + 1;
    const newHits = session.hits + (attempt.correct ? 1 : 0);
    const isCompleted = newArrowsUsed >= session.arrowsAllowed;
    const now = new Date().toISOString();

    await db
      .prepare(
        `UPDATE sessions
         SET arrows_used = ?, hits = ?, status = ?, completed_at = ?
         WHERE id = ?`
      )
      .bind(
        newArrowsUsed,
        newHits,
        isCompleted ? 'completed' : 'in_progress',
        isCompleted ? now : null,
        session.id
      )
      .run();

    updatedSession = {
      ...session,
      arrowsUsed: newArrowsUsed,
      hits: newHits,
      status: isCompleted ? 'completed' : 'in_progress',
      completedAt: isCompleted ? now : session.completedAt,
    };
  }

  // Update skill progress via learning-engine recordAttempt logic
  const profile = await loadSkillProfileFromDb(db, playerId);
  const updatedProfile = recordAttempt(profile, attempt);
  await saveSkillProgressToDb(db, playerId, attempt.skill, updatedProfile.skills[attempt.skill]);

  const remainingArrows = Math.max(0, updatedSession.arrowsAllowed - updatedSession.arrowsUsed);

  return {
    session: updatedSession,
    remainingArrows,
  };
}

export async function getAllAttemptsForPlayer(
  db: D1Database,
  playerId: string
): Promise<Attempt[]> {
  const rows = await db
    .prepare(`SELECT * FROM attempts WHERE player_id = ? ORDER BY timestamp ASC`)
    .bind(playerId)
    .all<{
      id: string;
      session_id: string | null;
      player_id: string;
      question_id: string;
      operation: Operation;
      left: number;
      right: number;
      answer: number;
      selected_answer: number;
      correct: number;
      response_time_ms: number;
      skill: Skill;
      hint_used: number;
      hint_level: string | null;
      category: string | null;
      mode: 'adventure' | 'training' | 'challenge';
      timestamp: string;
    }>();

  if (!rows.results) return [];

  return rows.results.map((r) => ({
    questionId: r.question_id,
    operation: r.operation,
    left: r.left,
    right: r.right,
    answer: r.answer,
    selectedAnswer: r.selected_answer,
    correct: Boolean(r.correct),
    responseTimeMs: r.response_time_ms,
    skill: r.skill,
    hintUsed: Boolean(r.hint_used),
    hintLevel: (r.hint_level as HintLevel | null) ?? undefined,
    category: r.category ?? undefined,
    mode: r.mode,
    timestamp: r.timestamp,
    playerId: r.player_id,
    sessionId: r.session_id ?? undefined,
  }));
}

export async function loadWorldProgressionFromDb(
  db: D1Database,
  playerId: string
): Promise<WorldProgressionState | null> {
  const row = await db
    .prepare(`SELECT * FROM player_world_progression WHERE player_id = ?`)
    .bind(playerId)
    .first<{
      player_id: string;
      active_area_id: string;
      completed_sessions_count: number;
      unlocked_area_ids: string;
      updated_at: string;
    }>();

  if (!row) return null;

  let unlockedAreaIds: WorldAreaId[] = ['castle'];
  try {
    const parsed = JSON.parse(row.unlocked_area_ids);
    if (Array.isArray(parsed) && parsed.length > 0) {
      unlockedAreaIds = parsed as WorldAreaId[];
    }
  } catch {
    unlockedAreaIds = ['castle'];
  }

  const lastUnlockedAreaId = unlockedAreaIds[unlockedAreaIds.length - 1] ?? 'castle';

  return {
    playerId: row.player_id,
    activeAreaId: row.active_area_id as WorldAreaId,
    completedSessionsCount: row.completed_sessions_count,
    unlockedAreaIds,
    lastUnlockedAreaId,
    updatedAt: row.updated_at,
  };
}

export async function saveWorldProgressionToDb(
  db: D1Database,
  playerId: string,
  progression: Partial<WorldProgressionState>
): Promise<WorldProgressionState> {
  await ensurePlayer(db, playerId);

  const existing = await loadWorldProgressionFromDb(db, playerId);
  const completedSessionsCount =
    progression.completedSessionsCount ?? existing?.completedSessionsCount ?? 0;
  const unlockedAreaIds =
    progression.unlockedAreaIds ??
    existing?.unlockedAreaIds ??
    computeUnlockedAreas(completedSessionsCount);
  const activeAreaId = (progression.activeAreaId ??
    existing?.activeAreaId ??
    'castle') as WorldAreaId;
  const lastUnlockedAreaId = unlockedAreaIds[unlockedAreaIds.length - 1] ?? 'castle';
  const now = progression.updatedAt ?? new Date().toISOString();

  await db
    .prepare(
      `INSERT INTO player_world_progression (player_id, active_area_id, completed_sessions_count, unlocked_area_ids, updated_at)
       VALUES (?, ?, ?, ?, ?)
       ON CONFLICT(player_id) DO UPDATE SET
         active_area_id = excluded.active_area_id,
         completed_sessions_count = excluded.completed_sessions_count,
         unlocked_area_ids = excluded.unlocked_area_ids,
         updated_at = excluded.updated_at`
    )
    .bind(playerId, activeAreaId, completedSessionsCount, JSON.stringify(unlockedAreaIds), now)
    .run();

  return {
    playerId,
    activeAreaId,
    completedSessionsCount,
    unlockedAreaIds,
    lastUnlockedAreaId,
    updatedAt: now,
  };
}

export async function loadPlayerRewardsFromDb(
  db: D1Database,
  playerId: string
): Promise<PlayerRewardsState | null> {
  const row = await db
    .prepare(`SELECT * FROM player_rewards WHERE player_id = ?`)
    .bind(playerId)
    .first<{
      player_id: string;
      total_xp: number;
      level: number;
      current_streak: number;
      best_streak: number;
      last_active_date: string | null;
      unlocked_cosmetic_ids: string;
      equipped_cosmetics: string;
      unlocked_achievement_ids: string;
      achievement_progress: string;
      updated_at: string;
    }>();

  if (!row) return null;

  const totalXp = Number(row.total_xp) || 0;
  const levelInfo = calculateLevel(totalXp);

  let unlockedCosmetics: string[] = [];
  try {
    const parsed = JSON.parse(row.unlocked_cosmetic_ids);
    if (Array.isArray(parsed)) unlockedCosmetics = parsed;
  } catch {
    unlockedCosmetics = [];
  }

  let equippedCosmetics: EquippedCosmetics = DEFAULT_EQUIPPED;
  try {
    const parsed = JSON.parse(row.equipped_cosmetics);
    if (parsed && typeof parsed === 'object') {
      equippedCosmetics = { ...DEFAULT_EQUIPPED, ...parsed };
    }
  } catch {
    equippedCosmetics = DEFAULT_EQUIPPED;
  }

  let unlockedAchievements: string[] = [];
  try {
    const parsed = JSON.parse(row.unlocked_achievement_ids);
    if (Array.isArray(parsed)) unlockedAchievements = parsed;
  } catch {
    unlockedAchievements = [];
  }

  let achievementProgress: Record<string, number> = {};
  try {
    const parsed = JSON.parse(row.achievement_progress);
    if (parsed && typeof parsed === 'object') achievementProgress = parsed;
  } catch {
    achievementProgress = {};
  }

  const currentStreak = Number(row.current_streak) || 0;
  const bestStreak = Number(row.best_streak) || 0;

  return {
    playerId,
    totalXp,
    level: levelInfo.level,
    currentLevelXp: levelInfo.currentLevelXp,
    nextLevelXp: levelInfo.nextLevelXp,
    levelProgressPct: levelInfo.levelProgressPct,
    levelTitle: getLevelTitle(levelInfo.level, equippedCosmetics.character),
    currentStreak,
    bestStreak,
    lastActiveDate: row.last_active_date,
    unlockedCosmeticIds: unlockedCosmetics,
    equippedCosmetics,
    unlockedAchievementIds: unlockedAchievements,
    achievementProgress,
    tomorrowReward: getDefaultTomorrowReward(currentStreak),
    updatedAt: row.updated_at,
  };
}

export async function savePlayerRewardsToDb(
  db: D1Database,
  playerId: string,
  rewards: Partial<PlayerRewardsState>
): Promise<PlayerRewardsState> {
  await ensurePlayer(db, playerId);

  const existing = await loadPlayerRewardsFromDb(db, playerId);
  const totalXp = Math.max(0, rewards.totalXp ?? existing?.totalXp ?? 0);
  const levelInfo = calculateLevel(totalXp);
  const currentStreak = rewards.currentStreak ?? existing?.currentStreak ?? 0;
  const bestStreak = Math.max(rewards.bestStreak ?? existing?.bestStreak ?? 0, currentStreak);
  const lastActiveDate =
    rewards.lastActiveDate !== undefined
      ? rewards.lastActiveDate
      : (existing?.lastActiveDate ?? null);

  const unlockedCosmetics = Array.from(
    new Set([...(existing?.unlockedCosmeticIds ?? []), ...(rewards.unlockedCosmeticIds ?? [])])
  );
  const equippedCosmetics: EquippedCosmetics = {
    ...(existing?.equippedCosmetics ?? DEFAULT_EQUIPPED),
    ...(rewards.equippedCosmetics ?? {}),
  };
  const unlockedAchievements = Array.from(
    new Set([
      ...(existing?.unlockedAchievementIds ?? []),
      ...(rewards.unlockedAchievementIds ?? []),
    ])
  );
  const achievementProgress = {
    ...(existing?.achievementProgress ?? {}),
    ...(rewards.achievementProgress ?? {}),
  };
  const now = new Date().toISOString();

  await db
    .prepare(
      `INSERT INTO player_rewards (
        player_id, total_xp, level, current_streak, best_streak, last_active_date,
        unlocked_cosmetic_ids, equipped_cosmetics, unlocked_achievement_ids,
        achievement_progress, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(player_id) DO UPDATE SET
        total_xp = excluded.total_xp,
        level = excluded.level,
        current_streak = excluded.current_streak,
        best_streak = excluded.best_streak,
        last_active_date = excluded.last_active_date,
        unlocked_cosmetic_ids = excluded.unlocked_cosmetic_ids,
        equipped_cosmetics = excluded.equipped_cosmetics,
        unlocked_achievement_ids = excluded.unlocked_achievement_ids,
        achievement_progress = excluded.achievement_progress,
        updated_at = excluded.updated_at`
    )
    .bind(
      playerId,
      totalXp,
      levelInfo.level,
      currentStreak,
      bestStreak,
      lastActiveDate,
      JSON.stringify(unlockedCosmetics),
      JSON.stringify(equippedCosmetics),
      JSON.stringify(unlockedAchievements),
      JSON.stringify(achievementProgress),
      now
    )
    .run();

  return {
    playerId,
    totalXp,
    level: levelInfo.level,
    currentLevelXp: levelInfo.currentLevelXp,
    nextLevelXp: levelInfo.nextLevelXp,
    levelProgressPct: levelInfo.levelProgressPct,
    levelTitle: levelInfo.title,
    currentStreak,
    bestStreak,
    lastActiveDate,
    unlockedCosmeticIds: unlockedCosmetics,
    equippedCosmetics,
    unlockedAchievementIds: unlockedAchievements,
    achievementProgress,
    tomorrowReward: getDefaultTomorrowReward(currentStreak),
  };
}

export async function getPlayerProgressFromDb(
  db: D1Database,
  playerId: string,
  date?: string
): Promise<{
  profile: SkillProfile;
  stats: AttemptSummaryStats;
  currentSession: DailySession | null;
  sessions: DailySession[];
  attempts: Attempt[];
  worldProgression: WorldProgressionState | null;
  rewards: PlayerRewardsState | null;
}> {
  const targetDate = date ?? new Date().toISOString().slice(0, 10);
  const profile = await loadSkillProfileFromDb(db, playerId);
  const attempts = await getAllAttemptsForPlayer(db, playerId);
  const stats = computeAttemptStats(attempts);
  const currentSession = await getTodaySessionFromDb(db, playerId, targetDate);
  const sessions = await getAllSessionsForPlayer(db, playerId);
  const worldProgression = await loadWorldProgressionFromDb(db, playerId);
  const rewards = await loadPlayerRewardsFromDb(db, playerId);

  return {
    profile,
    stats,
    currentSession,
    sessions,
    attempts,
    worldProgression,
    rewards,
  };
}

export async function getPlayerRecommendationsFromDb(
  db: D1Database,
  playerId: string
): Promise<PracticeRecommendation> {
  const profile = await loadSkillProfileFromDb(db, playerId);
  const attempts = await getAllAttemptsForPlayer(db, playerId);

  return generatePracticeRecommendation(profile, attempts);
}

export async function createParent(
  db: D1Database,
  data: {
    id?: string;
    email: string;
    passwordHash: string;
    salt: string;
    name: string;
    parentPin?: string;
  }
): Promise<ParentPublic> {
  const id = data.id || `parent_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const now = new Date().toISOString();
  const pinHash = data.parentPin?.trim() ? await hashPassword(data.parentPin.trim()) : null;

  await db
    .prepare(
      `INSERT INTO parents (id, email, password_hash, salt, name, parent_pin, parent_pin_hash, parent_pin_salt, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .bind(
      id,
      data.email.toLowerCase().trim(),
      data.passwordHash,
      data.salt,
      data.name.trim(),
      null,
      pinHash?.hash ?? null,
      pinHash?.salt ?? null,
      now,
      now
    )
    .run();

  return {
    id,
    email: data.email.toLowerCase().trim(),
    name: data.name.trim(),
    hasPin: Boolean(pinHash),
  };
}

export async function getParentByEmail(
  db: D1Database,
  email: string
): Promise<ParentRecord | null> {
  return await db
    .prepare(`SELECT * FROM parents WHERE lower(email) = lower(?)`)
    .bind(email.trim())
    .first<ParentRecord>();
}

export async function getParentById(db: D1Database, id: string): Promise<ParentRecord | null> {
  return await db.prepare(`SELECT * FROM parents WHERE id = ?`).bind(id).first<ParentRecord>();
}

export async function updateParentPin(
  db: D1Database,
  parentId: string,
  newPin: string
): Promise<ParentRecord | null> {
  const now = new Date().toISOString();
  const { hash, salt } = await hashPassword(newPin.trim());
  await db
    .prepare(
      `UPDATE parents
       SET parent_pin_hash = ?, parent_pin_salt = ?, parent_pin = NULL,
           pin_fail_count = 0, pin_locked_until = NULL, updated_at = ?
       WHERE id = ?`
    )
    .bind(hash, salt, now, parentId)
    .run();
  return getParentById(db, parentId);
}

export async function createChildProfile(
  db: D1Database,
  parentId: string,
  data: {
    id?: string;
    name: string;
    pin?: string;
    avatar?: string;
    grade?: string;
  }
): Promise<ChildPublicProfile> {
  const id = data.id || `child_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const now = new Date().toISOString();
  const avatar = data.avatar || 'archer-1';
  const grade = data.grade || '1st Grade';
  const pin = data.pin?.trim() || null;

  await db
    .prepare(
      `INSERT INTO players (id, name, parent_id, pin, avatar, grade, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .bind(id, data.name.trim(), parentId, pin, avatar, grade, now, now)
    .run();

  return {
    id,
    name: data.name.trim(),
    avatar,
    grade,
    parentId,
    reasoningSettings: defaultReasoningSettings(),
    hasPin: Boolean(pin),
  };
}

export async function getChildrenForParent(
  db: D1Database,
  _parentId?: string
): Promise<ChildPublicProfile[]> {
  // In Math Archer, there is only one parent role; all child profiles belong to the parent.
  const rows = await db
    .prepare(
      `SELECT id, name, avatar, grade, pin, parent_id, disabled_skills, animation_speed, reasoning_settings FROM players ORDER BY created_at ASC`
    )
    .all<{
      id: string;
      name: string;
      avatar: string;
      grade: string;
      pin: string | null;
      parent_id: string | null;
      disabled_skills: string;
      animation_speed: AnimationSpeed;
      reasoning_settings: string;
    }>();

  if (!rows.results) return [];

  return rows.results.map((r) => ({
    id: r.id,
    name: r.name,
    avatar: r.avatar || 'archer-1',
    grade: r.grade || '1st Grade',
    disabledSkills: JSON.parse(r.disabled_skills || '[]'),
    animationSpeed: r.animation_speed || 'fast',
    reasoningSettings: JSON.parse(r.reasoning_settings),
    parentId: r.parent_id ?? undefined,
    hasPin: Boolean(r.pin && r.pin.trim()),
  }));
}

export async function getChildProfile(
  db: D1Database,
  childId: string
): Promise<ChildProfileRecord | null> {
  return await db
    .prepare(`SELECT * FROM players WHERE id = ?`)
    .bind(childId)
    .first<ChildProfileRecord>();
}

export async function getAllPublicChildProfiles(db: D1Database): Promise<ChildPublicProfile[]> {
  const rows = await db
    .prepare(
      `SELECT id, name, avatar, grade, pin, parent_id, disabled_skills, animation_speed, reasoning_settings FROM players ORDER BY name ASC`
    )
    .all<{
      id: string;
      name: string;
      avatar: string;
      grade: string;
      pin: string | null;
      parent_id: string | null;
      disabled_skills: string;
      animation_speed: AnimationSpeed;
      reasoning_settings: string;
    }>();

  if (!rows.results) return [];

  return rows.results.map((r) => ({
    id: r.id,
    name: r.name,
    avatar: r.avatar || 'archer-1',
    grade: r.grade || '1st Grade',
    disabledSkills: JSON.parse(r.disabled_skills || '[]'),
    animationSpeed: r.animation_speed || 'fast',
    reasoningSettings: JSON.parse(r.reasoning_settings),
    parentId: r.parent_id ?? undefined,
    hasPin: Boolean(r.pin && r.pin.trim()),
  }));
}

export async function verifyChildBelongsToParent(
  db: D1Database,
  childId: string,
  _parentId?: string
): Promise<boolean> {
  // In Math Archer, there is only one parent role. Verify that the child exists.
  const row = await db
    .prepare(`SELECT id FROM players WHERE id = ?`)
    .bind(childId)
    .first<{ id: string }>();

  return Boolean(row);
}

export async function updateChildProfile(
  db: D1Database,
  childId: string,
  _parentId?: string,
  updates: {
    name?: string;
    pin?: string;
    avatar?: string;
    grade?: string;
    disabledSkills?: Skill[];
    animationSpeed?: AnimationSpeed;
    reasoningSettings?: ReasoningSettings;
  } = {}
): Promise<ChildPublicProfile | null> {
  const current = await getChildProfile(db, childId);
  if (!current) return null;

  const name = updates.name !== undefined ? updates.name.trim() : current.name;
  const pin = updates.pin !== undefined ? updates.pin.trim() || null : current.pin;
  const avatar = updates.avatar !== undefined ? updates.avatar : current.avatar;
  const grade = updates.grade !== undefined ? updates.grade : current.grade;
  const disabledSkills = updates.disabledSkills ?? JSON.parse(current.disabled_skills || '[]');
  const animationSpeed = updates.animationSpeed ?? current.animation_speed ?? 'fast';
  const reasoningSettings =
    updates.reasoningSettings ??
    JSON.parse(current.reasoning_settings || JSON.stringify(defaultReasoningSettings()));
  const now = new Date().toISOString();

  await db
    .prepare(
      `UPDATE players
       SET name = ?, pin = ?, avatar = ?, grade = ?, disabled_skills = ?, animation_speed = ?, reasoning_settings = ?, updated_at = ?
       WHERE id = ?`
    )
    .bind(
      name,
      pin,
      avatar,
      grade,
      JSON.stringify(disabledSkills),
      animationSpeed,
      JSON.stringify(reasoningSettings),
      now,
      childId
    )
    .run();

  return {
    id: childId,
    name,
    avatar,
    grade,
    disabledSkills,
    animationSpeed,
    reasoningSettings,
    parentId: current.parent_id ?? undefined,
    hasPin: Boolean(pin),
  };
}

export async function deleteChildProfile(
  db: D1Database,
  childId: string,
  _parentId?: string
): Promise<boolean> {
  const current = await getChildProfile(db, childId);
  if (!current) return false;

  // Cascade deletion across attempts, sessions, skill progress, and player
  await db.prepare(`DELETE FROM mission_attempts WHERE player_id = ?`).bind(childId).run();
  await db.prepare(`DELETE FROM attempts WHERE player_id = ?`).bind(childId).run();
  await db.prepare(`DELETE FROM sessions WHERE player_id = ?`).bind(childId).run();
  await db.prepare(`DELETE FROM skill_progress WHERE player_id = ?`).bind(childId).run();
  await db.prepare(`DELETE FROM players WHERE id = ?`).bind(childId).run();

  return true;
}
