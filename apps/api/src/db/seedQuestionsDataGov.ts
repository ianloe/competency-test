import type { SeedQuestion } from './seedQuestionTypes.js';

export const DATA_GOV_DRAFT_QUESTIONS: SeedQuestion[] = [
  // 1. ownership-and-stewardship
  ...([1, 1, 1, 1, 2, 2, 2, 2, 3, 3] as const).map((level, idx): SeedQuestion => ({
    tier: 'vertical',
    roleSlug: 'data-governance',
    competencySlug: 'ownership-and-stewardship',
    level,
    type: 'single_best',
    stem: `Scenario ${idx + 1} (Level ${level}): A critical customer table has duplicate records and nobody knows who can approve a cleanup rule. Which governance role is accountable for deciding the business rule?`,
    options: [
      { id: 'a', text: 'The designated business Data Owner (supported by the domain Data Steward).' },
      { id: 'b', text: 'An external CSS designer.' },
      { id: 'c', text: 'Whoever last ran a `SELECT` query.' },
      { id: 'd', text: 'No one; delete the table.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'Clear data ownership assigns business accountability for definitions, quality rules and access approvals.',
    sourceReference: 'D&T Data Governance Framework'
  })),
  // 2. metadata-catalogue-lineage
  ...([1, 1, 1, 1, 2, 2, 2, 2, 3, 3] as const).map((level, idx): SeedQuestion => ({
    tier: 'vertical',
    roleSlug: 'data-governance',
    competencySlug: 'metadata-catalogue-lineage',
    level,
    type: 'single_best',
    stem: `Scenario ${idx + 1} (Level ${level}): Why should every certified data product register both technical lineage and business glossary definitions in the enterprise data catalogue?`,
    options: [
      { id: 'a', text: 'So consumers understand exact metric meaning, trust provenance and engineers can assess downstream impact before changes.' },
      { id: 'b', text: 'To increase network latency.' },
      { id: 'c', text: 'To replace database backups.' },
      { id: 'd', text: 'To hide table owners.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'Business glossary + technical lineage drive discoverability, shared semantics and safe change management.',
    sourceReference: 'D&T Data Governance Framework'
  })),
  // 3. data-quality-management
  ...([1, 1, 1, 1, 2, 2, 2, 2, 3, 3] as const).map((level, idx): SeedQuestion => ({
    tier: 'vertical',
    roleSlug: 'data-governance',
    competencySlug: 'data-quality-management',
    level,
    type: idx % 3 === 1 ? 'multiple_select' : 'single_best',
    stem:
      idx % 3 === 1
        ? `Scenario ${idx + 1} (Level ${level}): Which two steps turn ad-hoc data cleanup into sustainable data quality management? Select two.`
        : `Scenario ${idx + 1} (Level ${level}): When a recurring data quality issue is detected in an analytical mart, where should the root-cause fix usually be applied?`,
    options:
      idx % 3 === 1
        ? [
            { id: 'a', text: 'Define measurable quality rules and thresholds for Critical Data Elements (CDEs).' },
            { id: 'b', text: 'Track issue remediation SLAs with domain stewards and fix upstream capture defects.' },
            { id: 'c', text: 'Manually edit numbers in exported spreadsheets each Friday.' },
            { id: 'd', text: 'Hide quality scorecards from data owners.' }
          ]
        : [
            { id: 'a', text: 'As far upstream at the source system or ingestion contract as feasible, rather than patching reports manually.' },
            { id: 'b', text: 'In the PowerPoint slide deck.' },
            { id: 'c', text: 'By deleting failing rows silently.' },
            { id: 'd', text: 'By turning off quality alerts.' }
          ],
    correctAnswer: idx % 3 === 1 ? { optionIds: ['a', 'b'] } : { optionIds: ['a'] },
    rationale: 'Governing CDEs with upstream root-cause remediation prevents recurring downstream patches.',
    sourceReference: 'D&T Data Quality Framework'
  })),
  // 4. classification-privacy-retention
  ...([1, 1, 1, 1, 2, 2, 2, 2, 3, 3] as const).map((level, idx): SeedQuestion => ({
    tier: 'vertical',
    roleSlug: 'data-governance',
    competencySlug: 'classification-privacy-retention',
    level,
    type: 'single_best',
    stem: `Scenario ${idx + 1} (Level ${level}): Under Singapore PDPA Retention Limitation, what should happen to raw staff assessment notes once the configured retention period expires and no legal/business need remains?`,
    options: [
      { id: 'a', text: 'Securely erase or irreversibly anonymise the personal data according to the retention schedule.' },
      { id: 'b', text: 'Keep all raw personal notes forever in case of curiosity.' },
      { id: 'c', text: 'Publish them on an internal wiki.' },
      { id: 'd', text: 'Email them to all managers.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'PDPA requires ceasing retention or anonymising personal data once purpose and legal/business needs expire.',
    sourceReference: 'Singapore PDPA Retention Guide'
  })),
  // 5. access-policy-data-sharing
  ...([1, 1, 1, 1, 2, 2, 2, 2, 3, 3] as const).map((level, idx): SeedQuestion => ({
    tier: 'vertical',
    roleSlug: 'data-governance',
    competencySlug: 'access-policy-data-sharing',
    level,
    type: 'single_best',
    stem: `Scenario ${idx + 1} (Level ${level}): A new team requests access to a Restricted HR dataset "for exploratory analytics". What must be verified before granting access?`,
    options: [
      { id: 'a', text: 'Documented business purpose, data minimisation (only needed columns/anonymised view) and Data Owner approval.' },
      { id: 'b', text: 'Grant full table access immediately to be helpful.' },
      { id: 'c', text: 'Share the admin password via chat.' },
      { id: 'd', text: 'Skip approval if they promise not to look at sensitive columns.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'Purpose limitation, minimisation and owner sign-off govern restricted data sharing.',
    sourceReference: 'D&T Data Access Policy'
  })),
  // 6. governance-of-data-used-by-ai
  ...([1, 1, 1, 1, 2, 2, 2, 2, 3, 3] as const).map((level, idx): SeedQuestion => ({
    tier: 'vertical',
    roleSlug: 'data-governance',
    competencySlug: 'governance-of-data-used-by-ai',
    level,
    type: 'single_best',
    stem: `Scenario ${idx + 1} (Level ${level}): A team wants to feed 10 years of customer support emails into a shared RAG index for all staff. Which AI data-governance check is essential first?`,
    options: [
      { id: 'a', text: 'Verify PDPA purpose/consent, redact PII/secrets, filter stale policies and enforce document-level access boundaries.' },
      { id: 'b', text: 'Index everything immediately because RAG is read-only.' },
      { id: 'c', text: 'Remove timestamps so old policies look new.' },
      { id: 'd', text: 'Include staff disciplinary records in the shared index.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'AI grounding corpora require provenance, PDPA compliance, freshness and ACL enforcement.',
    sourceReference: 'D&T AI Data Governance'
  })),
  // 2 Written Scenarios
  {
    tier: 'vertical',
    roleSlug: 'data-governance',
    competencySlug: 'governance-of-data-used-by-ai',
    level: 3,
    type: 'written_scenario',
    stem: 'Scenario: Your organisation plans to build an enterprise RAG knowledge base indexing internal Wikis, customer complaint summaries and vendor contracts. Design the AI data governance framework covering corpus eligibility, PDPA compliance, provenance/freshness, access boundaries and periodic audit.',
    options: [],
    correctAnswer: {},
    rubric: [
      { criterion: 'Corpus eligibility & PDPA', maxPoints: 3, description: 'Defines classification rules, consent/purpose checks and PII redaction before indexing.' },
      { criterion: 'Access & ACL governance', maxPoints: 3, description: 'Requires document-level ACL propagation and least-privilege retrieval.' },
      { criterion: 'Provenance & freshness', maxPoints: 2, description: 'Tracks source ownership, effective dates and archival/tombstone removal.' },
      { criterion: 'Assurance & audit', maxPoints: 2, description: 'Establishes periodic corpus certification and incident escalation.' }
    ],
    rationale: 'Assesses governance of AI grounding and training data.',
    sourceReference: 'Data Governance Rubric'
  },
  {
    tier: 'vertical',
    roleSlug: 'data-governance',
    competencySlug: 'classification-privacy-retention',
    level: 3,
    type: 'written_scenario',
    stem: 'Scenario: A legacy data warehouse contains 8 years of mixed operational and personal data with unclear ownership, no formal retention schedule and ad-hoc CSV exports. Propose a pragmatic 90-day governance remediation plan covering classification, ownership assignment, PDPA retention enforcement and controlled access.',
    options: [],
    correctAnswer: {},
    rubric: [
      { criterion: 'Discovery & classification', maxPoints: 3, description: 'Scans and tags PII/Restricted tables and Critical Data Elements.' },
      { criterion: 'Ownership & stewardship', maxPoints: 3, description: 'Assigns named Data Owners and Stewards with clear RACI.' },
      { criterion: 'PDPA retention & disposal', maxPoints: 2, description: 'Establishes retention schedules and automated purge/anonymisation.' },
      { criterion: 'Access & export controls', maxPoints: 2, description: 'Replaces ad-hoc CSV exports with governed views and audit logging.' }
    ],
    rationale: 'Assesses pragmatic enterprise data governance remediation.',
    sourceReference: 'Data Governance Rubric'
  }
];
