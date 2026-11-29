export interface SeedCompetency {
  slug: string;
  name: string;
  description: string;
  weight: number;
  indicators: Record<1 | 2 | 3 | 4, string>;
}

export interface SeedRole {
  slug: string;
  name: string;
  description: string;
  isCritical: boolean;
  coreTargets: Record<string, number>;
  verticalCompetencies: (SeedCompetency & { targetLevel: number })[];
}

export const CORE_COMPETENCIES: SeedCompetency[] = [
  {
    slug: 'ai-genai-fundamentals',
    name: 'AI and generative AI fundamentals, including limitations and failure modes',
    description:
      'Understands how foundation models, embeddings and predictive ML work, and recognises hallucinations, context limits, drift and non-determinism.',
    weight: 1,
    indicators: {
      1: 'Explains the difference between predictive ML and generative AI and identifies common failure modes such as hallucination and knowledge cut-offs.',
      2: 'Selects appropriate AI approaches for routine tasks, anticipates context-window and latency constraints, and applies fallback checks.',
      3: 'Diagnoses subtle failure modes in complex workflows, evaluates model trade-offs (accuracy, cost, latency) and advises teams on suitability.',
      4: 'Establishes organisational capability standards and architectural patterns for matching AI paradigms to business problems.'
    }
  },
  {
    slug: 'prompting-ai-assistants',
    name: 'Prompting and effective use of AI assistants',
    description:
      'Structures clear instructions, context, examples and output formats to get reliable, reproducible results from AI assistants.',
    weight: 1,
    indicators: {
      1: 'Writes clear prompts with explicit roles, constraints and expected output formats for everyday tasks.',
      2: 'Applies structured techniques (few-shot examples, step-by-step decomposition, iterative refinement) to improve reliability in daily work.',
      3: 'Designs reusable, versioned prompt templates for complex multi-step tasks and coaches colleagues on effective human-AI collaboration.',
      4: 'Defines enterprise prompting patterns, shared template libraries and productivity benchmarks across D&T.'
    }
  },
  {
    slug: 'agentic-ai-concepts',
    name: 'Agentic AI concepts: tools, orchestration, autonomy levels, human oversight',
    description:
      'Understands how AI agents plan, invoke tools and maintain state, and how to bound autonomy with human-in-the-loop controls.',
    weight: 1,
    indicators: {
      1: 'Describes how tool-calling agents differ from single-turn chat and identifies why bounded autonomy and human approval matter.',
      2: 'Configures or uses multi-step agent workflows with clear tool permissions, retry limits and human checkpoints for routine work.',
      3: 'Designs orchestration flows balancing autonomy, failure recovery, state management and escalation paths for high-stakes processes.',
      4: 'Sets organisational guardrails and reference architectures for safe autonomous and semi-autonomous agentic systems.'
    }
  },
  {
    slug: 'critical-evaluation-verification',
    name: 'Critical evaluation and verification of AI output',
    description:
      'Systematically verifies factual accuracy, code quality, reasoning soundness and completeness before acting on AI-generated output.',
    weight: 1,
    indicators: {
      1: 'Cross-checks AI-generated facts, citations and code against authoritative sources rather than accepting outputs at face value.',
      2: 'Applies structured verification checklists, tests generated code and spots subtle logical or security defects before release.',
      3: 'Designs systematic evaluation criteria and regression checks for team workflows and guides others in spotting automation bias.',
      4: 'Establishes organisation-wide verification standards, quality gates and independent review practices for AI-assisted deliverables.'
    }
  },
  {
    slug: 'responsible-ai-governance',
    name: 'Responsible AI, AI governance and acceptable use',
    description:
      'Applies ethical principles, bias awareness, transparency and organisational acceptable-use policies when building or using AI.',
    weight: 1,
    indicators: {
      1: 'Follows organisational acceptable-use policies, discloses AI use where required and avoids entering restricted data into unapproved tools.',
      2: 'Identifies fairness, transparency and accountability risks in day-to-day AI use and escalates edge cases appropriately.',
      3: 'Conducts structured AI impact assessments, designs proportional mitigations for bias or opacity and advises project teams.',
      4: 'Shapes organisational AI ethics policies, governance boards and assurance standards aligned with national and international frameworks.'
    }
  },
  {
    slug: 'data-literacy-pdpa',
    name: 'Data literacy and data handling, including Singapore PDPA',
    description:
      'Interprets data accurately, respects classification and minimisation rules, and complies with Singapore PDPA obligations.',
    weight: 1,
    indicators: {
      1: 'Classifies data sensitivity correctly and explains core Singapore PDPA principles such as consent, purpose limitation and data minimisation.',
      2: 'Applies anonymisation, access controls and retention rules in daily workflows and avoids exposing personal data in prompts or logs.',
      3: 'Reviews data flows for PDPA compliance, resolves cross-team data-sharing trade-offs and designs privacy-preserving practices.',
      4: 'Defines enterprise data handling standards, PDPA compliance controls and data literacy programmes across the organisation.'
    }
  },
  {
    slug: 'cybersecurity-ai-risks',
    name: 'Cybersecurity awareness, including AI-specific risks such as prompt injection and data leakage',
    description:
      'Recognises and mitigates cyber threats including prompt injection, indirect data poisoning, secret exposure and shadow AI.',
    weight: 1,
    indicators: {
      1: 'Identifies common threats such as phishing, credential leakage, prompt injection and unapproved shadow AI usage.',
      2: 'Treats external and user-supplied text as untrusted input, protects API keys and follows secure-by-default practices in AI tools.',
      3: 'Threat-models AI-enabled features for injection, exfiltration and supply-chain risks and guides teams on defensive controls.',
      4: 'Establishes security baselines, red-teaming practices and incident response playbooks for AI systems across D&T.'
    }
  },
  {
    slug: 'business-value-workflow-redesign',
    name: 'Identifying business value and redesigning workflows with AI',
    description:
      'Spots high-value opportunities where AI improves outcomes, redesigns end-to-end processes and measures tangible impact.',
    weight: 1,
    indicators: {
      1: 'Identifies repetitive or bottleneck tasks in own work where AI could assist and distinguishes hype from practical value.',
      2: 'Maps existing workflows, proposes targeted AI-enabled redesigns and tracks simple time or quality improvements.',
      3: 'Leads cross-functional workflow redesigns, builds business cases with clear baselines and manages adoption trade-offs.',
      4: 'Drives portfolio-level AI transformation strategy, value-realisation governance and operating-model change.'
    }
  }
];

