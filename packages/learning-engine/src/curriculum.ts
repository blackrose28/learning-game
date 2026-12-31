export type Operation = 'add' | 'subtract' | 'multiply' | 'divide';

/**
 * Display symbol for an arithmetic operation.
 */
export function operationSymbol(operation: Operation): string {
  switch (operation) {
    case 'add':
      return '+';
    case 'subtract':
      return '-';
    case 'multiply':
      return '×';
    case 'divide':
      return '÷';
  }
}

export type SkillId =
  | 'basic_addition'
  | 'addition_within_10'
  | 'make_10'
  | 'cross_10_addition'
  | 'basic_subtraction'
  | 'cross_10_subtraction'
  | 'mixed_operations'
  | 'addition_within_100'
  | 'subtraction_within_100'
  | 'multiplication_below_10'
  | 'division_below_10'
  | 'addition_within_1000'
  | 'subtraction_within_1000';

export type Skill = SkillId;

export interface SkillDefinition {
  id: SkillId;
  name: string;
  description: string;
  operations: Operation[];
  examples: string[];
}

export interface CurriculumLevel {
  id: string;
  levelNumber: number;
  name: string;
  goal: string;
  skills: Skill[];
  examples: string[];
}

// The next stage builds on the original within-20 curriculum.
const WITHIN_100_SKILL_DEFINITIONS: Pick<
  Record<SkillId, SkillDefinition>,
  'addition_within_100' | 'subtraction_within_100'
> = {
  addition_within_100: {
    id: 'addition_within_100',
    name: 'Addition within 100',
    description: 'Add tens and ones with sums up to 100, including carrying to the next ten.',
    operations: ['add'],
    examples: ['12 + 5', '28 + 7', '34 + 25', '67 + 33'],
  },
  subtraction_within_100: {
    id: 'subtraction_within_100',
    name: 'Subtraction within 100',
    description: 'Subtract from numbers over 10 up to 100, including borrowing a ten.',
    operations: ['subtract'],
    examples: ['18 - 5', '32 - 7', '76 - 24', '100 - 37'],
  },
};

const WITHIN_100_CURRICULUM_LEVELS: readonly CurriculumLevel[] = [
  {
    id: 'level_8',
    levelNumber: 8,
    name: 'Addition within 100',
    goal: 'Add tens and ones, carrying when needed, with sums up to 100.',
    skills: ['addition_within_100'],
    examples: ['12 + 5', '28 + 7', '34 + 25', '67 + 33'],
  },
  {
    id: 'level_9',
    levelNumber: 9,
    name: 'Subtraction within 100',
    goal: 'Subtract tens and ones, borrowing when needed, from numbers up to 100.',
    skills: ['subtraction_within_100'],
    examples: ['18 - 5', '32 - 7', '76 - 24', '100 - 37'],
  },
];

// Times-table fluency: factors, divisors, and quotients below 10.
const BELOW_10_MULT_DIV_SKILL_DEFINITIONS: Pick<
  Record<SkillId, SkillDefinition>,
  'multiplication_below_10' | 'division_below_10'
> = {
  multiplication_below_10: {
    id: 'multiplication_below_10',
    name: 'Multiplication below 10',
    description: 'Multiply numbers below 10, building times-table fluency with products up to 81.',
    operations: ['multiply'],
    examples: ['3 × 4', '7 × 8', '6 × 6', '9 × 5'],
  },
  division_below_10: {
    id: 'division_below_10',
    name: 'Division below 10',
    description:
      'Divide using known multiplication facts, with divisors and quotients below 10 and no remainders.',
    operations: ['divide'],
    examples: ['12 ÷ 3', '56 ÷ 7', '36 ÷ 6', '81 ÷ 9'],
  },
};

// Three-digit addition and subtraction, as introduced in grade 2 (phạm vi 1000).
const WITHIN_1000_SKILL_DEFINITIONS: Pick<
  Record<SkillId, SkillDefinition>,
  'addition_within_1000' | 'subtraction_within_1000'
