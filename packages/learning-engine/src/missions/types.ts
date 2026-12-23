import type { Question } from '../questions/types';

export type MissionSupport = 'guided' | 'independent';
export type MissionFamily =
  | 'instruction_chain'
  | 'daily_collection'
  | 'unknown_start'
  | 'growing_gap_sequence'
  | 'max_sum_digit_cards'
  | 'remainder_decision'
  | 'unknown_group'
  | 'double_half_chain'
  | 'story_reading';
export const MISSION_FAMILIES: readonly MissionFamily[] = [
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
export type MissionObjective =
  | 'successor_vocabulary'
  | 'predecessor_vocabulary'
  | 'greater_by_vocabulary'
  | 'less_by_vocabulary'
  | 'difference_vocabulary'
  | 'sum_vocabulary'
  | 'step_order'
  | 'starting_amount'
  | 'repeated_change'
  | 'choose_operation'
  | 'dozen_vocabulary'
  | 'find_unknown'
  | 'reverse_changes'
  | 'term_position'
  | 'gap_observation'
  | 'extend_rule'
  | 'place_value'
  | 'choose_cards'
  | 'tens_placement'
  | 'maximize_sum'
  | 'remainder_quotient'
  | 'remainder_check'
  | 'remainder_decision'
  | 'grouping_operation'
  | 'unknown_factor'
  | 'ratio_observation'
  | 'extend_ratio'
  | 'story_word_meaning'
  | 'story_recall'
  | 'story_inference'
  | 'story_lesson'
  | 'story_opinion'
  | 'calculation'
  | 'calculation_over_20';
export type MissionStepId =
  | 'successor'
  | 'difference'
  | 'find_number'
  | 'combine'
  | 'next_operation'
  | 'start_amount'
  | 'repeated_change'
  | 'plan'
  | 'dozen_value'
  | 'find_unknown'
  | 'reverse_plan'
  | 'term_position'
  | 'observe_gap'
  | 'next_gap'
  | 'next_term'
  | 'place_value'
  | 'choose_cards'
  | 'tens_cards'
  | 'quotient'
  | 'check_remainder'
  | 'round_up'
  | 'choose_operation'
  | 'think_pair'
  | 'observe_ratio'
  | 'next_ratio'
  | 'word_meaning'
  | 'recall'
  | 'inference'
  | 'lesson'
  | 'final';
export type MissionHintLevel = 'strategy' | 'partial' | 'worked';

export interface InstructionChainParameters {
  number: number;
  minuend: number;
  addend: number;
}

export interface MissionChoice {
  id: string;
  label: string;
  value: number | string;
}

export interface MissionStep {
  id: MissionStepId;
  objective: MissionObjective;
  prompt: string;
  dependsOn: MissionStepId[];
  /** `cards` steps are answered by placing digit cards; their `choices` are empty. */
  input?: 'choice' | 'cards';
  /** The digit-card bank, in the order the problem lists it. Only on `cards` steps. */
  cards?: number[];
  choices: MissionChoice[];
  correctChoiceId: string;
  /**
   * Equivalent valid plans (for example, add-backs in either order, or every optimal card
   * arrangement). Includes correctChoiceId.
   */
  acceptedChoiceIds?: string[];
}

/** The number the chain starts from: "liền sau/trước", or "lớn/bé hơn … đơn vị". */
export type NumberRelation =
  | { kind: 'successor'; number: number }
  | { kind: 'predecessor'; number: number }
  | { kind: 'greater'; number: number; offset: number }
  | { kind: 'less'; number: number; offset: number };

export interface InstructionChainV2Parameters {
  relation: NumberRelation;
  /** "hiệu" computes other − found; "tổng" computes other + found. */
  combine: 'difference' | 'sum';
  other: number;
  finalOperation: 'add' | 'subtract';
  amount: number;
}

interface MissionBase<Family extends MissionFamily> {
  schemaVersion: 1;
  id: string;
  family: Family;
  locale: 'vi';
  seed: number;
  wording: 'school' | 'plain';
  support: MissionSupport;
  prompt: string;
  steps: MissionStep[];
}

/** Internal definition. Render through getMissionView to avoid revealing solutions. */
export interface InstructionChainMissionV1 extends MissionBase<'instruction_chain'> {
  templateId: 'instruction_chain_v1';
  parameters: InstructionChainParameters;
  solution: { successor: number; difference: number; answer: number };
}

export interface InstructionChainMissionV2 extends MissionBase<'instruction_chain'> {
  templateId: 'instruction_chain_v2';
  parameters: InstructionChainV2Parameters;
  solution: { found: number; combined: number; answer: number };
}

export type InstructionChainMission = InstructionChainMissionV1 | InstructionChainMissionV2;

export type DailyObjectKey = 'kun_cards' | 'stickers' | 'marbles' | 'stamps' | 'shells';

export interface DailyCollectionParameters {
  /** One of the generator's reviewed names. */
  name: string;
  object: DailyObjectKey;
  /** Amount before the first collection day. */
  start: number;
  /** Amount added on each of the days; 1 first, then repeated addition of 2 or more. */
  perDay: number;
  days: number;
}

/** Internal definition. Render through getMissionView to avoid revealing solutions. */
export interface DailyCollectionMission extends MissionBase<'daily_collection'> {
  templateId: 'daily_collection_v1';
  parameters: DailyCollectionParameters;
  solution: { added: number; answer: number };
}

export type UnknownStartAction =
  'eat' | 'give_sister' | 'give_friend' | 'use' | 'take_out' | 'lose';
export type UnknownStartItem = 'candy' | 'orange' | 'sticker' | 'marble';

export interface UnknownStartChange {
  action: UnknownStartAction;
  /** Spoken count: 4 means "4"; with unit "chuc" 1 means "1 chục" (10). */
  count: number;
  unit: 'one' | 'chuc';
}

export interface UnknownStartParameters {
  name: string;
  item: UnknownStartItem;
  /** Two removals, in the order the story tells them. */
  changes: [UnknownStartChange, UnknownStartChange];
  remaining: number;
}

/** Internal definition. Render through getMissionView to avoid revealing solutions. */
export interface UnknownStartMissionV1 extends MissionBase<'unknown_start'> {
  templateId: 'unknown_start_v1';
  parameters: UnknownStartParameters;
  /** Amounts in story order, after "chục" is converted, and the original amount. */
  solution: { amounts: [number, number]; answer: number };
}

export type UnknownStartV2LossAction = UnknownStartAction;
export type UnknownStartV2GainAction = 'receive' | 'buy' | 'pick_up';

/** One event in the story: the amount goes down (loss) or up (gain). */
export interface UnknownStartV2Change {
  kind: 'gain' | 'loss';
  action: UnknownStartV2LossAction | UnknownStartV2GainAction;
  /** Spoken count: 4 means "4"; with unit "chuc" 1 means "1 chục" (10). */
  count: number;
  unit: 'one' | 'chuc';
}

export interface UnknownStartV2Parameters {
  name: string;
  item: UnknownStartItem;
  /** Two or three events in the order the story tells them, each a gain or a loss. */
  changes: UnknownStartV2Change[];
  remaining: number;
}

export interface UnknownStartMissionV2 extends MissionBase<'unknown_start'> {
  templateId: 'unknown_start_v2';
  parameters: UnknownStartV2Parameters;
  /** Unsigned amounts in story order, after "chục" is converted, and the original amount. */
  solution: { amounts: number[]; answer: number };
}

export type UnknownStartMission = UnknownStartMissionV1 | UnknownStartMissionV2;

export interface GrowingGapSequenceParameters {
  /** Term 1. */
  first: number;
  /** The gap from term 1 to term 2. */
  firstGap: number;
  /** Each gap is this much bigger than the one before. */
  gapStep: number;
  /** How many leading terms the problem lists. */
  shown: number;
  /** The position asked for: one or two terms past the listed ones. */
  target: number;
}

/** Internal definition. Render through getMissionView to avoid revealing solutions. */
export interface GrowingGapSequenceMission extends MissionBase<'growing_gap_sequence'> {
  templateId: 'growing_gap_sequence_v1';
  parameters: GrowingGapSequenceParameters;
  /** Terms 1 through target, and the gaps between them (one fewer). */
  solution: { terms: number[]; gaps: number[]; answer: number };
}

export interface MaxSumDigitCardsParameters {
  name: string;
  /** Four or five distinct digits 1–9, in the order the problem lists them. */
  cards: number[];
}

/** Internal definition. Render through getMissionView to avoid revealing solutions. */
export interface MaxSumDigitCardsMission extends MissionBase<'max_sum_digit_cards'> {
  templateId: 'max_sum_digit_cards_v1';
  parameters: MaxSumDigitCardsParameters;
  /** The best total, found by trying every arrangement, and the first arrangement reaching it. */
  solution: { answer: number; arrangement: string };
}

export interface RemainderDecisionParameters {
  name: string;
  item: 'marble' | 'candy' | 'sticker' | 'book';
  container: 'box' | 'bag' | 'tray';
  total: number;
  perContainer: number;
}

/** Internal definition. Render through getMissionView to avoid revealing solutions. */
export interface RemainderDecisionMission extends MissionBase<'remainder_decision'> {
  templateId: 'remainder_decision_v1';
  parameters: RemainderDecisionParameters;
  solution: { quotient: number; remainder: number; answer: number };
}

export type UnknownGroupItem = 'marble' | 'candy' | 'sticker' | 'pencil';

export interface UnknownGroupParameters {
  name: string;
  item: UnknownGroupItem;
  total: number;
  perStack: number;
}

/** Internal definition. Render through getMissionView to avoid revealing solutions. */
export interface UnknownGroupMission extends MissionBase<'unknown_group'> {
  templateId: 'unknown_group_v1';
  parameters: UnknownGroupParameters;
  solution: { stacks: number; answer: number };
}

export interface DoubleHalfChainParameters {
  /** Term 1. */
  first: number;
  /** The rule: each term is this many times the one before. */
  ratio: 2 | 3 | 5;
  /** How many leading terms the problem lists. */
  shown: number;
  /** The position asked for: one or two terms past the listed ones. */
  target: number;
}

/** Internal definition. Render through getMissionView to avoid revealing solutions. */
export interface DoubleHalfChainMission extends MissionBase<'double_half_chain'> {
  templateId: 'double_half_chain_v1';
  parameters: DoubleHalfChainParameters;
  /** Terms 1 through target. */
  solution: { terms: number[]; answer: number };
}

/** One reviewed question in a story: three choices, exactly one marked correct. */
export interface StoryQuestion {
  prompt: string;
  choices: { label: string; correct?: boolean }[];
}

/**
 * A second question set for the same story: the other new word, a different detail, a different
 * "why". Re-reading a familiar story builds vocabulary; identical questions would only test memory.
 */
export interface StoryVariant {
  wordMeaning: StoryQuestion;
  recall: StoryQuestion;
  inference: StoryQuestion;
  inferenceEvidence: string;
}

/**
 * A reviewed short story (Truyện ngắn) with its full question ladder. The whole definition rides
 * in the mission parameters, so a stored attempt stays valid even if the bank is edited later.
 */
export interface StoryReadingParameters {
  storyId: string;
  title: string;
  /** The passage: 4–6 short sentences at tier 1, 8–10 at tier 2. Target words appear verbatim. */
  text: string;
  /** New words the story teaches, as they appear in the text: two at tier 1, three at tier 2. */
  targetWords: string[];
  /** Meaning of a target word, guessed from context. */
  wordMeaning: StoryQuestion;
  /** What happened, stated in the story. */
  recall: StoryQuestion;
  /** Why the character felt or acted that way; the evidence sentence is in the text. */
  inference: StoryQuestion;
  /** The sentence to re-read for the inference step, quoted in hints and feedback. */
  inferenceEvidence: string;
  /** What the story teaches. */
  lesson: StoryQuestion;
  /** The takeaway in one sentence, shown as the worked hint and on completion. */
  lessonText: string;
  /** Favourite part plus a reason. Every choice is accepted; there is no wrong opinion. */
  opinion: StoryQuestion;
  /** Optional second question set; the seed picks which set a mission asks. */
  variant?: StoryVariant;
  /** Which question set this mission asks: 0 for the base set, 1 for the variant. */
  variantIndex?: 0 | 1;
  /**
   * Difficulty tier. Absent or 1: the warm-up bank. 2: longer stories, three new words, four
   * plausible choices per question, feelings shown through actions instead of named.
   */
  tier?: 1 | 2;
}

/** Internal definition. Render through getMissionView to avoid revealing solutions. */
export interface StoryReadingMission extends MissionBase<'story_reading'> {
  templateId: 'story_reading_v1';
  parameters: StoryReadingParameters;
  solution: { lesson: string };
}

/** Guided-only visual support. Cells for unanswered steps stay blank; independent has none. */
export interface MissionDiagram {
  caption: string;
  rows: string[][];
}

export type ReasoningMission =
  | InstructionChainMission
  | DailyCollectionMission
  | UnknownStartMission
  | GrowingGapSequenceMission
  | MaxSumDigitCardsMission
  | RemainderDecisionMission
  | UnknownGroupMission
  | DoubleHalfChainMission
  | StoryReadingMission;

export type LearningTask =
  | { kind: 'arithmetic'; schemaVersion: 1; question: Question }
  | { kind: 'reasoning'; schemaVersion: 1; mission: ReasoningMission };

/** Normalize already-validated legacy questions without changing their history or IDs. */
export function normalizeLearningTask(task: Question | LearningTask): LearningTask {
  return 'kind' in task ? task : { kind: 'arithmetic', schemaVersion: 1, question: task };
}

export interface MissionResponse {
  sequence: number;
  eventId: string;
  stepId: MissionStepId;
  choiceId: string;
  correct: boolean;
  assisted: boolean;
  timestamp: string;
  responseTimeMs: number;
}

export interface MissionHintEvent {
  sequence: number;
  eventId: string;
  stepId: MissionStepId;
  level: MissionHintLevel;
  timestamp: string;
}

/**
 * Training is unlimited; an Adventure mission spends one daily arrow when it completes. A Challenge
 * mission is independent only: no hints, no timer, no arrow and no reward, evidence only.
 */
export type MissionMode = 'training' | 'adventure' | 'challenge';

export interface MissionAttempt {
  schemaVersion: 1;
  id: string;
  playerId: string;
  mission: ReasoningMission;
  mode: MissionMode;
  startedAt: string;
  completedAt?: string;
  responses: MissionResponse[];
  hints: MissionHintEvent[];
}

export interface StoredMissionAttempt {
  attempt: MissionAttempt;
  revision: number;
}

export interface MissionSaveRequest {
  schemaVersion: 1;
  attempt: MissionAttempt;
}

export interface MissionSaveResponse extends StoredMissionAttempt {
  schemaVersion: 1;
  disposition: 'created' | 'advanced' | 'unchanged' | 'stale';
}

export interface MissionAttemptPage {
  schemaVersion: 1;
  attempts: StoredMissionAttempt[];
  nextCursor: { startedAt: string; attemptId: string } | null;
}
