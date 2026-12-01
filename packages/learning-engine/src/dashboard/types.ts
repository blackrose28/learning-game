import type { Operation, Skill } from '../curriculum';
import type { PracticeRecommendation } from '../recommendations/types';
import type { MasteryLevel } from '../skills/types';

export type WeakerOperation =
  'addition' | 'subtraction' | 'multiplication' | 'division' | 'equal' | 'insufficient_data';

export interface OperationAccuracy {
  operation: Operation;
  accuracy: number;
  attempts: number;
  correct: number;
  isWeakest: boolean;
}

export type PerformanceTrendStatus = 'improving' | 'declining' | 'steady' | 'insufficient_data';

export interface TodayDashboardMetrics {
  arrowsUsed: number;
  arrowsAllowed: number;
  arrowsRemaining: number;
  /** Arrows spent on Adventure reasoning missions; counted in arrowsUsed, never in accuracy. */
  missionArrows: number;
  sessionStatus: 'not_started' | 'in_progress' | 'completed';
  attemptsCount: number;
  hitsCount: number;
  accuracy: number;
  additionAccuracy: number;
  subtractionAccuracy: number;
  averageResponseTimeMs: number;
  hintRate: number;
  hintsUsed: number;
}

export interface OverallDashboardMetrics {
  totalAttempts: number;
  totalHits: number;
  accuracy: number;
  totalSessions: number;
  completedSessions: number;
  daysPracticed: number;
  additionAttempts: number;
  additionCorrect: number;
  additionAccuracy: number;
  subtractionAttempts: number;
  subtractionCorrect: number;
  subtractionAccuracy: number;
  averageResponseTimeMs: number;
  hintsUsed: number;
  hintRate: number;
}

export interface OperationComparison {
  weakerOperation: WeakerOperation;
  operations: OperationAccuracy[];
  difference: number; // best accuracy minus weakest accuracy
  summary: string;
}

export type SkillCategory =
  'addition' | 'subtraction' | 'multiplication' | 'division' | 'foundations';

export interface SkillSummaryItem {
  skillId: Skill;
  name: string;
  category: SkillCategory;
  attempts: number;
  correct: number;
  accuracy: number;
  recentAccuracy: number;
  masteryLevel: MasteryLevel;
  isWeak: boolean;
  averageResponseTimeMs: number;
  hintsUsed: number;
  hintRate: number;
}

export interface WeakPairDetail {
  pairKey: string;
  left: number;
  operation: Operation;
  right: number;
  expectedAnswer: number;
  attempts: number;
  correct: number;
  misses: number;
  accuracy: number;
  averageResponseTimeMs: number;
  systematicMistake?: {
    wrongAnswer: number;
    count: number;
  };
}

export interface DailyOperationPoint {
  operation: Operation;
  attempts: number;
  hits: number;
  accuracy: number;
}

export interface DailyChartPoint {
  date: string; // YYYY-MM-DD
  dayOfWeek: string; // Mon, Tue, Wed...
  arrowsUsed: number;
  attempts: number;
  hits: number;
  accuracy: number;
  /** Per-operation breakdown for this day; only operations practiced that day appear. */
  operations: DailyOperationPoint[];
}

export interface OperationTrend {
  operation: Operation;
  status: PerformanceTrendStatus;
  recentAccuracy: number;
  baselineAccuracy: number;
  changePercentage: number;
  attempts: number;
  /**
   * True for the operation with the lowest recent accuracy among operations with
   * enough data to judge a trend. Set only when at least two operations qualify,
   * so a single practiced operation is never labelled the weakest by default.
   */
  isWeakestTrend: boolean;
  summary: string;
}

export interface PerformanceTrend {
  status: PerformanceTrendStatus;
  recentAccuracy: number;
  baselineAccuracy: number;
  changePercentage: number;
  summary: string;
  history: DailyChartPoint[];
  /** One trend per operation, in add / subtract / multiply / divide order. */
  operationTrends: OperationTrend[];
}

export interface ParentDashboardData {
  playerId: string;
  date: string;
  today: TodayDashboardMetrics;
  overall: OverallDashboardMetrics;
  operationComparison: OperationComparison;
  skills: SkillSummaryItem[];
  weakSkills: SkillSummaryItem[];
  weakPairs: WeakPairDetail[];
  trend: PerformanceTrend;
  recommendation?: PracticeRecommendation;
}