> = {
  addition_within_1000: {
    id: 'addition_within_1000',
    name: 'Addition within 1000',
    description:
      'Add hundreds, tens and ones with sums up to 1000, including carrying to the next place.',
    operations: ['add'],
    examples: ['345 + 213', '456 + 278', '120 + 340', '678 + 322'],
  },
  subtraction_within_1000: {
    id: 'subtraction_within_1000',
    name: 'Subtraction within 1000',
    description:
      'Subtract hundreds, tens and ones from numbers up to 1000, including borrowing across places.',
    operations: ['subtract'],
    examples: ['789 - 345', '612 - 278', '1000 - 456', '540 - 120'],
  },
};

const WITHIN_1000_CURRICULUM_LEVELS: readonly CurriculumLevel[] = [
  {
    id: 'level_12',
    levelNumber: 12,
    name: 'Addition within 1000',
    goal: 'Add hundreds, tens and ones, carrying when needed, with sums up to 1000.',
    skills: ['addition_within_1000'],
    examples: ['345 + 213', '456 + 278', '120 + 340', '678 + 322'],
  },
  {
    id: 'level_13',
    levelNumber: 13,
    name: 'Subtraction within 1000',
    goal: 'Subtract hundreds, tens and ones, borrowing when needed, from numbers up to 1000.',
    skills: ['subtraction_within_1000'],
    examples: ['789 - 345', '612 - 278', '1000 - 456', '540 - 120'],
  },
];

const BELOW_10_MULT_DIV_CURRICULUM_LEVELS: readonly CurriculumLevel[] = [
  {
    id: 'level_10',
    levelNumber: 10,
    name: 'Multiplication below 10',
    goal: 'Multiply numbers below 10 fluently, recalling times-table facts.',
    skills: ['multiplication_below_10'],
    examples: ['3 × 4', '7 × 8', '6 × 6', '9 × 5'],
  },
  {
    id: 'level_11',
    levelNumber: 11,
    name: 'Division below 10',
    goal: 'Divide using related multiplication facts, with no remainders.',
    skills: ['division_below_10'],
    examples: ['12 ÷ 3', '56 ÷ 7', '36 ÷ 6', '81 ÷ 9'],
  },
];

export const SKILL_DEFINITIONS: Record<SkillId, SkillDefinition> = {
  basic_addition: {
    id: 'basic_addition',
    name: 'Basic addition',
    description: 'Build basic addition fluency with single-digit addends and small sums.',
    operations: ['add'],
    examples: ['1 + 2', '3 + 4', '5 + 2'],
  },
  addition_within_10: {
    id: 'addition_within_10',
    name: 'Addition within 10',
    description: 'Become comfortable with sums ≤ 10.',
    operations: ['add'],
    examples: ['6 + 3', '7 + 2', '5 + 5'],
  },
  make_10: {
    id: 'make_10',
    name: 'Make 10',
    description: 'Break a number apart so the first number reaches 10.',
    operations: ['add'],
    examples: ['8 + 7 (8 + 2 = 10, 7 - 2 = 5, 10 + 5 = 15)'],
  },
  cross_10_addition: {
    id: 'cross_10_addition',
    name: 'Addition crossing 10',
    description: 'Apply make-10 automatically for addition with sums crossing 10.',
    operations: ['add'],
    examples: ['8 + 5', '8 + 7', '9 + 4', '7 + 6', '9 + 8'],
  },
  basic_subtraction: {
    id: 'basic_subtraction',
    name: 'Basic subtraction',
    description: 'Build subtraction fluency within 10.',
    operations: ['subtract'],
    examples: ['8 - 3', '9 - 4', '10 - 6'],
  },
  cross_10_subtraction: {
    id: 'cross_10_subtraction',
    name: 'Subtraction crossing 10',
    description: 'Subtract crossing the 10 boundary using visual decomposition where necessary.',
    operations: ['subtract'],
    examples: ['13 - 5', '15 - 7', '17 - 9'],
  },
  mixed_operations: {
    id: 'mixed_operations',
    name: 'Mixed operations',
    description: 'Choose the correct operation and solve without relying on a predictable pattern.',
    operations: ['add', 'subtract'],
    examples: ['8 + 7', '16 - 8', '9 + 6', '14 - 7'],
  },
  ...WITHIN_100_SKILL_DEFINITIONS,
  ...BELOW_10_MULT_DIV_SKILL_DEFINITIONS,
  ...WITHIN_1000_SKILL_DEFINITIONS,
};

