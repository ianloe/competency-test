import type { QuestionType, ProficiencyLevel } from '@competency/shared';

export interface ScoringThresholds {
  level1MinPct: number;
  level2MinPct: number;
  level3MinPct: number;
}

export interface ObjectiveQuestionForScoring {
  level: 1 | 2 | 3;
  type: QuestionType;
  optionsCount: number;
  correctAnswer: {
    optionIds?: string[];
    orderedIds?: string[];
  };
}

export interface CandidateResponseForScoring {
  optionIds?: string[];
  orderedIds?: string[];
}

export function scoreObjectiveQuestion(
  question: ObjectiveQuestionForScoring,
  response: CandidateResponseForScoring | null | undefined
): { pointsEarned: number; pointsAvailable: number } {
  if (question.type === 'written_scenario') {
    return { pointsEarned: 0, pointsAvailable: 0 };
  }

  const pointsAvailable = question.level; // Level 1 = 1, Level 2 = 2, Level 3 = 3
  if (!response) {
    return { pointsEarned: 0, pointsAvailable };
  }

  if (question.type === 'single_best') {
    const expected = question.correctAnswer.optionIds?.[0];
    const chosen = response.optionIds?.[0];
    const pointsEarned = expected && chosen && expected === chosen ? pointsAvailable : 0;
    return { pointsEarned, pointsAvailable };
  }

  if (question.type === 'multiple_select') {
    const expectedSet = new Set(question.correctAnswer.optionIds || []);
    if (expectedSet.size === 0) return { pointsEarned: 0, pointsAvailable };

    const chosenSet = new Set(response.optionIds || []);
    let correctSelections = 0;
    let incorrectSelections = 0;
    for (const id of chosenSet) {
      if (expectedSet.has(id)) correctSelections++;
      else incorrectSelections++;
    }
    const ratio = Math.max(0, (correctSelections - incorrectSelections) / expectedSet.size);
    const pointsEarned = Math.round(ratio * pointsAvailable * 100) / 100;
    return { pointsEarned, pointsAvailable };
  }

  if (question.type === 'ordering') {
    const expectedOrder = question.correctAnswer.orderedIds || [];
    if (expectedOrder.length === 0) return { pointsEarned: 0, pointsAvailable };

    const chosenOrder = response.orderedIds || [];
    let exactMatches = 0;
    for (let i = 0; i < expectedOrder.length; i++) {
      if (chosenOrder[i] === expectedOrder[i]) {
        exactMatches++;
      }
    }
    const ratio = exactMatches / expectedOrder.length;
    const pointsEarned = Math.round(ratio * pointsAvailable * 100) / 100;
    return { pointsEarned, pointsAvailable };
  }

  return { pointsEarned: 0, pointsAvailable };
}

export function mapPercentageToLevel(
  percentage: number,
  thresholds: ScoringThresholds = { level1MinPct: 40, level2MinPct: 60, level3MinPct: 80 }
): ProficiencyLevel {
  if (percentage >= thresholds.level3MinPct) return 3;
  if (percentage >= thresholds.level2MinPct) return 2;
  if (percentage >= thresholds.level1MinPct) return 1;
  return 0;
}

export function isSessionExpired(expiresAt: Date, now: Date = new Date()): boolean {
  return now.getTime() > expiresAt.getTime();
}
