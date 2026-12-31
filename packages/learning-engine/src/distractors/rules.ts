import type { BaseQuestion } from '../questions/types';

/**
 * Returns an ordered list of candidate common mistake values for a question based on its skill.
 *
 * Candidates model real cognitive misconceptions in primary math:
 * - basic_addition / addition_within_10: opposite operation, addend repetition, off-by-two
 * - make_10 / cross_10_addition: undecomposed make-10 (10 + addend), decade omission (mod 10), stopping at 10
 * - basic_subtraction: opposite operation (addition), repeating minuend, off-by-two
 * - cross_10_subtraction: smaller-from-larger digit reversal, stopping at 10, direct 10-subtraction
 * - mixed_operations: wrong operation confusion
 * - multiplication_below_10: repeated-addition confusion, off-by-one factor, off-by-ten
 * - division_below_10: nearby quotient, divisor confusion
 */
export function getCommonMistakeCandidates(question: BaseQuestion): number[] {
  const { left, right, operation, skill } = question;
  const answer = question.answer ?? question.correctAnswer;
  const candidates: number[] = [];

  switch (skill) {
    case 'addition_within_100': {
      // Missing a carried ten, adding an extra ten, or confusing the operation.
      candidates.push(answer - 10, answer + 10, Math.abs(left - right));
      break;
    }

    case 'subtraction_within_100': {
      // Subtracting the smaller ones digit from the larger without borrowing.
      const tensDifference = Math.floor(left / 10) * 10 - Math.floor(right / 10) * 10;
      candidates.push(tensDifference + Math.abs((left % 10) - (right % 10)));
      candidates.push(answer + 10, answer - 10, left + right);
      break;
    }

    case 'addition_within_1000': {
      // Missing a carried ten or hundred, adding an extra one, or confusing the operation.
      candidates.push(answer - 10, answer + 10, answer - 100, answer + 100, Math.abs(left - right));
      break;
    }

    case 'subtraction_within_1000': {
      // Subtracting the smaller digit from the larger in each place without borrowing.
      const digitDifference = (place: number) =>
        Math.abs((Math.floor(left / place) % 10) - (Math.floor(right / place) % 10)) * place;
      candidates.push(digitDifference(100) + digitDifference(10) + digitDifference(1));
      candidates.push(answer + 10, answer - 10, answer + 100, answer - 100, left + right);
      break;
    }

    case 'basic_addition':
    case 'addition_within_10': {
      // 1. Operation confusion: subtraction instead of addition
      if (left !== right) {
        candidates.push(Math.abs(left - right));
      }
      // 2. Addend repetition (child answers one of the addends, usually the larger)
      candidates.push(Math.max(left, right));
      // 3. Off-by-two (skip counting or finger boundary mistake)
      candidates.push(answer + 2);
      if (answer - 2 > 0) {
        candidates.push(answer - 2);
      }
      break;
    }

    case 'make_10':
    case 'cross_10_addition': {
      // 1. Undecomposed make-10: Child turns the anchor into 10, but fails to decompose
      // the second addend and adds the entire other number (e.g. 8 + 7 -> 10 + 7 = 17, 9 + 4 -> 10 + 4 = 14)
      const anchor = Math.max(left, right);
      const other = Math.min(left, right);
      candidates.push(10 + other);
      if (anchor !== 10) {
        candidates.push(10 + anchor);
      }

      // 2. Decade omission / unit-digit only: Child computes only the unit digit
      // (e.g., 8 + 7 -> 5, 9 + 4 -> 3)
      const unitDigit = (left + right) % 10;
      if (unitDigit > 0) {
        candidates.push(unitDigit);
      }

      // 3. Stopping at 10: Child stops when they hit the 10-anchor
      if (answer !== 10) {
        candidates.push(10);
      }

      // 4. Operation confusion: subtraction
      if (left !== right) {
        candidates.push(Math.abs(left - right));
      }

      // 5. Off-by-two
      candidates.push(answer + 2);
      if (answer - 2 > 0) {
        candidates.push(answer - 2);
      }
      break;
    }

    case 'basic_subtraction': {
      // 1. Operation confusion: addition instead of subtraction (e.g. 8 - 3 -> 11, 6 - 2 -> 8)
      candidates.push(left + right);

      // 2. Repeating minuend (child sees left operand and repeats it)
      candidates.push(left);

      // 3. Off-by-two
      candidates.push(answer + 2);
      if (answer - 2 > 0) {
        candidates.push(answer - 2);
      }
      break;
    }

    case 'cross_10_subtraction': {
      // Minuend is between 11 and 18, subtrahend between 2 and 9
      const onesDigit = left % 10;

      // 1. Smaller-from-larger digit reversal (classic math education bug: child subtracts ones digit from subtrahend)
      // e.g., 13 - 5: 5 - 3 = 2 or 12
      if (right > onesDigit) {
        const diff = right - onesDigit;
        candidates.push(diff);
        candidates.push(10 + diff);
      }

      // 2. Subtract from 10 directly and ignore the ones: 10 - right (e.g., 13 - 5 -> 10 - 5 = 5)
      const subFromTen = 10 - right;
      if (subFromTen > 0) {
        candidates.push(subFromTen);
      }

      // 3. Stopping at 10 (incomplete decomposition)
      candidates.push(10);

      // 4. Operation confusion: addition instead of subtraction
      candidates.push(left + right);

      // 5. Off-by-two
      candidates.push(answer + 2);
      if (answer - 2 > 0) {
        candidates.push(answer - 2);
      }
      break;
    }

    case 'mixed_operations': {
      // Primary misconception in mixed operations is applying the wrong operation
      if (operation === 'add') {
        if (left !== right) {
          candidates.push(Math.abs(left - right));
        }
        // Undecomposed make-10 for additions crossing 10
        const other = Math.min(left, right);
        candidates.push(10 + other);
        const unitDigit = (left + right) % 10;
        if (unitDigit > 0) candidates.push(unitDigit);
      } else {
        candidates.push(left + right);
        const onesDigit = left % 10;
        if (right > onesDigit) {
          candidates.push(right - onesDigit);
        }
      }
      candidates.push(answer + 2);
      if (answer - 2 > 0) {
        candidates.push(answer - 2);
      }
      break;
    }

    case 'multiplication_below_10': {
      // 1. Repeated-addition confusion: child adds instead of multiplying (e.g. 7 × 8 -> 15)
      candidates.push(left + right);

      // 2. Off-by-one factor: recalls the neighboring times-table fact
      // (e.g. 7 × 8 -> 7 × 7 = 49 or 7 × 9 = 63)
      candidates.push((left - 1) * right);
      candidates.push((left + 1) * right);
      candidates.push(left * (right - 1));
      candidates.push(left * (right + 1));

      // 3. Off-by-ten
      candidates.push(answer + 10);
      if (answer - 10 > 0) {
        candidates.push(answer - 10);
      }
      break;
    }

    case 'division_below_10': {
      // 1. Nearby quotient: child recalls the neighboring division fact
      // (e.g. 56 ÷ 7 -> 7 or 9 instead of 8)
      candidates.push(answer + 1);
      candidates.push(answer + 2);
      if (answer - 1 > 0) {
        candidates.push(answer - 1);
      }
      if (answer - 2 > 0) {
        candidates.push(answer - 2);
      }

      // 2. Divisor confusion: child answers with the divisor itself (e.g. 56 ÷ 7 -> 7)
      if (right !== answer) {
        candidates.push(right);
      }
      break;
    }

    default: {
      const _exhaustive: never = skill;
      throw new Error(`Unsupported skill: ${_exhaustive}`);
    }
  }

  return candidates;
}

