import type { SeedQuestion } from './seedQuestionTypes.js';
import { DOMAIN_ROLES } from './seedDomainRoles.js';

const LEVELS_10 = [1, 1, 1, 1, 2, 2, 2, 2, 3, 3] as const;

const DOMAIN_SCENARIOS: Record<
  string,
  Record<
    string,
    {
      singleStem: string;
      singleCorrect: string;
      singleDistractors: [string, string, string];
      multiStem: string;
      multiCorrect: [string, string];
      multiDistractors: [string, string];
      orderStem: string;
      orderSteps: [string, string, string, string];
    }
  >
> = {
  'finance-roi-finops': {
    'agentic-economics-pnl': {
      singleStem:
        'Your CFO asks why an agentic procurement workflow has variable monthly bills unlike the fixed per-seat SaaS tools Finance budgeted previously. What is the best explanation?',
      singleCorrect:
        'Agents incur variable consumption costs across inference tokens, orchestration loops, tool calls and human oversight.',
      singleDistractors: [
        'Agents automatically purchase extra user seats every night.',
        'SaaS licences never include cloud hosting.',
        'Variable bills only occur when using British English.'
      ],
      multiStem:
        'Which two cost drivers belong in an Agentic P&L Framework alongside model inference? Select two.',
      multiCorrect: [
        'Orchestration and external tool/API execution costs.',
        'Human-in-the-loop oversight and exception review effort.'
      ],
      multiDistractors: [
        'Office coffee machine depreciation.',
        'Unrelated frontend CSS font licences.'
      ],
      orderStem: 'Order the steps for building an Agentic P&L model for a proposed finance workflow.',
      orderSteps: [
        'Estimate transaction volume and average agent steps/tokens per case.',
        'Quantify inference, orchestration, tooling and human-oversight run costs.',
        'Compare net savings against verified pre-AI baseline cost and cycle time.',
        'Stress-test sensitivity to retry loops and volume spikes.'
      ]
    },
    'finops-tagging-chargeback': {
      singleStem:
        'Three business units share one central LLM gateway, and monthly token spend jumped 60% with no clear owner. Which FinOps control resolves attribution?',
      singleCorrect:
        'Enforce mandatory cost-centre, application and environment tags on every gateway request for showback and chargeback.',
      singleDistractors: [
        'Divide the total bill equally by headcount regardless of usage.',
        'Disable gateway logging to save storage.',
        'Ask engineers to guess their spend at year-end.'
      ],
      multiStem:
        'Why does unmonitored "shadow AI" spend create both financial and governance exposure? Select two.',
      multiCorrect: [
        'Departmental credit-card subscriptions bypass central volume discounts and budget visibility.',
        'Unvetted tools bypass enterprise security, PDPA and zero-retention controls.'
      ],
      multiDistractors: [
        'Shadow AI always runs on internal GPUs.',
        'Central platforms cannot log HTTP requests.'
      ],
      orderStem: 'Order the FinOps rollout steps for multi-business-unit agentic workloads.',
      orderSteps: [
        'Define a standard tagging taxonomy (BU, cost centre, agent ID).',
        'Instrument token and tool-call telemetry at the central gateway.',
        'Publish monthly showback dashboards to BU finance partners.',
        'Implement budget alerts, quotas and formal chargeback.'
      ]
    },
    'build-buy-onprem-tco': {
      singleStem:
        'When comparing a licensed SaaS AI platform, a custom cloud build and on-premises GPU inference on a like-for-like TCO basis, what must be included for on-premises?',
      singleCorrect:
        'Hardware amortisation, power/cooling, engineering maintenance, utilisation rate and model-ops staffing.',
      singleDistractors: [
        'Only the sticker price of one GPU card.',
        'Zero ongoing maintenance because hardware is owned.',
        'Only frontend React build time.'
      ],
      multiStem:
        'Which two factors most strongly shift a workload toward on-premises or self-hosted inference economics? Select two.',
      multiCorrect: [
        'High, steady baseline token volume exceeding the break-even threshold.',
        'Strict data-residency or air-gapped confidentiality requirements.'
      ],
      multiDistractors: [
        'Very low sporadic usage of 50 queries per month.',
        'Lack of any engineering team to operate infrastructure.'
      ],
      orderStem: 'Order the steps for a like-for-like Build vs Buy vs On-Premises TCO evaluation.',
      orderSteps: [
        'Normalise workload assumptions (monthly tokens, latency SLO, data sensitivity).',
        'Itemise 3-year licence, cloud inference, build and hardware amortisation costs.',
        'Calculate the break-even usage volume across all three options.',
        'Present economic and operational trade-offs to Finance and Technology leads.'
      ]
    },
    'variable-inference-budgeting': {
      singleStem:
        'How should Finance budget for variable agent run-time consumption inside a fixed annual budget cycle?',
      singleCorrect:
        'Combine a committed baseline with usage-indexed variance bands, soft budget alerts and hard circuit-breaker caps.',
      singleDistractors: [
        'Set a flat $0 budget for variable tokens.',
        'Remove all spending caps in production.',
        'Only review cloud invoices once every two years.'
      ],
      multiStem:
        'Which two triggers should prompt an immediate mid-quarter inference budget review? Select two.',
      multiCorrect: [
        'A spike in average tokens per transaction caused by unreviewed prompt bloat or agent loops.',
        'Unbudgeted adoption growth or new business units onboarding faster than forecast.'
      ],
      multiDistractors: [
        'Normal weekday lunch breaks.',
        'Changing button border radius in CSS.'
      ],
      orderStem: 'Order the quarterly control cycle for variable inference budgeting.',
      orderSteps: [
        'Set baseline unit-cost assumptions and monthly usage thresholds.',
        'Monitor actual token burn and cost-per-transaction weekly.',
        'Trigger variance review when spend deviates beyond tolerance bands.',
        'Re-forecast or tune model routing before quarter-end.'
      ]
    },
    'board-ai-roi-reporting': {
      singleStem:
        'A business unit claims $500k in "annualised time savings" from an AI assistant, but headcount and external costs did not change. How should Finance report this to the board?',
      singleCorrect:
        'Distinguish capacity freed (soft savings) from cash-realised P&L impact net of inference, platform and human-review costs.',
      singleDistractors: [
        'Report $500k as immediate net cash profit.',
        'Ignore platform and human verification costs.',
        'Multiply the estimate by 3 for executive impact.'
      ],
      multiStem:
        'What two elements do CFOs and boards most expect in a credible AI investment case? Select two.',
      multiCorrect: [
        'Clear pre-AI baseline metrics and post-deployment net-of-cost ROI.',
        'Explicit risks, sensitivity ranges and governance/exit checkpoints.'
      ],
      multiDistractors: [
        'Only model parameter counts.',
        'Unverified vendor marketing projections.'
      ],
      orderStem: 'Order the preparation of a board-ready AI investment case.',
      orderSteps: [
        'Verify the operational baseline and cash vs capacity-freed assumptions.',
        'Include full 3-year build, inference, maintenance and oversight costs.',
        'Model downside/upside sensitivity scenarios.',
        'Align with the Technology and Risk leads before board submission.'
      ]
    }
  },
  'risk-security-of-ai': {
    'agent-attack-surface-threats': {
      singleStem:
        'Why does an agentic AI system expand the attack surface compared with a single-turn Q&A chatbot?',
      singleCorrect:
        'Agents plan multi-step actions, read untrusted external data, persist memory and invoke tools that mutate external systems.',
      singleDistractors: [
        'Agents always disable TLS encryption.',
        'Single-turn chatbots have no prompts.',
        'Agents only run on mobile phones.'
      ],
      multiStem:
        'Which two components are primary agent-specific attack points in threat mapping? Select two.',
      multiCorrect: [
        'Tool execution interfaces susceptible to indirect prompt injection or goal hijacking.',
        'Persistent agent memory and multi-agent handoffs susceptible to cascading failure.'
      ],
      multiDistractors: [
        'Static favicon PNG files.',
        'Monitor power cables.'
      ],
      orderStem: 'Order the steps for threat-mapping a new agentic workflow.',
      orderSteps: [
        'Diagram all inputs, memory stores, models and external tool integrations.',
        'Identify untrusted data boundaries where prompt injection can enter.',
        'Trace worst-case blast radius of each mutating tool call.',
        'Assign preventive and detective controls to each threat point.'
      ]
    },
    'agent-model-data-security': {
      singleStem:
        'An agent needs to read customer support tickets and draft replies, but its service account has full admin write/delete rights across the CRM. What control is missing?',
      singleCorrect:
        'Least-privilege tool permissions and user-scoped identity delegation.',
      singleDistractors: [
        'Increasing model temperature to 1.0.',
        'Storing CRM passwords in the system prompt.',
        'Disabling audit logs.'
      ],
      multiStem:
        'Which two controls protect agent memory and context windows from unauthorised data exposure? Select two.',
      multiCorrect: [
        'Isolate memory stores per user/tenant and enforce ACL checks before retrieval.',
        'Strip or redact sensitive PII and secrets before persisting conversation history.'
      ],
      multiDistractors: [
        'Share one global memory buffer across all employees.',
        'Log raw credentials inside agent scratchpads.'
      ],
      orderStem: 'Order a least-privilege permission review for an agentic integration layer.',
      orderSteps: [
        'List every tool and API endpoint the agent can invoke.',
        'Verify the minimum read/write scope required for the business task.',
        'Remove destructive or out-of-scope operations and enforce user-context auth.',
        'Test that unauthorised cross-tenant tool calls are blocked.'
      ]
    },
    'third-party-vendor-ai-risk': {
      singleStem:
        'A SaaS AI vendor uses three sub-processors and reserves the right to train future models on customer prompts unless opted out. What should Risk & Assurance require?',
      singleCorrect:
        'Contractual zero-data-retention/no-training commitments, sub-processor transparency and an exit/fallback plan.',
      singleDistractors: [
        'Accept default terms without reading sub-processor clauses.',
        'Upload restricted customer data to test if training occurs.',
        'Skip vendor due diligence for cloud APIs.'
      ],
      multiStem:
        'Which two risks should be scored during third-party agentic platform due diligence? Select two.',
      multiCorrect: [
        'Data retention, training opt-out and cross-border sub-processor exposure.',
        'Single-vendor concentration risk and lack of auditability/incident SLAs.'
      ],
      multiDistractors: [
        'The vendor\'s office carpet colour.',
        'Whether the vendor uses dark mode.'
      ],
      orderStem: 'Order the third-party AI vendor risk assessment workflow.',
      orderSteps: [
        'Collect vendor security, privacy, sub-processor and AI-retention disclosures.',
        'Score responses against enterprise risk and PDPA criteria.',
        'Negotiate contractual safeguards and technical opt-outs.',
        'Record residual risk and periodic review dates in the register.'
      ]
    },
    'aaef-risk-registers-controls': {
      singleStem:
        'In the AI Agent Evaluation Framework (AAEF), what is the difference between a preventive control and a detective control for an autonomous agent?',
      singleCorrect:
        'Preventive controls block unsafe actions before execution (e.g. schema/ACL checks), while detective controls spot anomalies via logs and alerts.',
      singleDistractors: [
        'Preventive controls only run after a breach.',
        'Detective controls replace authentication.',
        'They are identical.'
      ],
      multiStem:
        'Which two items belong in a well-structured risk register entry for an agentic AI initiative? Select two.',
      multiCorrect: [
        'Specific agentic threat scenario, inherent/residual risk rating and named risk owner.',
        'Mapped preventive, detective and corrective controls with assurance test evidence.'
      ],
      multiDistractors: [
        'Unverified marketing slogans.',
        'Personal mobile numbers of end users.'
      ],
      orderStem: 'Order the steps to integrate an agentic initiative into enterprise risk management.',
      orderSteps: [
        'Identify agent-specific threats using AAEF categories.',
        'Map existing and new preventive, detective and corrective controls.',
        'Run pre-launch assurance and red-team tests to verify control effectiveness.',
        'Log residual risk, owner and review cadence in the enterprise risk register.'
      ]
    },
    'rogue-agent-incident-response': {
      singleStem:
        'During operations, a procurement agent begins issuing duplicate purchase orders to an unapproved vendor due to an indirect prompt injection. What is the immediate priority?',
      singleCorrect:
        'Trigger the kill switch / revoke the agent\'s tool credentials immediately to contain further actions, then escalate and assess blast radius.',
      singleDistractors: [
        'Wait until the monthly board meeting to mention it.',
        'Delete all agent logs so nobody notices.',
        'Increase the agent\'s spending limit.'
      ],
      multiStem:
        'Which two actions belong in the post-incident review after an unauthorised agent action? Select two.',
      multiCorrect: [
        'Root-cause analysis of the injection/control gap and rollback of unauthorised state.',
        'Updating preventive guardrails, approval gates and regression tests before re-enabling.'
      ],
      multiDistractors: [
        'Re-enabling the exact same unguarded agent immediately.',
        'Blaming frontline staff without fixing tool permissions.'
      ],
      orderStem: 'Order the incident response sequence for a rogue or compromised agent.',
      orderSteps: [
        'Contain: pause agent execution and revoke active tool/API tokens.',
        'Escalate to business owner, security and legal/risk leads.',
        'Assess affected records and execute rollback or remediation.',
        'Conduct post-incident review and harden controls before restart.'
      ]
    }
  },
  'operations-agentic-workforce': {
    'process-redesign-agentic-workflows': {
      singleStem:
        'When decomposing an operational claims process for agentic AI, which steps should remain with humans?',
      singleCorrect:
        'High-judgement exception decisions, empathetic escalations and final accountability sign-offs.',
      singleDistractors: [
        'Copying reference numbers between two forms.',
        'All steps must always be automated.',
        'Only steps that take under 5 seconds.'
      ],
      multiStem:
        'Which two redesign mistakes commonly undermine agentic workflow projects? Select two.',
      multiCorrect: [
        'Automating a broken process step without fixing upstream data or handoffs.',
        'Removing human exception-handling oversight before reliability is proven.'
      ],
      multiDistractors: [
        'Mapping the current-state workflow before coding.',
        'Measuring baseline cycle time.'
      ],
      orderStem: 'Order the steps for redesigning an operational process around human-agent execution.',
      orderSteps: [
        'Decompose the end-to-end process into discrete tasks and decision points.',
        'Classify tasks by suitability for deterministic code, agentic AI or human judgement.',
        'Design explicit human-agent handoffs and exception pathways.',
        'Pilot the redesigned map and measure end-to-end throughput and quality.'
      ]
    },
    'agentic-workforce-planning': {
      singleStem:
        'How does "agentic workforce planning" differ from building a single isolated agentic workflow?',
      singleCorrect:
        'It manages a fleet of agents as a resourced, budgeted capability with capacity, concurrency, failure buffers and clear supervisory ownership.',
      singleDistractors: [
        'It requires every agent to have an office desk.',
        'It ignores failure rates and concurrency limits.',
        'It only applies to software engineers.'
      ],
      multiStem:
        'Which two variables must be included when modelling capacity for an agent fleet? Select two.',
      multiCorrect: [
        'Peak concurrency, API rate limits and expected exception/escalation rates to humans.',
        'Supervisory span of control and ongoing maintenance/oversight effort.'
      ],
      multiDistractors: [
        'Office air-conditioning temperature.',
        'Printer paper weight.'
      ],
      orderStem: 'Order the steps for building a hybrid human-agent workforce capacity plan.',
      orderSteps: [
        'Forecast total operational demand including seasonal peaks.',
        'Estimate agent throughput, concurrency and exception-escalation rate.',
        'Size human capacity for judgement tasks, exception handling and supervision.',
        'Assign clear fleet ownership and budget both human and agent capacity.'
      ]
    },
    'human-agent-collaboration-models': {
      singleStem:
        'When should an operations team use Human-in-the-Loop (HITL) rather than Human-on-the-Loop (HOTL)?',
      singleCorrect:
        'Use HITL when actions are high-stakes, external or irreversible and require pre-execution human approval.',
      singleDistractors: [
        'Use HITL only when the internet is down.',
        'Use HOTL for irreversible $1M wire transfers with no checks.',
        'HITL and HOTL mean the same thing.'
      ],
      multiStem:
        'Which two practices prevent "automation bias" when supervisors oversee agent outputs? Select two.',
      multiCorrect: [
        'Surface confidence/citation evidence clearly and require active verification on flagged exceptions.',
        'Track override rates and run periodic blind QA sampling on approved outputs.'
      ],
      multiDistractors: [
        'Hide all source data and show only a green "Approve" button.',
        'Penalise supervisors for overriding inaccurate agent drafts.'
      ],
      orderStem: 'Order the design of a safe human-agent handoff.',
      orderSteps: [
        'Define the exact trigger condition for agent-to-human escalation.',
        'Package structured context, citations and attempted steps for the supervisor.',
        'Record the human decision (confirm, edit or reject) with accountability.',
        'Feed override patterns back into workflow tuning.'
      ]
    },
    'operational-kpis-exception-handling': {
      singleStem:
        'An operations agent processes 95% of cases without escalating, yet customer complaints double because wrong answers are sent silently. Which KPI gap caused this?',
      singleCorrect:
        'Tracking automation/deflection rate without independent output accuracy and outcome quality metrics.',
      singleDistractors: [
        'Measuring accuracy too often.',
        'Setting escalation thresholds too safely.',
        'Having too many human QA checks.'
      ],
      multiStem:
        'Which two KPIs should sit on every agentic operations dashboard? Select two.',
      multiCorrect: [
        'First-pass accuracy / rework rate alongside escalation rate.',
        'End-to-end resolution time and full cost per transaction (agent + human review).'
      ],
      multiDistractors: [
        'Total number of prompts written by engineers.',
        'CSS stylesheet line count.'
      ],
      orderStem: 'Order the setup of operational KPIs and exception thresholds.',
      orderSteps: [
        'Agree target accuracy, cycle-time and unit-cost outcomes with service owners.',
        'Define quantitative thresholds that trigger automatic human escalation.',
        'Instrument real-time dashboards separating agent activity from customer outcomes.',
        'Review exception trends weekly to refine workflows.'
      ]
    },
    'operating-model-implementation': {
      singleStem:
        'Why should an operations team pilot a new human-agent operating model on one bounded process before scaling across the division?',
      singleCorrect:
        'It validates real exception rates, supervisory workload and KPI accuracy under live conditions before broad rollout.',
      singleDistractors: [
        'Because pilots require zero user training.',
        'To avoid measuring any KPIs.',
        'Because operations processes never have exceptions.'
      ],
      multiStem:
        'Which two elements must be settled in a 90-day operating model redesign plan? Select two.',
      multiCorrect: [
        'Named process owner, supervisory RACI and exception-escalation SLAs.',
        'Staff training/change plan and post-launch KPI review cadence.'
      ],
      multiDistractors: [
        'Unreviewed production deployment on day 1.',
        'Removing all documentation.'
      ],
      orderStem: 'Order the 90-day rollout of a redesigned agentic operating model.',
      orderSteps: [
        'Baseline current process metrics and align stakeholders on target operating model.',
        'Run controlled pilot with trained supervisors and HITL gates.',
        'Calibrate exception thresholds and capacity ratios from pilot data.',
        'Scale across the function with ongoing KPI governance.'
      ]
    }
  },
  'legal-agentic-ai': {
    'contracting-liability-agentic': {
      singleStem:
        'Why do standard SaaS contract clauses often fall short when procuring an autonomous agentic AI platform?',
      singleCorrect:
        'Standard clauses assume passive software operated by humans and rarely address autonomous authority, attribution or multi-party liability across model and tool providers.',
      singleDistractors: [
        'SaaS contracts cannot be written in British English.',
        'Software licences never include limitation of liability clauses.',
        'Agents are legally identical to office furniture.'
      ],
      multiStem:
        'Which two contract issues must Legal address when an agent acts on the organisation\'s behalf? Select two.',
      multiCorrect: [
        'Scope of authority and attribution for commitments or communications made by the agent.',
        'Liability allocation and indemnities between deployer, platform vendor and underlying model provider.'
      ],
      multiDistractors: [
        'Vendor office parking allocation.',
        'Font choice in the vendor\'s logo.'
      ],
      orderStem: 'Order the legal redline review of a new agentic AI vendor contract.',
      orderSteps: [
        'Map the autonomous actions and external commitments the agent can trigger.',
        'Identify gaps in standard SaaS authority, warranty and indemnity clauses.',
        'Draft agentic-specific liability, audit-log and kill-switch SLAs.',
        'Align residual risk sign-off with Procurement and Business owners.'
      ]
    },
    'ip-data-protection-exposure': {
      singleStem:
        'An agentic assistant persists customer interaction history across sessions to "personalise" future replies. What key data protection risk arises?',
      singleCorrect:
        'Unbounded retention and unintended cross-context disclosure of personal data without clear purpose limitation or deletion controls.',
      singleDistractors: [
        'Persistent memory reduces CPU speed to zero.',
        'Personal data in memory is automatically exempt from PDPA.',
        'Cross-border transfers only apply to paper mail.'
      ],
      multiStem:
        'Which two IP and data protection questions must Legal assess for an agentic deployment? Select two.',
      multiCorrect: [
        'Ownership of agent-generated outputs and third-party training-data IP infringement exposure.',
        'Cross-border data flows and PDPA/GDPR compliance for persistent memory and sub-processors.'
      ],
      multiDistractors: [
        'Whether the frontend uses React or Vue.',
        'The colour of the login button.'
      ],
      orderStem: 'Order an IP and data protection exposure review for a multi-country AI tool.',
      orderSteps: [
        'Identify all personal data and confidential IP entering prompts, RAG and memory.',
        'Map cross-border data flows across hosting regions and model sub-processors.',
        'Verify contractual IP indemnities, output rights and zero-retention terms.',
        'Document required technical safeguards (masking, retention expiry, transfers).'
      ]
    },
    'regulatory-horizon-scanning': {
      singleStem:
        'Your organisation operates across Singapore, ASEAN, China and the EU. Why is ad-hoc awareness insufficient for AI compliance?',
      singleCorrect:
        'Divergent and fast-evolving obligations (such as EU AI Act, IMDA agentic guidance and local privacy laws) require a structured tracker mapped to internal owners.',
      singleDistractors: [
        'Because AI regulations never change.',
        'Only one country in the world regulates data.',
        'Trackers replace the need for legal advice.'
      ],
      multiStem:
        'Which two outputs make a regulatory horizon-scanning tracker actionable? Select two.',
      multiCorrect: [
        'Jurisdiction-by-jurisdiction obligation summaries with effective dates and applicability triggers.',
        'Translation of legal obligations into concrete internal governance controls and named owners.'
      ],
      multiDistractors: [
        'Unfiltered RSS dumps with no analysis.',
        'Keeping findings secret from engineering teams.'
      ],
      orderStem: 'Order the quarterly AI regulatory horizon-scanning process.',
      orderSteps: [
        'Monitor authoritative regulatory updates across operating jurisdictions.',
        'Assess applicability to current and planned AI/agentic use cases.',
        'Translate new obligations into internal policy or technical control updates.',
        'Brief executive and product stakeholders on upcoming compliance milestones.'
      ]
    },
    'ai-augmented-legal-review': {
      singleStem:
        'A legal team wants to use an AI tool for first-pass NDA review. What control is essential to preserve legal privilege and quality?',
      singleCorrect:
        'Use an approved zero-retention enterprise environment and require a qualified lawyer to review and sign off every output.',
      singleDistractors: [
        'Paste client-privileged advice into a free public chatbot.',
        'Let the AI send final executed contracts without lawyer review.',
        'Delete all redline history.'
      ],
      multiStem:
        'Which two legal tasks are best suited to AI augmentation with human sign-off? Select two.',
      multiCorrect: [
        'First-pass clause extraction and comparison against a standard playbook.',
        'Searching internal legal precedents and summarising long disclosure schedules.'
      ],
      multiDistractors: [
        'Unreviewed final sign-off on high-stakes litigation strategy.',
        'Fabricating case citations.'
      ],
      orderStem: 'Order a safe AI-assisted contract review workflow.',
      orderSteps: [
        'Ingest the contract into an approved zero-retention legal AI environment.',
        'Run automated clause extraction and playbook gap highlighting.',
        'Have a qualified lawyer verify citations, nuances and commercial context.',
        'Record final lawyer sign-off before sending redlines externally.'
      ]
    },
    'stakeholder-legal-risk-briefing': {
      singleStem:
        'A business team wants to launch an AI feature tomorrow, and Legal spots an unmitigated cross-border data transfer issue. How should Legal brief the team?',
      singleCorrect:
        'Explain the specific legal exposure clearly, outline practical options to remediate (e.g. regional routing or contractual clauses) and state the sign-off threshold.',
      singleDistractors: [
        'Reply with a single word: "No".',
        'Send a 40-page academic memo with no recommendation.',
        'Approve it without checking.'
      ],
      multiStem:
        'Which two elements make a legal risk briefing immediately useful to business and engineering leads? Select two.',
      multiCorrect: [
        'Plain-language summary of risk severity, likelihood and regulatory/contractual impact.',
        'Concrete, actionable mitigations and clear go/no-go conditions.'
      ],
      multiDistractors: [
        'Vague Latin phrases without context.',
        'Hiding critical blockers until after launch.'
      ],
      orderStem: 'Order the steps for advising stakeholders on an AI launch blocker.',
      orderSteps: [
        'Pinpoint the exact legal/regulatory obligation triggered by the design.',
        'Assess practical technical or contractual mitigations.',
        'Brief business and tech leads clearly on options and residual risk.',
        'Document the agreed mitigation and conditional sign-off.'
      ]
    }
  },
  'hr-agentic-ai-people': {
    'ai-recruitment-reskilling': {
      singleStem:
        'Why should HR treat agentic AI primarily as a role-reshaping and reskilling challenge rather than simple headcount automation?',
      singleCorrect:
        'Most roles evolve toward human-agent collaboration, requiring updated skills profiles, fair hiring criteria and structured reskilling pathways.',
      singleDistractors: [
        'Because skills profiles never change.',
        'AI tools automatically reskill staff without training.',
        'Reskilling is only for IT departments.'
      ],
      multiStem:
        'Which two risks must HR manage when using AI tools in candidate sourcing and screening? Select two.',
      multiCorrect: [
        'Historical training bias causing unfair screening against certain candidate groups.',
        'Lack of transparency and human accountability in automated shortlisting.'
      ],
      multiDistractors: [
        'Candidates using British English.',
        'PDFs having page numbers.'
      ],
      orderStem: 'Order the steps for updating a role\'s skills profile for human-agent collaboration.',
      orderSteps: [
        'Analyse which tasks in the role are augmented or delegated to agents.',
        'Identify new human skills needed (verification, prompting, exception judgement).',
        'Update job descriptions, hiring rubrics and internal skills taxonomy.',
        'Launch targeted reskilling pathways for current incumbents.'
      ]
    },
    'hr-agentic-workforce-org-design': {
      singleStem:
        'A department introduces 15 automated agents handling routine cases alongside 20 staff. What org-design question must HR help resolve?',
      singleCorrect:
        'Clear supervisory accountability, reporting lines, span-of-control ratios and capacity planning for blended human-agent output.',
      singleDistractors: [
        'Assigning agents to annual leave calendars.',
        'Eliminating all team managers.',
        'Ignoring who is accountable when an agent errs.'
      ],
      multiStem:
        'Which two elements belong in an agentic workforce plan alongside human headcount? Select two.',
      multiCorrect: [
        'Agent fleet capacity, escalation load on human supervisors and reskilling timelines.',
        'Succession and talent-pipeline planning as entry-level routine tasks shift.'
      ],
      multiDistractors: [
        'Cafeteria menu choices.',
        'Parking lot paint colours.'
      ],
      orderStem: 'Order the org-design review for a team adopting agentic AI.',
      orderSteps: [
        'Map blended human and agent work volume and handoff points.',
        'Assign clear human ownership and supervisory accountability for agent fleets.',
        'Adjust team structure, span of control and junior-talent development paths.',
        'Validate the updated org design with business and finance partners.'
      ]
    },
    'ethical-ai-performance-management': {
      singleStem:
        'Why is it unfair to compare an employee\'s output directly against an AI-augmented peer without adjusting expectations and context?',
      singleCorrect:
        'Measuring raw throughput without accounting for AI tool access, task complexity and verification judgement creates distorted, unfair appraisals.',
      singleDistractors: [
        'Because human judgement cannot be evaluated.',
        'AI tools always produce identical output for everyone.',
        'Throughput is the only valid metric in HR.'
      ],
      multiStem:
        'Which two governance safeguards should HR require for competency or performance tools? Select two.',
      multiCorrect: [
        'Explicit non-punitive development boundaries where diagnostic tools are not used alone for pay, promotion or exit.',
        'Human review and transparency, preventing automated AI scores from deciding people outcomes unverified.'
      ],
      multiDistractors: [
        'Secretly using unverified AI scores to rank-and-yank staff.',
        'Sharing individual test answers with all peers.'
      ],
      orderStem: 'Order HR\'s fairness review of a performance framework using AI-assisted data.',
      orderSteps: [
        'Identify where AI-generated metrics or ratings enter the process.',
        'Check for proxy discrimination, unequal tool access and automation bias.',
        'Embed human accountability, appeal/review paths and clear disclosure.',
        'Audit outcomes periodically across demographic and role groups.'
      ]
    },
    'ai-adoption-change-management': {
      singleStem:
        'Frontline staff worry that a new AI assistant is a pretext for layoffs, causing silent resistance. How should HR design change management?',
      singleCorrect:
        'Segment communications honestly by role impact, highlight reskilling commitments and equip line managers to coach teams practically.',
      singleDistractors: [
        'Force adoption through disciplinary warnings without explanation.',
        'Promise nothing will ever change.',
        'Skip manager enablement.'
      ],
      multiStem:
        'Which two actions build sustained AI adoption across diverse employee segments? Select two.',
      multiCorrect: [
        'Tailoring training and messaging to each segment\'s readiness and daily workflow.',
        'Measuring adoption sentiment and addressing practical friction points early.'
      ],
      multiDistractors: [
        'Sending one generic technical manual to all staff.',
        'Ignoring negative feedback surveys.'
      ],
      orderStem: 'Order a segmented AI change management rollout.',
      orderSteps: [
        'Segment the workforce by AI readiness, role exposure and workflow needs.',
        'Equip people managers first with clear talking points and coaching tools.',
        'Deliver role-specific hands-on enablement and champion networks.',
        'Track adoption, confidence and sentiment to refine support.'
      ]
    },
    'hr-reskilling-roadmap-execution': {
      singleStem:
        'After running a competency assessment across 200 staff, HR sees a sharp gap in "Critical Evaluation of AI Output". What is the best next step?',
      singleCorrect:
        'Build a targeted 90-day reskilling roadmap combining practical verification workshops, manager coaching and post-training follow-up.',
      singleDistractors: [
        'Publish individual staff scores on the company intranet.',
        'Ignore the gap until next year.',
        'Cancel all training budgets.'
      ],
      multiStem:
        'Which two metrics show whether a business-unit reskilling roadmap is working? Select two.',
      multiCorrect: [
        'Completion of targeted learning actions paired with measurable gap reduction in follow-up assessments.',
        'Improved confidence and safe, verified AI usage in daily workflows.'
      ],
      multiDistractors: [
        'Total slides printed.',
        'Number of unread emails.'
      ],
      orderStem: 'Order the creation of a business-unit 90-day reskilling roadmap.',
      orderSteps: [
        'Aggregate anonymised competency gap data to identify top unit priorities.',
        'Map priority gaps to practical workshops, mentoring and on-the-job projects.',
        'Align managers and L&D on protected learning time and milestones.',
        'Track progress at 30, 60 and 90 days and measure capability lift.'
      ]
    }
  },
  'marketing-agentic-ai': {
    'agentic-content-experimentation': {
      singleStem:
        'How does agentic AI change marketing from single-asset generative drafting to continuous campaign experimentation?',
      singleCorrect:
        'Agents can generate variants, run structured A/B or multivariate tests and iterate on performance signals within defined guardrails.',
      singleDistractors: [
        'Agents remove the need for any campaign strategy or brand voice.',
        'Generative tools cannot write headlines.',
        'Experimentation means launching unreviewed claims publicly.'
      ],
      multiStem:
        'Where does human creative judgement remain essential in an agentic marketing workflow? Select two.',
      multiCorrect: [
        'Setting brand positioning, creative direction and cultural/ethical nuance.',
        'Reviewing high-visibility claims and interpreting whether test wins align with long-term brand equity.'
      ],
      multiDistractors: [
        'Manually resizing 100 identical banner pixels.',
        'Counting CSV rows by hand.'
      ],
      orderStem: 'Order the design of an agentic campaign experimentation plan.',
      orderSteps: [
        'Define campaign objective, target segment, hypothesis and brand constraints.',
        'Configure agent variant generation and A/B test parameters.',
        'Apply tiered brand-safety and compliance checks before live traffic.',
        'Evaluate conversion lift against control groups and iterate.'
      ]
    },
    'brand-safety-guardrails': {
      singleStem:
        'Marketing wants fast social-media experimentation without slowing down for legal sign-off on every tweet, while still protecting high-risk press releases. What workflow works best?',
      singleCorrect:
        'Use tiered review workflows calibrated to content and channel risk (automated checks + spot review for low-risk social; mandatory human/legal sign-off for high-risk statements).',
      singleDistractors: [
        'Remove all human review for press releases and investor statements.',
        'Require board approval for every single social media hashtag.',
        'Disable brand-voice guidelines.'
      ],
      multiStem:
        'Which two controls belong in a brand-safety guardrail framework? Select two.',
      multiCorrect: [
        'Explicit brand-voice, prohibited-claims and tone rules enforced before publication.',
        'A rapid incident-response playbook to pause and retract off-brand agent output.'
      ],
      multiDistractors: [
        'Allowing agents to invent product pricing autonomously.',
        'Hiding campaign logs.'
      ],
      orderStem: 'Order the incident response when an agent publishes an off-brand or inaccurate campaign asset.',
      orderSteps: [
        'Pause the active campaign/agent immediately and take down the asset.',
        'Assess customer/regulatory impact and escalate to Brand and Legal leads.',
        'Issue a factual correction if required and diagnose the guardrail gap.',
        'Update brand-safety filters and approval tiers before resuming.'
      ]
    },
    'marketing-customer-data-privacy': {
      singleStem:
        'An agentic personalisation engine stores detailed customer browsing and purchase history across sessions. Which PDPA risk must Marketing check first?',
      singleCorrect:
        'Whether valid consent and purpose limitation cover persistent profiling and AI personalisation across channels.',
      singleDistractors: [
        'Whether the logo uses RGB or CMYK.',
        'PDPA never applies to marketing emails.',
        'Persistent agent memory automatically anonymises names.'
      ],
      multiStem:
        'Which two practices keep AI-driven marketing personalisation ethical and PDPA-compliant? Select two.',
      multiCorrect: [
        'Enforce consent, purpose limitation and data minimisation before feeding customer attributes to agents.',
        'Review cross-border data transfers and avoid manipulative or sensitive-attribute targeting.'
      ],
      multiDistractors: [
        'Scrape private customer messages without notice.',
        'Keep customer data in agent memory indefinitely after opt-out.'
      ],
      orderStem: 'Order a privacy and consent check for a new AI personalisation use case.',
      orderSteps: [
        'List all customer data fields and memory stores used by the agent.',
        'Verify customer consent, opt-out honours and PDPA purpose limitation.',
        'Check cross-border hosting/model sub-processors and retention limits.',
        'Obtain Data Protection / Legal sign-off before launch.'
      ]
    },
    'measuring-ai-marketing-roi': {
      singleStem:
        'A marketing team reports that AI tripled the number of blog posts and ad variants produced this quarter. Why should the CMO challenge this as an ROI metric?',
      singleCorrect:
        'Content velocity is an activity metric; credible ROI requires incremental conversion, revenue or acquisition-cost improvement against a control group, net of AI costs.',
      singleDistractors: [
        'Blog posts cannot be counted.',
        'Velocity is always equal to profit.',
        'Control groups are illegal in marketing.'
      ],
      multiStem:
        'Which two pitfalls commonly distort AI-driven marketing ROI reports? Select two.',
      multiCorrect: [
        'Crediting AI for baseline conversions that would have happened without the campaign (poor attribution/no holdout).',
        'Omitting platform, token and human-review/editing costs from net ROI.'
      ],
      multiDistractors: [
        'Measuring incremental lift against holdout groups.',
        'Including agency and software costs.'
      ],
      orderStem: 'Order the steps to build a credible AI marketing measurement framework.',
      orderSteps: [
        'Define commercial outcome KPIs (incremental lift, CAC, pipeline) rather than asset volume.',
        'Establish clean holdout/control groups for agentic campaigns.',
        'Track full run costs (AI tooling, media spend, human review hours).',
        'Report net incremental ROI transparently to CMO and Finance.'
      ]
    },
    'campaign-governance-playbook': {
      singleStem:
        'What is the purpose of a team-level Campaign Governance Playbook for agentic marketing?',
      singleCorrect:
        'It brings experimentation design, tiered brand-safety reviews, privacy checklists and ROI measurement into one repeatable operational guide.',
      singleDistractors: [
        'It replaces all creative staff with bots.',
        'It is a one-time slide deck never used in campaigns.',
        'It eliminates the need for PDPA consent.'
      ],
      multiStem:
        'Which two sections are essential in a practical marketing AI governance playbook? Select two.',
      multiCorrect: [
        'Content/channel risk tiers with clear human approval gates.',
        'Pre-launch privacy checklist and post-campaign ROI attribution rules.'
      ],
      multiDistractors: [
        'Hardcoded social media passwords.',
        'Unverified competitor rumours.'
      ],
      orderStem: 'Order the rollout of a campaign governance playbook across marketing squads.',
      orderSteps: [
        'Document risk tiers, brand-voice rules, privacy checks and KPI definitions.',
        'Pilot the playbook on one live campaign and gather team feedback.',
        'Train campaign managers and embed checklists into workflow tools.',
        'Audit compliance and update quarterly as channels evolve.'
      ]
    }
  }
};