export const VERTICAL_ROLES: SeedRole[] = [
  {
    slug: 'ai-platform-engineer',
    name: 'AI Platform Engineer',
    description:
      'Builds and operates shared model gateways, vector infrastructure, agent runtimes, observability and platform guardrails.',
    isCritical: true,
    coreTargets: {
      'ai-genai-fundamentals': 3,
      'prompting-ai-assistants': 3,
      'agentic-ai-concepts': 3,
      'critical-evaluation-verification': 3,
      'responsible-ai-governance': 2,
      'data-literacy-pdpa': 2,
      'cybersecurity-ai-risks': 3,
      'business-value-workflow-redesign': 2
    },
    verticalCompetencies: [
      {
        slug: 'model-serving-gateways',
        name: 'Model serving and gateways',
        description: 'Designs and operates unified LLM/ML gateways, routing, rate limiting and failover across providers.',
        weight: 1,
        targetLevel: 3,
        indicators: {
          1: 'Explains how model gateways abstract provider APIs, manage keys and enforce basic rate limits.',
          2: 'Configures routing, timeouts, retries and fallback providers for production workloads.',
          3: 'Architects multi-region, multi-provider serving layers optimising latency, throughput and resilience.',
          4: 'Sets enterprise model-serving architecture standards and capacity governance across all AI platforms.'
        }
      },
      {
        slug: 'llmops-mlops',
        name: 'LLMOps and MLOps',
        description: 'Manages model versioning, prompt/config promotion, CI/CD pipelines and automated deployment.',
        weight: 1,
        targetLevel: 3,
        indicators: {
          1: 'Understands environment separation, versioned artefacts and basic CI/CD for AI services.',
          2: 'Builds automated deployment, rollback and configuration management pipelines for models and prompts.',
          3: 'Designs end-to-end LLMOps workflows with canary rollouts, shadow testing and drift alerts.',
          4: 'Defines organisation-wide MLOps/LLMOps maturity standards and reusable platform templates.'
        }
      },
      {
        slug: 'rag-vector-infrastructure',
        name: 'RAG and vector search infrastructure',
        description: 'Operates embedding pipelines, vector indices, hybrid retrieval and document access filtering.',
        weight: 1,
        targetLevel: 3,
        indicators: {
          1: 'Explains chunking, embeddings and vector similarity search in retrieval-augmented generation.',
          2: 'Deploys and tunes vector indices, hybrid keyword-semantic search and metadata filtering.',
          3: 'Architects scalable multi-tenant RAG pipelines with permission-aware retrieval and re-ranking.',
          4: 'Establishes enterprise retrieval architecture standards balancing recall, freshness and security.'
        }
      },
      {
        slug: 'agent-runtimes-mcp',
        name: 'Agent runtimes and tool integration (including MCP)',
        description: 'Builds sandboxed agent execution environments, Model Context Protocol (MCP) servers and tool registries.',
        weight: 1,
        targetLevel: 3,
        indicators: {
          1: 'Describes how agent runtimes invoke external tools and how MCP standardises tool and context integration.',
          2: 'Implements and registers MCP tools with schema validation, timeouts and least-privilege credentials.',
          3: 'Designs isolated, stateful agent runtimes with approval hooks, sandboxing and auditability.',
          4: 'Sets enterprise standards for tool registries, MCP governance and safe agent execution.'
        }
      },
      {
        slug: 'observability-eval-cost',
        name: 'Observability, evaluation and cost management',
        description: 'Implements distributed tracing, token/cost attribution, latency SLOs and automated quality telemetry.',
        weight: 1,
        targetLevel: 3,
        indicators: {
          1: 'Reads token usage, latency metrics and basic request logs for AI endpoints.',
          2: 'Instruments structured tracing, cost-centre tagging and budget alerts across services.',
          3: 'Designs platform-wide evaluation pipelines, FinOps chargeback models and anomaly detection.',
          4: 'Establishes AI observability and FinOps governance standards across the organisation.'
        }
      },
      {
        slug: 'platform-security-guardrails',
        name: 'Platform security, identity and guardrails',
        description: 'Enforces authentication, PII redaction, input/output guardrails and secret management at the platform layer.',
        weight: 1,
        targetLevel: 3,
        indicators: {
          1: 'Identifies key platform risks including secret leakage, unauthenticated endpoints and unsafe outputs.',
          2: 'Configures SSO/RBAC, secret vaults and input/output content filters on AI gateways.',
          3: 'Designs defence-in-depth guardrail pipelines mitigating prompt injection and data exfiltration.',
          4: 'Defines enterprise AI platform security architecture and compliance certification standards.'
        }
      }
    ]
  },
  {
    slug: 'forward-deployed-engineer',
    name: 'Forward Deployed Engineer (FDE)',
    description:
      'Partners directly with business users to discover problems, rapidly prototype and ship reliable AI workflows into production.',
    isCritical: true,
    coreTargets: {
      'ai-genai-fundamentals': 3,
      'prompting-ai-assistants': 3,
      'agentic-ai-concepts': 3,
      'critical-evaluation-verification': 3,
      'responsible-ai-governance': 2,
      'data-literacy-pdpa': 2,
      'cybersecurity-ai-risks': 2,
      'business-value-workflow-redesign': 3
    },
    verticalCompetencies: [
      {
        slug: 'problem-discovery-business-users',
        name: 'Problem discovery with business users',
        description: 'Uncovers root causes, operational constraints and success criteria directly alongside domain stakeholders.',
        weight: 1,
        targetLevel: 3,
        indicators: {
          1: 'Conducts structured user interviews and documents current-state pain points clearly.',
          2: 'Shadows operational workflows, separates symptoms from root causes and validates whether AI is needed.',
          3: 'Reframes ambiguous business requests into measurable problem statements with clear feasibility trade-offs.',
          4: 'Coaches teams in discovery methodology and shapes executive problem-framing across business units.'
        }
      },
      {
        slug: 'rapid-prototyping-to-production',
        name: 'Rapid prototyping to production',
        description: 'Iterates quickly from working prototypes to hardened, maintainable production software.',
        weight: 1,
        targetLevel: 3,
        indicators: {
          1: 'Builds simple proof-of-concept scripts or UI demos to test an idea with users.',
          2: 'Delivers iterative prototypes rapidly and refactors validated designs into tested production code.',
          3: 'Balances speed and engineering rigour under tight timelines, eliminating technical debt before scale-up.',
          4: 'Sets rapid-delivery playbooks and reusable accelerators for high-velocity AI product teams.'
        }
      },
      {
        slug: 'agent-workflow-design',
        name: 'Agent and workflow design',
        description: 'Designs practical human-AI workflows, agentic steps, deterministic fallbacks and clear UX.',
        weight: 1,
        targetLevel: 3,
        indicators: {
          1: 'Maps simple sequential prompts and identifies where deterministic code is better than an LLM.',
          2: 'Implements structured tool-using workflows with clear error handling and human review steps.',
          3: 'Architects resilient hybrid deterministic-agentic workflows optimised for user trust and speed.',
          4: 'Establishes reference workflow patterns for human-in-the-loop AI applications across D&T.'
        }
      },
      {
        slug: 'enterprise-integration-apis',
        name: 'Enterprise integration and APIs',
        description: 'Connects AI solutions cleanly with identity providers, legacy systems, webhooks and internal APIs.',
        weight: 1,
        targetLevel: 3,
        indicators: {
          1: 'Consumes REST/GraphQL APIs safely using standard authentication and error handling.',
          2: 'Integrates AI services into enterprise systems with idempotency, retries and schema contracts.',
          3: 'Designs decoupled integration patterns across legacy and modern systems with minimal operational friction.',
          4: 'Defines enterprise integration patterns and API governance standards for AI-enabled products.'
        }
      },
      {
        slug: 'evaluation-design-reliability',
        name: 'Evaluation design and reliability',
        description: 'Creates task-specific golden datasets, LLM-as-judge or deterministic evals and reliability guardrails.',
        weight: 1,
        targetLevel: 3,
        indicators: {
          1: 'Tests AI features manually against representative examples and logs observed failures.',
          2: 'Builds automated evaluation suites from real user cases and tracks pass rates across changes.',
          3: 'Designs multi-dimensional evals covering accuracy, latency, safety and edge cases before release.',
          4: 'Establishes evaluation-driven development standards across forward-deployed engineering teams.'
        }
      },
      {
        slug: 'stakeholder-management-adoption',
        name: 'Stakeholder management, adoption and value measurement',
        description: 'Drives user onboarding, change management and quantitative measurement of business outcomes.',
        weight: 1,
        targetLevel: 3,
        indicators: {
          1: 'Communicates progress clearly to business users and gathers structured feedback after demos.',
          2: 'Supports user onboarding, tracks adoption metrics and iterates based on operational usage.',
          3: 'Aligns senior stakeholders, resolves adoption blockers and demonstrates quantified ROI.',
          4: 'Shapes organisation-wide AI adoption strategy and value-tracking governance.'
        }
      }
    ]
  },
  {
    slug: 'ai-governance',
    name: 'AI Governance',
    description:
      'Establishes AI risk frameworks, regulatory alignment, lifecycle oversight, safety testing and third-party AI assurance.',
    isCritical: true,
    coreTargets: {
      'ai-genai-fundamentals': 3,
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
        slug: 'ai-risk-classification-impact',
        name: 'AI risk classification and impact assessment',
        description: 'Tier-classifies AI and agentic use cases by potential harm, autonomy and regulatory exposure.',
        weight: 1,
        targetLevel: 3,
        indicators: {
          1: 'Applies standard risk-tiering questionnaires to distinguish low-risk productivity use from high-impact systems.',
          2: 'Conducts structured AI impact assessments covering rights, safety, privacy and operational risk.',
          3: 'Evaluates complex multi-agent or high-stakes use cases and defines proportional risk mitigations.',
          4: 'Owns the enterprise AI risk taxonomy and impact assessment methodology.'
        }
      },
      {
        slug: 'policy-control-design',
        name: 'Policy and control design',
        description: 'Translates principles into enforceable technical and procedural controls across the AI lifecycle.',
        weight: 1,
        targetLevel: 3,
        indicators: {
          1: 'Interprets organisational AI policies accurately and explains required controls to project teams.',
          2: 'Drafts clear policy guidance and practical control checklists for engineering and business teams.',
          3: 'Designs integrated governance controls embedded directly into CI/CD, procurement and approval gates.',
          4: 'Sets enterprise AI policy architecture and executive governance accountability.'
        }
      },
      {
        slug: 'regulatory-standards-knowledge',
        name: 'Regulatory and standards knowledge (IMDA, ISO/IEC 42001, NIST AI RMF, EU AI Act)',
        description: 'Applies IMDA Model AI Governance Framework (including agentic AI guidance), ISO/IEC 42001, NIST AI RMF and EU AI Act.',
        weight: 1,
        targetLevel: 3,
        indicators: {
          1: 'Summarises key requirements of IMDA Model AI Governance Framework, ISO/IEC 42001, NIST AI RMF and EU AI Act.',
          2: 'Maps project obligations against relevant standards and identifies compliance gaps early.',
          3: 'Advises leadership on cross-jurisdictional regulatory alignment, including agentic AI oversight.',
          4: 'Represents the organisation externally on AI standards and embeds regulatory readiness across D&T.'
        }
      },
      {
        slug: 'model-agent-inventory-lifecycle',
        name: 'Model and agent inventory and lifecycle oversight',
        description: 'Maintains authoritative inventories of models, agents and prompts with stage-gate reviews and retirement.',
        weight: 1,
        targetLevel: 3,
        indicators: {
          1: 'Records model, agent and vendor metadata accurately in the central AI inventory.',
          2: 'Manages stage-gate reviews from pilot to production and tracks periodic re-certification.',
          3: 'Designs lifecycle governance workflows covering model drift, agent scope creep and decommissioning.',
          4: 'Establishes enterprise AI registry standards and board-level portfolio risk reporting.'
        }
      },
      {
        slug: 'testing-bias-safety-explainability',
        name: 'Testing for bias, safety and explainability',
        description: 'Defines assurance tests for demographic fairness, harmful outputs, robustness and decision explainability.',
        weight: 1,
        targetLevel: 3,
        indicators: {
          1: 'Explains common fairness metrics, red-teaming concepts and explainability requirements.',
          2: 'Reviews bias, safety and explainability test evidence before approving medium-risk systems.',
          3: 'Designs structured assurance protocols and red-team test plans for complex generative and agentic systems.',
          4: 'Sets enterprise AI testing and assurance benchmarks across all business domains.'
        }
      },
      {
        slug: 'incident-assurance-third-party',
        name: 'Incident management, assurance and third-party AI risk',
        description: 'Manages AI incident escalation, independent audits and vendor/foundation-model due diligence.',
        weight: 1,
        targetLevel: 3,
        indicators: {
          1: 'Identifies AI-specific incident triggers and vendor due-diligence questions.',
          2: 'Assesses third-party AI tools for data retention, IP and sub-processor risks and documents findings.',
          3: 'Leads AI incident post-mortems, assurance audits and contractual safeguard negotiations.',
          4: 'Directs enterprise AI assurance, vendor risk governance and regulatory incident reporting.'
        }
      }
    ]
  },
  {
    slug: 'data-engineer',
    name: 'Data Engineer',
    description:
      'Designs and operates reliable data models, batch and streaming pipelines, data quality checks and AI/RAG-ready datasets.',
    isCritical: true,
    coreTargets: {
      'ai-genai-fundamentals': 2,
      'prompting-ai-assistants': 2,
      'agentic-ai-concepts': 2,
      'critical-evaluation-verification': 3,
      'responsible-ai-governance': 2,
      'data-literacy-pdpa': 3,
      'cybersecurity-ai-risks': 2,
      'business-value-workflow-redesign': 2
    },
    verticalCompetencies: [
      {
        slug: 'data-modelling',
        name: 'Data modelling',
        description: 'Designs normalised, dimensional and semantic data models suited to analytical and AI workloads.',
        weight: 1,
        targetLevel: 3,
        indicators: {
          1: 'Understands entities, relationships, primary/foreign keys and basic star-schema concepts.',
          2: 'Designs clean dimensional or domain models handling slowly changing dimensions and grain clarity.',
          3: 'Architects enterprise-scale data models balancing query ergonomics, evolution and governance.',
          4: 'Defines organisation-wide data modelling standards and canonical domain schemas.'
        }
      },
      {
        slug: 'batch-streaming-pipelines',
        name: 'Batch and streaming pipelines',
        description: 'Builds idempotent, fault-tolerant batch and event-driven streaming pipelines.',
        weight: 1,
        targetLevel: 3,
        indicators: {
          1: 'Explains differences between batch and streaming ingestion and basic idempotency concepts.',
          2: 'Implements incremental batch and streaming pipelines with backfills and dead-letter handling.',
          3: 'Designs resilient, exactly-once/at-least-once pipelines handling late-arriving data and schema drift.',
          4: 'Sets enterprise pipeline architecture patterns and streaming platform standards.'
        }
      },
      {
        slug: 'sql-and-python',
        name: 'SQL and Python',
        description: 'Writes idiomatic, performant SQL and modular, well-tested Python for data transformation.',
        weight: 1,
        targetLevel: 3,
        indicators: {
          1: 'Writes clear SQL joins/aggregations and basic Python scripts for data manipulation.',
          2: 'Uses window functions, CTEs, modular Python packages and type hints in production pipelines.',
          3: 'Optimises complex SQL/Python transformations for memory, concurrency and maintainability.',
          4: 'Establishes engineering best practices, code-review standards and shared libraries for data teams.'
        }
      },
      {
        slug: 'data-quality-testing',
        name: 'Data quality and testing',
        description: 'Implements automated schema, freshness, completeness and statistical checks across pipelines.',
        weight: 1,
        targetLevel: 3,
        indicators: {
          1: 'Writes basic null, uniqueness and row-count assertions on datasets.',
          2: 'Integrates unit, contract and data-quality tests into pipeline runs with clear failure alerts.',
          3: 'Designs end-to-end data quality SLAs, anomaly detection and quarantine workflows.',
          4: 'Defines enterprise data quality frameworks and reliability benchmarks.'
        }
      },
      {
        slug: 'orchestration-cicd-observability',
        name: 'Orchestration, CI/CD and observability',
        description: 'Automates DAG scheduling, environment promotion, lineage tracking and operational alerting.',
        weight: 1,
        targetLevel: 3,
        indicators: {
          1: 'Navigates orchestrator DAGs, reads task logs and understands basic Git-based CI.',
          2: 'Builds parameterised DAGs, CI/CD deployment checks and actionable SLA alerts.',
          3: 'Architects cross-domain orchestration, automated lineage capture and incident runbooks.',
          4: 'Sets platform standards for orchestration, release engineering and data observability.'
        }
      },
      {
        slug: 'preparing-data-for-ai-rag',
        name: 'Preparing data for AI and RAG',
        description: 'Curates, cleans, chunks, enriches and governs unstructured and structured data for AI and RAG systems.',
        weight: 1,
        targetLevel: 3,
        indicators: {
          1: 'Explains why document parsing, metadata tagging and PII stripping matter before indexing data for AI.',
          2: 'Builds reproducible ingestion pipelines that parse, chunk, deduplicate and attach access metadata for RAG.',
          3: 'Designs incremental sync, permission propagation and quality evaluation for enterprise AI datasets.',
          4: 'Establishes organisational standards for AI-ready data products and corpus lifecycle management.'
        }
      }
    ]
  },
  {
    slug: 'data-lake-engineer-bigquery',
    name: 'Data Lake Engineer (BigQuery)',
    description:
      'Architects and optimises Google Cloud BigQuery lakehouses, storage layout, cost controls, security and BigQuery AI/ML features.',
    isCritical: false,
    coreTargets: {
      'ai-genai-fundamentals': 2,
      'prompting-ai-assistants': 2,
      'agentic-ai-concepts': 2,
      'critical-evaluation-verification': 3,
      'responsible-ai-governance': 2,
      'data-literacy-pdpa': 3,
      'cybersecurity-ai-risks': 2,
      'business-value-workflow-redesign': 2
    },
    verticalCompetencies: [
      {
        slug: 'lake-lakehouse-architecture',
        name: 'Lake and lakehouse architecture',
        description: 'Designs medallion/zone architectures combining Cloud Storage, BigLake/Iceberg tables and BigQuery datasets.',
        weight: 1,
        targetLevel: 3,
        indicators: {
          1: 'Explains raw, curated and consumption zones and the role of BigLake/open table formats.',
          2: 'Implements structured lakehouse zones with external/BigLake tables and clear dataset boundaries.',
          3: 'Architects multi-domain BigQuery lakehouses balancing open-format interoperability and governance.',
          4: 'Sets enterprise cloud data lakehouse architecture standards across Google Cloud.'
        }
      },
      {
        slug: 'bigquery-storage-table-design',
        name: 'BigQuery storage and table design (partitioning, clustering)',
        description: 'Optimises BigQuery physical storage using partitioning, clustering, nested/repeated fields and physical billing models.',
        weight: 1,
        targetLevel: 3,
        indicators: {
          1: 'Explains how date/integer partitioning and clustering reduce bytes scanned.',
          2: 'Designs partitioned and clustered tables with appropriate schemas and partition-filter enforcement.',
          3: 'Tunes complex nested schemas, physical vs logical storage billing and snapshot/clone strategies.',
          4: 'Establishes BigQuery storage design standards and automated table-health governance.'
        }
      },
      {
        slug: 'query-performance-cost-control',
        name: 'Query performance and cost control',
        description: 'Diagnoses slot contention, shuffle bottlenecks, reservation sizing and FinOps quotas in BigQuery.',
        weight: 1,
        targetLevel: 3,
        indicators: {
          1: 'Uses dry-run estimates and basic query execution plans to avoid full-table scans.',
          2: 'Optimises joins, materialised views and BI Engine usage while enforcing project/user byte quotas.',
          3: 'Tunes BigQuery slot reservations, autoscaling and Information Schema cost-attribution dashboards.',
          4: 'Defines enterprise BigQuery FinOps governance and performance engineering standards.'
        }
      },
      {
        slug: 'ingestion-and-transformation',
        name: 'Ingestion and transformation',
        description: 'Implements BigQuery Storage Write API, Data Transfer, Dataform/dbt and scheduled SQL transformations.',
        weight: 1,
        targetLevel: 3,
        indicators: {
          1: 'Loads batch files into BigQuery and writes basic SQL transformation scripts.',
          2: 'Builds incremental Dataform/dbt pipelines and streaming ingestion via Storage Write API.',
          3: 'Designs low-latency CDC/streaming lakehouse pipelines with automated schema evolution.',
          4: 'Establishes enterprise ingestion and transformation patterns on Google Cloud.'
        }
      },
      {
        slug: 'access-control-rls-cls',
        name: 'Access control including row-level and column-level security',
        description: 'Implements IAM least privilege, authorised views, policy tags (column-level) and row-level access policies.',
        weight: 1,
        targetLevel: 3,
        indicators: {
          1: 'Distinguishes dataset/table IAM roles and explains row-level vs column-level security.',
          2: 'Configures authorised views, Data Catalog/Dataplex policy tags and row-level access policies.',
          3: 'Designs dynamic data masking and fine-grained multi-tenant access architectures.',
          4: 'Sets enterprise BigQuery security and privacy-by-design reference architectures.'
        }
      },
      {
        slug: 'reliability-lifecycle-bq-ai-ml',
        name: 'Reliability, lifecycle and BigQuery AI and ML features',
        description: 'Manages disaster recovery, time travel, retention and BigQuery ML / Vertex AI integration (ML.GENERATE_TEXT, vector search).',
        weight: 1,
        targetLevel: 3,
        indicators: {
          1: 'Explains BigQuery time travel, table expiration and basic BigQuery ML SQL syntax.',
          2: 'Configures retention policies, cross-region backups and in-warehouse ML or vector search queries.',
          3: 'Designs resilient DR architectures and production BigQuery ML / remote-model AI pipelines.',
          4: 'Establishes enterprise standards for warehouse-native AI/ML and data lifecycle resilience.'
        }
      }
    ]
  },
  {
    slug: 'data-governance',
    name: 'Data Governance',
    description:
      'Establishes data ownership, metadata catalogues, quality management, privacy classification, access policy and AI data governance.',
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
        slug: 'ownership-and-stewardship',
        name: 'Ownership and stewardship',
        description: 'Defines clear data owners, domain stewards and accountability forums across business and D&T.',
        weight: 1,
        targetLevel: 3,
        indicators: {
          1: 'Explains the distinct responsibilities of data owners, data stewards and platform custodians.',
          2: 'Facilitates stewardship routines, resolves ownership gaps and maintains domain RACI records.',
          3: 'Designs federated data ownership operating models across multiple business domains.',
          4: 'Leads enterprise data governance councils and executive accountability frameworks.'
        }
      },
      {
        slug: 'metadata-catalogue-lineage',
        name: 'Metadata, catalogue and lineage',
        description: 'Maintains business glossaries, technical metadata, automated lineage and discoverability standards.',
        weight: 1,
        targetLevel: 3,
        indicators: {
          1: 'Documents table definitions, owners and glossary terms in the enterprise data catalogue.',
          2: 'Curates end-to-end lineage and enforces metadata completeness gates for new data products.',
          3: 'Designs automated metadata harvesting and impact-analysis workflows across platforms.',
          4: 'Sets enterprise metadata architecture and semantic-layer governance standards.'
        }
      },
      {
        slug: 'data-quality-management',
        name: 'Data quality management',
        description: 'Defines critical data elements, quality dimensions, issue remediation workflows and KPIs.',
        weight: 1,
        targetLevel: 3,
        indicators: {
          1: 'Identifies core data quality dimensions (accuracy, completeness, timeliness, consistency).',
          2: 'Defines quality rules for critical data elements and tracks root-cause remediation with stewards.',
          3: 'Designs enterprise data quality scorecards, thresholds and escalation SLAs.',
          4: 'Establishes organisation-wide data quality governance and continuous assurance programmes.'
        }
      },
      {
        slug: 'classification-privacy-retention',
        name: 'Classification, privacy and retention',
        description: 'Governs sensitivity tiers, PDPA compliance, anonymisation standards and retention/disposal schedules.',
        weight: 1,
        targetLevel: 3,
        indicators: {
          1: 'Applies organisational sensitivity labels and basic retention rules accurately.',
          2: 'Conducts data protection impact reviews and enforces masking/anonymisation requirements.',
          3: 'Designs automated classification, PDPA retention enforcement and cross-border transfer controls.',
          4: 'Owns enterprise data privacy, classification and records-retention policy standards.'
        }
      },
      {
        slug: 'access-policy-data-sharing',
        name: 'Access policy and data sharing',
        description: 'Defines role/attribute-based access policies, internal data-sharing agreements and external exchange controls.',
        weight: 1,
        targetLevel: 3,
        indicators: {
          1: 'Reviews data access requests against least-privilege and purpose-limitation rules.',
          2: 'Drafts data-sharing agreements and maintains auditable access-review workflows.',
          3: 'Designs attribute-based access frameworks balancing agility with strict governance.',
          4: 'Establishes enterprise data-sharing standards and inter-agency/partner exchange governance.'
        }
      },
      {
        slug: 'governance-of-data-used-by-ai',
        name: 'Governance of data used by AI',
        description: 'Assures provenance, licensing, consent, bias representativeness and access boundaries for training and RAG corpora.',
        weight: 1,
        targetLevel: 3,
        indicators: {
          1: 'Identifies provenance, consent and copyright risks when sourcing datasets for AI.',
          2: 'Evaluates RAG and fine-tuning datasets for PDPA compliance, sensitivity and lineage.',
          3: 'Designs governance controls for AI training/grounding corpora, synthetic data and feedback loops.',
          4: 'Sets enterprise standards for trustworthy AI data supply chains and corpus certification.'
        }
      }
    ]
  }
];

