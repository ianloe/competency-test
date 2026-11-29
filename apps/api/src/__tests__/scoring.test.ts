import { describe, it, expect } from 'vitest';
import {
  scoreObjectiveQuestion,
  mapPercentageToLevel,
  isSessionExpired
} from '../scoring.js';

describe('Phase 3 Scoring Engine & Boundaries', () => {
  it('maps boundary percentages accurately (39.9%, 40%, 60%, 80%)', () => {
    expect(mapPercentageToLevel(0)).toBe(0);
    expect(mapPercentageToLevel(39.9)).toBe(0);
    expect(mapPercentageToLevel(40)).toBe(1);
    expect(mapPercentageToLevel(59.99)).toBe(1);
    expect(mapPercentageToLevel(60)).toBe(2);
    expect(mapPercentageToLevel(79.99)).toBe(2);
    expect(mapPercentageToLevel(80)).toBe(3);
    expect(mapPercentageToLevel(100)).toBe(3);
  });

  it('scores single_best questions by level points (L1=1, L2=2, L3=3)', () => {
    expect(
      scoreObjectiveQuestion(
        { level: 1, type: 'single_best', optionsCount: 4, correctAnswer: { optionIds: ['a'] } },
        { optionIds: ['a'] }
      )
    ).toEqual({ pointsEarned: 1, pointsAvailable: 1 });

    expect(
      scoreObjectiveQuestion(
        { level: 3, type: 'single_best', optionsCount: 4, correctAnswer: { optionIds: ['b'] } },
        { optionIds: ['a'] }
      )
    ).toEqual({ pointsEarned: 0, pointsAvailable: 3 });
  });

  it('applies partial credit and zero floor for multiple_select', () => {
    const q = {
      level: 2 as const,
      type: 'multiple_select' as const,
      optionsCount: 4,
      correctAnswer: { optionIds: ['a', 'b'] }
    };

    // 1 of 2 correct, 0 incorrect => 0.5 * 2 = 1.0
    expect(scoreObjectiveQuestion(q, { optionIds: ['a'] })).toEqual({
      pointsEarned: 1,
      pointsAvailable: 2
    });

    // 2 of 2 correct, 1 incorrect => (2 - 1)/2 * 2 = 1.0
    expect(scoreObjectiveQuestion(q, { optionIds: ['a', 'b', 'c'] })).toEqual({
      pointsEarned: 1,
      pointsAvailable: 2
    });

    // Selecting all 4 options => (2 - 2)/2 = 0
    expect(scoreObjectiveQuestion(q, { optionIds: ['a', 'b', 'c', 'd'] })).toEqual({
      pointsEarned: 0,
      pointsAvailable: 2
    });

    // 0 correct, 2 incorrect => floored at 0
    expect(scoreObjectiveQuestion(q, { optionIds: ['c', 'd'] })).toEqual({
      pointsEarned: 0,
      pointsAvailable: 2
    });
  });

  it('applies partial credit for ordering questions', () => {
    const q = {
      level: 2 as const,
      type: 'ordering' as const,
      optionsCount: 4,
      correctAnswer: { orderedIds: ['a', 'b', 'c', 'd'] }
    };

    // 2 of 4 in exact position => 0.5 * 2 = 1.0
    expect(scoreObjectiveQuestion(q, { orderedIds: ['a', 'b', 'd', 'c'] })).toEqual({
      pointsEarned: 1,
      pointsAvailable: 2
    });

    // All 4 exact => 2.0
    expect(scoreObjectiveQuestion(q, { orderedIds: ['a', 'b', 'c', 'd'] })).toEqual({
      pointsEarned: 2,
      pointsAvailable: 2
    });
  });

  it('enforces server-side time limits', () => {
    const expiresAt = new Date('2026-11-28T12:00:00Z');
    expect(isSessionExpired(expiresAt, new Date('2026-11-28T11:59:59Z'))).toBe(false);
    expect(isSessionExpired(expiresAt, new Date('2026-11-28T12:00:01Z'))).toBe(true);
  });
});