export const CURRICULUM_LEVELS: readonly CurriculumLevel[] = [
  {
    id: 'level_1',
    levelNumber: 1,
    name: 'Basic addition',
    goal: 'Build basic addition fluency.',
    skills: ['basic_addition'],
    examples: ['1 + 2', '3 + 4', '5 + 2'],
  },
  {
    id: 'level_2',
    levelNumber: 2,
    name: 'Addition within 10',
    goal: 'Become comfortable with sums ≤ 10.',
    skills: ['addition_within_10'],
    examples: ['6 + 3', '7 + 2', '5 + 5'],
  },
  {
    id: 'level_3',
    levelNumber: 3,
    name: 'Make 10',
    goal: 'Break a number apart so the first number reaches 10.',
    skills: ['make_10'],
    examples: ['8 + 7'],
  },
  {
    id: 'level_4',
    levelNumber: 4,
    name: 'Addition crossing 10',
    goal: 'Apply make-10 automatically.',
    skills: ['cross_10_addition'],
    examples: ['8 + 5', '8 + 7', '9 + 4', '7 + 6', '9 + 8'],
  },
  {
    id: 'level_5',
    levelNumber: 5,
    name: 'Basic subtraction',
    goal: 'Build subtraction fluency.',
    skills: ['basic_subtraction'],
    examples: ['8 - 3', '9 - 4', '10 - 6'],
  },
  {
    id: 'level_6',
    levelNumber: 6,
    name: 'Subtraction crossing 10',
    goal: 'Use visual decomposition where necessary.',
    skills: ['cross_10_subtraction'],
    examples: ['13 - 5', '15 - 7', '17 - 9'],
  },
  {
    id: 'level_7',
    levelNumber: 7,
    name: 'Mixed operations',
    goal: 'Choose the correct operation and solve without relying on a predictable pattern.',
    skills: ['mixed_operations'],
    examples: ['8 + 7', '16 - 8', '9 + 6', '14 - 7'],
  },
  ...WITHIN_100_CURRICULUM_LEVELS,
  ...BELOW_10_MULT_DIV_CURRICULUM_LEVELS,
  ...WITHIN_1000_CURRICULUM_LEVELS,
];

export function getSkillDefinition(skillId: Skill): SkillDefinition | undefined {
  return SKILL_DEFINITIONS[skillId];
}

export function getAllSkills(): readonly SkillDefinition[] {
  return Object.values(SKILL_DEFINITIONS);
}

export function getCurriculumLevel(id: string): CurriculumLevel | undefined {
  return CURRICULUM_LEVELS.find((level) => level.id === id);
}

export function getCurriculumLevelByNumber(levelNumber: number): CurriculumLevel | undefined {
  return CURRICULUM_LEVELS.find((level) => level.levelNumber === levelNumber);
}

export function getAllCurriculumLevels(): readonly CurriculumLevel[] {
  return CURRICULUM_LEVELS;
}

export function getSkillsForLevel(levelId: string): SkillDefinition[] {
  const level = getCurriculumLevel(levelId);
  if (!level) return [];
  return level.skills
    .map((skillId) => getSkillDefinition(skillId))
    .filter((skill): skill is SkillDefinition => skill !== undefined);
}
