import type { SeedQuestion } from './seedQuestionTypes.js';

export const FDE_DRAFT_QUESTIONS: SeedQuestion[] = [
  // 1. problem-discovery-business-users (4 L1, 4 L2, 2 L3)
  {
    tier: 'vertical',
    roleSlug: 'forward-deployed-engineer',
    competencySlug: 'problem-discovery-business-users',
    level: 1,
    type: 'single_best',
    stem: 'A business manager asks you to "build an LLM dashboard" by Friday. What should you do in the first discovery conversation?',
    options: [
      { id: 'a', text: 'Ask what operational decision is currently slow or error-prone, who uses it and how success will be measured.' },
      { id: 'b', text: 'Immediately provision a vector database and pick a frontend chart library.' },
      { id: 'c', text: 'Send a quotation for six months of custom model pre-training.' },
      { id: 'd', text: 'Ask which colour palette they prefer for the login page.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'Discovery uncovers the underlying decision, user workflow and measurable outcome before picking technology.',
    sourceReference: 'FDE Discovery Playbook'
  },
  {
    tier: 'vertical',
    roleSlug: 'forward-deployed-engineer',
    competencySlug: 'problem-discovery-business-users',
    level: 1,
    type: 'single_best',
    stem: 'Why is shadowing operational staff for an hour often more revealing than reading a formal requirements document?',
    options: [
      { id: 'a', text: 'It exposes unspoken workarounds, copy-paste steps, edge cases and system latencies users forget to mention.' },
      { id: 'b', text: 'It eliminates the need to write any tests later.' },
      { id: 'c', text: 'It allows engineers to skip security reviews.' },
      { id: 'd', text: 'Formal documents never contain accurate dates.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'Direct observation reveals tacit knowledge, manual workarounds and real-world friction.',
    sourceReference: 'FDE Discovery Playbook'
  },
  {
    tier: 'vertical',
    roleSlug: 'forward-deployed-engineer',
    competencySlug: 'problem-discovery-business-users',
    level: 1,
    type: 'multiple_select',
    stem: 'Which two artefacts are most useful outputs from an initial 1-week problem discovery sprint? Select two.',
    options: [
      { id: 'a', text: 'An annotated current-state workflow map showing bottlenecks and data sources.' },
      { id: 'b', text: 'A concise problem statement with baseline metrics and explicit non-goals.' },
      { id: 'c', text: 'A 100-page speculative architecture for unrelated departments.' },
      { id: 'd', text: 'Hardcoded production credentials in a slide deck.' }
    ],
    correctAnswer: { optionIds: ['a', 'b'] },
    rationale: 'Workflow maps and measurable problem statements align business and engineering on scope.',
    sourceReference: 'FDE Discovery Playbook'
  },
  {
    tier: 'vertical',
    roleSlug: 'forward-deployed-engineer',
    competencySlug: 'problem-discovery-business-users',
    level: 1,
    type: 'single_best',
    stem: 'During discovery, you learn that users spend 2 hours daily copying data between two internal spreadsheets. What should you check before proposing generative AI?',
    options: [
      { id: 'a', text: 'Whether a simple deterministic API sync or SQL query solves the problem more reliably without AI.' },
      { id: 'b', text: 'Which LLM has the largest context window for pasting spreadsheets.' },
      { id: 'c', text: 'How to train a custom vision model to read Excel screenshots.' },
      { id: 'd', text: 'Whether users can work overtime instead.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'Deterministic integration is simpler, cheaper and 100% accurate for structured data movement.',
    sourceReference: 'FDE Discovery Playbook'
  },
  {
    tier: 'vertical',
    roleSlug: 'forward-deployed-engineer',
    competencySlug: 'problem-discovery-business-users',
    level: 2,
    type: 'ordering',
    stem: 'Order these steps for validating an AI use case with a business unit.',
    options: [
      { id: 'a', text: 'Shadow users and map the current workflow and exception paths.' },
      { id: 'b', text: 'Inspect 20 to 30 real historical examples of inputs and desired outputs.' },
      { id: 'c', text: 'Verify data access, privacy classification and integration constraints.' },
      { id: 'd', text: 'Agree a thin-slice prototype scope with measurable acceptance criteria.' }
    ],
    correctAnswer: { orderedIds: ['a', 'b', 'c', 'd'] },
    rationale: 'Observe workflow -> inspect real data -> verify constraints -> define thin-slice scope.',
    sourceReference: 'FDE Discovery Playbook'
  },
  {
    tier: 'vertical',
    roleSlug: 'forward-deployed-engineer',
    competencySlug: 'problem-discovery-business-users',
    level: 2,
    type: 'single_best',
    stem: 'Three stakeholders in a discovery workshop give conflicting definitions of what makes a "good" case summary. How should you resolve this?',
    options: [
      { id: 'a', text: 'Facilitate a session scoring 10 real sample cases together to surface concrete criteria and agree one shared rubric.' },
      { id: 'b', text: 'Pick the definition from the loudest participant without telling the others.' },
      { id: 'c', text: 'Ask an LLM to invent a fourth definition.' },
      { id: 'd', text: 'Delay coding for six months until everyone agrees in writing.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'Reviewing concrete examples turns abstract disagreements into testable rubric criteria.',
    sourceReference: 'FDE Discovery Playbook'
  },
  {
    tier: 'vertical',
    roleSlug: 'forward-deployed-engineer',
    competencySlug: 'problem-discovery-business-users',
    level: 2,
    type: 'multiple_select',
    stem: 'When inspecting historical documents during discovery, which two findings should immediately alter your technical plan? Select two.',
    options: [
      { id: 'a', text: 'Half the documents are scanned handwritten PDFs rather than clean digital text.' },
      { id: 'b', text: 'Critical decision context lives in informal Slack/email threads outside the main database.' },
      { id: 'c', text: 'Document titles use sentence case.' },
      { id: 'd', text: 'Files are stored on Tuesday.' }
    ],
    correctAnswer: { optionIds: ['a', 'b'] },
    rationale: 'OCR requirements and fragmented source-of-truth data fundamentally change architecture and timeline.',
    sourceReference: 'FDE Discovery Playbook'
  },
  {
    tier: 'vertical',
    roleSlug: 'forward-deployed-engineer',
    competencySlug: 'problem-discovery-business-users',
    level: 2,
    type: 'single_best',
    stem: 'A business team insists their process has "zero exceptions", yet during interviews you hear "oh, for VIP cases we call Finance directly". What does this mean for your design?',
    options: [
      { id: 'a', text: 'Design explicit exception-routing and human escalation paths from day one.' },
      { id: 'b', text: 'Ignore VIP cases because they were not in the slide deck.' },
      { id: 'c', text: 'Let the AI guess what Finance would say.' },
      { id: 'd', text: 'Cancel the project.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'Informal exceptions are where naive automation breaks; explicit escalation preserves trust.',
    sourceReference: 'FDE Discovery Playbook'
  },
  {
    tier: 'vertical',
    roleSlug: 'forward-deployed-engineer',
    competencySlug: 'problem-discovery-business-users',
    level: 3,
    type: 'single_best',
    stem: 'A division head asks for an autonomous AI agent to approve vendor invoices end-to-end. Discovery reveals 40% of invoices lack PO numbers and require judgement calls with project leads. What should you recommend?',
    options: [
      { id: 'a', text: 'Reframe to a human-in-the-loop triage and matching assistant that auto-prepares clean PO matches and routes exceptions with context.' },
      { id: 'b', text: 'Build full autonomous approval anyway and let the model guess missing PO numbers.' },
      { id: 'c', text: 'Tell the division head AI cannot help finance at all.' },
      { id: 'd', text: 'Hide the 40% exception rate until after launch.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'Reframing to assisted triage delivers immediate value while respecting real-world data gaps and financial controls.',
    sourceReference: 'FDE Discovery Playbook'
  },
  {
    tier: 'vertical',
    roleSlug: 'forward-deployed-engineer',
    competencySlug: 'problem-discovery-business-users',
    level: 3,
    type: 'multiple_select',
    stem: 'Which two signals indicate that a proposed AI initiative is NOT ready for rapid prototyping yet? Select two.',
    options: [
      { id: 'a', text: 'No data owner has approved access to representative sample records.' },
      { id: 'b', text: 'Stakeholders cannot articulate what a correct output looks like on real examples.' },
      { id: 'c', text: 'Users currently perform the task manually in a spreadsheet.' },
      { id: 'd', text: 'The team prefers TypeScript over Python.' }
    ],
    correctAnswer: { optionIds: ['a', 'b'] },
    rationale: 'Without data access or a shared definition of correctness, prototyping cannot validate real feasibility.',
    sourceReference: 'FDE Discovery Playbook'
  },

  // 2. rapid-prototyping-to-production (4 L1, 4 L2, 2 L3)
  {
    tier: 'vertical',
    roleSlug: 'forward-deployed-engineer',
    competencySlug: 'rapid-prototyping-to-production',
    level: 1,
    type: 'single_best',
    stem: 'What is the main goal of building a thin vertical slice prototype in week 1?',
    options: [
      { id: 'a', text: 'Validate end-to-end feasibility and user value on real data early before investing in full polish.' },
      { id: 'b', text: 'Skip writing automated tests permanently.' },
      { id: 'c', text: 'Deploy hardcoded API keys to production.' },
      { id: 'd', text: 'Avoid talking to business users for a month.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'A vertical slice tests real data, model behaviour and UX early to de-risk assumptions.',
    sourceReference: 'FDE Delivery Standards'
  },
  {
    tier: 'vertical',
    roleSlug: 'forward-deployed-engineer',
    competencySlug: 'rapid-prototyping-to-production',
    level: 1,
    type: 'single_best',
    stem: 'When moving a prototype notebook into a production service, what must be replaced first?',
    options: [
      { id: 'a', text: 'Hardcoded secrets, local file paths, missing error handling and unvalidated inputs.' },
      { id: 'b', text: 'All variable names with single letters.' },
      { id: 'c', text: 'Version control history.' },
      { id: 'd', text: 'British English labels.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'Production hardening addresses secrets, input validation, error handling and environment config.',
    sourceReference: 'FDE Delivery Standards'
  },
  {
    tier: 'vertical',
    roleSlug: 'forward-deployed-engineer',
    competencySlug: 'rapid-prototyping-to-production',
    level: 1,
    type: 'multiple_select',
    stem: 'Which two practices keep rapid prototyping safe for enterprise environments? Select two.',
    options: [
      { id: 'a', text: 'Use synthetic or properly masked sample data in non-production environments.' },
      { id: 'b', text: 'Keep prototypes behind SSO/authentication rather than public unauthenticated URLs.' },
      { id: 'c', text: 'Commit `.env` files with live keys to speed up onboarding.' },
      { id: 'd', text: 'Disable HTTPS on staging servers.' }
    ],
    correctAnswer: { optionIds: ['a', 'b'] },
    rationale: 'Even prototypes must protect data and access boundaries.',
    sourceReference: 'D&T Secure Prototyping'
  },
  {
    tier: 'vertical',
    roleSlug: 'forward-deployed-engineer',
    competencySlug: 'rapid-prototyping-to-production',
    level: 1,
    type: 'single_best',
    stem: 'Why should an FDE avoid over-engineering a multi-cluster microservices mesh during a 2-week validation pilot?',
    options: [
      { id: 'a', text: 'Premature infrastructure complexity slows iteration before user value is even proven.' },
      { id: 'b', text: 'Docker containers cannot run TypeScript.' },
      { id: 'c', text: 'Microservices are illegal in Singapore.' },
      { id: 'd', text: 'Users prefer applications that crash.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'Keep initial architecture simple and modular so you can iterate fast and harden once validated.',
    sourceReference: 'FDE Delivery Standards'
  },
  {
    tier: 'vertical',
    roleSlug: 'forward-deployed-engineer',
    competencySlug: 'rapid-prototyping-to-production',
    level: 2,
    type: 'ordering',
    stem: 'Order the stages of graduating a validated FDE prototype to production.',
    options: [
      { id: 'a', text: 'Demonstrate the thin-slice prototype on realistic cases and confirm user value.' },
      { id: 'b', text: 'Refactor into modular services with schema validation, auth and automated tests.' },
      { id: 'c', text: 'Add observability, rate limiting, fallback behaviour and CI/CD deployment.' },
      { id: 'd', text: 'Complete security/governance sign-off and run a controlled pilot rollout.' }
    ],
    correctAnswer: { orderedIds: ['a', 'b', 'c', 'd'] },
    rationale: 'Validate value -> harden code & tests -> add ops/guardrails -> sign off & pilot.',
    sourceReference: 'FDE Delivery Standards'
  },
  {
    tier: 'vertical',
    roleSlug: 'forward-deployed-engineer',
    competencySlug: 'rapid-prototyping-to-production',
    level: 2,
    type: 'single_best',
    stem: 'A business sponsor loves your demo and asks to put the prototype straight into live use for 500 staff tomorrow. The prototype has no auth checks, no rate limits and no eval suite. How should you respond?',
    options: [
      { id: 'a', text: 'Explain the specific operational and security risks, propose a focused hardening sprint for auth/limits/evals and agree a safe launch date.' },
      { id: 'b', text: 'Share the staging URL with all 500 staff immediately.' },
      { id: 'c', text: 'Refuse to ever launch the tool.' },
      { id: 'd', text: 'Delete the prototype and start over in a different language.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'FDEs balance velocity with non-negotiable security and reliability baselines before broad rollout.',
    sourceReference: 'FDE Delivery Standards'
  },
  {
    tier: 'vertical',
    roleSlug: 'forward-deployed-engineer',
    competencySlug: 'rapid-prototyping-to-production',
    level: 2,
    type: 'multiple_select',
    stem: 'Which two design choices make a prototype much easier to refactor into production later? Select two.',
    options: [
      { id: 'a', text: 'Isolating LLM prompts and provider calls behind a clean interface rather than scattering them in UI components.' },
      { id: 'b', text: 'Using typed schemas (such as Zod) for API payloads and model outputs from day one.' },
      { id: 'c', text: 'Writing all backend logic inside a single 3,000-line React file.' },
      { id: 'd', text: 'Skipping environment variable configuration.' }
    ],
    correctAnswer: { optionIds: ['a', 'b'] },
    rationale: 'Clean boundaries and typed contracts prevent painful rewrites during hardening.',
    sourceReference: 'FDE Delivery Standards'
  },
  {
    tier: 'vertical',
    roleSlug: 'forward-deployed-engineer',
    competencySlug: 'rapid-prototyping-to-production',
    level: 2,
    type: 'single_best',
    stem: 'During a pilot, users report occasional 30-second freezes when the upstream AI provider is slow. What production pattern resolves this UX issue?',
    options: [
      { id: 'a', text: 'Use streaming responses or asynchronous job status polling with timeouts and graceful fallback messaging.' },
      { id: 'b', text: 'Increase the browser reload frequency to every 2 seconds.' },
      { id: 'c', text: 'Remove loading indicators so users think it finished.' },
      { id: 'd', text: 'Disable timeouts on the server.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'Streaming/async patterns plus bounded timeouts keep the UI responsive under variable LLM latency.',
    sourceReference: 'FDE Delivery Standards'
  },
  {
    tier: 'vertical',
    roleSlug: 'forward-deployed-engineer',
    competencySlug: 'rapid-prototyping-to-production',
    level: 3,
    type: 'single_best',
    stem: 'Your FDE squad built a successful workflow tool for one business unit, and three more units want it next quarter. What is the best scaling strategy?',
    options: [
      { id: 'a', text: 'Extract shared platform capabilities (gateway, auth, eval harness) and parameterise domain prompts/configs instead of forking four separate codebases.' },
      { id: 'b', text: 'Copy-paste the repository three times and maintain four divergent forks.' },
      { id: 'c', text: 'Hardcode all four units\' business rules into one giant `if/else` chain.' },
      { id: 'd', text: 'Require every unit to build from scratch independently.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'Configuration-driven multi-tenancy and shared platform primitives scale cleanly without fork sprawl.',
    sourceReference: 'FDE Scaling Playbook'
  },
  {
    tier: 'vertical',
    roleSlug: 'forward-deployed-engineer',
    competencySlug: 'rapid-prototyping-to-production',
    level: 3,
    type: 'multiple_select',
    stem: 'Before handing a production AI application from an FDE squad to a permanent run-team, which two handover artefacts are essential? Select two.',
    options: [
      { id: 'a', text: 'Runbooks covering alerts, provider failover, prompt rollback and cost thresholds.' },
      { id: 'b', text: 'Automated CI test and golden-dataset evaluation suites runnable on every change.' },
      { id: 'c', text: 'Personal laptop bookmarks of the original FDE.' },
      { id: 'd', text: 'A verbal promise that nothing will ever break.' }
    ],
    correctAnswer: { optionIds: ['a', 'b'] },
    rationale: 'Operational runbooks and automated regression suites enable sustainable ownership.',
    sourceReference: 'FDE Handover Standard'
  },

  // 3. agent-workflow-design (4 L1, 4 L2, 2 L3)
  {
    tier: 'vertical',
    roleSlug: 'forward-deployed-engineer',
    competencySlug: 'agent-workflow-design',
    level: 1,
    type: 'single_best',
    stem: 'In a workflow that parses an uploaded CSV, validates dates and then drafts an executive summary, which parts should use deterministic code?',
    options: [
      { id: 'a', text: 'CSV parsing and date validation in deterministic code; executive narrative drafting via the LLM.' },
      { id: 'b', text: 'Use an LLM for all three steps.' },
      { id: 'c', text: 'Use deterministic regex to write the executive narrative.' },
      { id: 'd', text: 'Skip date validation.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'Combine deterministic code for exact parsing/validation with LLMs for language synthesis.',
    sourceReference: 'FDE Workflow Patterns'
  },
  {
    tier: 'vertical',
    roleSlug: 'forward-deployed-engineer',
    competencySlug: 'agent-workflow-design',
    level: 1,
    type: 'single_best',
    stem: 'Why should an agentic workflow show intermediate citations or source snippets alongside a generated answer?',
    options: [
      { id: 'a', text: 'It lets human users quickly verify claims against the original source and builds calibrated trust.' },
      { id: 'b', text: 'It hides model errors from the user.' },
      { id: 'c', text: 'It reduces the size of the PostgreSQL database.' },
      { id: 'd', text: 'It prevents the browser from caching CSS.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'Grounded citations make verification fast and practical in human-in-the-loop UX.',
    sourceReference: 'FDE Workflow Patterns'
  },
  {
    tier: 'vertical',
    roleSlug: 'forward-deployed-engineer',
    competencySlug: 'agent-workflow-design',
    level: 1,
    type: 'multiple_select',
    stem: 'Which two design choices improve reliability when an LLM calls external tools? Select two.',
    options: [
      { id: 'a', text: 'Provide concise, unambiguous tool descriptions and strict parameter schemas.' },
      { id: 'b', text: 'Return structured, informative error messages when arguments fail validation.' },
      { id: 'c', text: 'Expose 80 overlapping tools in every single prompt.' },
      { id: 'd', text: 'Allow tools to return 50 MB of raw HTML.' }
    ],
    correctAnswer: { optionIds: ['a', 'b'] },
    rationale: 'Focused tool sets, strict schemas and clear errors improve tool-call accuracy.',
    sourceReference: 'FDE Workflow Patterns'
  },
  {
    tier: 'vertical',
    roleSlug: 'forward-deployed-engineer',
    competencySlug: 'agent-workflow-design',
    level: 1,
    type: 'single_best',
    stem: 'What happens if the AI service is temporarily unreachable during a workflow that includes a non-AI fallback?',
    options: [
      { id: 'a', text: 'Users can still complete core tasks manually or via deterministic defaults with a clear status message.' },
      { id: 'b', text: 'The entire application crashes with an unhandled 500 error.' },
      { id: 'c', text: 'The database deletes recent user records.' },
      { id: 'd', text: 'The browser redirects to an external public website.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'Graceful degradation keeps core workflows operational when AI dependencies fail.',
    sourceReference: 'D&T Resilience Standard'
  },
  {
    tier: 'vertical',
    roleSlug: 'forward-deployed-engineer',
    competencySlug: 'agent-workflow-design',
    level: 2,
    type: 'single_best',
    stem: 'A document-routing workflow needs to classify incoming requests into 6 departments and extract 4 fields. An autonomous agent loop is taking 18 seconds per request. How can you cut latency and cost?',
    options: [
      { id: 'a', text: 'Replace the open-ended agent loop with a single structured-output call (or fast classifier + extraction step).' },
      { id: 'b', text: 'Add a second supervisor agent to review the first agent.' },
      { id: 'c', text: 'Increase max iterations from 5 to 20.' },
      { id: 'd', text: 'Switch to a slower reasoning model for simple field extraction.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'Fixed classification and extraction rarely need multi-turn agent loops.',
    sourceReference: 'FDE Workflow Patterns'
  },
  {
    tier: 'vertical',
    roleSlug: 'forward-deployed-engineer',
    competencySlug: 'agent-workflow-design',
    level: 2,
    type: 'ordering',
    stem: 'Order the execution flow for a human-in-the-loop AI drafting and approval workflow.',
    options: [
      { id: 'a', text: 'Retrieve grounded context and generate a structured draft with confidence/rationale.' },
      { id: 'b', text: 'Present the draft alongside source links for human review and editing.' },
      { id: 'c', text: 'Record whether the human confirmed or overrode the AI proposal.' },
      { id: 'd', text: 'Execute the downstream state change only after human confirmation.' }
    ],
    correctAnswer: { orderedIds: ['a', 'b', 'c', 'd'] },
    rationale: 'Draft -> present with evidence -> record decision -> commit downstream action.',
    sourceReference: 'FDE Workflow Patterns'
  },
  {
    tier: 'vertical',
    roleSlug: 'forward-deployed-engineer',
    competencySlug: 'agent-workflow-design',
    level: 2,
    type: 'multiple_select',
    stem: 'Which two state-management practices prevent duplicate side effects if an agent workflow retries after a network timeout? Select two.',
    options: [
      { id: 'a', text: 'Pass idempotency keys on mutating external API calls.' },
      { id: 'b', text: 'Persist step checkpoints in the database before moving to the next step.' },
      { id: 'c', text: 'Keep all workflow state solely in browser memory.' },
      { id: 'd', text: 'Re-run all write tools from step 1 on any partial failure.' }
    ],
    correctAnswer: { optionIds: ['a', 'b'] },
    rationale: 'Idempotency keys and persisted checkpoints make retries safe.',
    sourceReference: 'FDE Workflow Patterns'
  },
  {
    tier: 'vertical',
    roleSlug: 'forward-deployed-engineer',
    competencySlug: 'agent-workflow-design',
    level: 2,
    type: 'single_best',
    stem: 'Users complain that an AI assistant\'s responses feel like a "black box" when it proposes a score. What UX change best addresses this?',
    options: [
      { id: 'a', text: 'Display the rubric criteria matched, a brief rationale referencing evidence and an easy override control.' },
      { id: 'b', text: 'Show raw token probabilities for every word.' },
      { id: 'c', text: 'Hide the score behind three extra menus.' },
      { id: 'd', text: 'Remove the ability to override.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'Criterion-level rationales and simple override controls make AI assistance transparent and actionable.',
    sourceReference: 'FDE UX Patterns'
  },
  {
    tier: 'vertical',
    roleSlug: 'forward-deployed-engineer',
    competencySlug: 'agent-workflow-design',
    level: 3,
    type: 'single_best',
    stem: 'You are designing a multi-step research workflow where step 2 calls three independent external data sources. Sequential execution takes 15 seconds. How should you redesign it?',
    options: [
      { id: 'a', text: 'Fan out the three independent tool calls concurrently with bounded per-call timeouts, then aggregate results deterministically before synthesis.' },
      { id: 'b', text: 'Ask the LLM to guess the three data sources instead of calling them.' },
      { id: 'c', text: 'Run them sequentially twice to be thorough.' },
      { id: 'd', text: 'Cache all user-specific responses globally across different users.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'Parallel fan-out with bounded timeouts cuts wall-clock latency while preserving data isolation.',
    sourceReference: 'FDE Workflow Patterns'
  },
  {
    tier: 'vertical',
    roleSlug: 'forward-deployed-engineer',
    competencySlug: 'agent-workflow-design',
    level: 3,
    type: 'multiple_select',
    stem: 'When designing an agent workflow that can escalate to a human specialist, which two handoff details must be preserved? Select two.',
    options: [
      { id: 'a', text: 'A concise summary of steps already attempted, tool outputs retrieved and the specific reason for escalation.' },
      { id: 'b', text: 'The correlation/session ID so the human does not make the user repeat everything.' },
      { id: 'c', text: 'Raw unredacted system prompts containing internal API endpoints.' },
      { id: 'd', text: 'A blank ticket with no context.' }
    ],
    correctAnswer: { optionIds: ['a', 'b'] },
    rationale: 'Context-rich escalation saves user and specialist time while keeping internals safe.',
    sourceReference: 'FDE Workflow Patterns'
  },

  // 4. enterprise-integration-apis (4 L1, 4 L2, 2 L3)
  {
    tier: 'vertical',
    roleSlug: 'forward-deployed-engineer',
    competencySlug: 'enterprise-integration-apis',
    level: 1,
    type: 'single_best',
    stem: 'Why should an FDE validate incoming API payloads with a schema library (such as Zod) at the server boundary?',
    options: [
      { id: 'a', text: 'To reject malformed or unexpected inputs early with clear 400 errors and protect downstream logic.' },
      { id: 'b', text: 'To bypass database constraints.' },
      { id: 'c', text: 'To allow clients to send arbitrary SQL strings.' },
      { id: 'd', text: 'To disable CORS headers.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'Strict server-side schema validation prevents bad data, injection and runtime crashes.',
    sourceReference: 'D&T API Standards'
  },
  {
    tier: 'vertical',
    roleSlug: 'forward-deployed-engineer',
    competencySlug: 'enterprise-integration-apis',
    level: 1,
    type: 'single_best',
    stem: 'When calling an external HTTP API (such as OpenRouter) from a Node.js backend, what should you always configure on the HTTP client?',
    options: [
      { id: 'a', text: 'Explicit request timeouts and safe handling of non-2xx responses.' },
      { id: 'b', text: 'Infinite timeout so slow calls never fail.' },
      { id: 'c', text: 'Automatic logging of the `Authorization` header in plain text.' },
      { id: 'd', text: 'SSL certificate verification disabled.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'Timeouts and structured error handling prevent hung worker threads and silent failures.',
    sourceReference: 'D&T API Standards'
  },
  {
    tier: 'vertical',
    roleSlug: 'forward-deployed-engineer',
    competencySlug: 'enterprise-integration-apis',
    level: 1,
    type: 'multiple_select',
    stem: 'Which two HTTP status codes should an enterprise API return for authentication versus authorisation failures? Select two.',
    options: [
      { id: 'a', text: '401 Unauthorized when the caller is not authenticated.' },
      { id: 'b', text: '403 Forbidden when the caller is authenticated but lacks permission.' },
      { id: 'c', text: '200 OK with an empty object.' },
      { id: 'd', text: '500 Internal Server Error for all permission checks.' }
    ],
    correctAnswer: { optionIds: ['a', 'b'] },
    rationale: '401 (unauthenticated) and 403 (forbidden) follow HTTP semantics and simplify client handling.',
    sourceReference: 'D&T API Standards'
  },
  {
    tier: 'vertical',
    roleSlug: 'forward-deployed-engineer',
    competencySlug: 'enterprise-integration-apis',
    level: 1,
    type: 'single_best',
    stem: 'A legacy HR system only supports nightly SFTP CSV drops rather than real-time webhooks. How should an FDE integrate it cleanly?',
    options: [
      { id: 'a', text: 'Build an idempotent scheduled ingestion adapter that validates, stages and upserts changes into the app database.' },
      { id: 'b', text: 'Have users email the CSV to engineers every morning.' },
      { id: 'c', text: 'Scrape the legacy UI with headless browsers on every user page load.' },
      { id: 'd', text: 'Store the CSV inside the React frontend bundle.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'An idempotent ingestion adapter decouples legacy batch constraints from the live web app.',
    sourceReference: 'FDE Integration Patterns'
  },
  {
    tier: 'vertical',
    roleSlug: 'forward-deployed-engineer',
    competencySlug: 'enterprise-integration-apis',
    level: 2,
    type: 'single_best',
    stem: 'Your app receives webhook events from an enterprise ticketing system that occasionally delivers the same event twice. How should your webhook endpoint handle this?',
    options: [
      { id: 'a', text: 'Verify the webhook signature, record the unique event ID in a deduplication table/constraint and process idempotently.' },
      { id: 'b', text: 'Process every webhook blindly and create duplicate records.' },
      { id: 'c', text: 'Return HTTP 500 on every second request.' },
      { id: 'd', text: 'Disable signature verification so retries are faster.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'Signature verification plus idempotent deduplication protects against replays and at-least-once delivery.',
    sourceReference: 'D&T API Standards'
  },
  {
    tier: 'vertical',
    roleSlug: 'forward-deployed-engineer',
    competencySlug: 'enterprise-integration-apis',
    level: 2,
    type: 'ordering',
    stem: 'Order the steps for implementing resilient retries against a rate-limited enterprise API.',
    options: [
      { id: 'a', text: 'Inspect response status and retry only on transient errors (429, 502, 503, 504), not 400/403.' },
      { id: 'b', text: 'Honour `Retry-After` headers when present, or use exponential backoff with jitter.' },
      { id: 'c', text: 'Cap maximum retry attempts and total elapsed time.' },
      { id: 'd', text: 'Surface a clear degraded state or queue for background retry if exhausted.' }
    ],
    correctAnswer: { orderedIds: ['a', 'b', 'c', 'd'] },
    rationale: 'Classify transient errors -> backoff with jitter -> cap attempts -> degrade gracefully.',
    sourceReference: 'D&T API Standards'
  },
  {
    tier: 'vertical',
    roleSlug: 'forward-deployed-engineer',
    competencySlug: 'enterprise-integration-apis',
    level: 2,
    type: 'multiple_select',
    stem: 'When integrating with a corporate identity provider (SSO) behind a reverse proxy, which two security checks are critical? Select two.',
    options: [
      { id: 'a', text: 'Ensure identity headers or JWTs are only trusted from the verified proxy/IdP, never spoofable directly from external clients.' },
      { id: 'b', text: 'Enforce server-side role/permission checks on every API route rather than relying on UI-hidden buttons.' },
      { id: 'c', text: 'Accept a `?role=admin` query parameter for convenience.' },
      { id: 'd', text: 'Trust user email addresses sent in the JSON body of POST requests.' }
    ],
    correctAnswer: { optionIds: ['a', 'b'] },
    rationale: 'Trusted identity verification and server-side RBAC prevent header spoofing and privilege escalation.',
    sourceReference: 'D&T Security Standard'
  },
  {
    tier: 'vertical',
    roleSlug: 'forward-deployed-engineer',
    competencySlug: 'enterprise-integration-apis',
    level: 2,
    type: 'single_best',
    stem: 'Your frontend needs to trigger a 45-second PDF report generation job. What API pattern avoids gateway timeouts?',
    options: [
      { id: 'a', text: 'Return HTTP 202 Accepted with a job ID, process asynchronously and let the client poll or receive completion status.' },
      { id: 'b', text: 'Hold the HTTP connection open for 10 minutes.' },
      { id: 'c', text: 'Generate the PDF inside React in the user\'s browser using raw SQL.' },
      { id: 'd', text: 'Return HTTP 200 before checking if the job can start.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'Async job submission (202 Accepted + status endpoint) prevents proxy/worker timeouts.',
    sourceReference: 'D&T API Standards'
  },
  {
    tier: 'vertical',
    roleSlug: 'forward-deployed-engineer',
    competencySlug: 'enterprise-integration-apis',
    level: 3,
    type: 'single_best',
    stem: 'An upstream ERP API is being migrated to v2 with breaking schema changes over the next 6 months. How should you shield your AI workflow application?',
    options: [
      { id: 'a', text: 'Introduce an anti-corruption adapter layer translating ERP payloads into your app\'s internal domain types, with contract tests against both versions.' },
      { id: 'b', text: 'Spread raw ERP v1 field names throughout your UI components and LLM prompts.' },
      { id: 'c', text: 'Freeze all deployments for 6 months.' },
      { id: 'd', text: 'Disable TypeScript type checking.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'An anti-corruption layer isolates external schema churn from core domain logic and prompts.',
    sourceReference: 'FDE Integration Patterns'
  },
  {
    tier: 'vertical',
    roleSlug: 'forward-deployed-engineer',
    competencySlug: 'enterprise-integration-apis',
    level: 3,
    type: 'multiple_select',
    stem: 'Which two practices prevent breaking downstream consumers when evolving your own internal APIs? Select two.',
    options: [
      { id: 'a', text: 'Make additive backward-compatible changes where possible and version breaking changes explicitly.' },
      { id: 'b', text: 'Maintain automated contract tests for key consumer endpoints in CI.' },
      { id: 'c', text: 'Rename JSON response fields in production without notice.' },
      { id: 'd', text: 'Change HTTP status codes from 200 to 404 for empty lists.' }
    ],
    correctAnswer: { optionIds: ['a', 'b'] },
    rationale: 'Additive evolution, explicit versioning and contract tests protect consumers.',
    sourceReference: 'D&T API Standards'
  },

  // 5. evaluation-design-reliability (4 L1, 4 L2, 2 L3)
  {
    tier: 'vertical',
    roleSlug: 'forward-deployed-engineer',
    competencySlug: 'evaluation-design-reliability',
    level: 1,
    type: 'single_best',
    stem: 'What is a "golden dataset" in AI application engineering?',
    options: [
      { id: 'a', text: 'A curated, representative set of real-world inputs paired with human-verified expected outputs or rubric criteria.' },
      { id: 'b', text: 'A dataset containing only the easiest synthetic examples.' },
      { id: 'c', text: 'A backup of the production CSS files.' },
      { id: 'd', text: 'Any unlabelled log file from last week.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'Golden datasets provide a repeatable benchmark for measuring prompt, model or retrieval changes.',
    sourceReference: 'FDE Evaluation Guide'
  },
  {
    tier: 'vertical',
    roleSlug: 'forward-deployed-engineer',
    competencySlug: 'evaluation-design-reliability',
    level: 1,
    type: 'single_best',
    stem: 'Why is "vibe checking" (testing 2 or 3 prompts manually) insufficient before releasing a prompt change?',
    options: [
      { id: 'a', text: 'Fixing one example often silently breaks other edge cases or formatting rules elsewhere.' },
      { id: 'b', text: 'Manual testing is slower than running 0 tests.' },
      { id: 'c', text: 'LLMs refuse to answer manual prompts.' },
      { id: 'd', text: 'JSON schemas only work in automated runs.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'Prompt edits have non-local effects; regression suites catch unintended trade-offs.',
    sourceReference: 'FDE Evaluation Guide'
  },
  {
    tier: 'vertical',
    roleSlug: 'forward-deployed-engineer',
    competencySlug: 'evaluation-design-reliability',
    level: 1,
    type: 'multiple_select',
    stem: 'Which two metrics are best evaluated with deterministic code rather than an LLM judge? Select two.',
    options: [
      { id: 'a', text: 'Whether the output conforms to a required JSON schema.' },
      { id: 'b', text: 'Whether cited document IDs actually exist in the retrieved context.' },
      { id: 'c', text: 'Whether an essay\'s tone is empathetic.' },
      { id: 'd', text: 'Whether a strategic summary captures executive nuance.' }
    ],
    correctAnswer: { optionIds: ['a', 'b'] },
    rationale: 'Structural validity and citation existence are objective and 100% testable in code.',
    sourceReference: 'FDE Evaluation Guide'
  },
  {
    tier: 'vertical',
    roleSlug: 'forward-deployed-engineer',
    competencySlug: 'evaluation-design-reliability',
    level: 1,
    type: 'single_best',
    stem: 'You are building an evaluation set for a customer support triage assistant. Where should test cases come from?',
    options: [
      { id: 'a', text: 'A stratified sample of real anonymised tickets, including common queries, ambiguous phrasing and known edge cases.' },
      { id: 'b', text: 'Ten identical copies of "Hello, how are you?".' },
      { id: 'c', text: 'Cases invented solely by the engineer without checking real tickets.' },
      { id: 'd', text: 'Only tickets that were already 100% solved.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'Representative real-world sampling (with edge cases) reflects actual production distribution.',
    sourceReference: 'FDE Evaluation Guide'
  },
  {
    tier: 'vertical',
    roleSlug: 'forward-deployed-engineer',
    competencySlug: 'evaluation-design-reliability',
    level: 2,
    type: 'ordering',
    stem: 'Order the steps for building an automated evaluation pipeline for a RAG Q&A system.',
    options: [
      { id: 'a', text: 'Curate 50+ realistic question-answer pairs linked to authoritative source passages.' },
      { id: 'b', text: 'Measure retrieval quality separately (did the right passages appear in top-K?).' },
      { id: 'c', text: 'Measure generation quality separately (faithfulness to context and answer correctness).' },
      { id: 'd', text: 'Run the suite on every prompt, chunking or model change and track trends.' }
    ],
    correctAnswer: { orderedIds: ['a', 'b', 'c', 'd'] },
    rationale: 'Separating retrieval evals from generation evals pinpoints where failures occur.',
    sourceReference: 'FDE Evaluation Guide'
  },
  {
    tier: 'vertical',
    roleSlug: 'forward-deployed-engineer',
    competencySlug: 'evaluation-design-reliability',
    level: 2,
    type: 'single_best',
    stem: 'An LLM-as-a-judge consistently gives higher scores to longer answers even when they contain fluff. What bias is this?',
    options: [
      { id: 'a', text: 'Verbosity bias, which should be mitigated via explicit rubric penalties or pairwise calibration.' },
      { id: 'b', text: 'SQL injection.' },
      { id: 'c', text: 'Network jitter.' },
      { id: 'd', text: 'UTF-8 encoding error.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'LLM judges exhibit verbosity and position biases unless controlled by clear rubrics and human calibration.',
    sourceReference: 'FDE Evaluation Guide'
  },
  {
    tier: 'vertical',
    roleSlug: 'forward-deployed-engineer',
    competencySlug: 'evaluation-design-reliability',
    level: 2,
    type: 'multiple_select',
    stem: 'Which two production signals should feed continuously back into your evaluation dataset? Select two.',
    options: [
      { id: 'a', text: 'Cases where human reviewers overrode or heavily edited the AI proposal.' },
      { id: 'b', text: 'User-flagged thumbs-down responses and escalation tickets.' },
      { id: 'c', text: 'Unchanged health-check pings.' },
      { id: 'd', text: 'Static favicon requests.' }
    ],
    correctAnswer: { optionIds: ['a', 'b'] },
    rationale: 'Human overrides and negative feedback highlight real-world failure modes to turn into regression tests.',
    sourceReference: 'FDE Evaluation Guide'
  },
  {
    tier: 'vertical',
    roleSlug: 'forward-deployed-engineer',
    competencySlug: 'evaluation-design-reliability',
    level: 2,
    type: 'single_best',
    stem: 'A team\'s RAG system scores 90% on faithfulness, yet users say answers miss the point. What metric was likely overlooked?',
    options: [
      { id: 'a', text: 'Answer relevance and retrieval recall (whether the right documents were retrieved in the first place).' },
      { id: 'b', text: 'Browser font size.' },
      { id: 'c', text: 'Database disk sector size.' },
      { id: 'd', text: 'Number of CSS classes.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'An answer can be faithful to irrelevant retrieved chunks; retrieval recall and answer relevance are distinct.',
    sourceReference: 'FDE Evaluation Guide'
  },
  {
    tier: 'vertical',
    roleSlug: 'forward-deployed-engineer',
    competencySlug: 'evaluation-design-reliability',
    level: 3,
    type: 'single_best',
    stem: 'You want to switch a production workflow to a cheaper model that cuts token cost by 70%. On your golden set, overall pass rate drops from 92% to 88%, with all 4% drop occurring on complex multi-clause exceptions. What is the best engineering decision?',
    options: [
      { id: 'a', text: 'Use tiered routing: route standard cases to the cheaper model and complex exceptions to the stronger model, verifying end-to-end evals.' },
      { id: 'b', text: 'Switch 100% to the cheaper model and accept silent failures on complex exceptions.' },
      { id: 'c', text: 'Never consider cost optimisation.' },
      { id: 'd', text: 'Remove complex exceptions from the golden set.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'Confidence/complexity-based routing captures most cost savings without sacrificing high-stakes accuracy.',
    sourceReference: 'FDE Evaluation & FinOps'
  },
  {
    tier: 'vertical',
    roleSlug: 'forward-deployed-engineer',
    competencySlug: 'evaluation-design-reliability',
    level: 3,
    type: 'multiple_select',
    stem: 'When designing a safety and adversarial evaluation suite for a public-facing assistant, which two test categories must be included? Select two.',
    options: [
      { id: 'a', text: 'Prompt injection and system-prompt extraction attempts.' },
      { id: 'b', text: 'Out-of-scope queries where the assistant should abstain rather than fabricate.' },
      { id: 'c', text: 'Only happy-path greetings.' },
      { id: 'd', text: 'Testing whether the logo loads in IE6.' }
    ],
    correctAnswer: { optionIds: ['a', 'b'] },
    rationale: 'Adversarial injection and abstention testing verify guardrail boundaries.',
    sourceReference: 'FDE Evaluation Guide'
  },

  // 6. stakeholder-management-adoption (4 L1, 4 L2, 2 L3)
  {
    tier: 'vertical',
    roleSlug: 'forward-deployed-engineer',
    competencySlug: 'stakeholder-management-adoption',
    level: 1,
    type: 'single_best',
    stem: 'During a weekly demo, a business stakeholder notices a gap in how the prototype handles an edge case. How should an FDE respond?',
    options: [
      { id: 'a', text: 'Thank them, log the concrete example into the backlog/eval set and clarify its priority against current sprint goals.' },
      { id: 'b', text: 'Argue that the edge case is rare and refuse to log it.' },
      { id: 'c', text: 'Promise to rewrite the entire backend overnight.' },
      { id: 'd', text: 'Stop inviting that stakeholder to demos.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'Constructive feedback loops and transparent prioritisation build stakeholder partnership.',
    sourceReference: 'FDE Stakeholder Guide'
  },
  {
    tier: 'vertical',
    roleSlug: 'forward-deployed-engineer',
    competencySlug: 'stakeholder-management-adoption',
    level: 1,
    type: 'single_best',
    stem: 'Why is it risky to measure AI adoption purely by "number of registered accounts"?',
    options: [
      { id: 'a', text: 'Registered users may log in once and never return; active repeat usage and task completion reflect real adoption.' },
      { id: 'b', text: 'Databases cannot count accounts accurately.' },
      { id: 'c', text: 'Registered accounts consume too much RAM.' },
      { id: 'd', text: 'Only administrators should have accounts.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'Vanity metrics hide disengagement; measure repeat workflow usage and outcome impact.',
    sourceReference: 'FDE Value Measurement'
  },
  {
    tier: 'vertical',
    roleSlug: 'forward-deployed-engineer',
    competencySlug: 'stakeholder-management-adoption',
    level: 1,
    type: 'multiple_select',
    stem: 'Which two actions help frontline staff feel confident using a new AI-assisted workflow? Select two.',
    options: [
      { id: 'a', text: 'Provide short, role-specific hands-on walkthroughs showing how to verify and override outputs.' },
      { id: 'b', text: 'Clearly state that the tool assists their judgement rather than replacing accountability.' },
      { id: 'c', text: 'Send a 90-page technical API specification as onboarding.' },
      { id: 'd', text: 'Hide known limitations of the tool.' }
    ],
    correctAnswer: { optionIds: ['a', 'b'] },
    rationale: 'Practical training and clear human-control framing overcome fear and build calibrated trust.',
    sourceReference: 'FDE Adoption Guide'
  },
  {
    tier: 'vertical',
    roleSlug: 'forward-deployed-engineer',
    competencySlug: 'stakeholder-management-adoption',
    level: 1,
    type: 'single_best',
    stem: 'A pilot user says "I stopped using the tool because I had to re-type the output into our main system." What adoption barrier is this?',
    options: [
      { id: 'a', text: 'Workflow friction from lack of integration into the user\'s system of record.' },
      { id: 'b', text: 'Model temperature.' },
      { id: 'c', text: 'Vector index dimension mismatch.' },
      { id: 'd', text: 'DNS propagation.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'Copy-paste friction kills adoption; integrate outputs where users already work.',
    sourceReference: 'FDE Adoption Guide'
  },
  {
    tier: 'vertical',
    roleSlug: 'forward-deployed-engineer',
    competencySlug: 'stakeholder-management-adoption',
    level: 2,
    type: 'single_best',
    stem: 'Your executive sponsor asks for ROI evidence 8 weeks after launch. What is the strongest way to present value?',
    options: [
      { id: 'a', text: 'Compare pre-launch baseline cycle time, rework rate and active user adoption against post-launch measurements, alongside run costs.' },
      { id: 'b', text: 'Show total number of API tokens consumed.' },
      { id: 'c', text: 'Quote three positive Slack messages without metrics.' },
      { id: 'd', text: 'Present theoretical industry averages from a vendor brochure.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'Before-and-after operational metrics net of run costs provide credible ROI.',
    sourceReference: 'FDE Value Measurement'
  },
  {
    tier: 'vertical',
    roleSlug: 'forward-deployed-engineer',
    competencySlug: 'stakeholder-management-adoption',
    level: 2,
    type: 'ordering',
    stem: 'Order the rollout sequence for introducing an AI assistant to a 200-person operations division.',
    options: [
      { id: 'a', text: 'Run a 2-week pilot with 10 to 15 champion users and collect structured override/error feedback.' },
      { id: 'b', text: 'Fix top accuracy and UX friction points discovered during the pilot.' },
      { id: 'c', text: 'Deliver targeted training and launch to the full division with office hours.' },
      { id: 'd', text: 'Review 30-day adoption, quality and business-value metrics with sponsors.' }
    ],
    correctAnswer: { orderedIds: ['a', 'b', 'c', 'd'] },
    rationale: 'Champion pilot -> iterate -> supported rollout -> 30-day value review.',
    sourceReference: 'FDE Adoption Guide'
  },
  {
    tier: 'vertical',
    roleSlug: 'forward-deployed-engineer',
    competencySlug: 'stakeholder-management-adoption',
    level: 2,
    type: 'multiple_select',
    stem: 'Which two indicators show healthy human-AI collaboration in a decision-support tool? Select two.',
    options: [
      { id: 'a', text: 'Users accept accurate drafts quickly and override incorrect ones with documented reasons.' },
      { id: 'b', text: 'End-to-end case resolution quality improves or holds steady while handling time drops.' },
      { id: 'c', text: '0% override rate even when deliberate errors are injected in QA.' },
      { id: 'd', text: 'Users bypass the tool completely.' }
    ],
    correctAnswer: { optionIds: ['a', 'b'] },
    rationale: 'Healthy collaboration shows faster throughput without rubber-stamping errors (0% override on injected errors signals automation bias).',
    sourceReference: 'FDE Value Measurement'
  },
  {
    tier: 'vertical',
    roleSlug: 'forward-deployed-engineer',
    competencySlug: 'stakeholder-management-adoption',
    level: 2,
    type: 'single_best',
    stem: 'Two business teams want conflicting features on a tight 4-week timeline. How should an FDE manage scope?',
    options: [
      { id: 'a', text: 'Quantify effort and business impact of each request and facilitate a joint prioritisation decision with the product owner.' },
      { id: 'b', text: 'Commit to both teams secretly and miss the deadline.' },
      { id: 'c', text: 'Build whichever feature is easier to code regardless of value.' },
      { id: 'd', text: 'Pause all work until both teams compromise without data.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'Transparent trade-offs (effort vs impact) empower owners to sequence scope cleanly.',
    sourceReference: 'FDE Stakeholder Guide'
  },
  {
    tier: 'vertical',
    roleSlug: 'forward-deployed-engineer',
    competencySlug: 'stakeholder-management-adoption',
    level: 3,
    type: 'single_best',
    stem: 'Senior managers are excited by an AI tool, but frontline officers distrust it after two early mistakes. How do you rebuild adoption?',
    options: [
      { id: 'a', text: 'Co-review the mistakes with officers, fix root causes, add visible confidence/citation cues and relaunch with champion peer advocacy.' },
      { id: 'b', text: 'Ask senior managers to make tool usage mandatory in annual appraisals.' },
      { id: 'c', text: 'Rename the tool and relaunch unchanged.' },
      { id: 'd', text: 'Remove all error reporting from the interface.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'Trust is rebuilt by fixing real defects transparently and partnering with frontline champions.',
    sourceReference: 'FDE Adoption Guide'
  },
  {
    tier: 'vertical',
    roleSlug: 'forward-deployed-engineer',
    competencySlug: 'stakeholder-management-adoption',
    level: 3,
    type: 'multiple_select',
    stem: 'When establishing a value-measurement framework across multiple FDE engagements, which two principles apply? Select two.',
    options: [
      { id: 'a', text: 'Track both leading adoption/quality metrics and lagging business-outcome metrics.' },
      { id: 'b', text: 'Include full run-cost accounting (LLM tokens, hosting, human review time) in net-value calculations.' },
      { id: 'c', text: 'Count lines of code generated as business value.' },
      { id: 'd', text: 'Stop measuring once the pilot ends.' }
    ],
    correctAnswer: { optionIds: ['a', 'b'] },
    rationale: 'Leading + lagging indicators paired with true run costs give an honest view of value.',
    sourceReference: 'FDE Value Measurement'
  },

  // 2 Written Work Scenarios for FDE
  {
    tier: 'vertical',
    roleSlug: 'forward-deployed-engineer',
    competencySlug: 'agent-workflow-design',
    level: 3,
    type: 'written_scenario',
    stem: 'Scenario: A customer operations team handles 600 complex policy-exception requests per week. Currently, officers spend 25 minutes per request searching three internal policy wikis, checking customer eligibility in a legacy REST API, and drafting a formal response letter. Propose a practical human-in-the-loop AI workflow architecture. Cover: (1) which steps should be deterministic vs AI-assisted, (2) how you will handle permissions and citations, (3) human approval gates, and (4) how you will evaluate reliability before rollout.',
    options: [],
    correctAnswer: {},
    rubric: [
      { criterion: 'Deterministic vs AI separation', maxPoints: 3, description: 'Clearly keeps eligibility API lookups and business rules deterministic while using RAG/LLM for policy retrieval and draft synthesis.' },
      { criterion: 'Grounding, citations & security', maxPoints: 3, description: 'Includes source citations, ACL-aware retrieval, PII minimisation and prompt-injection awareness.' },
      { criterion: 'Human-in-the-loop controls', maxPoints: 2, description: 'Defines clear officer review, edit and approval before sending external letters, plus fallback if AI is unavailable.' },
      { criterion: 'Evaluation & reliability', maxPoints: 2, description: 'Specifies golden dataset from historical cases, retrieval/faithfulness checks and pilot measurement.' }
    ],
    rationale: 'Evaluates end-to-end FDE judgement combining deterministic systems, grounded AI, human oversight and evals.',
    sourceReference: 'FDE Assessment Rubric'
  },
  {
    tier: 'vertical',
    roleSlug: 'forward-deployed-engineer',
    competencySlug: 'problem-discovery-business-users',
    level: 3,
    type: 'written_scenario',
    stem: 'Scenario: A business director asks your FDE team to build an "autonomous procurement chatbot" within 4 weeks because vendor evaluations are taking too long. During your first two user interviews, you discover that 70% of the delay comes from waiting for legal and security teams to return signed checklists via email, and the remaining 30% is officers manually comparing vendor PDFs against 15 compliance criteria. Outline how you would reframe the problem with the director, what thin-slice prototype you would build first, and how you would measure real impact.',
    options: [],
    correctAnswer: {},
    rubric: [
      { criterion: 'Problem reframing', maxPoints: 3, description: 'Identifies that the 70% approval-routing bottleneck is a workflow/tracking issue, not an AI chat problem, and separates the two.' },
      { criterion: 'Targeted AI scope', maxPoints: 3, description: 'Proposes a focused AI-assisted PDF criteria-comparison tool with citations rather than an autonomous chatbot.' },
      { criterion: 'Rapid thin-slice plan', maxPoints: 2, description: 'Describes a realistic 4-week thin-slice delivery on real historical vendor PDFs with human sign-off.' },
      { criterion: 'Baseline & value metrics', maxPoints: 2, description: 'Defines baseline comparison time, error/omission rates and end-to-end cycle-time tracking.' }
    ],
    rationale: 'Evaluates discovery judgement, scope discipline and value measurement.',
    sourceReference: 'FDE Assessment Rubric'
  }
];
