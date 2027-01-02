import { recommendFocus, recommendSupport, type SupportRecommendation } from './adaptive';
import { computeReasoningProgress, type ReasoningSettings } from './progress';
import type { MissionAttempt, MissionFamily } from './types';

/** Initial default to evaluate, not a quota: at most one mission per five Adventure arrows. */
export const ADVENTURE_MISSION_INTERVAL = 5;

export function isAdventureInclusionEnabled(settings: ReasoningSettings): boolean {
  return settings.adventureEnabled === true && settings.enabledFamilies.length > 0;
}

/**
 * Whether the next Adventure slot may be a reasoning mission. Disabled families never enter
 * selection, so with none enabled the arithmetic experience is unchanged. Training is unaffected.
 */
export function shouldOfferAdventureMission(
  settings: ReasoningSettings,
  arrowsSinceLastMission: number
): boolean {
  return (
    isAdventureInclusionEnabled(settings) && arrowsSinceLastMission >= ADVENTURE_MISSION_INTERVAL
  );
}

export interface AdventureMissionChoice {
  family: MissionFamily;
  support: SupportRecommendation;
  /** Why this family: the weakest observed relationship, or the one practised least recently. */
  reason: 'focus' | 'rotation';
}

/** Vietnamese language families, balanced against the math reasoning families in Adventure. */
const LANGUAGE_FAMILIES: readonly MissionFamily[] = ['story_reading'];

/**
 * Pick the family and suggested support for an Adventure mission using the same evidence as
 * Training. Only enabled families are considered; null when none is enabled.
 *
 * Subjects balance before weakness: focus only sees observed weakness, so a language family
 * with no evidence yet would starve behind weak math objectives indefinitely. With both
 * subjects enabled, the Adventure stream alternates between them (language first when no
 * Adventure mission has run yet). Within a subject, never-practised families come first —
 * focus cannot see them either, so a weak objective would starve them the same way — then
 * focus and least-recently-practised rotation alternate, so weakness gets half the turns
 * without monopolising the stream.
 */
export function chooseAdventureMission(
  playerId: string,
  attempts: readonly MissionAttempt[],
  enabledFamilies: readonly MissionFamily[]
): AdventureMissionChoice | null {
  if (!enabledFamilies.length) return null;
  const language = enabledFamilies.filter((family) => LANGUAGE_FAMILIES.includes(family));
  const math = enabledFamilies.filter((family) => !LANGUAGE_FAMILIES.includes(family));
  let pool: readonly MissionFamily[] = enabledFamilies;
  if (language.length && math.length) {
    const lastAdventure = attempts
      .filter((item) => item.mode === 'adventure' && enabledFamilies.includes(item.mission.family))
      .sort((a, b) => a.startedAt.localeCompare(b.startedAt))
      .at(-1);
    pool =
      lastAdventure && LANGUAGE_FAMILIES.includes(lastAdventure.mission.family) ? math : language;
  }
  const latest = (candidate: MissionFamily) =>
    attempts
      .filter((item) => item.mission.family === candidate)
      .reduce((max, item) => (item.startedAt > max ? item.startedAt : max), '');
  const leastRecent = [...pool].sort((a, b) => latest(a).localeCompare(latest(b)))[0];
  const focus = recommendFocus(computeReasoningProgress(playerId, [...attempts]), pool);
  const poolAdventureTurns = attempts.filter(
    (item) => item.mode === 'adventure' && pool.includes(item.mission.family)
  ).length;
  let family: MissionFamily;
  let reason: AdventureMissionChoice['reason'];
  if (latest(leastRecent) === '') {
    // Never practised: focus has no evidence for it, so rotation must surface it first.
    family = leastRecent;
    reason = 'rotation';
  } else if (focus && poolAdventureTurns % 2 === 0) {
    family = focus.family;
    reason = 'focus';
  } else {
    family = leastRecent;
    reason = 'rotation';
  }
  return { family, support: recommendSupport(attempts, family), reason };
}
