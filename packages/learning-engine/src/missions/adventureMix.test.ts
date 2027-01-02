import { describe, expect, it } from 'vitest';
import { getActiveMissionStep, recordMissionResponse, startMissionAttempt } from './attempt';
import { generateDailyCollection } from './dailyCollection';
import { generateDoubleHalfChain } from './doubleHalfChain';
import { generateGrowingGapSequence } from './growingGapSequence';
import { generateInstructionChainV2 } from './instructionChainV2';
import { generateMaxSumDigitCards } from './maxSumDigitCards';
import { generateRemainderDecision } from './remainderDecision';
import { generateStoryReading } from './storyReading';
import { generateUnknownGroup } from './unknownGroup';
import { generateUnknownStartV2 } from './unknownStartV2';
import type { MissionAttempt, MissionFamily, ReasoningMission } from './types';
import {
  ADVENTURE_MISSION_INTERVAL,
  chooseAdventureMission,
  isAdventureInclusionEnabled,
  shouldOfferAdventureMission,
} from './adventureMix';
import { defaultReasoningSettings, isReasoningSettings, type ReasoningSettings } from './progress';

const on: ReasoningSettings = {
  schemaVersion: 1,
  enabledFamilies: ['instruction_chain'],
  adventureEnabled: true,
};

describe('Adventure inclusion', () => {
  it('is off for legacy and default settings', () => {
    expect(isAdventureInclusionEnabled(defaultReasoningSettings())).toBe(false);
    expect(
      isAdventureInclusionEnabled({ schemaVersion: 1, enabledFamilies: ['instruction_chain'] })
    ).toBe(false);
    expect(shouldOfferAdventureMission(defaultReasoningSettings(), 100)).toBe(false);
  });

  it('never offers a mission when every family is disabled', () => {
    expect(shouldOfferAdventureMission({ ...on, enabledFamilies: [] }, 100)).toBe(false);
  });

  it('offers at most one mission per five arrows', () => {
    expect(shouldOfferAdventureMission(on, ADVENTURE_MISSION_INTERVAL - 1)).toBe(false);
    expect(shouldOfferAdventureMission(on, ADVENTURE_MISSION_INTERVAL)).toBe(true);
  });

  it('validates the stored flag', () => {
    expect(isReasoningSettings(on)).toBe(true);
    expect(isReasoningSettings({ ...on, adventureEnabled: 'yes' })).toBe(false);
  });
});

