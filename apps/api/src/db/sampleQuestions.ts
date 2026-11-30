import type { SeedQuestion } from './seedQuestionTypes.js';

export const SAMPLE_DRAFT_QUESTIONS: SeedQuestion[] = [
  {
    tier: 'core',
    roleSlug: null,
    competencySlug: 'ai-genai-fundamentals',
    level: 1,
    type: 'single_best',
    stem: 'Sample Question: Which practice helps validate the output of an AI model before sharing it with stakeholders?',
    options: [
      { id: 'opt_1', text: 'Verify key facts against authoritative primary sources.' },
      { id: 'opt_2', text: 'Publish the raw output without review.' },
      { id: 'opt_3', text: 'Assume high fluency implies factual accuracy.' },
      { id: 'opt_4', text: 'Remove all source citations.' }
    ],
    correctAnswer: { optionIds: ['opt_1'] },
    rationale: 'Primary source verification reduces the risk of propagating hallucinations.',
    sourceReference: 'Sample Question Bank'
  }
];