export const DEV_USERS = [
  {
    email: 'alex.tan@example.org',
    displayName: 'Alex Tan',
    staffCode: 'DT-1001',
    departmentFunction: 'Platform & AI Engineering',
    primaryRoleSlug: 'forward-deployed-engineer',
    secondaryRoleSlug: 'data-engineer',
    managerEmail: 'priya.nair@example.org',
    accessRoles: ['staff']
  },
  {
    email: 'priya.nair@example.org',
    displayName: 'Priya Nair',
    staffCode: 'DT-1002',
    departmentFunction: 'Platform & AI Engineering',
    primaryRoleSlug: 'ai-platform-engineer',
    secondaryRoleSlug: null,
    managerEmail: null,
    accessRoles: ['staff', 'manager', 'sme_reviewer']
  },
  {
    email: 'mei.ling@example.org',
    displayName: 'Mei Ling Wong',
    staffCode: 'DT-1003',
    departmentFunction: 'Data & Governance',
    primaryRoleSlug: 'ai-governance',
    secondaryRoleSlug: 'data-governance',
    managerEmail: null,
    accessRoles: ['staff', 'admin', 'sme_reviewer']
  },
  {
    email: 'david.lim@example.org',
    displayName: 'David Lim',
    staffCode: 'DT-1004',
    departmentFunction: 'Digital & Technology Leadership',
    primaryRoleSlug: null,
    secondaryRoleSlug: null,
    managerEmail: null,
    accessRoles: ['leadership']
  }
];
