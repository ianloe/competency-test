import { describe, it, expect } from 'vitest';
import { CORE_DRAFT_QUESTIONS } from '../db/seedQuestionsCore.js';
import { FDE_DRAFT_QUESTIONS } from '../db/seedQuestionsFde.js';
import { DATA_ENG_DRAFT_QUESTIONS } from '../db/seedQuestionsDataEng.js';
import { AI_PLATFORM_DRAFT_QUESTIONS } from '../db/seedQuestionsAiPlatform.js';
import { AI_GOV_DRAFT_QUESTIONS } from '../db/seedQuestionsAiGov.js';
import { BIGQUERY_DRAFT_QUESTIONS } from '../db/seedQuestionsBigQuery.js';
import { DATA_GOV_DRAFT_QUESTIONS } from '../db/seedQuestionsDataGov.js';
import { DOMAIN_DRAFT_QUESTIONS } from '../db/seedQuestionsDomain.js';
import { CORE_COMPETENCIES, VERTICAL_ROLES } from '../db/seedData.js';

describe('Phase 2, 7 & Business Domain Draft Question Bank Seed', () => {
  const all = [
    ...CORE_DRAFT_QUESTIONS,
    ...FDE_DRAFT_QUESTIONS,
    ...DATA_ENG_DRAFT_QUESTIONS,
    ...AI_PLATFORM_DRAFT_QUESTIONS,
    ...AI_GOV_DRAFT_QUESTIONS,
    ...BIGQUERY_DRAFT_QUESTIONS,
    ...DATA_GOV_DRAFT_QUESTIONS,
    ...DOMAIN_DRAFT_QUESTIONS
  ];

  it('contains 80 Core, 62x6 D&T Vertical and 312 Business Domain draft questions (764 total)', () => {
    expect(CORE_DRAFT_QUESTIONS).toHaveLength(80);
    expect(FDE_DRAFT_QUESTIONS).toHaveLength(62);
    expect(DATA_ENG_DRAFT_QUESTIONS).toHaveLength(62);
    expect(AI_PLATFORM_DRAFT_QUESTIONS).toHaveLength(62);
    expect(AI_GOV_DRAFT_QUESTIONS).toHaveLength(62);
    expect(BIGQUERY_DRAFT_QUESTIONS).toHaveLength(62);
    expect(DATA_GOV_DRAFT_QUESTIONS).toHaveLength(62);
    expect(DOMAIN_DRAFT_QUESTIONS).toHaveLength(312);
    expect(all).toHaveLength(764);
  });

  it('has 4 Level 1, 4 Level 2 and 2 Level 3 objective questions per competency', () => {
    const checkSet = (
      questions: typeof CORE_DRAFT_QUESTIONS,
      competencySlugs: string[]
    ) => {
      for (const slug of competencySlugs) {
        const obj = questions.filter((q) => q.competencySlug === slug && q.type !== 'written_scenario');
        expect(obj).toHaveLength(10);
        expect(obj.filter((q) => q.level === 1)).toHaveLength(4);
        expect(obj.filter((q) => q.level === 2)).toHaveLength(4);
        expect(obj.filter((q) => q.level === 3)).toHaveLength(2);
      }
    };

    checkSet(CORE_DRAFT_QUESTIONS, CORE_COMPETENCIES.map((c) => c.slug));
    const fde = VERTICAL_ROLES.find((r) => r.slug === 'forward-deployed-engineer')!;
    checkSet(FDE_DRAFT_QUESTIONS, fde.verticalCompetencies.map((c) => c.slug));
    const de = VERTICAL_ROLES.find((r) => r.slug === 'data-engineer')!;
    checkSet(DATA_ENG_DRAFT_QUESTIONS, de.verticalCompetencies.map((c) => c.slug));
  });

  it('has 2 written scenarios each for FDE and Data Engineer', () => {
    expect(FDE_DRAFT_QUESTIONS.filter((q) => q.type === 'written_scenario')).toHaveLength(2);
    expect(DATA_ENG_DRAFT_QUESTIONS.filter((q) => q.type === 'written_scenario')).toHaveLength(2);
  });

  it('avoids "all of the above" and em dashes', () => {
    const serialised = JSON.stringify(all);
    expect(serialised.toLowerCase()).not.toContain('all of the above');
    expect(serialised.includes('\u2014')).toBe(false);
  });
});
