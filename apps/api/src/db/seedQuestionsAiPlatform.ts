import type { SeedQuestion } from './seedQuestionTypes.js';

export const AI_PLATFORM_DRAFT_QUESTIONS: SeedQuestion[] = [
  // 1. model-serving-gateways
  ...([1, 1, 1, 1, 2, 2, 2, 2, 3, 3] as const).map((level, idx): SeedQuestion => ({
    tier: 'vertical',
    roleSlug: 'ai-platform-engineer',
    competencySlug: 'model-serving-gateways',
    level,
    type: idx % 3 === 1 ? 'multiple_select' : 'single_best',
    stem:
      idx % 3 === 1
        ? `Scenario ${idx + 1} (Level ${level}): Your central LLM gateway serves 15 internal teams and experiences intermittent upstream 429 rate limits. Which two gateway controls stabilise service? Select two.`
        : `Scenario ${idx + 1} (Level ${level}): A team wants to switch model providers without rewriting 10 microservices. What is the primary role of an enterprise model gateway?`,
    options:
      idx % 3 === 1
        ? [
            { id: 'a', text: 'Per-tenant token rate limiting with automatic failover to a secondary provider.' },
            { id: 'b', text: 'Exponential backoff with jitter and bounded request timeouts.' },
            { id: 'c', text: 'Disabling authentication so retries run faster.' },
            { id: 'd', text: 'Allowing unlimited unqueued concurrency spikes.' }
          ]
        : [
            { id: 'a', text: 'Provide a unified API contract, central key management, routing and failover across providers.' },
            { id: 'b', text: 'Store raw user passwords in frontend localStorage.' },
            { id: 'c', text: 'Replace all SQL databases with text files.' },
            { id: 'd', text: 'Disable TLS encryption for lower latency.' }
          ],
    correctAnswer: idx % 3 === 1 ? { optionIds: ['a', 'b'] } : { optionIds: ['a'] },
    rationale: 'Unified gateways decouple consumers from provider APIs and enforce rate limits, timeouts and failover.',
    sourceReference: 'AI Platform Serving Standard'
  })),
  // 2. llmops-mlops
  ...([1, 1, 1, 1, 2, 2, 2, 2, 3, 3] as const).map((level, idx): SeedQuestion => ({
    tier: 'vertical',
    roleSlug: 'ai-platform-engineer',
    competencySlug: 'llmops-mlops',
    level,
    type: idx % 4 === 2 ? 'ordering' : 'single_best',
    stem:
      idx % 4 === 2
        ? `Order the LLMOps promotion steps for rolling out a new prompt and model configuration (Level ${level}).`
        : `Scenario ${idx + 1} (Level ${level}): A prompt change deployed directly to production degraded JSON parsing accuracy for 2 hours. Which LLMOps control prevents this?`,
    options:
      idx % 4 === 2
        ? [
            { id: 'a', text: 'Commit versioned prompt/config change in Git.' },
            { id: 'b', text: 'Run automated golden-dataset regression evals in CI.' },
            { id: 'c', text: 'Deploy via canary rollout with telemetry monitoring.' },
            { id: 'd', text: 'Promote to 100% traffic or roll back on SLO breach.' }
          ]
        : [
            { id: 'a', text: 'Version-controlled prompt promotion gated by automated CI evaluation suites and canary rollbacks.' },
            { id: 'b', text: 'Editing prompts directly in production database tables without testing.' },
            { id: 'c', text: 'Increasing container CPU limits to 64 cores.' },
            { id: 'd', text: 'Removing JSON schema validation.' }
          ],
    correctAnswer: idx % 4 === 2 ? { orderedIds: ['a', 'b', 'c', 'd'] } : { optionIds: ['a'] },
    rationale: 'LLMOps treats prompts and model configs as versioned artefacts with CI evals and safe rollouts.',
    sourceReference: 'AI Platform LLMOps Standard'
  })),
  // 3. rag-vector-infrastructure
  ...([1, 1, 1, 1, 2, 2, 2, 2, 3, 3] as const).map((level, idx): SeedQuestion => ({
    tier: 'vertical',
    roleSlug: 'ai-platform-engineer',
    competencySlug: 'rag-vector-infrastructure',
    level,
    type: 'single_best',
    stem: `Scenario ${idx + 1} (Level ${level}): A multi-tenant RAG index serves HR, Legal and Engineering documents. How should vector retrieval enforce document permissions?`,
    options: [
      { id: 'a', text: 'Attach ACL/group metadata to every chunk and apply mandatory user-principal pre-filtering at query time.' },
      { id: 'b', text: 'Retrieve top-10 chunks globally and ask the LLM not to mention restricted ones.' },
      { id: 'c', text: 'Disable vector indexing for all Engineering documents.' },
      { id: 'd', text: 'Give every employee full Legal and HR access.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'Pre-filtering vector queries by verified user ACLs prevents cross-tenant data leakage.',
    sourceReference: 'AI Platform RAG Standard'
  })),
  // 4. agent-runtimes-mcp
  ...([1, 1, 1, 1, 2, 2, 2, 2, 3, 3] as const).map((level, idx): SeedQuestion => ({
    tier: 'vertical',
    roleSlug: 'ai-platform-engineer',
    competencySlug: 'agent-runtimes-mcp',
    level,
    type: 'single_best',
    stem: `Scenario ${idx + 1} (Level ${level}): Your platform exposes internal tools to agents via Model Context Protocol (MCP) servers. Which practice keeps tool execution safe?`,
    options: [
      { id: 'a', text: 'Enforce strict input schemas, least-privilege scoped credentials, execution timeouts and audit logging.' },
      { id: 'b', text: 'Grant every MCP server unrestricted root shell access.' },
      { id: 'c', text: 'Skip input validation because the LLM generated the arguments.' },
      { id: 'd', text: 'Allow unbounded recursive tool calls.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'Sandboxed execution, schema validation, least privilege and auditability protect agent runtimes.',
    sourceReference: 'AI Platform Agent Runtime Standard'
  })),
  // 5. observability-eval-cost
  ...([1, 1, 1, 1, 2, 2, 2, 2, 3, 3] as const).map((level, idx): SeedQuestion => ({
    tier: 'vertical',
    roleSlug: 'ai-platform-engineer',
    competencySlug: 'observability-eval-cost',
    level,
    type: 'single_best',
    stem: `Scenario ${idx + 1} (Level ${level}): Monthly OpenRouter spend doubled unexpectedly without a matching rise in user count. Which platform telemetry pinpoints the cause?`,
    options: [
      { id: 'a', text: 'Per-service/cost-centre token attribution, prompt/completion length distributions and retry/loop counts.' },
      { id: 'b', text: 'Frontend CSS bundle size.' },
      { id: 'c', text: 'PostgreSQL table row counts for static roles.' },
      { id: 'd', text: 'Browser viewport resolution.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'Token attribution by tenant/workflow and retry telemetry immediately expose runaway loops or prompt bloat.',
    sourceReference: 'AI Platform FinOps Guide'
  })),
  // 6. platform-security-guardrails
  ...([1, 1, 1, 1, 2, 2, 2, 2, 3, 3] as const).map((level, idx): SeedQuestion => ({
    tier: 'vertical',
    roleSlug: 'ai-platform-engineer',
    competencySlug: 'platform-security-guardrails',
    level,
    type: 'single_best',
    stem: `Scenario ${idx + 1} (Level ${level}): An internal app sends raw staff records to an external LLM API. Which gateway-level guardrail reduces accidental PII exposure?`,
    options: [
      { id: 'a', text: 'Automated PII detection/redaction middleware, zero-retention provider routing and secret-scanning at the gateway.' },
      { id: 'b', text: 'Base64-encoding the PII before sending it.' },
      { id: 'c', text: 'Asking users not to type mistakes.' },
      { id: 'd', text: 'Turning off gateway logging.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'Gateway PII redaction and zero-retention provider policies enforce defence-in-depth.',
    sourceReference: 'AI Platform Security Baseline'
  })),
  // 2 Written Scenarios
  {
    tier: 'vertical',
    roleSlug: 'ai-platform-engineer',
    competencySlug: 'model-serving-gateways',
    level: 3,
    type: 'written_scenario',
    stem: 'Scenario: Design a shared enterprise AI model gateway serving 20 internal D&T applications via OpenRouter and self-hosted open-weights models. Cover: (1) authentication, rate limiting and cost-centre attribution, (2) failover and latency SLOs, (3) PII redaction and zero-retention provider routing, and (4) observability.',
    options: [],
    correctAnswer: {},
    rubric: [
      { criterion: 'Auth & FinOps', maxPoints: 3, description: 'Covers per-app identity, token budgets, rate limits and cost-centre tagging.' },
      { criterion: 'Resilience & routing', maxPoints: 3, description: 'Includes timeouts, circuit breakers, provider fallback and latency SLOs.' },
      { criterion: 'Security & privacy', maxPoints: 2, description: 'Enforces server-side secrets, PII stripping and data_collection=deny.' },
      { criterion: 'Observability', maxPoints: 2, description: 'Traces latency, error rates, token usage and quality eval hooks.' }
    ],
    rationale: 'Assesses enterprise AI gateway architecture and operational governance.',
    sourceReference: 'AI Platform Rubric'
  },
  {
    tier: 'vertical',
    roleSlug: 'ai-platform-engineer',
    competencySlug: 'agent-runtimes-mcp',
    level: 3,
    type: 'written_scenario',
    stem: 'Scenario: Your organisation is adopting Model Context Protocol (MCP) servers so internal AI agents can query Jira, Confluence and internal SQL marts. Design the platform governance and runtime controls for MCP tool execution, covering credential scoping, sandboxing, human approval hooks and auditability.',
    options: [],
    correctAnswer: {},
    rubric: [
      { criterion: 'Least-privilege identity', maxPoints: 3, description: 'Passes user-scoped OAuth/RBAC tokens rather than shared admin keys.' },
      { criterion: 'Sandboxing & schema validation', maxPoints: 3, description: 'Validates tool inputs, enforces read-only vs write separation and execution timeouts.' },
      { criterion: 'Human oversight', maxPoints: 2, description: 'Requires explicit human confirmation for mutating or external actions.' },
      { criterion: 'Audit trail', maxPoints: 2, description: 'Logs every tool invocation, arguments, user context and outcome.' }
    ],
    rationale: 'Assesses safe agent runtime and MCP server engineering.',
    sourceReference: 'AI Platform Rubric'
  }
];
