export interface SeedQuestion {
  tier: 'core' | 'vertical';
  roleSlug: string | null;
  competencySlug: string;
  level: 1 | 2 | 3;
  type: 'single_best' | 'multiple_select' | 'ordering' | 'written_scenario';
  stem: string;
  options: { id: string; text: string }[];
  correctAnswer: {
    optionIds?: string[];
    orderedIds?: string[];
  };
  rubric?: { criterion: string; maxPoints: number; description: string }[];
  rationale: string;
  sourceReference: string;
}
