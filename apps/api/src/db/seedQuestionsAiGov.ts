import type { SeedQuestion } from './seedQuestionTypes.js';

export const AI_GOV_DRAFT_QUESTIONS: SeedQuestion[] = [
  // 1. ai-risk-classification-impact
  ...([1, 1, 1, 1, 2, 2, 2, 2, 3, 3] as const).map((level, idx): SeedQuestion => ({
    tier: 'vertical',
    roleSlug: 'ai-governance',
    competencySlug: 'ai-risk-classification-impact',
    level,
    type: 'single_best',
    stem: `Scenario ${idx + 1} (Level ${level}): A team proposes two AI tools: (A) an internal meeting-notes summariser and (B) an automated citizen grant-eligibility scorer. How should risk classification treat them?`,
    options: [
      { id: 'a', text: 'Classify (B) as high-impact requiring rigorous assurance and human oversight, and (A) as low-risk with baseline acceptable-use controls.' },
      { id: 'b', text: 'Apply identical 6-month audit gates to both.' },
      { id: 'c', text: 'Skip risk assessment for both.' },
      { id: 'd', text: 'Classify (A) as higher risk than (B).' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'Risk classification scales governance rigour to decision impact and autonomy.',
    sourceReference: 'IMDA Model AI Governance Framework'
  })),
  // 2. policy-control-design
  ...([1, 1, 1, 1, 2, 2, 2, 2, 3, 3] as const).map((level, idx): SeedQuestion => ({
    tier: 'vertical',
    roleSlug: 'ai-governance',
    competencySlug: 'policy-control-design',
    level,
    type: 'single_best',
    stem: `Scenario ${idx + 1} (Level ${level}): Policies written only as PDF memos are frequently overlooked by fast-moving product squads. What makes AI governance controls effective in practice?`,
    options: [
      { id: 'a', text: 'Embedding automated checks and clear stage-gate checklists directly into CI/CD, procurement and architecture reviews.' },
      { id: 'b', text: 'Sending longer annual PDF memos.' },
      { id: 'c', text: 'Banning all AI tools.' },
      { id: 'd', text: 'Removing all documentation.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'Controls embedded into delivery workflows achieve consistent compliance without unnecessary friction.',
    sourceReference: 'ISO/IEC 42001'
  })),
  // 3. regulatory-standards-knowledge
  ...([1, 1, 1, 1, 2, 2, 2, 2, 3, 3] as const).map((level, idx): SeedQuestion => ({
    tier: 'vertical',
    roleSlug: 'ai-governance',
    competencySlug: 'regulatory-standards-knowledge',
    level,
    type: idx % 3 === 1 ? 'multiple_select' : 'single_best',
    stem:
      idx % 3 === 1
        ? `Scenario ${idx + 1} (Level ${level}): Under IMDA's Model AI Governance Framework for Agentic AI, which two controls are emphasised for autonomous tool-using agents? Select two.`
        : `Scenario ${idx + 1} (Level ${level}): Which international standard specifies requirements for establishing and continually improving an AI Management System (AIMS)?`,
    options:
      idx % 3 === 1
        ? [
            { id: 'a', text: 'Bounding agent permissions, tool scopes and action reversibility with human checkpoints.' },
            { id: 'b', text: 'Maintaining clear accountability, logging and kill-switch/escalation mechanisms.' },
            { id: 'c', text: 'Granting agents unrestricted production credentials.' },
            { id: 'd', text: 'Disabling audit trails.' }
          ]
        : [
            { id: 'a', text: 'ISO/IEC 42001' },
            { id: 'b', text: 'HTTP/1.1 RFC' },
            { id: 'c', text: 'CSS Grid Level 2' },
            { id: 'd', text: 'PNG Specification' }
          ],
    correctAnswer: idx % 3 === 1 ? { optionIds: ['a', 'b'] } : { optionIds: ['a'] },
    rationale: 'IMDA agentic guidance stresses bounded autonomy and accountability; ISO/IEC 42001 defines AIMS.',
    sourceReference: 'IMDA / ISO/IEC 42001 / NIST AI RMF'
  })),
  // 4. model-agent-inventory-lifecycle
  ...([1, 1, 1, 1, 2, 2, 2, 2, 3, 3] as const).map((level, idx): SeedQuestion => ({
    tier: 'vertical',
    roleSlug: 'ai-governance',
    competencySlug: 'model-agent-inventory-lifecycle',
    level,
    type: 'single_best',
    stem: `Scenario ${idx + 1} (Level ${level}): An approved internal chatbot silently adds write-access tools to CRM records six months after launch. What lifecycle control catches this?`,
    options: [
      { id: 'a', text: 'Material-change re-certification triggers and periodic inventory/scope audits.' },
      { id: 'b', text: 'One-time approval at initial pilot with no follow-up.' },
      { id: 'c', text: 'Deleting the AI inventory.' },
      { id: 'd', text: 'Relying on informal rumours.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'Scope creep (especially adding mutating tools) must trigger lifecycle re-assessment.',
    sourceReference: 'AI Lifecycle Governance'
  })),
  // 5. testing-bias-safety-explainability
  ...([1, 1, 1, 1, 2, 2, 2, 2, 3, 3] as const).map((level, idx): SeedQuestion => ({
    tier: 'vertical',
    roleSlug: 'ai-governance',
    competencySlug: 'testing-bias-safety-explainability',
    level,
    type: 'single_best',
    stem: `Scenario ${idx + 1} (Level ${level}): Before approving a high-risk decision-support model, what evidence must the project team present?`,
    options: [
      { id: 'a', text: 'Subgroup fairness metrics, adversarial/safety red-team results, explainability outputs and human-override procedures.' },
      { id: 'b', text: 'Only average accuracy across the whole dataset.' },
      { id: 'c', text: 'A marketing brochure from the vendor.' },
      { id: 'd', text: 'The model\'s parameter count.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'Assurance requires subgroup parity, safety testing, explainability and human recourse.',
    sourceReference: 'NIST AI RMF / EU AI Act'
  })),
  // 6. incident-assurance-third-party
  ...([1, 1, 1, 1, 2, 2, 2, 2, 3, 3] as const).map((level, idx): SeedQuestion => ({
    tier: 'vertical',
    roleSlug: 'ai-governance',
    competencySlug: 'incident-assurance-third-party',
    level,
    type: 'single_best',
    stem: `Scenario ${idx + 1} (Level ${level}): A third-party AI vendor updates its terms to allow training on customer API prompts by default. What should AI Governance do?`,
    options: [
      { id: 'a', text: 'Flag the vendor risk, verify zero-retention contractual/API opt-outs and pause restricted data flows until assured.' },
      { id: 'b', text: 'Ignore the terms update.' },
      { id: 'c', text: 'Send more confidential data to test it.' },
      { id: 'd', text: 'Delete internal audit logs.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'Third-party AI risk management requires active monitoring of data retention and training terms.',
    sourceReference: 'Third-Party AI Risk Standard'
  })),
  // 2 Written Scenarios
  {
    tier: 'vertical',
    roleSlug: 'ai-governance',
    competencySlug: 'ai-risk-classification-impact',
    level: 3,
    type: 'written_scenario',
    stem: 'Scenario: A business unit wants to deploy an agentic AI assistant that reads customer emails, queries internal billing APIs and issues service credits up to S$500 autonomously. Conduct an AI risk and governance assessment referencing IMDA\'s Model AI Governance Framework (including agentic AI guidance) and propose proportional technical and procedural controls.',
    options: [],
    correctAnswer: {},
    rubric: [
      { criterion: 'Risk classification', maxPoints: 3, description: 'Identifies financial, prompt-injection, fairness and autonomy risks.' },
      { criterion: 'Regulatory alignment', maxPoints: 3, description: 'Applies IMDA agentic guidance (bounded autonomy, accountability, transparency).' },
      { criterion: 'Proportional controls', maxPoints: 2, description: 'Recommends tiered approval thresholds, domain/API allowlists and kill switches.' },
      { criterion: 'Assurance & monitoring', maxPoints: 2, description: 'Includes audit logging, red-teaming and periodic review.' }
    ],
    rationale: 'Assesses practical AI governance judgement for agentic systems.',
    sourceReference: 'AI Governance Rubric'
  },
  {
    tier: 'vertical',
    roleSlug: 'ai-governance',
    competencySlug: 'incident-assurance-third-party',
    level: 3,
    type: 'written_scenario',
    stem: 'Scenario: An internal recruitment-screening AI tool was found to score candidates from certain universities lower due to historical training bias. Outline your immediate incident response, root-cause assurance review, stakeholder communication and long-term preventive governance controls.',
    options: [],
    correctAnswer: {},
    rubric: [
      { criterion: 'Immediate containment', maxPoints: 3, description: 'Suspends automated scoring, switches to human review and assesses affected candidates.' },
      { criterion: 'Root-cause & bias audit', maxPoints: 3, description: 'Investigates training/prompt/feature bias and requires independent subgroup parity testing.' },
      { criterion: 'Transparency & escalation', maxPoints: 2, description: 'Documents incident, notifies governance/HR leadership and provides recourse.' },
      { criterion: 'Preventive controls', maxPoints: 2, description: 'Establishes pre-deployment fairness gates and ongoing drift monitoring.' }
    ],
    rationale: 'Assesses AI incident response and fairness assurance.',
    sourceReference: 'AI Governance Rubric'
  }
];
