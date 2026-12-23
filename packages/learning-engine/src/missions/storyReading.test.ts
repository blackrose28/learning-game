import { describe, expect, it } from 'vitest';
import {
  getActiveMissionStep,
  recordMissionResponse,
  restoreMissionAttempt,
  startMissionAttempt,
} from './attempt';
import {
  getMissionHint,
  getMissionStepFeedback,
  isAcceptedChoice,
  validateMission,
} from './mission';
import {
  generateStoryReading,
  solveStoryReading,
  HARD_STORY_BANK,
  STORY_BANK,
} from './storyReading';

const timestamp = '2026-12-21T03:00:00.000Z';

describe('story bank', () => {
  it('holds twenty-four reviewed stories with unique ids and prompts', () => {
    expect(STORY_BANK).toHaveLength(24);
    expect(new Set(STORY_BANK.map((story) => story.storyId)).size).toBe(24);
    expect(new Set(STORY_BANK.map((story) => `${story.title}\n${story.text}`)).size).toBe(24);
    // The parent-reviewed level sample leads the bank.
    expect(STORY_BANK[0].storyId).toBe('hat-dau-cua-an');
  });

  it('every story carries its whole ladder, a variant set, and target words in the text', () => {
    for (const story of STORY_BANK) {
      expect(() => solveStoryReading(story)).not.toThrow();
      expect(story.targetWords).toHaveLength(2);
      for (const word of story.targetWords) expect(story.text).toContain(word);
      expect(story.text).toContain(story.inferenceEvidence);
      expect(story.variant).toBeDefined();
      expect(story.text).toContain(story.variant!.inferenceEvidence);
      // The two sets ask about different new words.
      expect(story.variant!.wordMeaning.prompt).not.toBe(story.wordMeaning.prompt);
      // Four plausible choices: elimination alone cannot answer the question.
      for (const question of [
        story.wordMeaning,
        story.recall,
        story.inference,
        story.lesson,
        story.variant!.wordMeaning,
        story.variant!.recall,
        story.variant!.inference,
      ]) {
        expect(question.choices).toHaveLength(4);
      }
    }
  });

  it('holds twelve tier-2 harder stories with three new words and four choices', () => {
    expect(HARD_STORY_BANK).toHaveLength(12);
    const ids = new Set([...STORY_BANK, ...HARD_STORY_BANK].map((story) => story.storyId));
    expect(ids.size).toBe(36);
    for (const story of HARD_STORY_BANK) {
      expect(story.tier).toBe(2);
      expect(() => solveStoryReading(story)).not.toThrow();
      expect(() => solveStoryReading({ ...story, variantIndex: 1 })).not.toThrow();
      expect(story.targetWords).toHaveLength(3);
      for (const word of story.targetWords) expect(story.text).toContain(word);
      expect(story.text).toContain(story.inferenceEvidence);
      expect(story.text).toContain(story.variant!.inferenceEvidence);
      expect(story.variant!.wordMeaning.prompt).not.toBe(story.wordMeaning.prompt);
      for (const question of [
        story.wordMeaning,
        story.recall,
        story.inference,
        story.lesson,
        story.variant!.wordMeaning,
        story.variant!.recall,
        story.variant!.inference,
      ]) {
        expect(question.choices).toHaveLength(4);
      }
    }
  });

  it('hard stories only join the pool when asked, then mix with the warm-up bank', () => {
    const warmUpTiers = new Set(
      Array.from({ length: 200 }, (_, seed) => generateStoryReading({ seed }).parameters.tier ?? 1)
    );
    expect(warmUpTiers).toEqual(new Set([1]));
    const mixedTiers = new Set(
      Array.from(
        { length: 200 },
        (_, seed) => generateStoryReading({ seed, hardStories: true }).parameters.tier ?? 1
      )
    );
    expect(mixedTiers).toEqual(new Set([1, 2]));
    const hard = generateStoryReading({
      seed: 5,
      parameters: { ...HARD_STORY_BANK[0], variantIndex: 0 },
    });
    expect(hard.steps[0].choices).toHaveLength(4);
    expect(validateMission(hard)).toBe(true);
  });

  it('rejects a tier-2 story without three words or four choices', () => {
    const thin = structuredClone(HARD_STORY_BANK[0]);
    thin.targetWords = thin.targetWords.slice(0, 2);
    expect(() => generateStoryReading({ seed: 1, parameters: thin })).toThrow();
    const short = structuredClone(HARD_STORY_BANK[0]);
    short.inference.choices = short.inference.choices.slice(0, 3);
    expect(() => generateStoryReading({ seed: 1, parameters: short })).toThrow();
  });
});