describe('chooseAdventureMission', () => {
  it('returns nothing without an enabled family', () => {
    expect(chooseAdventureMission('child', [], [])).toBeNull();
  });

  it('starts a new family guided and rotates to the least recently practised family', () => {
    const chain = startMissionAttempt(
      generateInstructionChainV2({ seed: 1, support: 'guided' }),
      'child',
      'a',
      '2026-10-05T10:00:00.000Z'
    );
    expect(
      chooseAdventureMission('child', [], ['instruction_chain', 'daily_collection'])
    ).toMatchObject({ family: 'instruction_chain', reason: 'rotation' });
    const next = chooseAdventureMission(
      'child',
      [chain],
      ['instruction_chain', 'daily_collection']
    );
    expect(next).toMatchObject({ family: 'daily_collection', reason: 'rotation' });
    expect(next?.support).toMatchObject({ support: 'guided', change: 'start' });
    const daily = startMissionAttempt(
      generateDailyCollection({ seed: 2, support: 'guided' }),
      'child',
      'b',
      '2026-10-05T11:00:00.000Z'
    );
    expect(
      chooseAdventureMission('child', [chain, daily], ['instruction_chain', 'daily_collection'])
        ?.family
    ).toBe('instruction_chain');
  });

  it('never chooses a disabled family', () => {
    expect(chooseAdventureMission('child', [], ['max_sum_digit_cards'])?.family).toBe(
      'max_sum_digit_cards'
    );
  });

  it('alternates Vietnamese stories with math reasoning when both are enabled', () => {
    const enabled = ['instruction_chain', 'story_reading'] as const;
    const attempts: MissionAttempt[] = [];
    const families: string[] = [];
    for (let round = 0; round < 4; round++) {
      const choice = chooseAdventureMission('child', attempts, enabled)!;
      families.push(choice.family);
      const mission =
        choice.family === 'story_reading'
          ? generateStoryReading({ seed: round + 1, support: 'guided' })
          : generateInstructionChainV2({ seed: round + 1, support: 'guided' });
      attempts.push(
        startMissionAttempt(
          mission,
          'child',
          `adventure-${round}`,
          `2026-12-21T1${round}:00:00.000Z`,
          'adventure'
        )
      );
    }
    expect(families).toEqual([
      'story_reading',
      'instruction_chain',
      'story_reading',
      'instruction_chain',
    ]);
  });

  it('a weak math objective does not starve the story family', () => {
    // Four guided chain missions with a wrong first answer: a real focus signal.
    const weakMath = [0, 1, 2, 3].map((index) =>
      play(generateInstructionChainV2({ seed: 300 + index, support: 'guided' }), index, true)
    );
    const enabled = ['instruction_chain', 'story_reading'] as const;
    // No Adventure mission yet: the story comes first despite the math weakness.
    expect(chooseAdventureMission('child', weakMath, enabled)?.family).toBe('story_reading');
    const storyAdventure = startMissionAttempt(
      generateStoryReading({ seed: 1, support: 'guided' }),
      'child',
      'adventure-story',
      '2026-12-21T10:00:00.000Z',
      'adventure'
    );
    // After a story, the math turn still follows the weakness evidence.
    expect(chooseAdventureMission('child', [...weakMath, storyAdventure], enabled)).toMatchObject({
      family: 'instruction_chain',
      reason: 'focus',
    });
    const mathAdventure = startMissionAttempt(
      generateInstructionChainV2({ seed: 9, support: 'guided' }),
      'child',
      'adventure-math',
      '2026-12-21T11:00:00.000Z',
      'adventure'
    );
    // And after math, the story returns instead of a second math popup.
    expect(
      chooseAdventureMission('child', [...weakMath, storyAdventure, mathAdventure], enabled)?.family
    ).toBe('story_reading');
  });

  it('a weak math objective does not starve never-practised math families', () => {
    // Realistic history: a weak instruction-chain objective, everything enabled,
    // and three families (remainder, unknown group, double-half) never practised.
    const attempts: MissionAttempt[] = [0, 1, 2, 3].map((index) =>
      play(generateInstructionChainV2({ seed: 300 + index, support: 'guided' }), index, true)
    );
    const enabled: MissionFamily[] = [
      'instruction_chain',
      'daily_collection',
      'unknown_start',
      'growing_gap_sequence',
      'max_sum_digit_cards',
      'remainder_decision',
      'unknown_group',
      'double_half_chain',
      'story_reading',
    ];
    const generators: Record<MissionFamily, (seed: number) => ReasoningMission> = {
      instruction_chain: (seed) => generateInstructionChainV2({ seed, support: 'guided' }),
      daily_collection: (seed) => generateDailyCollection({ seed, support: 'guided' }),
      unknown_start: (seed) => generateUnknownStartV2({ seed, support: 'guided' }),
      growing_gap_sequence: (seed) => generateGrowingGapSequence({ seed, support: 'guided' }),
      max_sum_digit_cards: (seed) => generateMaxSumDigitCards({ seed, support: 'guided' }),
      remainder_decision: (seed) => generateRemainderDecision({ seed, support: 'guided' }),
      unknown_group: (seed) => generateUnknownGroup({ seed, support: 'guided' }),
      double_half_chain: (seed) => generateDoubleHalfChain({ seed, support: 'guided' }),
      story_reading: (seed) => generateStoryReading({ seed, support: 'guided' }),
    };
    const seen = new Set<string>();
    for (let round = 0; round < 24; round++) {
      const choice = chooseAdventureMission('child', attempts, enabled)!;
      seen.add(choice.family);
      attempts.push(
        startMissionAttempt(
          generators[choice.family](round + 1),
          'child',
          `adventure-${round}`,
          new Date(2026, 11, 21, 10, round).toISOString(),
          'adventure'
        )
      );
    }
    expect(seen.has('remainder_decision')).toBe(true);
    expect(seen.has('unknown_group')).toBe(true);
    expect(seen.has('double_half_chain')).toBe(true);
  });

  it('keeps single-subject selection unchanged', () => {
    expect(chooseAdventureMission('child', [], ['story_reading'])?.family).toBe('story_reading');
  });
});

/** Answer every step; `miss` makes the first response at the first step wrong. */
function play(mission: ReasoningMission, index: number, miss: boolean): MissionAttempt {
  const startedAt = new Date(2026, 11, 20, 10, index).toISOString();
  let attempt = startMissionAttempt(mission, 'child', `training-${index}`, startedAt);
  for (let step = 0; step < 12 && !attempt.completedAt; step++) {
    const id = getActiveMissionStep(attempt)!;
    const definition = mission.steps.find((item) => item.id === id)!;
    const wrong = definition.choices.find((choice) => choice.id !== definition.correctChoiceId);
    if (miss && step === 0 && wrong) {
      attempt = recordMissionResponse(attempt, {
        eventId: `wrong-${index}`,
        stepId: id,
        choiceId: wrong.id,
        timestamp: startedAt,
        responseTimeMs: 1000,
      });
    }
    attempt = recordMissionResponse(attempt, {
      eventId: `right-${index}-${step}`,
      stepId: id,
      choiceId: definition.correctChoiceId,
      timestamp: startedAt,
      responseTimeMs: 1000,
    });
  }
  expect(attempt.completedAt).toBeTruthy();
  return attempt;
}