/**
 * Selects the best valid common mistake value for the question.
 *
 * Ensures:
 * - Candidate is not equal to the correct answer.
 * - Candidate fits the skill's range (up to 25 for early skills, 90 for below-10
 *   multiplication/division skills, 110 for within-100 skills).
 * - When the answer is 1, preserve 0 for too_low.
 */
export function selectCommonMistakeValue(question: BaseQuestion): number {
  const answer = question.answer ?? question.correctAnswer;
  const candidates = getCommonMistakeCandidates(question);
  const maxValue =
    question.skill === 'addition_within_1000' || question.skill === 'subtraction_within_1000'
      ? 1100
      : question.skill === 'addition_within_100' || question.skill === 'subtraction_within_100'
        ? 110
        : question.skill === 'multiplication_below_10' || question.skill === 'division_below_10'
          ? 90
          : 25;

  for (const val of candidates) {
    if (val === answer) continue;
    if (val <= 0) continue;
    if (val > maxValue) continue;
    // If answer is 1, keep val > 1 so that too_low can use 0 without collision
    if (answer === 1 && val <= 1) continue;
    return val;
  }

  // Fallback if all candidates collided
  if (answer === 1) return 3;
  return answer > 2 ? answer - 2 : answer + 2;
}

/**
 * Selects a plausible answer below the correct answer.
 * Must be < answer, >= 0, and not equal to the excluded value (common mistake).
 */
export function selectTooLowValue(answer: number, excludeValue: number): number {
  for (let offset = 1; offset <= answer; offset++) {
    const candidate = answer - offset;
    if (candidate >= 0 && candidate !== excludeValue) {
      return candidate;
    }
  }

  // Edge case safety fallback
  return answer > 1 ? answer - 1 : 0;
}

/**
 * Selects a plausible answer above the correct answer.
 * Must be > answer, not equal to the excluded value (common mistake), and close to the answer.
 */
export function selectTooHighValue(answer: number, excludeValue: number): number {
  for (let offset = 1; offset <= 10; offset++) {
    const candidate = answer + offset;
    if (candidate !== excludeValue) {
      return candidate;
    }
  }

  return answer + 1 !== excludeValue ? answer + 1 : answer + 2;
}
