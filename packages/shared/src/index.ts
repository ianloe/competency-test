import { z } from 'zod';

export const NON_PUNITIVE_NOTICE =
  'This platform identifies skills gaps, informs training plans and supports workforce planning. It is a development tool and must not be used on its own to decide appraisal ratings, pay, promotion or exit.';

export const PROFICIENCY_LEVELS = [
  { level: 0, name: 'Not yet demonstrated', meaning: 'No reliable evidence' },
  { level: 1, name: 'Foundation', meaning: 'Understands concepts and terms' },
  { level: 2, name: 'Practitioner', meaning: 'Applies independently in normal work' },
  { level: 3, name: 'Advanced', meaning: 'Handles complex cases, makes trade-offs, guides others' },
  { level: 4, name: 'Expert', meaning: 'Sets direction and standards across the organisation' }
] as const;

export type ProficiencyLevel = 0 | 1 | 2 | 3 | 4;

export type AccessRole = 'staff' | 'manager' | 'sme_reviewer' | 'admin' | 'leadership';

export type CompetencyTier = 'core' | 'vertical';

export type TargetStatus = 'draft' | 'approved';

export type QuestionType = 'single_best' | 'multiple_select' | 'ordering' | 'written_scenario';

export type QuestionStatus = 'draft' | 'approved' | 'retired';

export interface QuestionOption {
  id: string;
  text: string;
}

export interface RubricCriterion {
  criterion: string;
  maxPoints: number;
  description: string;
}

export const QuestionInputSchema = z.object({
  tier: z.enum(['core', 'vertical']),
  roleId: z.string().uuid().nullable().default(null),
  competencyId: z.string().uuid(),
  level: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  type: z.enum(['single_best', 'multiple_select', 'ordering', 'written_scenario']),
  stem: z.string().min(15).max(3000),
  options: z
    .array(
      z.object({
        id: z.string().min(1).max(32),
        text: z.string().min(1).max(600)
      })
    )
    .default([]),
  correctAnswer: z.object({
    optionIds: z.array(z.string()).optional(),
    orderedIds: z.array(z.string()).optional()
  }),
  rubric: z
    .array(
      z.object({
        criterion: z.string().min(2).max(200),
        maxPoints: z.number().int().min(1).max(10),
        description: z.string().min(5).max(500)
      })
    )
    .nullable()
    .optional(),
  rationale: z.string().min(5).max(2000),
  sourceReference: z.string().max(300).default('')
});

export interface QuestionDto {
  id: string;
  tier: CompetencyTier;
  roleId: string | null;
  competencyId: string;
  competencyName?: string;
  roleName?: string | null;
  level: 1 | 2 | 3;
  type: QuestionType;
  stem: string;
  options: QuestionOption[];
  correctAnswer: {
    optionIds?: string[];
    orderedIds?: string[];
  };
  rubric: RubricCriterion[] | null;
  rationale: string;
  sourceReference: string;
  authorId: string | null;
  reviewerId: string | null;
  status: QuestionStatus;
  version: number;
  isAiDrafted: boolean;
  itemAnalysis: {
    attemptsCount: number;
    pctCorrect: number | null;
    discriminationIndex: number | null;
    flagStatus: 'ok' | 'too_easy' | 'too_hard' | 'low_discrimination' | 'ambiguous' | 'insufficient_data';
  };
}

export const RoleInputSchema = z.object({
  slug: z.string().min(2).max(64).regex(/^[a-z0-9-]+$/),
  name: z.string().min(2).max(120),
  category: z.string().min(2).max(80).default('Digital & Technology'),
  description: z.string().max(1000).default(''),
  isCritical: z.boolean().default(false),
  isActive: z.boolean().default(true)
});

export const CompetencyInputSchema = z.object({
  tier: z.enum(['core', 'vertical']),
  roleId: z.string().uuid().nullable().default(null),
  slug: z.string().min(2).max(80).regex(/^[a-z0-9-]+$/),
  name: z.string().min(2).max(160),
  description: z.string().max(1500).default(''),
  weight: z.number().min(0.1).max(10).default(1),
  displayOrder: z.number().int().min(1).max(100).default(1),
  isActive: z.boolean().default(true),
  indicators: z
    .array(
      z.object({
        level: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4)]),
        indicatorText: z.string().min(5).max(1000)
      })
    )
    .optional()
});

export const TargetLevelUpdateSchema = z.object({
  roleId: z.string().uuid(),
  competencyId: z.string().uuid(),
  targetLevel: z.number().int().min(0).max(4),
  status: z.enum(['draft', 'approved']).default('draft')
});

export const ScoringThresholdsSchema = z.object({
  level1MinPct: z.number().min(0).max(100).default(40),
  level2MinPct: z.number().min(0).max(100).default(60),
  level3MinPct: z.number().min(0).max(100).default(80)
});

export interface RoleDto {
  id: string;
  slug: string;
  name: string;
  category: string;
  description: string;
  isCritical: boolean;
  isActive: boolean;
}

export interface BehaviouralIndicatorDto {
  id: string;
  competencyId: string;
  level: 1 | 2 | 3 | 4;
  indicatorText: string;
}

export interface CompetencyDto {
  id: string;
  tier: CompetencyTier;
  roleId: string | null;
  slug: string;
  name: string;
  description: string;
  weight: number;
  displayOrder: number;
  isActive: boolean;
  indicators: BehaviouralIndicatorDto[];
}

export interface TargetLevelDto {
  id: string;
  frameworkVersionId: string;
  roleId: string;
  competencyId: string;
  targetLevel: ProficiencyLevel;
  status: TargetStatus;
}
