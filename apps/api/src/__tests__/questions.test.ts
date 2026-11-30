import { describe, it, expect } from 'vitest';
import { SAMPLE_DRAFT_QUESTIONS } from '../db/sampleQuestions.js';

describe('Draft Question Bank Seed', () => {
  it('provides harmless sample questions when QUESTION_BANK_DIR is not configured', () => {
    expect(SAMPLE_DRAFT_QUESTIONS.length).toBeGreaterThan(0);
    for (const q of SAMPLE_DRAFT_QUESTIONS) {
      expect(q.options.length).toBeGreaterThan(1);
      expect(q.correctAnswer).toBeDefined();
    }
  });

  it('avoids "all of the above" and em dashes', () => {
    const serialised = JSON.stringify(SAMPLE_DRAFT_QUESTIONS);
    expect(serialised.toLowerCase()).not.toContain('all of the above');
    expect(serialised.includes('\u2014')).toBe(false);
  });
});