function buildDomainQuestions(): SeedQuestion[] {
  const out: SeedQuestion[] = [];

  for (const role of DOMAIN_ROLES) {
    const roleScenarios = DOMAIN_SCENARIOS[role.slug];
    for (const comp of role.verticalCompetencies) {
      const s = roleScenarios[comp.slug];
      LEVELS_10.forEach((level, idx) => {
        if (idx === 2 || idx === 6) {
          out.push({
            tier: 'vertical',
            roleSlug: role.slug,
            competencySlug: comp.slug,
            level,
            type: 'multiple_select',
            stem: `[Level ${level}] ${s.multiStem}`,
            options: [
              { id: 'a', text: s.multiCorrect[0] },
              { id: 'b', text: s.multiCorrect[1] },
              { id: 'c', text: s.multiDistractors[0] },
              { id: 'd', text: s.multiDistractors[1] }
            ],
            correctAnswer: { optionIds: ['a', 'b'] },
            rationale: `${comp.name}: applies core practitioner principles from ${role.name}.`,
            sourceReference: 'Tier 2 Domain Curriculum'
          });
        } else if (idx === 5) {
          out.push({
            tier: 'vertical',
            roleSlug: role.slug,
            competencySlug: comp.slug,
            level,
            type: 'ordering',
            stem: `[Level ${level}] ${s.orderStem}`,
            options: [
              { id: 'a', text: s.orderSteps[0] },
              { id: 'b', text: s.orderSteps[1] },
              { id: 'c', text: s.orderSteps[2] },
              { id: 'd', text: s.orderSteps[3] }
            ],
            correctAnswer: { orderedIds: ['a', 'b', 'c', 'd'] },
            rationale: `${comp.name}: follows structured practitioner sequence.`,
            sourceReference: 'Tier 2 Domain Curriculum'
          });
        } else {
          out.push({
            tier: 'vertical',
            roleSlug: role.slug,
            competencySlug: comp.slug,
            level,
            type: 'single_best',
            stem: `Case ${idx + 1} (Level ${level}): ${s.singleStem}`,
            options: [
              { id: 'a', text: s.singleCorrect },
              { id: 'b', text: s.singleDistractors[0] },
              { id: 'c', text: s.singleDistractors[1] },
              { id: 'd', text: s.singleDistractors[2] }
            ],
            correctAnswer: { optionIds: ['a'] },
            rationale: `${comp.name}: aligns with ${role.name} practitioner standards.`,
            sourceReference: 'Tier 2 Domain Curriculum'
          });
        }
      });
    }

    // 2 Written Work Scenarios per Domain Role
    const c1 = role.verticalCompetencies[0];
    const c2 = role.verticalCompetencies[role.verticalCompetencies.length - 1];
    out.push(
      {
        tier: 'vertical',
        roleSlug: role.slug,
        competencySlug: c1.slug,
        level: 3,
        type: 'written_scenario',
        stem: `Scenario (${role.name}): Your functional executive asks you to assess a proposed agentic AI initiative in your department. Outline your practical analysis covering: (1) core domain risks or economic drivers, (2) required human oversight and governance controls, (3) data/PDPA considerations, and (4) how you will measure real outcomes over 90 days.`,
        options: [],
        correctAnswer: {},
        rubric: [
          { criterion: 'Domain analysis', maxPoints: 3, description: `Applies ${c1.name} concepts accurately to the scenario.` },
          { criterion: 'Governance & human oversight', maxPoints: 3, description: 'Defines clear human approval gates, risk controls and accountability.' },
          { criterion: 'Data & PDPA rigour', maxPoints: 2, description: 'Addresses data minimisation, consent, retention and access boundaries.' },
          { criterion: 'Outcome measurement', maxPoints: 2, description: 'Specifies baseline metrics, net value and 90-day review milestones.' }
        ],
        rationale: `Evaluates applied ${role.name} judgement.`,
        sourceReference: 'Tier 2 Domain Assessment Rubric'
      },
      {
        tier: 'vertical',
        roleSlug: role.slug,
        competencySlug: c2.slug,
        level: 3,
        type: 'written_scenario',
        stem: `Scenario (${role.name}): An agentic AI pilot in your function delivered fast initial output but triggered stakeholder concerns around quality, compliance or unbudgeted exposure. Propose a 90-day remediation and operating playbook covering immediate containment, control redesign, stakeholder alignment and ongoing assurance.`,
        options: [],
        correctAnswer: {},
        rubric: [
          { criterion: 'Containment & triage', maxPoints: 3, description: 'Identifies immediate containment and root-cause diagnosis steps.' },
          { criterion: 'Control & workflow redesign', maxPoints: 3, description: `Applies ${c2.name} frameworks to close gaps sustainably.` },
          { criterion: 'Stakeholder alignment', maxPoints: 2, description: 'Communicates clearly with executive sponsor, frontline staff and D&T.' },
          { criterion: 'Ongoing assurance', maxPoints: 2, description: 'Establishes repeatable monitoring, KPIs and periodic review.' }
        ],
        rationale: `Evaluates remediation and governance judgement in ${role.name}.`,
        sourceReference: 'Tier 2 Domain Assessment Rubric'
      }
    );
  }

  return out;
}

export const DOMAIN_DRAFT_QUESTIONS: SeedQuestion[] = buildDomainQuestions();
