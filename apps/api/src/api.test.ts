import { describe, it, expect, beforeEach } from 'vitest';
import worker from './index';
import {
  createTestD1Database,
  createTestChildToken,
  createTestParentToken,
  TEST_JWT_SECRET,
} from './test-utils';
import type { Env } from './types';
import type { Attempt, DailySession } from '@math-archer/learning-engine';

interface ApiTestResponse {
  session?: DailySession | null;
  recommendation?: {
    primarySkill: string;
    headline: string;
    dataTrace: unknown;
  };
  profile?: {
    skills: Record<string, { attempts: number; correct: number }>;
  };
  stats?: {
    totalAttempts: number;
    accuracy: number;
  };
  currentSession?: {
    arrowsUsed: number;
  } | null;
  success?: boolean;
  valid?: boolean;
  locked?: boolean;
  accepted?: number;
  remainingArrows?: number;
  error?: string;
  message?: string;
  token?: string;
  parent?: {
    id: string;
    email: string;
    name: string;
    hasPin: boolean;
  };
  child?: {
    id: string;
    name: string;
    avatar: string;
    grade: string;
    parentId?: string;
    hasPin: boolean;
  };
  children?: Array<{
    id: string;
    name: string;
    avatar: string;
    grade: string;
    hasPin: boolean;
  }>;
}

async function childAuth(
  childId = 'player-local',
  name = 'Alex',
  parentId = 'parent_default'
): Promise<Record<string, string>> {
  const token = await createTestChildToken(childId, name, parentId);
  return { Authorization: `Bearer ${token}` };
}

async function parentAuth(
  parentId = 'parent_default',
  email = 'parent@math-archer.local',
  name = 'Demo Parent'
): Promise<Record<string, string>> {
  const token = await createTestParentToken(parentId, email, name);
  return { Authorization: `Bearer ${token}` };
}

