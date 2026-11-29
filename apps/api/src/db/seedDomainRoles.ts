import type { SeedRole } from './seedData.js';

export interface SeedDomainRole extends SeedRole {
  category: string;
}

export const DOMAIN_ROLES: SeedDomainRole[] = [
  {
    slug: 'finance-roi-finops',
    name: 'Finance (ROI & FinOps for AI)',
    category: 'Business Domains',
    description:
      'Finance staff (FP&A, financial controllers, business finance partners) who cost, budget and defend the economics of agentic AI deployment.',
    isCritical: false,
    coreTargets: {
      'ai-genai-fundamentals': 2,
      'prompting-ai-assistants': 2,
      'agentic-ai-concepts': 2,
      'critical-evaluation-verification': 3,
      'responsible-ai-governance': 2,
      'data-literacy-pdpa': 3,
      'cybersecurity-ai-risks': 2,
      'business-value-workflow-redesign': 3
    },
    verticalCompetencies: [
      {
        slug: 'agentic-economics-pnl',
        name: 'Agentic AI economics and P&L modelling',
        description:
          'Applies the Agentic P&L Framework across inference, orchestration, tooling and human oversight cost drivers.',
        weight: 1,
        targetLevel: 3,
        indicators: {
          1: 'Explains why consumption-based agentic AI costs differ from fixed per-seat SaaS licences.',
          2: 'Builds a cost-attribution model for an agentic workload covering inference, orchestration, tooling and oversight.',
          3: 'Adapts the Agentic P&L Framework to complex multi-process initiatives and defends assumptions to leadership.',
          4: 'Establishes enterprise financial appraisal standards and Capability Capitalisation policies for AI investments.'
        }
      },
      {
        slug: 'finops-tagging-chargeback',
        name: 'FinOps for agentic workloads (tagging and chargeback)',
        description:
          'Implements token/inference cost tracking, multi-BU tagging, chargeback models and shadow AI spend visibility.',
        weight: 1,
        targetLevel: 3,
        indicators: {
          1: 'Identifies key FinOps principles (visibility, allocation, optimisation) and shadow AI budget risks.',
          2: 'Designs tagging and chargeback schemas for multi-agent, multi-business-unit environments.',
          3: 'Forecasts variable inference spend within fixed budget cycles and resolves unallocated spend anomalies.',
          4: 'Owns group-wide AI FinOps governance, showback/chargeback policy and unit-economics benchmarks.'
        }
      },
      {
        slug: 'build-buy-onprem-tco',
        name: 'Build vs buy vs on-premises TCO analysis',
        description:
          'Evaluates licensed platforms, custom builds and on-premises GPU inference on a like-for-like total cost of ownership basis.',
        weight: 1,
        targetLevel: 2,
        indicators: {
          1: 'Lists core TCO components across build, buy and on-premises deployment paths.',
          2: 'Builds like-for-like TCO comparisons including hardware amortisation and break-even usage volumes.',
          3: 'Advises executives on deployment path trade-offs under variable demand and data residency constraints.',
          4: 'Sets enterprise capital allocation criteria for cloud vs on-premises AI infrastructure.'
        }
      },
      {
        slug: 'variable-inference-budgeting',
        name: 'Budgeting for variable inference and run-time',
        description:
          'Structures budgets, variance controls and tolerance bands for variable agent run-time consumption.',
        weight: 1,
        targetLevel: 3,
        indicators: {
          1: 'Distinguishes fixed platform commitments from variable token and tool-call expenses.',
          2: 'Constructs annual and quarterly inference budgets incorporating usage variability and contingency bands.',
          3: 'Manages budget re-forecasting and hard/soft spending thresholds across rapidly scaling AI programmes.',
          4: 'Defines enterprise budgeting methodology for consumption-based AI and automated cost circuit-breakers.'
        }
      },
      {
        slug: 'board-ai-roi-reporting',
        name: 'Board-level AI ROI and value reporting',
        description:
          'Presents credible AI investment cases, net-of-cost ROI and financial exposure to the CFO and board.',
        weight: 1,
        targetLevel: 3,
        indicators: {
          1: 'Summarises basic AI project costs and projected productivity savings clearly.',
          2: 'Separates gross time savings from verified net financial impact including human review and run costs.',
          3: 'Presents defensible AI investment cases and post-implementation value audits to CFO and board committees.',
          4: 'Establishes enterprise AI value-realisation reporting standards across all business units.'
        }
      }
    ]
  },
  {
    slug: 'risk-security-of-ai',
    name: 'Risk & Assurance (Security & Risk of AI)',
    category: 'Business Domains',
    description:
      'Risk and assurance teams extending enterprise control frameworks and risk registers to cover agentic AI systems.',
    isCritical: false,
    coreTargets: {
      'ai-genai-fundamentals': 2,
      'prompting-ai-assistants': 2,
      'agentic-ai-concepts': 3,
      'critical-evaluation-verification': 3,
      'responsible-ai-governance': 3,
      'data-literacy-pdpa': 3,
      'cybersecurity-ai-risks': 3,
      'business-value-workflow-redesign': 2
    },
    verticalCompetencies: [
      {
        slug: 'agent-attack-surface-threats',
        name: 'Agent attack surface and threat mapping',
        description:
          'Identifies agentic failure points across planning, tool use, memory, prompt injection, goal hijacking and cascading failures.',
        weight: 1,
        targetLevel: 3,
        indicators: {
          1: 'Distinguishes agentic risk (planning, tools, memory, execution) from conventional single-turn generative AI risk.',
          2: 'Maps prompt injection, goal hijacking and cascading failure points onto an agent architecture diagram.',
          3: 'Evaluates complex multi-agent threat models and defines proportional architectural mitigations.',
          4: 'Establishes enterprise agentic threat-modelling standards across all risk and assurance teams.'
        }
      },
      {
        slug: 'agent-model-data-security',
        name: 'Model and data security for agentic systems',
        description:
          'Applies least-privilege tool permissions, identity delegation, memory/context protection and model supply-chain controls.',
        weight: 1,
        targetLevel: 3,
        indicators: {
          1: 'Explains why agents acting on behalf of users require scoped permissions and memory isolation.',
          2: 'Conducts least-privilege reviews for agent tools, retrieval sources and persistent memory stores.',
          3: 'Assesses model supply-chain and cross-system identity delegation risks in enterprise deployments.',
          4: 'Sets enterprise security assurance baselines for agent memory, tools and model supply chains.'
        }
      },
      {
        slug: 'third-party-vendor-ai-risk',
        name: 'Third-party and vendor AI risk',
        description:
          'Evaluates AI vendors, sub-processors, model providers, contractual liability and single-vendor concentration risk.',
        weight: 1,
        targetLevel: 3,
        indicators: {
          1: 'Identifies core due-diligence questions for third-party AI platforms (retention, sub-processors, SLAs).',
          2: 'Scores vendor questionnaire responses against structured risk criteria and flags contractual gaps.',
          3: 'Assesses concentration risk and designs exit/fallback controls for critical third-party AI dependencies.',
          4: 'Defines enterprise third-party AI risk taxonomy and vendor assurance governance.'
        }
      },
      {
        slug: 'aaef-risk-registers-controls',
        name: 'Risk registers and control mapping (AAEF)',
        description:
          'Maps agentic AI risks to enterprise risk registers using preventive, detective and corrective controls via AAEF.',
        weight: 1,
        targetLevel: 3,
        indicators: {
          1: 'Distinguishes preventive, detective and corrective controls in the context of AI agents.',
          2: 'Drafts complete risk register entries for agentic initiatives mapped to AAEF control categories.',
          3: 'Designs assurance testing protocols for autonomous systems and integrates them into ERM cycles.',
          4: 'Owns the enterprise AI risk register methodology and board risk-appetite reporting.'
        }
      },
      {
        slug: 'rogue-agent-incident-response',
        name: 'Agent incident escalation, containment and rollback',
        description:
          'Executes structured escalation, containment, rollback and post-incident remediation for unauthorised agent actions.',
        weight: 1,
        targetLevel: 3,
        indicators: {
          1: 'Identifies triggers requiring immediate containment of a misbehaving or compromised agent.',
          2: 'Follows structured escalation paths, credential revocation and rollback procedures during tabletop exercises.',
          3: 'Leads live agent incident response, coordinating risk, legal, business and technology owners.',
          4: 'Establishes enterprise AI incident playbooks, kill-switch standards and regulatory notification readiness.'
        }
      }
    ]
  },
  {
    slug: 'operations-agentic-workforce',
    name: 'Operations (Agentic Workforce)',
    category: 'Business Domains',
    description:
      'Operations teams redesigning processes, workforce capacity plans, human-agent handoffs and operational KPIs.',
    isCritical: false,
    coreTargets: {
      'ai-genai-fundamentals': 2,
      'prompting-ai-assistants': 2,
      'agentic-ai-concepts': 3,
      'critical-evaluation-verification': 3,
      'responsible-ai-governance': 2,
      'data-literacy-pdpa': 2,
      'cybersecurity-ai-risks': 2,
      'business-value-workflow-redesign': 3
    },
    verticalCompetencies: [
      {
        slug: 'process-redesign-agentic-workflows',
        name: 'Process redesign for agentic workflows',
        description:
          'Decomposes operational processes, identifies agent-suitable steps and preserves non-negotiable human judgement.',
        weight: 1,
        targetLevel: 3,
        indicators: {
          1: 'Distinguishes routine steps suitable for agents from judgement-heavy steps requiring humans.',
          2: 'Redesigns operational process maps allocating steps cleanly between human and agent execution.',
          3: 'Leads end-to-end process re-engineering while avoiding premature removal of human exception handling.',
          4: 'Sets enterprise operational process-redesign standards for mixed human-agent execution.'
        }
      },
      {
        slug: 'agentic-workforce-planning',
        name: 'Agentic workforce planning and capacity modelling',
        description:
          'Plans and budgets agent fleet capacity (throughput, concurrency, failure rate) alongside human headcount.',
        weight: 1,
        targetLevel: 3,
        indicators: {
          1: 'Explains the difference between an isolated agentic workflow and managing an agentic workforce fleet.',
          2: 'Models operational capacity combining human headcount with agent throughput, concurrency and failure buffers.',
          3: 'Designs clear fleet ownership, supervisory spans of control and capacity budgets across operations.',
          4: 'Defines enterprise operating models for resourcing and governing hybrid human-agent workforces.'
        }
      },
      {
        slug: 'human-agent-collaboration-models',
        name: 'Human-agent collaboration models (HITL and HOTL)',
        description:
          'Designs human-in-the-loop (HITL) and human-on-the-loop (HOTL) handoffs, accountability and trust calibration.',
        weight: 1,
        targetLevel: 3,
        indicators: {
          1: 'Explains when human-in-the-loop vs human-on-the-loop oversight is appropriate.',
          2: 'Designs clear handoff points and supervisory checklists that preserve human accountability.',
          3: 'Coaches supervisors managing blended human-agent teams and calibrates trust against real error rates.',
          4: 'Establishes division-wide human-agent collaboration standards and supervisory training.'
        }
      },
      {
        slug: 'operational-kpis-exception-handling',
        name: 'Operational KPIs and exception handling',
        description:
          'Defines throughput, accuracy, escalation rate, cost per transaction and exception thresholds for agentic processes.',
        weight: 1,
        targetLevel: 3,
        indicators: {
          1: 'Identifies core metrics for agentic operations (accuracy, escalation rate, throughput, unit cost).',
          2: 'Designs operational KPI dashboards and clear exception-escalation thresholds for a process.',
          3: 'Separates raw agent activity metrics from true customer/workforce outcome metrics to steer operations.',
          4: 'Sets enterprise operational SLA and exception-governance standards for agentic services.'
        }
      },
      {
        slug: 'operating-model-implementation',
        name: 'Agentic operating model design and rollout',
        description:
          'Integrates process redesign, capacity planning, collaboration and KPIs into a sustainable operating model.',
        weight: 1,
        targetLevel: 2,
        indicators: {
          1: 'Documents current-state operational pain points and readiness gaps before automation.',
          2: 'Builds a coherent 90-day operating model redesign plan for a target operational process.',
          3: 'Executes cross-team rollout, change management and post-launch operational reviews.',
          4: 'Leads multi-function operational transformation around agentic capabilities.'
        }
      }
    ]
  },
  {
    slug: 'legal-agentic-ai',
    name: 'Legal (Agentic AI for LegalTech)',
    category: 'Business Domains',
    description:
      'Legal staff managing contracting, liability, IP, data protection, regulatory scanning and AI-augmented legal review.',
    isCritical: false,
    coreTargets: {
      'ai-genai-fundamentals': 2,
      'prompting-ai-assistants': 2,
      'agentic-ai-concepts': 2,
      'critical-evaluation-verification': 3,
      'responsible-ai-governance': 3,
      'data-literacy-pdpa': 3,
      'cybersecurity-ai-risks': 2,
      'business-value-workflow-redesign': 2
    },
    verticalCompetencies: [
      {
        slug: 'contracting-liability-agentic',
        name: 'Contracting and liability for agentic systems',
        description:
          'Addresses authority, attribution, indemnity and limitation of liability gaps in standard SaaS/tech contracts.',
        weight: 1,
        targetLevel: 3,
        indicators: {
          1: 'Identifies where standard SaaS contracts fail to address autonomous agent actions and authority.',
          2: 'Redlines vendor contracts to clarify attribution, liability allocation and autonomous-action indemnities.',
          3: 'Negotiates complex risk allocation across deployer, platform provider and foundation-model provider.',
          4: 'Establishes enterprise legal playbooks and standard clause libraries for agentic AI contracting.'
        }
      },
      {
        slug: 'ip-data-protection-exposure',
        name: 'IP and data protection exposure in agentic AI',
        description:
          'Assesses output ownership, training-data provenance, persistent agent memory and cross-border data transfers.',
        weight: 1,
        targetLevel: 3,
        indicators: {
          1: 'Explains IP provenance risks and personal data exposure when agent memory persists across sessions.',
          2: 'Conducts structured IP and data protection exposure assessments for multi-jurisdiction deployments.',
          3: 'Advises product and procurement teams on cross-border transfer mechanisms and output IP safeguards.',
          4: 'Sets group-wide legal standards for AI IP ownership, licensing and cross-border data governance.'
        }
      },
      {
        slug: 'regulatory-horizon-scanning',
        name: 'AI regulatory horizon scanning',
        description:
          'Tracks emerging AI obligations across operating jurisdictions (Singapore, ASEAN, China, Australia, EU) systematically.',
        weight: 1,
        targetLevel: 3,
        indicators: {
          1: 'Summarises key AI regulatory developments in core operating jurisdictions.',
          2: 'Maintains a structured regulatory horizon-scanning tracker linking obligations to internal owners.',
          3: 'Translates multi-jurisdiction regulatory changes into concrete internal governance requirements.',
          4: 'Directs enterprise regulatory strategy and external policy engagement on AI law.'
        }
      },
      {
        slug: 'ai-augmented-legal-review',
        name: 'Legal review workflows augmented by AI',
        description:
          'Applies AI safely to first-pass contract review and precedent search while protecting privilege and lawyer accountability.',
        weight: 1,
        targetLevel: 3,
        indicators: {
          1: 'Identifies safe first-pass legal uses (clause extraction, precedent search) vs non-delegable legal judgement.',
          2: 'Designs AI-assisted review workflows with privilege safeguards and explicit lawyer sign-off gates.',
          3: 'Validates accuracy and confidentiality controls for legal AI tools before wider team adoption.',
          4: 'Establishes legal-function quality assurance and professional-responsibility standards for LegalTech AI.'
        }
      },
      {
        slug: 'stakeholder-legal-risk-briefing',
        name: 'Actionable legal risk briefing and clause drafting',
        description:
          'Drafts practical contract clauses and advises business stakeholders on AI legal risk in clear, actionable terms.',
        weight: 1,
        targetLevel: 2,
        indicators: {
          1: 'Explains basic AI contract risks to business colleagues without unnecessary jargon.',
          2: 'Drafts clear fallback clauses for vendor negotiations and documents practical risk trade-offs.',
          3: 'Advises senior executives on go/no-go legal thresholds for high-impact agentic launches.',
          4: 'Shapes board-level legal risk appetite and enterprise AI contracting standards.'
        }
      }
    ]
  },
  {
    slug: 'hr-agentic-ai-people',
    name: 'Human Resources (Agentic AI for People)',
    category: 'Business Domains',
    description:
      'HR professionals redesigning recruitment, skills taxonomies, workforce planning, performance ethics and AI change management.',
    isCritical: false,
    coreTargets: {
      'ai-genai-fundamentals': 2,
      'prompting-ai-assistants': 2,
      'agentic-ai-concepts': 2,
      'critical-evaluation-verification': 3,
      'responsible-ai-governance': 3,
      'data-literacy-pdpa': 3,
      'cybersecurity-ai-risks': 2,
      'business-value-workflow-redesign': 3
    },
    verticalCompetencies: [
      {
        slug: 'ai-recruitment-reskilling',
        name: 'AI in recruitment, skills taxonomy and reskilling',
        description:
          'Updates hiring criteria for human-agent collaboration, mitigates AI screening bias and designs role-reshaping reskilling.',
        weight: 1,
        targetLevel: 3,
        indicators: {
          1: 'Explains how agentic AI reshapes role skills profiles and creates bias risks in automated screening.',
          2: 'Revises job profiles and sourcing criteria to reflect human-agent collaboration and fair screening checks.',
          3: 'Designs targeted reskilling pathways for roles being augmented rather than eliminated.',
          4: 'Owns enterprise skills taxonomy evolution and strategic workforce reskilling architecture.'
        }
      },
      {
        slug: 'hr-agentic-workforce-org-design',
        name: 'Agentic workforce planning and org design',
        description:
          'Extends headcount planning, reporting lines and succession models to blended human-and-agent teams.',
        weight: 1,
        targetLevel: 3,
        indicators: {
          1: 'Identifies org-design questions raised when teams supervise automated agents alongside staff.',
          2: 'Updates team org charts and workforce plans to account for agent capacity and supervisory accountability.',
          3: 'Advises business leaders on role boundaries, succession pipelines and span-of-control redesign.',
          4: 'Defines enterprise org-design principles for the hybrid human-agent workforce.'
        }
      },
      {
        slug: 'ethical-ai-performance-management',
        name: 'Ethical use of AI in performance management',
        description:
          'Safeguards fairness, transparency and human judgement when AI tools assist work or inform performance frameworks.',
        weight: 1,
        targetLevel: 3,
        indicators: {
          1: 'Recognises the risk of comparing human throughput against AI-augmented output without fair baselines.',
          2: 'Audits performance frameworks to prevent proxy discrimination and ensure human judgement remains central.',
          3: 'Establishes governance safeguards and non-punitive rules before any AI tool touches people data.',
          4: 'Sets enterprise People Analytics and Performance Ethics policy standards.'
        }
      },
      {
        slug: 'ai-adoption-change-management',
        name: 'Segmented change management for AI adoption',
        description:
          'Segments employees by readiness and exposure, builds manager capability and tracks adoption sentiment.',
        weight: 1,
        targetLevel: 3,
        indicators: {
          1: 'Identifies common employee anxieties and resistance drivers during AI rollouts.',
          2: 'Builds segmented communication and enablement plans tailored to different workforce groups.',
          3: 'Equips people managers to lead teams through agentic workflow adoption and tracks sentiment.',
          4: 'Directs enterprise AI culture and change-management strategy.'
        }
      },
      {
        slug: 'hr-reskilling-roadmap-execution',
        name: 'Business-unit reskilling roadmap delivery',
        description:
          'Synthesises skills gaps, workforce planning and change management into an actionable 90-day reskilling roadmap.',
        weight: 1,
        targetLevel: 2,
        indicators: {
          1: 'Uses skills assessment data to spot training needs in a team.',
          2: 'Produces a structured business-unit reskilling roadmap linking gaps to practical learning interventions.',
          3: 'Measures reskilling completion, capability lift and internal mobility outcomes across units.',
          4: 'Leads organisation-wide workforce transformation and capability-building governance.'
        }
      }
    ]
  },
  {
    slug: 'marketing-agentic-ai',
    name: 'Marketing (Agentic AI for Marketing)',
    category: 'Business Domains',
    description:
      'Marketing staff deploying agentic content generation and experimentation within brand-safety, privacy and ROI guardrails.',
    isCritical: false,
    coreTargets: {
      'ai-genai-fundamentals': 2,
      'prompting-ai-assistants': 3,
      'agentic-ai-concepts': 2,
      'critical-evaluation-verification': 3,
      'responsible-ai-governance': 3,
      'data-literacy-pdpa': 3,
      'cybersecurity-ai-risks': 2,
      'business-value-workflow-redesign': 3
    },
    verticalCompetencies: [
      {
        slug: 'agentic-content-experimentation',
        name: 'Agentic content generation and campaign experimentation',
        description:
          'Applies agentic workflows to A/B/multivariate testing at scale while preserving human creative judgement.',
        weight: 1,
        targetLevel: 3,
        indicators: {
          1: 'Distinguishes single-asset generative drafting from continuous agent-run campaign experimentation.',
          2: 'Designs structured agentic A/B experimentation plans with clear creative and conversion hypotheses.',
          3: 'Orchestrates multi-channel experimentation loops while retaining human creative direction.',
          4: 'Sets enterprise standards for AI-enabled campaign experimentation and creative governance.'
        }
      },
      {
        slug: 'brand-safety-guardrails',
        name: 'Brand-safety guardrails and tiered review',
        description:
          'Calibrates human review workflows by channel/content risk, brand voice controls and incident response.',
        weight: 1,
        targetLevel: 3,
        indicators: {
          1: 'Categorises marketing content by brand and reputational risk level.',
          2: 'Designs tiered approval workflows protecting brand voice without losing experimentation speed.',
          3: 'Establishes automated brand-voice checks and rapid incident-response playbooks for off-brand output.',
          4: 'Owns enterprise brand-safety governance for autonomous and AI-assisted marketing.'
        }
      },
      {
        slug: 'marketing-customer-data-privacy',
        name: 'Customer data ethics and privacy in personalisation',
        description:
          'Manages consent, purpose limitation, persistent agent memory and cross-border privacy in AI personalisation.',
        weight: 1,
        targetLevel: 3,
        indicators: {
          1: 'Identifies where PDPA consent and purpose limitation apply to AI-driven customer personalisation.',
          2: 'Conducts privacy checklists on personalisation workflows, including persistent agent memory risks.',
          3: 'Designs privacy-preserving targeting and cross-border data controls with Legal and Data Governance.',
          4: 'Sets enterprise marketing data ethics and customer-trust standards.'
        }
      },
      {
        slug: 'measuring-ai-marketing-roi',
        name: 'Measuring AI-driven marketing ROI',
        description:
          'Separates content velocity from real business attribution and reports credible ROI to the CMO and board.',
        weight: 1,
        targetLevel: 3,
        indicators: {
          1: 'Distinguishes vanity volume metrics (assets produced) from commercial outcome metrics.',
          2: 'Builds attribution and control-group measurement frameworks for agentic campaigns.',
          3: 'Reports net AI marketing ROI to executive stakeholders while accounting for platform and review costs.',
          4: 'Establishes enterprise marketing attribution and AI value-measurement standards.'
        }
      },
      {
        slug: 'campaign-governance-playbook',
        name: 'Campaign governance playbook implementation',
        description:
          'Integrates experimentation, brand safety, privacy and measurement into an actionable team governance playbook.',
        weight: 1,
        targetLevel: 2,
        indicators: {
          1: 'Follows team brand-safety and privacy checklists before launching AI-assisted campaigns.',
          2: 'Creates and maintains a channel-specific campaign governance playbook for the marketing team.',
          3: 'Drives playbook adoption across regional/product marketing squads and audits compliance.',
          4: 'Shapes global marketing governance standards for agentic AI.'
        }
      }
    ]
  }
];