describe('generateStoryReading', () => {
  it('guided missions climb word meaning, recall, inference, lesson, opinion', () => {
    const mission = generateStoryReading({ seed: 42, parameters: STORY_BANK[0] });
    expect(mission.family).toBe('story_reading');
    expect(mission.steps.map((step) => step.id)).toEqual([
      'word_meaning',
      'recall',
      'inference',
      'lesson',
      'final',
    ]);
    expect(mission.steps.map((step) => step.objective)).toEqual([
      'story_word_meaning',
      'story_recall',
      'story_inference',
      'story_lesson',
      'story_opinion',
    ]);
    expect(mission.prompt).toContain('Hạt đậu của An');
    expect(mission.solution.lesson).toBe('Việc gì cũng cần thời gian, phải kiên nhẫn');
    expect(validateMission(mission)).toBe(true);
  });

  it('the opinion step accepts every favourite part with its reason', () => {
    const mission = generateStoryReading({ seed: 7, parameters: STORY_BANK[1] });
    const opinion = mission.steps.at(-1)!;
    expect(opinion.choices).toHaveLength(3);
    for (const choice of opinion.choices) {
      expect(isAcceptedChoice(opinion, choice.id)).toBe(true);
    }
  });

  it('independent missions keep only the lesson question as the final step', () => {
    const mission = generateStoryReading({ seed: 7, support: 'independent' });
    expect(mission.steps).toHaveLength(1);
    expect(mission.steps[0].id).toBe('final');
    expect(mission.steps[0].objective).toBe('story_lesson');
    expect(validateMission(mission)).toBe(true);
  });

  it('is deterministic per seed and varies the story across seeds', () => {
    expect(generateStoryReading({ seed: 99 })).toEqual(generateStoryReading({ seed: 99 }));
    const stories = new Set(
      Array.from({ length: 120 }, (_, seed) => generateStoryReading({ seed }).parameters.storyId)
    );
    expect(stories.size).toBeGreaterThan(12);
  });

  it('the seed picks the question set, so a repeated story asks different questions', () => {
    const base = generateStoryReading({
      seed: 3,
      parameters: { ...STORY_BANK[0], variantIndex: 0 },
    });
    const variant = generateStoryReading({
      seed: 3,
      parameters: { ...STORY_BANK[0], variantIndex: 1 },
    });
    expect(base.steps[0].prompt).toContain('kiên nhẫn');
    expect(variant.steps[0].prompt).toContain('sốt ruột');
    expect(variant.prompt).not.toBe(base.prompt);
    expect(validateMission(base)).toBe(true);
    expect(validateMission(variant)).toBe(true);
    const indexes = new Set(
      Array.from(
        { length: 60 },
        (_, seed) => generateStoryReading({ seed }).parameters.variantIndex
      )
    );
    expect(indexes).toEqual(new Set([0, 1]));
  });

  it('rejects unreviewed story definitions', () => {
    const broken = structuredClone(STORY_BANK[0]);
    broken.targetWords = ['không có trong truyện'];
    expect(() => generateStoryReading({ seed: 1, parameters: broken })).toThrow();
    const noCorrect = structuredClone(STORY_BANK[0]);
    noCorrect.lesson.choices.forEach((choice) => delete choice.correct);
    expect(() => generateStoryReading({ seed: 1, parameters: noCorrect })).toThrow();
    const orphanVariant = structuredClone(STORY_BANK[0]);
    delete orphanVariant.variant;
    orphanVariant.variantIndex = 1;
    expect(() => generateStoryReading({ seed: 1, parameters: orphanVariant })).toThrow();
  });
});

describe('story attempt flow', () => {
  it('completes through the ladder and restores from storage shape', () => {
    const mission = generateStoryReading({ seed: 5, parameters: STORY_BANK[2] });
    let attempt = startMissionAttempt(mission, 'player-1', 'attempt-1', timestamp, 'training');
    let minute = 0;
    while (getActiveMissionStep(attempt)) {
      const stepId = getActiveMissionStep(attempt)!;
      const step = mission.steps.find((item) => item.id === stepId)!;
      minute += 1;
      attempt = recordMissionResponse(attempt, {
        eventId: `event-${minute}`,
        stepId,
        choiceId: step.correctChoiceId,
        timestamp: `2026-12-21T03:0${minute}:00.000Z`,
        responseTimeMs: 4000,
      });
    }
    expect(attempt.completedAt).toBeDefined();
    expect(attempt.responses.every((response) => response.correct && !response.assisted)).toBe(
      true
    );
    expect(restoreMissionAttempt(structuredClone(attempt))).toEqual(attempt);
  });

  it('stored attempts from the three-choice bank still validate and restore', () => {
    const legacy = structuredClone(STORY_BANK[0]);
    for (const question of [
      legacy.wordMeaning,
      legacy.recall,
      legacy.inference,
      legacy.lesson,
      legacy.variant!.wordMeaning,
      legacy.variant!.recall,
      legacy.variant!.inference,
    ]) {
      question.choices = question.choices.slice(0, 3);
    }
    const mission = generateStoryReading({ seed: 11, parameters: legacy });
    expect(validateMission(mission)).toBe(true);
    let attempt = startMissionAttempt(mission, 'player-1', 'legacy-1', timestamp, 'adventure');
    const step = mission.steps[0];
    attempt = recordMissionResponse(attempt, {
      eventId: 'legacy-event-1',
      stepId: step.id,
      choiceId: step.correctChoiceId,
      timestamp,
      responseTimeMs: 3000,
    });
    expect(restoreMissionAttempt(structuredClone(attempt))).toEqual(attempt);
  });

  it('hints name the new words, quote the evidence, and close with the lesson', () => {
    const mission = generateStoryReading({
      seed: 5,
      parameters: { ...STORY_BANK[2], variantIndex: 0 },
    });
    expect(getMissionHint(mission, 'strategy')).toContain('thật thà');
    expect(getMissionHint(mission, 'partial')).toContain('Nam cứ lo lắng');
    expect(getMissionHint(mission, 'worked')).toBe(mission.parameters.lessonText);
    expect(getMissionStepFeedback(mission, 'inference')).toContain('Nam cứ lo lắng');
    expect(getMissionStepFeedback(mission, 'word_meaning')).toContain('in đậm');
  });
});