describe('Math Archer API Test Suite', () => {
  let env: Env;

  beforeEach(() => {
    env = {
      DB: createTestD1Database(true),
      JWT_SECRET: TEST_JWT_SECRET,
    };
  });

  describe('Phase 6 — Cloud Backend (Worker API & D1)', () => {
    describe('Task 6.1 — D1 Schema & Migrations', () => {
      it('creates a clean database from migrations alone with required tables', async () => {
        const freshDb = createTestD1Database(false);

        const beforeTables = await freshDb
          .prepare(
            `SELECT name FROM sqlite_master WHERE type='table' AND name IN ('players', 'sessions', 'attempts', 'skill_progress', 'parents')`
          )
          .all<{ name: string }>();
        expect(beforeTables.results.length).toBe(0);

        const fs = await import('node:fs');
        const path = await import('node:path');
        const m1 = fs.readFileSync(
          path.resolve(__dirname, '../migrations/0001_initial_schema.sql'),
          'utf8'
        );
        const m2 = fs.readFileSync(
          path.resolve(__dirname, '../migrations/0002_auth_and_profiles.sql'),
          'utf8'
        );
        await freshDb.exec(m1);
        await freshDb.exec(m2);

        const afterTables = await freshDb
          .prepare(
            `SELECT name FROM sqlite_master WHERE type='table' AND name IN ('players', 'sessions', 'attempts', 'skill_progress', 'parents') ORDER BY name ASC`
          )
          .all<{ name: string }>();

        const tableNames = afterTables.results.map((t) => t.name);
        expect(tableNames).toContain('players');
        expect(tableNames).toContain('sessions');
        expect(tableNames).toContain('attempts');
        expect(tableNames).toContain('skill_progress');
        expect(tableNames).toContain('parents');
      });
    });

    describe('Task 6.2 — Worker API Endpoints', () => {
      describe('POST /api/sessions/start', () => {
        it('creates a new session with default parameters when authenticated as child', async () => {
          const req = new Request('https://api.math-archer.local/api/sessions/start', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              ...(await childAuth('player-local')),
            },
            body: JSON.stringify({}),
          });

          const res = await worker.fetch(req, env);
          expect(res.status).toBe(200);

          const data = (await res.json()) as ApiTestResponse;
          expect(data.session).toBeDefined();
          expect(data.session?.playerId).toBe('player-local');
          expect(data.session?.arrowsAllowed).toBe(50);
          expect(data.session?.arrowsUsed).toBe(0);
          expect(data.session?.status).toBe('in_progress');
        });

        it('creates a session with custom date for authenticated child', async () => {
          const req = new Request('https://api.math-archer.local/api/sessions/start', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              ...(await childAuth('child-archer-1')),
            },
            body: JSON.stringify({
              date: '2026-09-16',
              arrowsAllowed: 50,
            }),
          });

          const res = await worker.fetch(req, env);
          expect(res.status).toBe(200);

          const data = (await res.json()) as ApiTestResponse;
          expect(data.session?.playerId).toBe('child-archer-1');
          expect(data.session?.date).toBe('2026-09-16');
          expect(data.session?.arrowsAllowed).toBe(50);
        });

        it('returns the same existing session when called again for the same player and date', async () => {
          const auth = await childAuth('repeat-player');
          const payload = { date: '2026-09-16' };

          const res1 = await worker.fetch(
            new Request('https://api.math-archer.local/api/sessions/start', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json', ...auth },
              body: JSON.stringify(payload),
            }),
            env
          );
          const data1 = (await res1.json()) as ApiTestResponse;

          const res2 = await worker.fetch(
            new Request('https://api.math-archer.local/api/sessions/start', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json', ...auth },
              body: JSON.stringify(payload),
            }),
            env
          );
          const data2 = (await res2.json()) as ApiTestResponse;

          expect(data1.session?.id).toBe(data2.session?.id);
        });

        it('rejects invalid date formats', async () => {
          const req = new Request('https://api.math-archer.local/api/sessions/start', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              ...(await childAuth()),
            },
            body: JSON.stringify({ date: '16-09-2026' }),
          });

          const res = await worker.fetch(req, env);
          expect(res.status).toBe(400);

          const data = (await res.json()) as ApiTestResponse;
          expect(data.error).toBe('INVALID_DATE_FORMAT');
        });
      });

      describe('GET /api/sessions/today', () => {
        it('returns null when no session has been started for today', async () => {
          const req = new Request(
            'https://api.math-archer.local/api/sessions/today?date=2026-09-16',
            {
              headers: await childAuth('unstarted'),
            }
          );
          const res = await worker.fetch(req, env);
          expect(res.status).toBe(200);

          const data = (await res.json()) as ApiTestResponse;
          expect(data.session).toBeNull();
        });

        it('returns the existing session for the authenticated child and date', async () => {
          const auth = await childAuth('test-today');
          await worker.fetch(
            new Request('https://api.math-archer.local/api/sessions/start', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json', ...auth },
              body: JSON.stringify({ date: '2026-09-16' }),
            }),
            env
          );

          const req = new Request(
            'https://api.math-archer.local/api/sessions/today?date=2026-09-16',
            {
              headers: auth,
            }
          );
          const res = await worker.fetch(req, env);
          expect(res.status).toBe(200);

          const data = (await res.json()) as ApiTestResponse;
          expect(data.session).not.toBeNull();
          expect(data.session?.playerId).toBe('test-today');
          expect(data.session?.date).toBe('2026-09-16');
        });
      });

      describe('POST /api/attempts', () => {
        const sampleAttempt: Attempt = {
          questionId: 'q-1',
          operation: 'add',
          left: 8,
          right: 7,
          answer: 15,
          selectedAnswer: 15,
          correct: true,
          responseTimeMs: 2400,
          skill: 'cross_10_addition',
          hintUsed: false,
          mode: 'adventure',
          timestamp: '2026-09-16T10:00:00.000Z',
        };

        it('records an attempt, updates session arrows and hits, and returns remaining arrows', async () => {
          const req = new Request('https://api.math-archer.local/api/attempts', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              ...(await childAuth('player-test')),
            },
            body: JSON.stringify({
              attempt: sampleAttempt,
            }),
          });

          const res = await worker.fetch(req, env);
          expect(res.status).toBe(200);

          const data = (await res.json()) as ApiTestResponse;
          expect(data.success).toBe(true);
          expect(data.accepted).toBe(1);
          expect(data.session?.arrowsUsed).toBe(1);
          expect(data.session?.hits).toBe(1);
          expect(data.remainingArrows).toBe(49);
        });

        it('records a batch of attempts and updates session accordingly', async () => {
          const attempts: Attempt[] = [
            {
              ...sampleAttempt,
              questionId: 'batch-1',
              correct: true,
              timestamp: '2026-09-16T10:01:00.000Z',
            },
            {
              ...sampleAttempt,
              questionId: 'batch-2',
              correct: false,
              selectedAnswer: 14,
              timestamp: '2026-09-16T10:02:00.000Z',
            },
          ];

          const req = new Request('https://api.math-archer.local/api/attempts', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              ...(await childAuth('batch-player')),
            },
            body: JSON.stringify({
              attempts,
            }),
          });

          const res = await worker.fetch(req, env);
          expect(res.status).toBe(200);

          const data = (await res.json()) as ApiTestResponse;
          expect(data.success).toBe(true);
          expect(data.accepted).toBe(2);
          expect(data.session?.arrowsUsed).toBe(2);
          expect(data.session?.hits).toBe(1);
          expect(data.remainingArrows).toBe(48);
        });

        it('rejects parent requests with missing playerId', async () => {
          const req = new Request('https://api.math-archer.local/api/attempts', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              ...(await parentAuth()),
            },
            body: JSON.stringify({ attempt: sampleAttempt }),
          });

          const res = await worker.fetch(req, env);
          expect(res.status).toBe(400);

          const data = (await res.json()) as ApiTestResponse;
          expect(data.error).toBe('MISSING_PLAYER_ID');
        });

        it('rejects requests with malformed JSON', async () => {
          const req = new Request('https://api.math-archer.local/api/attempts', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              ...(await childAuth()),
            },
            body: '{ invalid json ',
          });

          const res = await worker.fetch(req, env);
          expect(res.status).toBe(400);

          const data = (await res.json()) as ApiTestResponse;
          expect(data.error).toBe('MALFORMED_JSON');
        });

        it('rejects attempt with invalid or missing fields', async () => {
          const invalidAttempt = { ...sampleAttempt, operation: 'multiplication' };

          const req = new Request('https://api.math-archer.local/api/attempts', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              ...(await childAuth('test-player')),
            },
            body: JSON.stringify({
              attempt: invalidAttempt,
            }),
          });

          const res = await worker.fetch(req, env);
          expect(res.status).toBe(400);

          const data = (await res.json()) as ApiTestResponse;
          expect(data.error).toBe('INVALID_ATTEMPT');
        });
      });

      describe('GET /api/progress', () => {
        it('returns progress profile, stats, and current session for authenticated child', async () => {
          const auth = await childAuth('progress-player');
          await worker.fetch(
            new Request('https://api.math-archer.local/api/attempts', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json', ...auth },
              body: JSON.stringify({
                attempt: {
                  questionId: 'prog-1',
                  operation: 'add',
                  left: 6,
                  right: 3,
                  answer: 9,
                  selectedAnswer: 9,
                  correct: true,
                  responseTimeMs: 1800,
                  skill: 'addition_within_10',
                  hintUsed: false,
                  mode: 'adventure',
                  timestamp: '2026-09-16T11:00:00.000Z',
                },
              }),
            }),
            env
          );

          const req = new Request('https://api.math-archer.local/api/progress?date=2026-09-16', {
            headers: auth,
          });
          const res = await worker.fetch(req, env);
          expect(res.status).toBe(200);

          const data = (await res.json()) as ApiTestResponse;
          expect(data.profile).toBeDefined();
          expect(data.profile?.skills.addition_within_10.attempts).toBe(1);
          expect(data.profile?.skills.addition_within_10.correct).toBe(1);
          expect(data.stats?.totalAttempts).toBe(1);
          expect(data.stats?.accuracy).toBe(1);
          expect(data.currentSession).toBeDefined();
          expect(data.currentSession?.arrowsUsed).toBe(1);

          // Verify extended hydration fields: sessions and attempts
          const fullData = data as unknown as {
            sessions?: unknown[];
            attempts?: unknown[];
            worldProgression?: unknown;
            rewards?: unknown;
          };
          expect(fullData.sessions).toBeDefined();
          expect(fullData.sessions?.length).toBe(1);
          expect(fullData.attempts).toBeDefined();
          expect(fullData.attempts?.length).toBe(1);
        });
      });

      describe('PUT /api/progress/world & PUT /api/progress/rewards', () => {
        it('updates and persists world progression for authenticated child', async () => {
          const auth = await childAuth('world-player');
          const putRes = await worker.fetch(
            new Request('https://api.math-archer.local/api/progress/world', {
              method: 'PUT',
              headers: { 'Content-Type': 'application/json', ...auth },
              body: JSON.stringify({
                activeAreaId: 'fire_area',
                completedSessionsCount: 2,
                unlockedAreaIds: ['castle', 'fire_area'],
              }),
            }),
            env
          );
          expect(putRes.status).toBe(200);
          const putData = (await putRes.json()) as {
            success: boolean;
            worldProgression: {
              activeAreaId: string;
              completedSessionsCount: number;
              unlockedAreaIds: string[];
            };
          };
          expect(putData.success).toBe(true);
          expect(putData.worldProgression.activeAreaId).toBe('fire_area');
          expect(putData.worldProgression.completedSessionsCount).toBe(2);
          expect(putData.worldProgression.unlockedAreaIds).toContain('fire_area');

          // Verify GET /api/progress returns this updated world progression
          const getRes = await worker.fetch(
            new Request('https://api.math-archer.local/api/progress', {
              headers: auth,
            }),
            env
          );
          expect(getRes.status).toBe(200);
          const getData = (await getRes.json()) as {
            worldProgression?: { activeAreaId: string; unlockedAreaIds: string[] };
          };
          expect(getData.worldProgression?.activeAreaId).toBe('fire_area');
          expect(getData.worldProgression?.unlockedAreaIds).toContain('fire_area');
        });

        it('updates and persists player rewards for authenticated child', async () => {
          const auth = await childAuth('rewards-player');
          const putRes = await worker.fetch(
            new Request('https://api.math-archer.local/api/progress/rewards', {
              method: 'PUT',
              headers: { 'Content-Type': 'application/json', ...auth },
              body: JSON.stringify({
                totalXp: 350,
                currentStreak: 3,
                unlockedCosmeticIds: ['bow_wooden', 'bow_recurve'],
                equippedCosmetics: { bow: 'bow_recurve' },
              }),
            }),
            env
          );
          expect(putRes.status).toBe(200);
          const putData = (await putRes.json()) as {
            success: boolean;
            rewards: {
              totalXp: number;
              level: number;
              currentStreak: number;
              unlockedCosmeticIds: string[];
              equippedCosmetics: { bow: string };
            };
          };
          expect(putData.success).toBe(true);
          expect(putData.rewards.totalXp).toBe(350);
          expect(putData.rewards.currentStreak).toBe(3);
          expect(putData.rewards.equippedCosmetics.bow).toBe('bow_recurve');
          expect(putData.rewards.unlockedCosmeticIds).toContain('bow_recurve');

          // Verify GET /api/progress returns the updated rewards
          const getRes = await worker.fetch(
            new Request('https://api.math-archer.local/api/progress', {
              headers: auth,
            }),
            env
          );
          expect(getRes.status).toBe(200);
          const getData = (await getRes.json()) as {
            rewards?: { totalXp: number; equippedCosmetics: { bow: string } };
          };
          expect(getData.rewards?.totalXp).toBe(350);
          expect(getData.rewards?.equippedCosmetics.bow).toBe('bow_recurve');
        });
      });

      describe('GET /api/recommendations', () => {
        it('returns practice recommendations derived from recorded D1 attempts and profile', async () => {
          const auth = await childAuth('rec-player');
          const attempts: Attempt[] = [
            {
              questionId: 'rec-1',
              operation: 'add',
              left: 8,
              right: 7,
              answer: 15,
              selectedAnswer: 14,
              correct: false,
              responseTimeMs: 3500,
              skill: 'cross_10_addition',
              hintUsed: true,
              mode: 'adventure',
              timestamp: '2026-09-16T12:00:00.000Z',
            },
            {
              questionId: 'rec-2',
              operation: 'add',
              left: 9,
              right: 6,
              answer: 15,
              selectedAnswer: 14,
              correct: false,
              responseTimeMs: 4000,
              skill: 'cross_10_addition',
              hintUsed: true,
              mode: 'adventure',
              timestamp: '2026-09-16T12:01:00.000Z',
            },
          ];

          for (const att of attempts) {
            await worker.fetch(
              new Request('https://api.math-archer.local/api/attempts', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', ...auth },
                body: JSON.stringify({ attempt: att }),
              }),
              env
            );
          }

          const req = new Request('https://api.math-archer.local/api/recommendations', {
            headers: auth,
          });
          const res = await worker.fetch(req, env);
          expect(res.status).toBe(200);

          const data = (await res.json()) as ApiTestResponse;
          expect(data.recommendation).toBeDefined();
          expect(data.recommendation?.primarySkill).toBeDefined();
          expect(data.recommendation?.headline).toBeDefined();
          expect(data.recommendation?.dataTrace).toBeDefined();
        });
      });

      describe('General API features (CORS & 404)', () => {
        it('responds to OPTIONS preflight with 204 and CORS headers', async () => {
          const req = new Request('https://api.math-archer.local/api/attempts', {
            method: 'OPTIONS',
          });
          const res = await worker.fetch(req, env);
          expect(res.status).toBe(204);
          expect(res.headers.get('Access-Control-Allow-Origin')).toBe('*');
          expect(res.headers.get('Access-Control-Allow-Methods')).toContain('POST');
        });

        it('returns 404 for unknown endpoint', async () => {
          const req = new Request('https://api.math-archer.local/api/unknown-endpoint');
          const res = await worker.fetch(req, env);
          expect(res.status).toBe(404);

          const data = (await res.json()) as ApiTestResponse;
          expect(data.error).toBe('NOT_FOUND');
        });
      });
    });

    describe('Task 6.3 — Authoritative Server-Side Daily Limit Enforcement', () => {
      it('enforces a strict maximum of 50 adventure attempts per day and rejects attempt #51 with HTTP 403', async () => {
        const playerId = 'rigorous-test-player';
        const date = '2026-09-16';
        const auth = await childAuth(playerId);

        // 1. Initialize daily session with 50 arrows limit
        const startRes = await worker.fetch(
          new Request('https://api.math-archer.local/api/sessions/start', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', ...auth },
            body: JSON.stringify({ date, arrowsAllowed: 50 }),
          }),
          env
        );
        expect(startRes.status).toBe(200);

        // 2. Submit exactly 50 adventure attempts
        for (let i = 1; i <= 50; i++) {
          const attempt: Attempt = {
            questionId: `q-${i}`,
            operation: 'add',
            left: 2,
            right: 3,
            answer: 5,
            selectedAnswer: 5,
            correct: true,
            responseTimeMs: 1500,
            skill: 'basic_addition',
            hintUsed: false,
            mode: 'adventure',
            timestamp: `2026-09-16T12:${String(Math.floor(i / 60)).padStart(2, '0')}:${String(i % 60).padStart(2, '0')}.000Z`,
          };

          const postRes = await worker.fetch(
            new Request('https://api.math-archer.local/api/attempts', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json', ...auth },
              body: JSON.stringify({ attempt }),
            }),
            env
          );

          expect(postRes.status).toBe(200);
          const postData = (await postRes.json()) as ApiTestResponse;
          expect(postData.success).toBe(true);
          expect(postData.session?.arrowsUsed).toBe(i);
          expect(postData.remainingArrows).toBe(50 - i);

          if (i === 50) {
            expect(postData.session?.status).toBe('completed');
            expect(postData.session?.completedAt).toBeDefined();
          }
        }

        // 3. Attempt #51: Even if client posts attempt #51, server blocks with HTTP 403 DAILY_LIMIT_EXCEEDED
        const rogueAttempt51: Attempt = {
          questionId: 'rogue-attempt-51',
          operation: 'add',
          left: 2,
          right: 3,
          answer: 5,
          selectedAnswer: 5,
          correct: true,
          responseTimeMs: 1000,
          skill: 'basic_addition',
          hintUsed: false,
          mode: 'adventure',
          timestamp: '2026-09-16T12:51:00.000Z',
        };

        const rogueRes = await worker.fetch(
          new Request('https://api.math-archer.local/api/attempts', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', ...auth },
            body: JSON.stringify({ attempt: rogueAttempt51 }),
          }),
          env
        );

        expect(rogueRes.status).toBe(403);
        const rogueData = (await rogueRes.json()) as ApiTestResponse;
        expect(rogueData.error).toBe('DAILY_LIMIT_EXCEEDED');
        expect(rogueData.message).toContain('Daily limit of 50 arrows reached');

        // 4. Verify in database that attempts count remains exactly 50
        const dbCount = await env.DB.prepare(
          `SELECT COUNT(*) as count FROM attempts WHERE player_id = ? AND mode = 'adventure'`
        )
          .bind(playerId)
          .first<{ count: number }>();
        expect(Number(dbCount?.count)).toBe(50);
      });

      it('replays an over-limit batch without failing it, and a retry of the same batch is idempotent', async () => {
        const playerId = 'backlog-player';
        const auth = await childAuth(playerId);
        const attempts: Attempt[] = Array.from({ length: 60 }, (_, i) => ({
          questionId: `backlog-${i}`,
          operation: 'add',
          left: 2,
          right: 3,
          answer: 5,
          selectedAnswer: 5,
          correct: true,
          responseTimeMs: 1500,
          skill: 'basic_addition',
          hintUsed: false,
          mode: 'adventure',
          timestamp: `2026-09-17T08:${String(Math.floor(i / 60)).padStart(2, '0')}:${String(i % 60).padStart(2, '0')}.000Z`,
        }));
        const send = () =>
          worker.fetch(
            new Request('https://api.math-archer.local/api/attempts', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json', ...auth },
              body: JSON.stringify({ attempts }),
            }),
            env
          );

        // 60 same-day adventure attempts: 50 fit, the last 10 are refused individually (not a 403)
        const first = await send();
        expect(first.status).toBe(200);
        const firstData = (await first.json()) as ApiTestResponse & {
          duplicates: number;
          rejected: { index: number; code: string }[];
        };
        expect(firstData.accepted).toBe(50);
        expect(firstData.duplicates).toBe(0);
        expect(firstData.rejected.map((r) => r.index)).toEqual(
          Array.from({ length: 10 }, (_, i) => 50 + i)
        );
        expect(firstData.rejected.every((r) => r.code === 'DAILY_LIMIT_EXCEEDED')).toBe(true);

        // A client that never saw the response retries the same backlog: no duplicate rows
        const retry = await send();
        expect(retry.status).toBe(200);
        const retryData = (await retry.json()) as ApiTestResponse & { duplicates: number };
        expect(retryData.accepted).toBe(0);
        expect(retryData.duplicates).toBe(50);

        const dbCount = await env.DB.prepare(
          `SELECT COUNT(*) as count FROM attempts WHERE player_id = ?`
        )
          .bind(playerId)
          .first<{ count: number }>();
        expect(Number(dbCount?.count)).toBe(50);
      });

      it('allows training mode attempts without being blocked by adventure daily limit', async () => {
        const playerId = 'training-player';
        const auth = await childAuth(playerId);

        // Spend 50 adventure arrows
        for (let i = 1; i <= 50; i++) {
          await worker.fetch(
            new Request('https://api.math-archer.local/api/attempts', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json', ...auth },
              body: JSON.stringify({
                attempt: {
                  questionId: `adv-${i}`,
                  operation: 'add',
                  left: 1,
                  right: 2,
                  answer: 3,
                  selectedAnswer: 3,
                  correct: true,
                  responseTimeMs: 1000,
                  skill: 'basic_addition',
                  hintUsed: false,
                  mode: 'adventure',
                  timestamp: `2026-09-16T13:${String(Math.floor(i / 60)).padStart(2, '0')}:${String(i % 60).padStart(2, '0')}.000Z`,
                },
              }),
            }),
            env
          );
        }

        // Training mode attempt should succeed
        const trainingAttempt: Attempt = {
          questionId: 'training-after-limit',
          operation: 'add',
          left: 4,
          right: 4,
          answer: 8,
          selectedAnswer: 8,
          correct: true,
          responseTimeMs: 2000,
          skill: 'basic_addition',
          hintUsed: false,
          mode: 'training',
          timestamp: '2026-09-16T13:55:00.000Z',
        };

        const trainingRes = await worker.fetch(
          new Request('https://api.math-archer.local/api/attempts', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', ...auth },
            body: JSON.stringify({ attempt: trainingAttempt }),
          }),
          env
        );

        expect(trainingRes.status).toBe(200);
        const data = (await trainingRes.json()) as ApiTestResponse;
        expect(data.success).toBe(true);
      });
    });
  });

  // =========================================================================
  // Phase 7 — Authentication and Profiles
  // =========================================================================
  describe('Phase 7 — Authentication and Profiles', () => {
    describe('Task 7.1 — Create parent/child relationship', () => {
      it('registers a parent account and returns a valid token and profile', async () => {
        const req = new Request('https://api.math-archer.local/api/auth/parent/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: 'newparent@example.com',
            password: 'secretpassword',
            name: 'Sarah Connor',
            parentPin: '9876',
          }),
        });

        const res = await worker.fetch(req, env);
        expect(res.status).toBe(201);

        const data = (await res.json()) as ApiTestResponse;
        expect(data.token).toBeDefined();
        expect(data.parent?.email).toBe('newparent@example.com');
        expect(data.parent?.name).toBe('Sarah Connor');
        expect(data.parent?.hasPin).toBe(true);
      });

      it('prevents registering with a duplicate email (409 Conflict)', async () => {
        const payload = {
          email: 'duplicate@example.com',
          password: 'secretpassword',
          name: 'Original Parent',
        };

        const res1 = await worker.fetch(
          new Request('https://api.math-archer.local/api/auth/parent/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
          }),
          env
        );
        expect(res1.status).toBe(201);

        const res2 = await worker.fetch(
          new Request('https://api.math-archer.local/api/auth/parent/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
          }),
          env
        );
        expect(res2.status).toBe(409);
        const data2 = (await res2.json()) as ApiTestResponse;
        expect(data2.error).toBe('EMAIL_EXISTS');
      });

      it('logs in a parent with email and password and returns children list', async () => {
        // Use default demo parent seeded in migration 0002: parent@math-archer.local / parent123
        const req = new Request('https://api.math-archer.local/api/auth/parent/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: 'parent@math-archer.local',
            password: 'parent123',
          }),
        });

        const res = await worker.fetch(req, env);
        expect(res.status).toBe(200);

        const data = (await res.json()) as ApiTestResponse;
        expect(data.token).toBeDefined();
        expect(data.parent?.name).toBe('Demo Parent');
        expect(data.children).toBeDefined();
        expect(data.children?.length).toBeGreaterThanOrEqual(1);
        expect(data.children?.[0].name).toBe('Alex');
      });

      it('rejects parent login with incorrect credentials', async () => {
        const req = new Request('https://api.math-archer.local/api/auth/parent/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: 'parent@math-archer.local',
            password: 'wrongpassword',
          }),
        });

        const res = await worker.fetch(req, env);
        expect(res.status).toBe(401);
        const data = (await res.json()) as ApiTestResponse;
        expect(data.error).toBe('INVALID_CREDENTIALS');
      });

      it('parent can create, list, update, and delete child profiles', async () => {
        const pAuth = await parentAuth();

        // 1. Create a child
        const createRes = await worker.fetch(
          new Request('https://api.math-archer.local/api/parent/children', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', ...pAuth },
            body: JSON.stringify({
              name: 'Lucas',
              pin: '2468',
              avatar: 'archer-fire',
              grade: '2nd Grade',
            }),
          }),
          env
        );
        expect(createRes.status).toBe(201);
        const createData = (await createRes.json()) as ApiTestResponse;
        expect(createData.child?.name).toBe('Lucas');
        expect(createData.child?.avatar).toBe('archer-fire');
        expect(createData.child?.hasPin).toBe(true);

        const lucasId = createData.child?.id;
        expect(lucasId).toBeDefined();

        // 2. List children
        const listRes = await worker.fetch(
          new Request('https://api.math-archer.local/api/parent/children', {
            headers: pAuth,
          }),
          env
        );
        expect(listRes.status).toBe(200);
        const listData = (await listRes.json()) as ApiTestResponse;
        const foundLucas = listData.children?.find((c) => c.id === lucasId);
        expect(foundLucas).toBeDefined();

        // 3. Update child
        const updateRes = await worker.fetch(
          new Request(`https://api.math-archer.local/api/parent/children/${lucasId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json', ...pAuth },
            body: JSON.stringify({ name: 'Lucas the Brave' }),
          }),
          env
        );
        expect(updateRes.status).toBe(200);
        const updateData = (await updateRes.json()) as ApiTestResponse;
        expect(updateData.child?.name).toBe('Lucas the Brave');

        // 4. Delete child
        const deleteRes = await worker.fetch(
          new Request(`https://api.math-archer.local/api/parent/children/${lucasId}`, {
            method: 'DELETE',
            headers: pAuth,
          }),
          env
        );
        expect(deleteRes.status).toBe(200);

        // Verify deleted from list
        const listAfterRes = await worker.fetch(
          new Request('https://api.math-archer.local/api/parent/children', {
            headers: pAuth,
          }),
          env
        );
        const listAfterData = (await listAfterRes.json()) as ApiTestResponse;
        expect(listAfterData.children?.find((c) => c.id === lucasId)).toBeUndefined();
      });

      it('verifies parent PIN, returns parent auth token, and permits updating child profiles', async () => {
        // Verify PIN for demo parent (PIN: '1234')
        const verifyRes = await worker.fetch(
          new Request('https://api.math-archer.local/api/auth/parent/verify-pin', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ parentPin: '1234' }),
          }),
          env
        );
        expect(verifyRes.status).toBe(200);
        const verifyData = (await verifyRes.json()) as ApiTestResponse;
        expect(verifyData.valid).toBe(true);
        expect(verifyData.token).toBeDefined();

        // Use the returned parent token to update a child profile
        const updateRes = await worker.fetch(
          new Request('https://api.math-archer.local/api/parent/children/player-local', {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${verifyData.token}`,
            },
            body: JSON.stringify({ name: 'Alex Updated' }),
          }),
          env
        );
        expect(updateRes.status).toBe(200);
        const updateData = (await updateRes.json()) as ApiTestResponse;
        expect(updateData.child?.name).toBe('Alex Updated');
      });

      it('allows parent to change their 4-digit PIN, enforces validation, and updates authentication', async () => {
        const pAuth = await parentAuth('parent_default', 'parent@math-archer.local', 'Demo Parent');

        // 1. Invalid PIN formats (too short, non-numeric)
        const invalidRes = await worker.fetch(
          new Request('https://api.math-archer.local/api/parent/pin', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json', ...pAuth },
            body: JSON.stringify({ currentPin: '1234', newPin: '123' }),
          }),
          env
        );
        expect(invalidRes.status).toBe(400);

        // 2. Incorrect current PIN
        const wrongCurrentRes = await worker.fetch(
          new Request('https://api.math-archer.local/api/parent/pin', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json', ...pAuth },
            body: JSON.stringify({ currentPin: '0000', newPin: '5678' }),
          }),
          env
        );
        expect(wrongCurrentRes.status).toBe(400);

        // 3. Child token forbidden from changing parent PIN
        const cAuth = await childAuth();
        const childForbiddenRes = await worker.fetch(
          new Request('https://api.math-archer.local/api/parent/pin', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json', ...cAuth },
            body: JSON.stringify({ currentPin: '1234', newPin: '5678' }),
          }),
          env
        );
        expect(childForbiddenRes.status).toBe(403);

        // 4. Successful PIN change from 1234 to 5678
        const changeRes = await worker.fetch(
          new Request('https://api.math-archer.local/api/parent/pin', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json', ...pAuth },
            body: JSON.stringify({ currentPin: '1234', newPin: '5678' }),
          }),
          env
        );
        expect(changeRes.status).toBe(200);
        const changeData = (await changeRes.json()) as ApiTestResponse;
        expect(changeData.success).toBe(true);
        expect(changeData.parent?.hasPin).toBe(true);

        // 5. Old PIN '1234' is now invalid
        const oldVerifyRes = await worker.fetch(
          new Request('https://api.math-archer.local/api/auth/parent/verify-pin', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ parentPin: '1234' }),
          }),
          env
        );
        const oldVerifyData = (await oldVerifyRes.json()) as ApiTestResponse;
        expect(oldVerifyData.valid).toBe(false);

        // 6. New PIN '5678' is now valid
        const newVerifyRes = await worker.fetch(
          new Request('https://api.math-archer.local/api/auth/parent/verify-pin', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ parentPin: '5678' }),
          }),
          env
        );
        expect(newVerifyRes.status).toBe(200);
        const newVerifyData = (await newVerifyRes.json()) as ApiTestResponse;
        expect(newVerifyData.valid).toBe(true);
        expect(newVerifyData.token).toBeDefined();
      });

      describe('Parent PIN hardening', () => {
        interface ParentPinRow {
          parent_pin: string | null;
          parent_pin_hash: string | null;
          parent_pin_salt: string | null;
          pin_fail_count: number;
          pin_locked_until: number | null;
        }

        async function pinRow(email: string): Promise<ParentPinRow> {
          const row = await env.DB.prepare(
            `SELECT parent_pin, parent_pin_hash, parent_pin_salt, pin_fail_count, pin_locked_until
             FROM parents WHERE email = ?`
          )
            .bind(email)
            .first<ParentPinRow>();
          expect(row).not.toBeNull();
          return row as ParentPinRow;
        }

        async function verifyPin(parentPin: string, parentId?: string): Promise<ApiTestResponse> {
          const res = await worker.fetch(
            new Request('https://api.math-archer.local/api/auth/parent/verify-pin', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ parentPin, parentId }),
            }),
            env
          );
          expect(res.status).toBe(200);
          return (await res.json()) as ApiTestResponse;
        }

        it('stores a PBKDF2 hash instead of the plaintext PIN at registration', async () => {
          const res = await worker.fetch(
            new Request('https://api.math-archer.local/api/auth/parent/register', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                email: 'hashparent@example.com',
                password: 'secretpassword',
                name: 'Hash Parent',
                parentPin: '2468',
              }),
            }),
            env
          );
          expect(res.status).toBe(201);

          const row = await pinRow('hashparent@example.com');
          expect(row.parent_pin).toBeNull();
          expect(row.parent_pin_hash).toBeTruthy();
          expect(row.parent_pin_hash).not.toBe('2468');
          expect(row.parent_pin_salt).toBeTruthy();

          const data = (await res.clone().json()) as ApiTestResponse;
          const ok = await verifyPin('2468', data.parent?.id);
          expect(ok.valid).toBe(true);
          const bad = await verifyPin('0000', data.parent?.id);
          expect(bad.valid).toBe(false);
          expect(bad.locked).toBe(false);
        });

        it('migrates a legacy plaintext PIN to a hash on first successful verify', async () => {
          // Demo parent is seeded with plaintext PIN '1234' (migration 0002)
          const before = await pinRow('parent@math-archer.local');
          expect(before.parent_pin).toBe('1234');
          expect(before.parent_pin_hash).toBeNull();

          const ok = await verifyPin('1234');
          expect(ok.valid).toBe(true);

          const after = await pinRow('parent@math-archer.local');
          expect(after.parent_pin).toBeNull();
          expect(after.parent_pin_hash).toBeTruthy();
          expect(after.parent_pin_salt).toBeTruthy();

          // Hash path keeps working after migration
          const again = await verifyPin('1234');
          expect(again.valid).toBe(true);
        });

        it('locks PIN verification after 5 failures and unlocks after the lock expires', async () => {
          for (let i = 0; i < 4; i++) {
            const attempt = await verifyPin('0000');
            expect(attempt.valid).toBe(false);
            expect(attempt.locked).toBe(false);
          }

          const fifth = await verifyPin('0000');
          expect(fifth.valid).toBe(false);
          expect(fifth.locked).toBe(true);

          // Correct PIN is rejected while locked
          const duringLock = await verifyPin('1234');
          expect(duringLock.valid).toBe(false);
          expect(duringLock.locked).toBe(true);

          const lockedRow = await pinRow('parent@math-archer.local');
          expect(lockedRow.pin_locked_until).toBeGreaterThan(Date.now());

          // Expire the lock; the correct PIN works again
          await env.DB.prepare(
            `UPDATE parents SET pin_locked_until = ? WHERE id = 'parent_default'`
          )
            .bind(Date.now() - 1000)
            .run();
          const afterExpiry = await verifyPin('1234');
          expect(afterExpiry.valid).toBe(true);
        });

        it('resets the failure count after a successful verify', async () => {
          for (let i = 0; i < 4; i++) {
            await verifyPin('0000');
          }
          const ok = await verifyPin('1234');
          expect(ok.valid).toBe(true);

          const row = await pinRow('parent@math-archer.local');
          expect(row.pin_fail_count).toBe(0);
          expect(row.pin_locked_until).toBeNull();

          // Four more failures after the reset still do not lock
          for (let i = 0; i < 4; i++) {
            const attempt = await verifyPin('0000');
            expect(attempt.locked).toBe(false);
          }
        });

        it('change-PIN writes a hash and clears the legacy plaintext', async () => {
          const pAuth = await parentAuth(
            'parent_default',
            'parent@math-archer.local',
            'Demo Parent'
          );
          const changeRes = await worker.fetch(
            new Request('https://api.math-archer.local/api/parent/pin', {
              method: 'PUT',
              headers: { 'Content-Type': 'application/json', ...pAuth },
              body: JSON.stringify({ currentPin: '1234', newPin: '5678' }),
            }),
            env
          );
          expect(changeRes.status).toBe(200);

          const row = await pinRow('parent@math-archer.local');
          expect(row.parent_pin).toBeNull();
          expect(row.parent_pin_hash).toBeTruthy();
          expect(row.parent_pin_hash).not.toBe('5678');

          const ok = await verifyPin('5678');
          expect(ok.valid).toBe(true);
        });
      });

      it('verifies parent PIN even when request carries a child Bearer token', async () => {
        // Log in as child 'player-local'
        const childLoginRes = await worker.fetch(
          new Request('https://api.math-archer.local/api/auth/child/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ childId: 'player-local', pin: '1234' }),
          }),
          env
        );
        expect(childLoginRes.status).toBe(200);
        const childData = (await childLoginRes.json()) as ApiTestResponse;
        expect(childData.token).toBeDefined();

        // Verify parent PIN 1234 while child token is in Authorization header
        const verifyRes = await worker.fetch(
          new Request('https://api.math-archer.local/api/auth/parent/verify-pin', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${childData.token}`,
            },
            body: JSON.stringify({ parentPin: '1234' }),
          }),
          env
        );
        expect(verifyRes.status).toBe(200);
        const verifyData = (await verifyRes.json()) as ApiTestResponse;
        expect(verifyData.valid).toBe(true);
        expect(verifyData.token).toBeDefined();
        expect(verifyData.parent?.id).toBe('parent_default');
      });

      it('public can fetch child profiles for easy kid selection without passwords', async () => {
        const res = await worker.fetch(
          new Request('https://api.math-archer.local/api/auth/child/profiles'),
          env
        );
        expect(res.status).toBe(200);
        const data = (await res.json()) as ApiTestResponse;
        expect(data.children).toBeDefined();
        expect(data.children?.length).toBeGreaterThanOrEqual(2);
        // Verify PIN is not exposed in public profile
        const alex = data.children?.find((c) => c.name === 'Alex');
        expect(alex).toBeDefined();
        expect(alex?.hasPin).toBe(true);
        expect((alex as Record<string, unknown>).pin).toBeUndefined();
      });

      it('child logs in easily with simple 4-digit PIN and gets token to start game immediately', async () => {
        // 'player-local' has PIN '1234'
        const loginRes = await worker.fetch(
          new Request('https://api.math-archer.local/api/auth/child/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              childId: 'player-local',
              pin: '1234',
            }),
          }),
          env
        );
        expect(loginRes.status).toBe(200);

        const loginData = (await loginRes.json()) as ApiTestResponse;
        expect(loginData.token).toBeDefined();
        expect(loginData.child?.name).toBe('Alex');

        // Kid uses this token to immediately start playing without entering a complicated password
        const startRes = await worker.fetch(
          new Request('https://api.math-archer.local/api/sessions/start', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${loginData.token}`,
            },
            body: JSON.stringify({}),
          }),
          env
        );
        expect(startRes.status).toBe(200);
        const startData = (await startRes.json()) as ApiTestResponse;
        expect(startData.session?.playerId).toBe('player-local');
      });

      it('rejects child login when an incorrect PIN is entered', async () => {
        const loginRes = await worker.fetch(
          new Request('https://api.math-archer.local/api/auth/child/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              childId: 'player-local',
              pin: '9999',
            }),
          }),
          env
        );
        expect(loginRes.status).toBe(401);
        const data = (await loginRes.json()) as ApiTestResponse;
        expect(data.error).toBe('INVALID_PIN');
      });
    });

    describe('Task 7.2 — Protect parent data', () => {
      it('blocks unauthenticated access to all protected endpoints (401 Unauthorized)', async () => {
        const endpoints = [
          { method: 'POST', url: 'https://api.math-archer.local/api/sessions/start' },
          { method: 'POST', url: 'https://api.math-archer.local/api/attempts' },
          { method: 'GET', url: 'https://api.math-archer.local/api/sessions/today' },
          { method: 'GET', url: 'https://api.math-archer.local/api/progress' },
          { method: 'GET', url: 'https://api.math-archer.local/api/recommendations' },
          { method: 'GET', url: 'https://api.math-archer.local/api/parent/children' },
          { method: 'POST', url: 'https://api.math-archer.local/api/parent/children' },
        ];

        for (const ep of endpoints) {
          const req = new Request(ep.url, {
            method: ep.method,
            headers: { 'Content-Type': 'application/json' },
            body: ep.method === 'POST' ? JSON.stringify({}) : undefined,
          });
          const res = await worker.fetch(req, env);
          expect(res.status).toBe(401);
          const data = (await res.json()) as ApiTestResponse;
          expect(data.error).toBe('UNAUTHORIZED');
        }
      });

      it('blocks child tokens from accessing parent dashboard endpoints (403 Forbidden)', async () => {
        const cAuth = await childAuth('player-local');

        // GET /api/parent/children
        const getRes = await worker.fetch(
          new Request('https://api.math-archer.local/api/parent/children', {
            headers: cAuth,
          }),
          env
        );
        expect(getRes.status).toBe(403);
        const getData = (await getRes.json()) as ApiTestResponse;
        expect(getData.error).toBe('FORBIDDEN');
        expect(getData.message).toContain('Parent role required');

        // POST /api/parent/children
        const postRes = await worker.fetch(
          new Request('https://api.math-archer.local/api/parent/children', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', ...cAuth },
            body: JSON.stringify({ name: 'Sneaky Child' }),
          }),
          env
        );
        expect(postRes.status).toBe(403);
      });

      it('strictly locks child progress to token identity — ignoring spoofed client-supplied playerId', async () => {
        // Child Alex is logged in
        const alexAuth = await childAuth('player-local');

        // Alex attempts to start a session pretending to be Mia ('child_mia')
        const startRes = await worker.fetch(
          new Request('https://api.math-archer.local/api/sessions/start', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', ...alexAuth },
            body: JSON.stringify({ playerId: 'child_mia' }),
          }),
          env
        );
        expect(startRes.status).toBe(200);
        const startData = (await startRes.json()) as ApiTestResponse;
        // Server strictly locked session to Alex ('player-local')
        expect(startData.session?.playerId).toBe('player-local');

        // Alex attempts to record attempt specifying 'child_mia'
        const attemptRes = await worker.fetch(
          new Request('https://api.math-archer.local/api/attempts', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', ...alexAuth },
            body: JSON.stringify({
              playerId: 'child_mia',
              attempt: {
                questionId: 'q-alex-1',
                operation: 'add',
                left: 2,
                right: 3,
                answer: 5,
                selectedAnswer: 5,
                correct: true,
                responseTimeMs: 1000,
                skill: 'basic_addition',
                hintUsed: false,
                mode: 'adventure',
                timestamp: '2026-09-16T14:00:00.000Z',
              },
            }),
          }),
          env
        );
        expect(attemptRes.status).toBe(200);

        // Verify that attempt was recorded for 'player-local' and NOT 'child_mia'
        const miaAttempts = await env.DB.prepare(
          `SELECT COUNT(*) as count FROM attempts WHERE player_id = 'child_mia'`
        ).first<{ count: number }>();
        expect(Number(miaAttempts?.count)).toBe(0);

        // Alex requests progress with ?playerId=child_mia
        const progRes = await worker.fetch(
          new Request('https://api.math-archer.local/api/progress?playerId=child_mia', {
            headers: alexAuth,
          }),
          env
        );
        expect(progRes.status).toBe(200);
        const progData = (await progRes.json()) as ApiTestResponse;
        // The returned profile is Alex's profile, not Mia's
        expect(progData.profile?.skills.basic_addition.attempts).toBe(1);
      });

      it('allows parent to manage and delete child profiles, returning 404 for non-existent children', async () => {
        // 1. Create Parent and Child
        const reg = await worker.fetch(
          new Request('https://api.math-archer.local/api/auth/parent/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              email: 'parent_mgr@example.com',
              password: 'password123',
              name: 'Parent Manager',
            }),
          }),
          env
        );
        const parentData = (await reg.json()) as ApiTestResponse;
        const parentToken = parentData.token!;

        const createChild = await worker.fetch(
          new Request('https://api.math-archer.local/api/parent/children', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${parentToken}`,
            },
            body: JSON.stringify({ name: 'Child To Delete' }),
          }),
          env
        );
        expect(createChild.status).toBe(201);
        const childId = ((await createChild.json()) as ApiTestResponse).child!.id;

        // 2. Parent can access Child's progress -> 200 OK
        const progRes = await worker.fetch(
          new Request(`https://api.math-archer.local/api/progress?playerId=${childId}`, {
            headers: { Authorization: `Bearer ${parentToken}` },
          }),
          env
        );
        expect(progRes.status).toBe(200);

        // 3. Parent can update Child -> 200 OK
        const updateRes = await worker.fetch(
          new Request(`https://api.math-archer.local/api/parent/children/${childId}`, {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${parentToken}`,
            },
            body: JSON.stringify({ name: 'Updated Child Name' }),
          }),
          env
        );
        expect(updateRes.status).toBe(200);

        // 4. Accessing non-existent child returns 404 NOT_FOUND
        const nonExistentRes = await worker.fetch(
          new Request('https://api.math-archer.local/api/progress?playerId=non_existent_id', {
            headers: { Authorization: `Bearer ${parentToken}` },
          }),
          env
        );
        expect(nonExistentRes.status).toBe(404);
        const nonExistentData = (await nonExistentRes.json()) as ApiTestResponse;
        expect(nonExistentData.error).toBe('NOT_FOUND');

        // 5. Parent can delete Child -> 200 OK
        const delRes = await worker.fetch(
          new Request(`https://api.math-archer.local/api/parent/children/${childId}`, {
            method: 'DELETE',
            headers: { Authorization: `Bearer ${parentToken}` },
          }),
          env
        );
        expect(delRes.status).toBe(200);
        const delData = (await delRes.json()) as { success: boolean };
        expect(delData.success).toBe(true);

        // 6. Child is gone: deleting again returns 404 NOT_FOUND
        const delAgainRes = await worker.fetch(
          new Request(`https://api.math-archer.local/api/parent/children/${childId}`, {
            method: 'DELETE',
            headers: { Authorization: `Bearer ${parentToken}` },
          }),
          env
        );
        expect(delAgainRes.status).toBe(404);
      });
    });
  });
});
