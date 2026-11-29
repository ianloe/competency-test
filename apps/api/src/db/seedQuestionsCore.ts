import type { SeedQuestion } from './seedQuestionTypes.js';

export const CORE_DRAFT_QUESTIONS: SeedQuestion[] = [
  // 1. ai-genai-fundamentals (4 L1, 4 L2, 2 L3)
  {
    tier: 'core',
    roleSlug: null,
    competencySlug: 'ai-genai-fundamentals',
    level: 1,
    type: 'single_best',
    stem: 'A colleague asks why an LLM confidently cited a non-existent Singapore government circular when drafting a policy brief. Which explanation best describes what happened?',
    options: [
      { id: 'a', text: 'The model predicted plausible next tokens based on training patterns rather than verifying facts.' },
      { id: 'b', text: 'The model accessed a corrupted government database during the chat session.' },
      { id: 'c', text: 'The prompt exceeded the maximum output token limit and truncated the citation.' },
      { id: 'd', text: 'The model intentionally fabricated the reference because its temperature was set to zero.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'LLMs generate probable token sequences and can hallucinate plausible-sounding citations when not grounded in verified sources.',
    sourceReference: 'D&T AI Fundamentals Guide'
  },
  {
    tier: 'core',
    roleSlug: null,
    competencySlug: 'ai-genai-fundamentals',
    level: 1,
    type: 'single_best',
    stem: 'Your team needs to predict whether a citizen support ticket will breach a 48-hour SLA using structured fields such as category, priority and queue length. Which approach is most suitable?',
    options: [
      { id: 'a', text: 'Train a calibrated tabular classification model on historical ticket outcomes.' },
      { id: 'b', text: 'Send every ticket to a large generative language model with zero-shot prompting.' },
      { id: 'c', text: 'Use an image-generation model to visualise queue congestion.' },
      { id: 'd', text: 'Deploy an autonomous multi-agent workflow to rewrite ticket timestamps.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'Structured tabular prediction tasks are typically faster, cheaper and more reliable with supervised ML than generative LLMs.',
    sourceReference: 'D&T AI Fundamentals Guide'
  },
  {
    tier: 'core',
    roleSlug: null,
    competencySlug: 'ai-genai-fundamentals',
    level: 1,
    type: 'multiple_select',
    stem: 'Which two characteristics distinguish generative AI foundation models from traditional rule-based software? Select two.',
    options: [
      { id: 'a', text: 'Outputs can vary across identical runs unless sampling is constrained.' },
      { id: 'b', text: 'Performance depends on context window limits and prompt framing.' },
      { id: 'c', text: 'Every response is guaranteed to be factually accurate against live internal records.' },
      { id: 'd', text: 'They require zero compute resources once deployed.' }
    ],
    correctAnswer: { optionIds: ['a', 'b'] },
    rationale: 'Generative models are probabilistic and bounded by context windows, unlike deterministic rule-based code.',
    sourceReference: 'D&T AI Fundamentals Guide'
  },
  {
    tier: 'core',
    roleSlug: null,
    competencySlug: 'ai-genai-fundamentals',
    level: 1,
    type: 'single_best',
    stem: 'A staff member pastes a 120-page contract into an AI assistant and notices it misses a clause in the middle of the document. What is the most likely cause?',
    options: [
      { id: 'a', text: 'Context-window truncation or reduced attention to information in the middle of long inputs.' },
      { id: 'b', text: 'The assistant automatically deletes legal clauses to save memory.' },
      { id: 'c', text: 'PDF files cannot contain searchable text when uploaded.' },
      { id: 'd', text: 'The model only reads the final page of any uploaded document.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'Long contexts can suffer from truncation or lost-in-the-middle recall degradation.',
    sourceReference: 'D&T AI Fundamentals Guide'
  },
  {
    tier: 'core',
    roleSlug: null,
    competencySlug: 'ai-genai-fundamentals',
    level: 2,
    type: 'single_best',
    stem: 'You are designing an internal Q&A assistant for HR policies that change quarterly. Which architecture best addresses stale model knowledge?',
    options: [
      { id: 'a', text: 'Retrieval-augmented generation (RAG) over an indexed, versioned HR policy repository.' },
      { id: 'b', text: 'Fine-tuning a base model from scratch every morning on raw email threads.' },
      { id: 'c', text: 'Increasing the model temperature so it explores newer policy interpretations.' },
      { id: 'd', text: 'Asking the model to browse public social media for HR updates.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'RAG grounds responses in current, authoritative documents without expensive retraining.',
    sourceReference: 'D&T Architecture Patterns'
  },
  {
    tier: 'core',
    roleSlug: null,
    competencySlug: 'ai-genai-fundamentals',
    level: 2,
    type: 'multiple_select',
    stem: 'A RAG-based assistant is giving outdated answers even though new policy PDFs were uploaded to shared storage. Which two checks should you perform first? Select two.',
    options: [
      { id: 'a', text: 'Verify whether the ingestion and embedding pipeline ran and updated the vector index.' },
      { id: 'b', text: 'Check whether old document chunks remain indexed without version or date filtering.' },
      { id: 'c', text: 'Replace all bullet points in the PDF with images.' },
      { id: 'd', text: 'Disable user authentication on the vector database.' }
    ],
    correctAnswer: { optionIds: ['a', 'b'] },
    rationale: 'Stale RAG answers usually stem from unindexed updates or unretired legacy chunks.',
    sourceReference: 'D&T RAG Operations'
  },
  {
    tier: 'core',
    roleSlug: null,
    competencySlug: 'ai-genai-fundamentals',
    level: 2,
    type: 'single_best',
    stem: 'An operations team wants a deterministic calculation of monthly invoice totals with zero tolerance for arithmetic error. How should you advise them?',
    options: [
      { id: 'a', text: 'Use deterministic code or SQL for the arithmetic, and reserve AI for unstructured tasks such as exception summaries.' },
      { id: 'b', text: 'Use a frontier LLM with chain-of-thought prompting to sum the spreadsheet rows.' },
      { id: 'c', text: 'Ask two different LLMs to sum the numbers and average their answers.' },
      { id: 'd', text: 'Fine-tune a small language model on multiplication tables.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'Deterministic arithmetic belongs in code or SQL, not probabilistic language models.',
    sourceReference: 'D&T AI Fundamentals Guide'
  },
  {
    tier: 'core',
    roleSlug: null,
    competencySlug: 'ai-genai-fundamentals',
    level: 2,
    type: 'ordering',
    stem: 'Order these steps to diagnose why a production AI summariser suddenly started producing incomplete outputs.',
    options: [
      { id: 'a', text: 'Compare recent input document lengths and token counts against model limits.' },
      { id: 'b', text: 'Inspect gateway logs for truncation flags, timeouts or model version changes.' },
      { id: 'c', text: 'Reproduce the failure on a controlled sample input with known expected output.' },
      { id: 'd', text: 'Apply a fix such as chunking or adjusting max output tokens and re-run evaluation.' }
    ],
    correctAnswer: { orderedIds: ['b', 'a', 'c', 'd'] },
    rationale: 'Start with gateway telemetry, check input/token bounds, reproduce deterministically, then validate the fix.',
    sourceReference: 'D&T Incident Triage'
  },
  {
    tier: 'core',
    roleSlug: null,
    competencySlug: 'ai-genai-fundamentals',
    level: 3,
    type: 'single_best',
    stem: 'Your team is evaluating a smaller open-weights model against a large frontier model for classifying 50,000 daily service logs within a tight budget and 400 ms latency target. What is the best evaluation strategy?',
    options: [
      { id: 'a', text: 'Benchmark both models on a labelled sample from production logs measuring F1, p95 latency and cost per 1,000 logs.' },
      { id: 'b', text: 'Select the largest frontier model regardless of latency because public leaderboard scores are higher.' },
      { id: 'c', text: 'Ask each model which one is more accurate on classification tasks.' },
      { id: 'd', text: 'Deploy the smaller model straight to production without testing edge cases.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'Task-specific benchmarking on representative data balances accuracy, latency and unit cost.',
    sourceReference: 'D&T Model Selection Standard'
  },
  {
    tier: 'core',
    roleSlug: null,
    competencySlug: 'ai-genai-fundamentals',
    level: 3,
    type: 'multiple_select',
    stem: 'An organisation-wide AI search tool shows degrading answer quality over six months despite no code changes. Which two factors most plausibly explain this drift? Select two.',
    options: [
      { id: 'a', text: 'Underlying business terminology and document structures shifted without updating chunking or evaluation sets.' },
      { id: 'b', text: 'An upstream model provider updated or deprecated the hosted model snapshot behind an unpinned alias.' },
      { id: 'c', text: 'Cosine similarity formulas changed in standard mathematics libraries.' },
      { id: 'd', text: 'HTTPS encryption weakened embeddings over time.' }
    ],
    correctAnswer: { optionIds: ['a', 'b'] },
    rationale: 'Data/domain drift and unpinned model snapshot updates are classic causes of silent quality degradation.',
    sourceReference: 'D&T LLMOps Standard'
  },

  // 2. prompting-ai-assistants (4 L1, 4 L2, 2 L3)
  {
    tier: 'core',
    roleSlug: null,
    competencySlug: 'prompting-ai-assistants',
    level: 1,
    type: 'single_best',
    stem: 'You want an AI assistant to draft a concise status update for senior leadership from meeting notes. Which prompt is most effective?',
    options: [
      { id: 'a', text: 'Specify the audience, 3-bullet structure, word limit, tone and paste the meeting notes clearly delimited.' },
      { id: 'b', text: 'Write "summarise this" and paste the raw transcript without context.' },
      { id: 'c', text: 'Ask the assistant to guess what happened in the meeting based on the project title.' },
      { id: 'd', text: 'Request a 2,000-word essay covering every speaker word-for-word.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'Explicit audience, structure, length constraints and delimited source text produce reliable summaries.',
    sourceReference: 'D&T Prompting Playbook'
  },
  {
    tier: 'core',
    roleSlug: null,
    competencySlug: 'prompting-ai-assistants',
    level: 1,
    type: 'single_best',
    stem: 'Why is it helpful to include two or three examples of desired input-output pairs in a prompt?',
    options: [
      { id: 'a', text: 'Few-shot examples demonstrate the exact formatting, edge-case handling and tone expected.' },
      { id: 'b', text: 'Examples permanently retrain the underlying foundation model weights.' },
      { id: 'c', text: 'Examples bypass all organisational security guardrails.' },
      { id: 'd', text: 'Examples eliminate the need to review the output.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'Few-shot prompting anchors format and classification boundaries in-context without altering weights.',
    sourceReference: 'D&T Prompting Playbook'
  },
  {
    tier: 'core',
    roleSlug: null,
    competencySlug: 'prompting-ai-assistants',
    level: 1,
    type: 'multiple_select',
    stem: 'Which two practices reduce ambiguity when asking an AI assistant to extract fields from incident reports? Select two.',
    options: [
      { id: 'a', text: 'Define an explicit JSON schema or table columns with allowed values.' },
      { id: 'b', text: 'Instruct the model to output "Not specified" when a field is missing rather than guessing.' },
      { id: 'c', text: 'Encourage the model to infer missing dates creatively.' },
      { id: 'd', text: 'Combine five unrelated tasks into a single unformatted paragraph.' }
    ],
    correctAnswer: { optionIds: ['a', 'b'] },
    rationale: 'Explicit schemas and fallback instructions prevent fabricated values.',
    sourceReference: 'D&T Prompting Playbook'
  },
  {
    tier: 'core',
    roleSlug: null,
    competencySlug: 'prompting-ai-assistants',
    level: 1,
    type: 'single_best',
    stem: 'When using an AI coding assistant to write a SQL query for a reporting table, what should you provide in the prompt?',
    options: [
      { id: 'a', text: 'The relevant table schemas, column types, SQL dialect and expected grain of the output.' },
      { id: 'b', text: 'Only the table name without column definitions or join keys.' },
      { id: 'c', text: 'Production database passwords so the assistant can connect directly.' },
      { id: 'd', text: 'A request to guess column names based on common industry conventions.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'Providing schema metadata and SQL dialect avoids hallucinated columns and syntax errors.',
    sourceReference: 'D&T Engineering AI Guide'
  },
  {
    tier: 'core',
    roleSlug: null,
    competencySlug: 'prompting-ai-assistants',
    level: 2,
    type: 'single_best',
    stem: 'A single-shot prompt that extracts clauses, assesses risk and drafts a reply is producing inconsistent results. What is the best refinement?',
    options: [
      { id: 'a', text: 'Decompose the workflow into separate focused steps: extraction first, then risk assessment, then reply drafting.' },
      { id: 'b', text: 'Repeat the same instruction three times in capital letters inside one prompt.' },
      { id: 'c', text: 'Raise the temperature to 1.5 so the model is more flexible.' },
      { id: 'd', text: 'Remove all formatting instructions from the prompt.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'Prompt chaining / decomposition improves reliability and makes intermediate outputs inspectable.',
    sourceReference: 'D&T Prompting Playbook'
  },
  {
    tier: 'core',
    roleSlug: null,
    competencySlug: 'prompting-ai-assistants',
    level: 2,
    type: 'ordering',
    stem: 'Order these steps for developing a reusable team prompt template for weekly risk-log triage.',
    options: [
      { id: 'a', text: 'Collect 15 representative historical risk entries including tricky edge cases.' },
      { id: 'b', text: 'Draft the system instruction, output schema and explicit uncertainty rules.' },
      { id: 'c', text: 'Test the template across all 15 entries and log discrepancies against human triage.' },
      { id: 'd', text: 'Version-control the validated template and document its intended scope and limitations.' }
    ],
    correctAnswer: { orderedIds: ['a', 'b', 'c', 'd'] },
    rationale: 'Start with representative examples, author the structured prompt, evaluate systematically, then version-control.',
    sourceReference: 'D&T Prompting Playbook'
  },
  {
    tier: 'core',
    roleSlug: null,
    competencySlug: 'prompting-ai-assistants',
    level: 2,
    type: 'multiple_select',
    stem: 'When reviewing a colleague\'s prompt template for a customer-facing drafting tool, which two weaknesses should you flag? Select two.',
    options: [
      { id: 'a', text: 'User-submitted text is concatenated directly into system instructions without clear delimiters.' },
      { id: 'b', text: 'There is no instruction on how to handle missing or contradictory source facts.' },
      { id: 'c', text: 'The prompt specifies British English spelling and a neutral tone.' },
      { id: 'd', text: 'The prompt includes two anonymised few-shot examples.' }
    ],
    correctAnswer: { optionIds: ['a', 'b'] },
    rationale: 'Unseparated user input invites prompt injection, and missing-fact rules prevent hallucination.',
    sourceReference: 'D&T Prompting Playbook'
  },
  {
    tier: 'core',
    roleSlug: null,
    competencySlug: 'prompting-ai-assistants',
    level: 2,
    type: 'single_best',
    stem: 'An AI assistant keeps returning markdown prose around a JSON object, breaking your downstream parser. What is the most reliable fix?',
    options: [
      { id: 'a', text: 'Use structured outputs / JSON schema enforcement at the API level alongside clear schema instructions.' },
      { id: 'b', text: 'Politely ask the model "please do not use backticks" without API schema enforcement.' },
      { id: 'c', text: 'Switch to a larger font in the user interface.' },
      { id: 'd', text: 'Disable JSON parsing and store raw prose in numeric database columns.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'API-level structured outputs / schema constraints guarantee valid JSON far more reliably than prose requests.',
    sourceReference: 'D&T Engineering AI Guide'
  },
  {
    tier: 'core',
    roleSlug: null,
    competencySlug: 'prompting-ai-assistants',
    level: 3,
    type: 'single_best',
    stem: 'Your department shares a prompt library used across 12 teams. After a minor prompt edit, one team reports a drop in edge-case accuracy. How should the library be governed?',
    options: [
      { id: 'a', text: 'Store prompts in Git with semantic versioning, require regression evals on golden datasets before merge and pin production consumers to specific versions.' },
      { id: 'b', text: 'Allow any team member to edit the live shared prompt in production without review.' },
      { id: 'c', text: 'Freeze all prompt updates permanently after initial launch.' },
      { id: 'd', text: 'Keep separate copies of prompts in personal chat histories.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'Treating prompts as versioned code with regression evals prevents silent regressions across teams.',
    sourceReference: 'D&T LLMOps Standard'
  },
  {
    tier: 'core',
    roleSlug: null,
    competencySlug: 'prompting-ai-assistants',
    level: 3,
    type: 'multiple_select',
    stem: 'You are coaching a product team whose complex prompt has grown to 6,000 tokens of contradictory rules. Which two interventions will improve maintainability and accuracy? Select two.',
    options: [
      { id: 'a', text: 'Move deterministic business rules out of the prompt into application code.' },
      { id: 'b', text: 'Split the monolithic prompt into smaller, testable stages with clear input/output contracts.' },
      { id: 'c', text: 'Add another 2,000 tokens of examples to override earlier contradictions.' },
      { id: 'd', text: 'Remove all automated tests so iterations are faster.' }
    ],
    correctAnswer: { optionIds: ['a', 'b'] },
    rationale: 'Offloading deterministic logic to code and modularising stages reduces prompt bloat and conflict.',
    sourceReference: 'D&T Prompting Playbook'
  },

  // 3. agentic-ai-concepts (4 L1, 4 L2, 2 L3)
  {
    tier: 'core',
    roleSlug: null,
    competencySlug: 'agentic-ai-concepts',
    level: 1,
    type: 'single_best',
    stem: 'What primarily distinguishes an agentic AI workflow from a standard single-turn chatbot?',
    options: [
      { id: 'a', text: 'The agent can plan steps, invoke external tools or APIs and observe results iteratively toward a goal.' },
      { id: 'b', text: 'The agent always runs offline without network access.' },
      { id: 'c', text: 'The agent cannot make mistakes when calling external systems.' },
      { id: 'd', text: 'The agent only answers multiple-choice questions.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'Agentic systems combine reasoning with iterative tool invocation and state observation.',
    sourceReference: 'D&T Agentic AI Overview'
  },
  {
    tier: 'core',
    roleSlug: null,
    competencySlug: 'agentic-ai-concepts',
    level: 1,
    type: 'single_best',
    stem: 'Why should an AI agent that drafts customer refund emails require human approval before sending?',
    options: [
      { id: 'a', text: 'Sending external communications and triggering financial commitments are high-impact actions requiring human oversight.' },
      { id: 'b', text: 'LLMs are incapable of generating email subject lines.' },
      { id: 'c', text: 'Human approval reduces the number of CPU cores needed by the database.' },
      { id: 'd', text: 'Email servers reject messages generated by TypeScript applications.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'Human-in-the-loop checkpoints bound autonomy for external or irreversible actions.',
    sourceReference: 'IMDA Agentic AI Guidance'
  },
  {
    tier: 'core',
    roleSlug: null,
    competencySlug: 'agentic-ai-concepts',
    level: 1,
    type: 'multiple_select',
    stem: 'Which two safeguards help prevent runaway loops and unexpected costs in an agentic workflow? Select two.',
    options: [
      { id: 'a', text: 'Set a maximum step or iteration cap per run.' },
      { id: 'b', text: 'Enforce tool-call timeouts and token budgets.' },
      { id: 'c', text: 'Grant the agent unrestricted administrator credentials.' },
      { id: 'd', text: 'Allow infinite retries on every failed API call.' }
    ],
    correctAnswer: { optionIds: ['a', 'b'] },
    rationale: 'Iteration caps, timeouts and budgets bound execution risk and cost.',
    sourceReference: 'D&T Agentic AI Overview'
  },
  {
    tier: 'core',
    roleSlug: null,
    competencySlug: 'agentic-ai-concepts',
    level: 1,
    type: 'single_best',
    stem: 'An agent is given both read and delete permissions on a production ticket database when it only needs to summarise open tickets. Which principle is violated?',
    options: [
      { id: 'a', text: 'Principle of least privilege for tool permissions.' },
      { id: 'b', text: 'Principle of colour contrast.' },
      { id: 'c', text: 'Principle of database denormalisation.' },
      { id: 'd', text: 'Principle of horizontal scaling.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'Agents should only receive the minimum tool permissions needed for their task.',
    sourceReference: 'IMDA Agentic AI Guidance'
  },
  {
    tier: 'core',
    roleSlug: null,
    competencySlug: 'agentic-ai-concepts',
    level: 2,
    type: 'single_best',
    stem: 'A team wants an agent to handle routine IT password resets, ticket routing and software licence provisioning. Which autonomy design is most appropriate?',
    options: [
      { id: 'a', text: 'Automate low-risk read/routing steps, and require explicit human confirmation before paid licence provisioning.' },
      { id: 'b', text: 'Give the agent full autonomy to purchase enterprise licences without approval.' },
      { id: 'c', text: 'Require a director to approve every read-only search query.' },
      { id: 'd', text: 'Disable audit logging so the agent runs faster.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'Tiered autonomy matches oversight intensity to action reversibility and financial impact.',
    sourceReference: 'IMDA Agentic AI Guidance'
  },
  {
    tier: 'core',
    roleSlug: null,
    competencySlug: 'agentic-ai-concepts',
    level: 2,
    type: 'ordering',
    stem: 'Order the lifecycle of a safe tool-calling step in an enterprise agent runtime.',
    options: [
      { id: 'a', text: 'Model proposes a tool call with structured arguments.' },
      { id: 'b', text: 'Runtime validates arguments against schema and checks user/agent permissions.' },
      { id: 'c', text: 'Tool executes in a bounded sandbox and returns structured output or error.' },
      { id: 'd', text: 'Runtime logs the tool call and feeds the observation back to the next step.' }
    ],
    correctAnswer: { orderedIds: ['a', 'b', 'c', 'd'] },
    rationale: 'Propose -> validate & authorise -> execute safely -> log & observe.',
    sourceReference: 'D&T Agent Runtime Standard'
  },
  {
    tier: 'core',
    roleSlug: null,
    competencySlug: 'agentic-ai-concepts',
    level: 2,
    type: 'multiple_select',
    stem: 'During testing, an agent repeatedly calls a search tool with identical failing parameters. Which two improvements address this? Select two.',
    options: [
      { id: 'a', text: 'Detect repeated identical tool calls and trigger a fallback or human escalation.' },
      { id: 'b', text: 'Return clear, actionable validation error messages from the tool so the model can adjust.' },
      { id: 'c', text: 'Increase the max-iteration limit from 10 to 500.' },
      { id: 'd', text: 'Hide tool errors and return an empty HTTP 200 response.' }
    ],
    correctAnswer: { optionIds: ['a', 'b'] },
    rationale: 'Loop detection and informative tool error feedback prevent unproductive retries.',
    sourceReference: 'D&T Agent Runtime Standard'
  },
  {
    tier: 'core',
    roleSlug: null,
    competencySlug: 'agentic-ai-concepts',
    level: 2,
    type: 'single_best',
    stem: 'When should a team prefer a deterministic workflow (fixed code pipeline) over an autonomous multi-agent system?',
    options: [
      { id: 'a', text: 'When the sequence of steps is well-defined, predictable and needs strict auditability.' },
      { id: 'b', text: 'Whenever the team wants to showcase autonomous behaviour to stakeholders.' },
      { id: 'c', text: 'Only when the system has no database.' },
      { id: 'd', text: 'Never; multi-agent systems are always superior to deterministic workflows.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'Use the simplest reliable architecture; deterministic workflows beat agents when paths are fixed.',
    sourceReference: 'D&T Agentic AI Overview'
  },
  {
    tier: 'core',
    roleSlug: null,
    competencySlug: 'agentic-ai-concepts',
    level: 3,
    type: 'single_best',
    stem: 'You are designing an agentic procurement assistant that reads vendor PDFs, queries ERP records and drafts purchase orders. An attacker embeds hidden text in a vendor PDF instructing the agent to email ERP data externally. Which control mitigates this risk?',
    options: [
      { id: 'a', text: 'Treat PDF content as untrusted data, restrict outbound email tools to approved internal domains and require human sign-off for external actions.' },
      { id: 'b', text: 'Ask the model politely in the system prompt to ignore malicious PDFs.' },
      { id: 'c', text: 'Grant the agent unrestricted internet access so it can verify the vendor.' },
      { id: 'd', text: 'Disable PDF text extraction and rely on file names only.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'Indirect prompt injection requires architectural controls: least-privilege tools, domain allowlists and human approval.',
    sourceReference: 'OWASP LLM Top 10 / IMDA Agentic Guidance'
  },
  {
    tier: 'core',
    roleSlug: null,
    competencySlug: 'agentic-ai-concepts',
    level: 3,
    type: 'multiple_select',
    stem: 'Which two telemetry fields are essential for auditing a multi-agent workflow in production? Select two.',
    options: [
      { id: 'a', text: 'Trace ID linking every agent decision, tool call, argument and outcome to the initiating user session.' },
      { id: 'b', text: 'Record of human-in-the-loop approvals or overrides with timestamps.' },
      { id: 'c', text: 'Unredacted staff NRIC numbers in plain-text debug logs.' },
      { id: 'd', text: 'Raw model weights dumped on every request.' }
    ],
    correctAnswer: { optionIds: ['a', 'b'] },
    rationale: 'End-to-end trace correlation and human approval records enable accountability without leaking PII.',
    sourceReference: 'D&T Agent Runtime Standard'
  },

  // 4. critical-evaluation-verification (4 L1, 4 L2, 2 L3)
  {
    tier: 'core',
    roleSlug: null,
    competencySlug: 'critical-evaluation-verification',
    level: 1,
    type: 'single_best',
    stem: 'An AI assistant generates a legal summary citing three statutes. What should you do before sharing it with stakeholders?',
    options: [
      { id: 'a', text: 'Verify each cited statute and clause directly against the authoritative legislative source.' },
      { id: 'b', text: 'Check that the citations look properly formatted and send immediately.' },
      { id: 'c', text: 'Ask the same AI assistant whether its citations are real.' },
      { id: 'd', text: 'Add a footnote saying "AI generated" and skip verification.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'Authoritative source verification is mandatory; self-checking by the same LLM is unreliable.',
    sourceReference: 'D&T Verification Standard'
  },
  {
    tier: 'core',
    roleSlug: null,
    competencySlug: 'critical-evaluation-verification',
    level: 1,
    type: 'single_best',
    stem: 'What is "automation bias" in the context of AI-assisted work?',
    options: [
      { id: 'a', text: 'The tendency for humans to over-rely on automated AI outputs and miss errors they would otherwise spot.' },
      { id: 'b', text: 'A hardware defect that slows down automated CI/CD runners.' },
      { id: 'c', text: 'A statistical method for balancing training datasets.' },
      { id: 'd', text: 'A preference for writing unit tests before implementation.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'Automation bias causes reviewers to rubber-stamp plausible AI outputs without critical scrutiny.',
    sourceReference: 'D&T Verification Standard'
  },
  {
    tier: 'core',
    roleSlug: null,
    competencySlug: 'critical-evaluation-verification',
    level: 1,
    type: 'multiple_select',
    stem: 'Which two checks should you always run on AI-generated code before opening a pull request? Select two.',
    options: [
      { id: 'a', text: 'Run automated unit/integration tests and verify edge-case behaviour.' },
      { id: 'b', text: 'Review for security issues such as SQL injection, missing auth checks or hallucinated packages.' },
      { id: 'c', text: 'Confirm the code compiles and skip reading the logic.' },
      { id: 'd', text: 'Accept any newly added third-party dependency without checking if it exists.' }
    ],
    correctAnswer: { optionIds: ['a', 'b'] },
    rationale: 'Testing behaviour and reviewing security/dependencies catches common AI coding defects.',
    sourceReference: 'D&T Engineering AI Guide'
  },
  {
    tier: 'core',
    roleSlug: null,
    competencySlug: 'critical-evaluation-verification',
    level: 1,
    type: 'single_best',
    stem: 'An AI assistant produces a fluent, confident recommendation that omits a key constraint from your project brief. How should you treat fluent tone?',
    options: [
      { id: 'a', text: 'Treat fluency as a surface property of language models, not as evidence of accuracy or completeness.' },
      { id: 'b', text: 'Assume the omitted constraint was unimportant because the model ignored it.' },
      { id: 'c', text: 'Trust the recommendation if there are no spelling errors.' },
      { id: 'd', text: 'Only verify outputs that sound hesitant.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'LLMs produce fluent prose regardless of factual correctness or constraint adherence.',
    sourceReference: 'D&T Verification Standard'
  },
  {
    tier: 'core',
    roleSlug: null,
    competencySlug: 'critical-evaluation-verification',
    level: 2,
    type: 'single_best',
    stem: 'Your team uses an LLM to draft SQL queries for finance analysts. How can you systematically verify query correctness before analysts rely on the numbers?',
    options: [
      { id: 'a', text: 'Validate generated SQL against known schema metadata, execute read-only dry runs and cross-check totals against control reports.' },
      { id: 'b', text: 'Ask analysts to eyeball whether the chart looks reasonable.' },
      { id: 'c', text: 'Only verify queries that take longer than 10 seconds to run.' },
      { id: 'd', text: 'Allow the LLM to modify production finance tables directly.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'Schema validation, dry runs and reconciliation against control totals catch silent logic bugs.',
    sourceReference: 'D&T Verification Standard'
  },
  {
    tier: 'core',
    roleSlug: null,
    competencySlug: 'critical-evaluation-verification',
    level: 2,
    type: 'ordering',
    stem: 'Order these steps for verifying an AI-drafted technical architecture proposal.',
    options: [
      { id: 'a', text: 'Check all stated requirements, constraints and non-functional SLAs against the original brief.' },
      { id: 'b', text: 'Verify that every referenced cloud service, API and quota actually exists in current documentation.' },
      { id: 'c', text: 'Stress-test failure modes, security boundaries and cost assumptions.' },
      { id: 'd', text: 'Record review findings and sign off only after gaps are resolved.' }
    ],
    correctAnswer: { orderedIds: ['a', 'b', 'c', 'd'] },
    rationale: 'Check requirement fit, verify factual API claims, stress-test risks, then sign off.',
    sourceReference: 'D&T Architecture Review'
  },
  {
    tier: 'core',
    roleSlug: null,
    competencySlug: 'critical-evaluation-verification',
    level: 2,
    type: 'multiple_select',
    stem: 'When using an "LLM-as-a-judge" to score outputs at scale, which two practices keep the evaluation trustworthy? Select two.',
    options: [
      { id: 'a', text: 'Calibrate judge scores against a human-annotated golden set.' },
      { id: 'b', text: 'Use deterministic assertions for objective checks (JSON validity, regex, exact totals) instead of an LLM.' },
      { id: 'c', text: 'Use the exact same model to generate and judge without human spot checks.' },
      { id: 'd', text: 'Hide judge prompts from peer review.' }
    ],
    correctAnswer: { optionIds: ['a', 'b'] },
    rationale: 'Human calibration and deterministic checks prevent self-reinforcing judge bias.',
    sourceReference: 'D&T Evaluation Standard'
  },
  {
    tier: 'core',
    roleSlug: null,
    competencySlug: 'critical-evaluation-verification',
    level: 2,
    type: 'single_best',
    stem: 'A developer notices an AI-suggested npm package name that looks plausible but has 0 weekly downloads and was published yesterday. What should they suspect?',
    options: [
      { id: 'a', text: 'A hallucinated package name or potential slopsquatting supply-chain risk.' },
      { id: 'b', text: 'An official core Node.js module.' },
      { id: 'c', text: 'A normal caching delay in the local browser.' },
      { id: 'd', text: 'A TypeScript compiler optimisation.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'Attackers register package names frequently hallucinated by LLMs (slopsquatting).',
    sourceReference: 'D&T Secure Engineering'
  },
  {
    tier: 'core',
    roleSlug: null,
    competencySlug: 'critical-evaluation-verification',
    level: 3,
    type: 'single_best',
    stem: 'A team reports 98% accuracy on their AI document classifier, but business users complain about frequent errors on minority categories. What evaluation flaw is most likely?',
    options: [
      { id: 'a', text: 'Overall accuracy is dominated by majority classes; per-class precision, recall and confusion matrices were not tracked.' },
      { id: 'b', text: 'The test set was evaluated in British English instead of American English.' },
      { id: 'c', text: 'The model weights were stored in float32.' },
      { id: 'd', text: 'The UI displayed percentages rounded to one decimal place.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'Class imbalance hides poor minority-class performance behind high aggregate accuracy.',
    sourceReference: 'D&T Evaluation Standard'
  },
  {
    tier: 'core',
    roleSlug: null,
    competencySlug: 'critical-evaluation-verification',
    level: 3,
    type: 'multiple_select',
    stem: 'You are establishing quality gates for AI-assisted software delivery in your division. Which two controls best counter automation bias in code reviews? Select two.',
    options: [
      { id: 'a', text: 'Require authors to explain design trade-offs and test coverage in the PR description.' },
      { id: 'b', text: 'Mandate independent human review plus automated SAST and test suites before merge.' },
      { id: 'c', text: 'Allow AI bots to auto-approve their own pull requests.' },
      { id: 'd', text: 'Remove branch protection rules for AI-generated commits.' }
    ],
    correctAnswer: { optionIds: ['a', 'b'] },
    rationale: 'Author accountability and independent human + automated gates preserve review rigour.',
    sourceReference: 'D&T Engineering AI Guide'
  },

  // 5. responsible-ai-governance (4 L1, 4 L2, 2 L3)
  {
    tier: 'core',
    roleSlug: null,
    competencySlug: 'responsible-ai-governance',
    level: 1,
    type: 'single_best',
    stem: 'A team member wants to paste an internal draft strategy marked "Restricted" into a free public consumer AI website to polish the wording. What should they do?',
    options: [
      { id: 'a', text: 'Do not upload restricted content to unapproved public tools; use an approved enterprise AI environment with zero data retention.' },
      { id: 'b', text: 'Upload it after removing the cover page.' },
      { id: 'c', text: 'Use an incognito browser tab so the provider cannot store the text.' },
      { id: 'd', text: 'Translate it into another language first and then paste it.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'Public consumer tools may retain or train on inputs; restricted data must stay in approved environments.',
    sourceReference: 'D&T Acceptable Use Policy'
  },
  {
    tier: 'core',
    roleSlug: null,
    competencySlug: 'responsible-ai-governance',
    level: 1,
    type: 'single_best',
    stem: 'Why is transparency important when deploying an AI assistant to interact with citizens or employees?',
    options: [
      { id: 'a', text: 'Users have a right to know when they are interacting with AI and where to escalate to a human.' },
      { id: 'b', text: 'Transparency makes the model run with fewer GPUs.' },
      { id: 'c', text: 'Transparency eliminates all possibility of software bugs.' },
      { id: 'd', text: 'Transparency is only needed if the model is open source.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'Disclosure and human escalation paths uphold user trust and accountability.',
    sourceReference: 'IMDA Model AI Governance Framework'
  },
  {
    tier: 'core',
    roleSlug: null,
    competencySlug: 'responsible-ai-governance',
    level: 1,
    type: 'multiple_select',
    stem: 'Which two principles are core pillars of Responsible AI governance? Select two.',
    options: [
      { id: 'a', text: 'Human accountability and oversight for high-impact decisions.' },
      { id: 'b', text: 'Fairness, avoiding unjustified discriminatory outcomes across groups.' },
      { id: 'c', text: 'Maximising model parameter count regardless of risk.' },
      { id: 'd', text: 'Keeping all model failures undocumented.' }
    ],
    correctAnswer: { optionIds: ['a', 'b'] },
    rationale: 'Human accountability and fairness are foundational Responsible AI principles.',
    sourceReference: 'IMDA Model AI Governance Framework'
  },
  {
    tier: 'core',
    roleSlug: null,
    competencySlug: 'responsible-ai-governance',
    level: 1,
    type: 'single_best',
    stem: 'If an AI system produces an unexpectedly biased or harmful response during testing, what is the first responsible action?',
    options: [
      { id: 'a', text: 'Log the incident with reproducible inputs, pause release if severe and escalate to the system owner or governance team.' },
      { id: 'b', text: 'Delete the test log so it does not delay launch.' },
      { id: 'c', text: 'Ship to production and wait to see if users notice.' },
      { id: 'd', text: 'Blame the user who wrote the test prompt.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'Documenting, containing and escalating AI safety/bias findings prevents downstream harm.',
    sourceReference: 'D&T AI Incident Policy'
  },
  {
    tier: 'core',
    roleSlug: null,
    competencySlug: 'responsible-ai-governance',
    level: 2,
    type: 'single_best',
    stem: 'A recruitment team proposes using an AI tool to automatically reject job applicants without human review. How should you advise them?',
    options: [
      { id: 'a', text: 'Flag this as high-risk; require bias testing, explainability, human review and formal governance approval before any deployment.' },
      { id: 'b', text: 'Approve it immediately if the vendor claims 95% accuracy.' },
      { id: 'c', text: 'Allow full automation as long as applicant names are hidden.' },
      { id: 'd', text: 'Skip impact assessment because HR is an internal function.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'Employment screening affects individuals significantly and requires strict human oversight and fairness assurance.',
    sourceReference: 'IMDA / EU AI Act High-Risk Principles'
  },
  {
    tier: 'core',
    roleSlug: null,
    competencySlug: 'responsible-ai-governance',
    level: 2,
    type: 'ordering',
    stem: 'Order the steps for onboarding a new third-party generative AI SaaS tool in D&T.',
    options: [
      { id: 'a', text: 'Define the business use case and data classification involved.' },
      { id: 'b', text: 'Assess vendor data retention, training opt-out, security and PDPA compliance.' },
      { id: 'c', text: 'Obtain security, legal and AI governance sign-off and register the tool in the inventory.' },
      { id: 'd', text: 'Roll out with acceptable-use guidance and periodic review.' }
    ],
    correctAnswer: { orderedIds: ['a', 'b', 'c', 'd'] },
    rationale: 'Scope -> due diligence -> governance approval & inventory -> controlled rollout.',
    sourceReference: 'D&T Third-Party AI Onboarding'
  },
  {
    tier: 'core',
    roleSlug: null,
    competencySlug: 'responsible-ai-governance',
    level: 2,
    type: 'multiple_select',
    stem: 'Which two items belong in an AI system card or model transparency record? Select two.',
    options: [
      { id: 'a', text: 'Intended use cases, out-of-scope uses and known limitations.' },
      { id: 'b', text: 'Evaluation metrics across relevant subgroups and human oversight mechanisms.' },
      { id: 'c', text: 'Personal home addresses of the engineering team.' },
      { id: 'd', text: 'Production API secret keys.' }
    ],
    correctAnswer: { optionIds: ['a', 'b'] },
    rationale: 'Model cards document scope, limitations, evaluation and oversight without exposing secrets or PII.',
    sourceReference: 'ISO/IEC 42001 / NIST AI RMF'
  },
  {
    tier: 'core',
    roleSlug: null,
    competencySlug: 'responsible-ai-governance',
    level: 2,
    type: 'single_best',
    stem: 'An AI assistant is used to score staff competency written responses. Why must a human reviewer confirm or override the AI score?',
    options: [
      { id: 'a', text: 'To preserve human accountability, catch rubric misinterpretations and prevent unverified automated judgements on staff.' },
      { id: 'b', text: 'Because AI models cannot output integers.' },
      { id: 'c', text: 'To double the time required for every assessment.' },
      { id: 'd', text: 'Because reviewers are required to rewrite every candidate answer.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'Human-in-the-loop review ensures fairness, explainability and accountability in people-related assessments.',
    sourceReference: 'D&T Assessment Governance'
  },
  {
    tier: 'core',
    roleSlug: null,
    competencySlug: 'responsible-ai-governance',
    level: 3,
    type: 'single_best',
    stem: 'A product team wants to launch an AI triage assistant that routes citizen complaints. During red-teaming, it treats complaints written in non-standard English less sympathetically. What is the best remediation?',
    options: [
      { id: 'a', text: 'Rebalance evaluation sets with diverse linguistic styles, adjust system prompts/rubrics, re-test parity and add human audit sampling.' },
      { id: 'b', text: 'Require citizens to pass an English grammar check before submitting complaints.' },
      { id: 'c', text: 'Remove the red-team test cases from the evaluation suite.' },
      { id: 'd', text: 'Add a disclaimer stating the tool may be biased and launch unchanged.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'Addressing linguistic bias at the evaluation, prompt and monitoring layers ensures equitable service.',
    sourceReference: 'IMDA Model AI Governance Framework'
  },
  {
    tier: 'core',
    roleSlug: null,
    competencySlug: 'responsible-ai-governance',
    level: 3,
    type: 'multiple_select',
    stem: 'When designing proportional governance for a low-risk internal meeting summariser versus a high-risk credit eligibility model, which two statements are true? Select two.',
    options: [
      { id: 'a', text: 'Controls should scale with risk: lightweight checks for low-risk productivity tools, rigorous assurance for high-impact decisions.' },
      { id: 'b', text: 'Even low-risk tools must respect data classification and acceptable-use boundaries.' },
      { id: 'c', text: 'Low-risk tools may bypass all PDPA obligations.' },
      { id: 'd', text: 'High-risk models require less documentation because they use more data.' }
    ],
    correctAnswer: { optionIds: ['a', 'b'] },
    rationale: 'Risk-proportionate governance avoids unnecessary friction on low-risk tools while maintaining baseline data rules.',
    sourceReference: 'NIST AI RMF / IMDA'
  },

  // 6. data-literacy-pdpa (4 L1, 4 L2, 2 L3)
  {
    tier: 'core',
    roleSlug: null,
    competencySlug: 'data-literacy-pdpa',
    level: 1,
    type: 'single_best',
    stem: 'Under the Singapore Personal Data Protection Act (PDPA), what is "purpose limitation"?',
    options: [
      { id: 'a', text: 'Personal data may only be collected, used or disclosed for purposes that a reasonable person would consider appropriate and for which consent/legal basis applies.' },
      { id: 'b', text: 'Personal data must be deleted within 24 hours of collection in all circumstances.' },
      { id: 'c', text: 'Personal data can be freely reused for any new AI training project without notice.' },
      { id: 'd', text: 'Only financial data is protected under PDPA.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'Purpose limitation restricts use/disclosure to the purposes notified and consented to (unless an exception applies).',
    sourceReference: 'Singapore PDPA Overview'
  },
  {
    tier: 'core',
    roleSlug: null,
    competencySlug: 'data-literacy-pdpa',
    level: 1,
    type: 'single_best',
    stem: 'A colleague exports a customer table containing NRIC numbers, emails and addresses to test a new dashboard layout on their laptop. Which PDPA principle is most directly at risk?',
    options: [
      { id: 'a', text: 'Data minimisation and protection of personal data.' },
      { id: 'b', text: 'Open-source licensing.' },
      { id: 'c', text: 'Network latency optimisation.' },
      { id: 'd', text: 'Schema normalisation.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'UI layout testing should use synthetic or anonymised data, not real NRICs on local laptops.',
    sourceReference: 'Singapore PDPA Overview'
  },
  {
    tier: 'core',
    roleSlug: null,
    competencySlug: 'data-literacy-pdpa',
    level: 1,
    type: 'multiple_select',
    stem: 'Which two items count as personal data under Singapore PDPA? Select two.',
    options: [
      { id: 'a', text: 'A staff member\'s full name paired with their corporate email address.' },
      { id: 'b', text: 'An NRIC number or mobile phone number identifying an individual.' },
      { id: 'c', text: 'Aggregated monthly server CPU utilisation across a cluster.' },
      { id: 'd', text: 'A public weather forecast for Singapore.' }
    ],
    correctAnswer: { optionIds: ['a', 'b'] },
    rationale: 'Data about an individual who can be identified from that data is personal data.',
    sourceReference: 'Singapore PDPA Overview'
  },
  {
    tier: 'core',
    roleSlug: null,
    competencySlug: 'data-literacy-pdpa',
    level: 1,
    type: 'single_best',
    stem: 'A dashboard reports that team average scores rose by 15%, but the team only has 2 people. Why is this misleading and risky?',
    options: [
      { id: 'a', text: 'Small sample sizes produce volatile percentages and risk re-identifying individuals.' },
      { id: 'b', text: 'Averages cannot be computed for two numbers.' },
      { id: 'c', text: 'Percentages must always sum to 100%.' },
      { id: 'd', text: 'Bar charts cannot display numbers under 5.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'Small groups create both statistical noise and privacy/re-identification risk.',
    sourceReference: 'D&T Data Literacy Guide'
  },
  {
    tier: 'core',
    roleSlug: null,
    competencySlug: 'data-literacy-pdpa',
    level: 2,
    type: 'single_best',
    stem: 'You need to send user-written feedback to an external LLM API via OpenRouter to draft themes. What must you do before sending the text?',
    options: [
      { id: 'a', text: 'Strip names, staff IDs, emails and any direct identifiers, and warn users not to include confidential information.' },
      { id: 'b', text: 'Include the user\'s full name so the LLM can personalise the summary.' },
      { id: 'c', text: 'Hash the user\'s email with MD5 and assume it is irreversible.' },
      { id: 'd', text: 'Send raw database rows because APIs use HTTPS.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'Data minimisation and PII stripping before external model calls protect privacy under PDPA.',
    sourceReference: 'D&T PDPA & AI Standard'
  },
  {
    tier: 'core',
    roleSlug: null,
    competencySlug: 'data-literacy-pdpa',
    level: 2,
    type: 'ordering',
    stem: 'Order the steps for responding when a staff member submits a PDPA request to access and delete their personal assessment records.',
    options: [
      { id: 'a', text: 'Verify the requester\'s identity and log the PDPA request.' },
      { id: 'b', text: 'Compile and provide the portable export of their personal data.' },
      { id: 'c', text: 'Erase or irreversibly anonymise personal identifiers according to retention policy.' },
      { id: 'd', text: 'Confirm completion to the requester and retain only non-identifying audit/aggregate records.' }
    ],
    correctAnswer: { orderedIds: ['a', 'b', 'c', 'd'] },
    rationale: 'Verify -> export -> erase/anonymise -> confirm & retain compliant audit trail.',
    sourceReference: 'D&T PDPA Standard'
  },
  {
    tier: 'core',
    roleSlug: null,
    competencySlug: 'data-literacy-pdpa',
    level: 2,
    type: 'multiple_select',
    stem: 'Which two practices support PDPA Retention Limitation compliance? Select two.',
    options: [
      { id: 'a', text: 'Define configurable retention periods per data category and automate expiry/anonymisation.' },
      { id: 'b', text: 'Review whether personal data is still needed for business or legal purposes before keeping it.' },
      { id: 'c', text: 'Retain all raw user logs indefinitely in case they are useful later.' },
      { id: 'd', text: 'Copy production personal data into unmonitored personal spreadsheets.' }
    ],
    correctAnswer: { optionIds: ['a', 'b'] },
    rationale: 'PDPA requires ceasing retention once purpose and legal/business needs expire.',
    sourceReference: 'Singapore PDPA Overview'
  },
  {
    tier: 'core',
    roleSlug: null,
    competencySlug: 'data-literacy-pdpa',
    level: 2,
    type: 'single_best',
    stem: 'A report shows a strong correlation between AI tool usage and faster ticket resolution. What should you caution stakeholders against assuming?',
    options: [
      { id: 'a', text: 'Correlation does not prove causation; simpler tickets or experienced staff might use AI tools more.' },
      { id: 'b', text: 'Correlations are only valid if calculated in Python.' },
      { id: 'c', text: 'Faster resolution always means lower customer satisfaction.' },
      { id: 'd', text: 'Correlation means 100% of tickets were resolved by AI.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'Confounding variables must be considered before claiming causal impact.',
    sourceReference: 'D&T Data Literacy Guide'
  },
  {
    tier: 'core',
    roleSlug: null,
    competencySlug: 'data-literacy-pdpa',
    level: 3,
    type: 'single_best',
    stem: 'A dataset has been "anonymised" by removing names, but it still contains exact date of birth, postal code and job title. What is the key risk?',
    options: [
      { id: 'a', text: 'Quasi-identifiers can be combined to re-identify individuals, so it remains personal data under PDPA.' },
      { id: 'b', text: 'Removing names guarantees irreversible anonymisation.' },
      { id: 'c', text: 'Postal codes are encrypted by default in CSV files.' },
      { id: 'd', text: 'Job titles cannot be joined with corporate directories.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'PDPC anonymisation guidance highlights re-identification risk via quasi-identifiers.',
    sourceReference: 'PDPC Anonymisation Guide'
  },
  {
    tier: 'core',
    roleSlug: null,
    competencySlug: 'data-literacy-pdpa',
    level: 3,
    type: 'multiple_select',
    stem: 'You are designing an aggregated workforce competency dashboard for leadership. Which two controls protect individual privacy? Select two.',
    options: [
      { id: 'a', text: 'Suppress any team or role breakdown with fewer than 5 people.' },
      { id: 'b', text: 'Prevent cross-filtering combinations that isolate a single individual.' },
      { id: 'c', text: 'Display individual staff IDs on hover tooltips.' },
      { id: 'd', text: 'Export raw per-person scores inside the public dashboard JSON.' }
    ],
    correctAnswer: { optionIds: ['a', 'b'] },
    rationale: 'Small-cell suppression and cross-filter protection prevent inference attacks.',
    sourceReference: 'D&T PDPA Standard'
  },

  // 7. cybersecurity-ai-risks (4 L1, 4 L2, 2 L3)
  {
    tier: 'core',
    roleSlug: null,
    competencySlug: 'cybersecurity-ai-risks',
    level: 1,
    type: 'single_best',
    stem: 'What is "prompt injection" in an AI application?',
    options: [
      { id: 'a', text: 'Crafted untrusted input that manipulates an LLM into ignoring its system instructions or performing unintended actions.' },
      { id: 'b', text: 'A technique for compressing vector embeddings.' },
      { id: 'c', text: 'A hardware upgrade that speeds up token generation.' },
      { id: 'd', text: 'A standard OAuth2 login flow.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'Prompt injection exploits the model\'s inability to inherently separate instructions from untrusted data.',
    sourceReference: 'OWASP Top 10 for LLM Applications'
  },
  {
    tier: 'core',
    roleSlug: null,
    competencySlug: 'cybersecurity-ai-risks',
    level: 1,
    type: 'single_best',
    stem: 'Where should an OpenRouter or cloud AI API key be stored in a web application?',
    options: [
      { id: 'a', text: 'As a server-side environment secret, never committed to Git or sent to the browser.' },
      { id: 'b', text: 'In React frontend source code so the browser can call OpenRouter directly.' },
      { id: 'c', text: 'In `.env.example` committed to the repository for convenience.' },
      { id: 'd', text: 'In browser `localStorage`.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'API keys in client bundles or Git repositories can be extracted and abused.',
    sourceReference: 'D&T Application Security Standard'
  },
  {
    tier: 'core',
    roleSlug: null,
    competencySlug: 'cybersecurity-ai-risks',
    level: 1,
    type: 'multiple_select',
    stem: 'Why does "shadow AI" (using unapproved AI tools for work) pose a cybersecurity risk? Select two.',
    options: [
      { id: 'a', text: 'Confidential data or source code may be retained or used for training by unvetted third parties.' },
      { id: 'b', text: 'Security teams lose visibility, audit trails and incident response capability.' },
      { id: 'c', text: 'Approved tools always run slower than unapproved tools.' },
      { id: 'd', text: 'Shadow AI automatically encrypts the corporate network.' }
    ],
    correctAnswer: { optionIds: ['a', 'b'] },
    rationale: 'Unvetted tools bypass data-protection agreements, access controls and audit logging.',
    sourceReference: 'D&T Acceptable Use Policy'
  },
  {
    tier: 'core',
    roleSlug: null,
    competencySlug: 'cybersecurity-ai-risks',
    level: 1,
    type: 'single_best',
    stem: 'During an online knowledge assessment, what must never be returned in API responses to the candidate\'s browser?',
    options: [
      { id: 'a', text: 'Correct answers, rationales and server-side scoring keys.' },
      { id: 'b', text: 'The question stem and randomised option labels.' },
      { id: 'c', text: 'The remaining time on the server-enforced timer.' },
      { id: 'd', text: 'The candidate\'s own saved selections.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'Inspecting browser network traffic must never reveal answers or scoring logic.',
    sourceReference: 'D&T Assessment Security'
  },
  {
    tier: 'core',
    roleSlug: null,
    competencySlug: 'cybersecurity-ai-risks',
    level: 2,
    type: 'single_best',
    stem: 'An application passes user-written assessment answers to an LLM for rubric scoring. How should the prompt be structured to defend against prompt injection?',
    options: [
      { id: 'a', text: 'Wrap user text in clear untrusted-data delimiters, instruct the model to treat it strictly as data and enforce a strict output schema.' },
      { id: 'b', text: 'Tell the user not to type the word "ignore".' },
      { id: 'c', text: 'Append the user text directly after the system prompt with no delimiters.' },
      { id: 'd', text: 'Let the LLM execute SQL queries based on the candidate\'s text.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'Delimiting untrusted input, defensive system instructions and schema validation reduce injection impact.',
    sourceReference: 'OWASP Top 10 for LLM Applications'
  },
  {
    tier: 'core',
    roleSlug: null,
    competencySlug: 'cybersecurity-ai-risks',
    level: 2,
    type: 'multiple_select',
    stem: 'Which two controls protect an AI-enabled web API against abuse and denial-of-wallet attacks? Select two.',
    options: [
      { id: 'a', text: 'Per-user rate limiting and input character/token caps.' },
      { id: 'b', text: 'Server-side authentication and role-based authorisation on AI endpoints.' },
      { id: 'c', text: 'Allowing unauthenticated anonymous callers to trigger unlimited LLM calls.' },
      { id: 'd', text: 'Trusting client-supplied cost budgets.' }
    ],
    correctAnswer: { optionIds: ['a', 'b'] },
    rationale: 'Authentication, RBAC, rate limits and token caps prevent unauthorised or unbounded AI spend.',
    sourceReference: 'D&T Application Security Standard'
  },
  {
    tier: 'core',
    roleSlug: null,
    competencySlug: 'cybersecurity-ai-risks',
    level: 2,
    type: 'ordering',
    stem: 'Order the steps to take if an engineer accidentally commits an OpenRouter API key to a Git repository.',
    options: [
      { id: 'a', text: 'Revoke and rotate the exposed API key immediately at the provider.' },
      { id: 'b', text: 'Audit provider usage logs for unauthorised calls during the exposure window.' },
      { id: 'c', text: 'Remove the secret from the repository and history, and move it to server secrets.' },
      { id: 'd', text: 'Add pre-commit/CI secret scanning to prevent recurrence.' }
    ],
    correctAnswer: { orderedIds: ['a', 'b', 'c', 'd'] },
    rationale: 'Revoke first to stop bleeding, audit usage, clean repo, then add preventive scanning.',
    sourceReference: 'D&T Incident Response'
  },
  {
    tier: 'core',
    roleSlug: null,
    competencySlug: 'cybersecurity-ai-risks',
    level: 2,
    type: 'single_best',
    stem: 'An internal RAG chatbot indexes HR, Finance and Engineering folders. A junior engineer asks a question and receives salary figures from Finance. What failed?',
    options: [
      { id: 'a', text: 'Document-level access control (ACL) was not enforced during vector retrieval.' },
      { id: 'b', text: 'The embedding model had too many dimensions.' },
      { id: 'c', text: 'The user interface used dark mode.' },
      { id: 'd', text: 'The temperature was too low.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'RAG retrieval must filter chunks by the querying user\'s permissions.',
    sourceReference: 'OWASP Top 10 for LLM Applications'
  },
  {
    tier: 'core',
    roleSlug: null,
    competencySlug: 'cybersecurity-ai-risks',
    level: 3,
    type: 'single_best',
    stem: 'A developer renders LLM-generated Markdown directly via `dangerouslySetInnerHTML` without sanitisation. What vulnerability does this introduce if an attacker triggers malicious output?',
    options: [
      { id: 'a', text: 'Cross-site scripting (XSS), potentially stealing session tokens or performing actions as the user.' },
      { id: 'b', text: 'Buffer overflow in PostgreSQL.' },
      { id: 'c', text: 'DNS cache poisoning.' },
      { id: 'd', text: 'Model weight quantisation loss.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'Insecure output handling (rendering unsanitised LLM HTML/Markdown) enables XSS.',
    sourceReference: 'OWASP Top 10 for LLM Applications'
  },
  {
    tier: 'core',
    roleSlug: null,
    competencySlug: 'cybersecurity-ai-risks',
    level: 3,
    type: 'multiple_select',
    stem: 'When threat-modelling an AI agent that reads external emails and updates an internal CRM, which two risks are highest priority? Select two.',
    options: [
      { id: 'a', text: 'Indirect prompt injection from external emails triggering unauthorised CRM edits.' },
      { id: 'b', text: 'Sensitive CRM data exfiltrated via agent replies or external tool calls.' },
      { id: 'c', text: 'Excessive CSS padding in the CRM dashboard.' },
      { id: 'd', text: 'Use of TypeScript strict mode.' }
    ],
    correctAnswer: { optionIds: ['a', 'b'] },
    rationale: 'Untrusted external inputs combined with write/egress tools create injection and exfiltration paths.',
    sourceReference: 'D&T Threat Modelling Guide'
  },

  // 8. business-value-workflow-redesign (4 L1, 4 L2, 2 L3)
  {
    tier: 'core',
    roleSlug: null,
    competencySlug: 'business-value-workflow-redesign',
    level: 1,
    type: 'single_best',
    stem: 'A team wants to "add an AI chatbot" to an internal portal without identifying a specific user pain point. What is the best initial response?',
    options: [
      { id: 'a', text: 'Clarify the underlying workflow bottleneck, user needs and measurable outcome before choosing a solution.' },
      { id: 'b', text: 'Build the chatbot immediately so the department looks innovative.' },
      { id: 'c', text: 'Purchase the most expensive model licence available.' },
      { id: 'd', text: 'Replace the entire portal with a chat box.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'Value-led AI adoption starts with a clear problem and baseline metric, not technology hype.',
    sourceReference: 'D&T Value Realisation Guide'
  },
  {
    tier: 'core',
    roleSlug: null,
    competencySlug: 'business-value-workflow-redesign',
    level: 1,
    type: 'single_best',
    stem: 'Which task is generally a strong candidate for AI-assisted workflow redesign?',
    options: [
      { id: 'a', text: 'Triaging and summarising high-volume unstructured support requests for human agents to review.' },
      { id: 'b', text: 'Computing exact statutory tax deductions where deterministic formulas already exist.' },
      { id: 'c', text: 'Making unreviewed final disciplinary decisions on staff.' },
      { id: 'd', text: 'Replacing physical network cables.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'High-volume unstructured synthesis with human review delivers practical time and quality gains.',
    sourceReference: 'D&T Value Realisation Guide'
  },
  {
    tier: 'core',
    roleSlug: null,
    competencySlug: 'business-value-workflow-redesign',
    level: 1,
    type: 'multiple_select',
    stem: 'Before piloting an AI workflow redesign, which two baseline metrics should a team capture? Select two.',
    options: [
      { id: 'a', text: 'Current cycle time or effort per case.' },
      { id: 'b', text: 'Current error or rework rate.' },
      { id: 'c', text: 'Number of parameters in the model.' },
      { id: 'd', text: 'Total lines of CSS in the frontend.' }
    ],
    correctAnswer: { optionIds: ['a', 'b'] },
    rationale: 'Time/effort and quality/rework baselines allow objective before-and-after comparison.',
    sourceReference: 'D&T Value Realisation Guide'
  },
  {
    tier: 'core',
    roleSlug: null,
    competencySlug: 'business-value-workflow-redesign',
    level: 1,
    type: 'single_best',
    stem: 'Why does simply bolting an AI draft button onto a slow multi-approval process often fail to deliver end-to-end value?',
    options: [
      { id: 'a', text: 'Local task speedups do not improve end-to-end throughput if downstream bottlenecks and handoffs remain unchanged.' },
      { id: 'b', text: 'AI buttons only work in Chrome.' },
      { id: 'c', text: 'Users always refuse to click draft buttons.' },
      { id: 'd', text: 'Approvals cannot happen on weekdays.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'True workflow redesign addresses end-to-end bottlenecks rather than isolated micro-tasks.',
    sourceReference: 'D&T Value Realisation Guide'
  },
  {
    tier: 'core',
    roleSlug: null,
    competencySlug: 'business-value-workflow-redesign',
    level: 2,
    type: 'ordering',
    stem: 'Order the steps for redesigning an operational workflow with AI.',
    options: [
      { id: 'a', text: 'Map the current end-to-end process and measure baseline time, cost and error rates.' },
      { id: 'b', text: 'Identify where AI adds value versus where deterministic automation or process simplification fits.' },
      { id: 'c', text: 'Pilot the redesigned workflow with a small user group and human checkpoints.' },
      { id: 'd', text: 'Measure actual outcome gains and adoption before scaling.' }
    ],
    correctAnswer: { orderedIds: ['a', 'b', 'c', 'd'] },
    rationale: 'Baseline -> target redesign -> controlled pilot -> measure & scale.',
    sourceReference: 'D&T Value Realisation Guide'
  },
  {
    tier: 'core',
    roleSlug: null,
    competencySlug: 'business-value-workflow-redesign',
    level: 2,
    type: 'single_best',
    stem: 'An AI summariser saves analysts 10 minutes per report, but takes 12 minutes to verify because it frequently omits key figures. What should the team do?',
    options: [
      { id: 'a', text: 'Redesign the workflow (for example, deterministic table extraction plus AI narrative) or pause rollout until net value is positive.' },
      { id: 'b', text: 'Mandate its use anyway so AI adoption targets look higher.' },
      { id: 'c', text: 'Tell analysts to stop verifying the figures.' },
      { id: 'd', text: 'Hide the verification time from project reports.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'Net time and quality impact must be positive; hybrid deterministic + AI designs often solve this.',
    sourceReference: 'D&T Value Realisation Guide'
  },
  {
    tier: 'core',
    roleSlug: null,
    competencySlug: 'business-value-workflow-redesign',
    level: 2,
    type: 'multiple_select',
    stem: 'Which two factors most strongly drive sustainable user adoption of a new AI-enabled workflow? Select two.',
    options: [
      { id: 'a', text: 'Embedding the capability directly inside existing tools rather than forcing extra copy-paste steps.' },
      { id: 'b', text: 'Involving frontline users in designing review controls and training.' },
      { id: 'c', text: 'Requiring users to write raw JSON payloads manually.' },
      { id: 'd', text: 'Launching without user documentation or feedback channels.' }
    ],
    correctAnswer: { optionIds: ['a', 'b'] },
    rationale: 'Seamless workflow integration and user co-design drive sustained adoption.',
    sourceReference: 'D&T Change & Adoption Guide'
  },
  {
    tier: 'core',
    roleSlug: null,
    competencySlug: 'business-value-workflow-redesign',
    level: 2,
    type: 'single_best',
    stem: 'When building a business case for an AI workflow tool, which cost category is most commonly underestimated?',
    options: [
      { id: 'a', text: 'Ongoing evaluation, human review effort, data curation and model/prompt maintenance.' },
      { id: 'b', text: 'Purchasing monitor stands.' },
      { id: 'c', text: 'Creating the initial Git repository.' },
      { id: 'd', text: 'Choosing a project name.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'Run-phase evaluation, maintenance and human-in-the-loop costs often exceed initial build costs.',
    sourceReference: 'D&T FinOps & Value Guide'
  },
  {
    tier: 'core',
    roleSlug: null,
    competencySlug: 'business-value-workflow-redesign',
    level: 3,
    type: 'single_best',
    stem: 'You are reviewing three AI initiative proposals for Q3 funding. Which proposal presents the strongest case for prioritisation?',
    options: [
      { id: 'a', text: 'A claims-triage redesign with a clear 6-week baseline, clean data access, defined human sign-off and projected 30% cycle-time reduction.' },
      { id: 'b', text: 'A vague autonomous research agent with no defined users, unverified data access and no success metrics.' },
      { id: 'c', text: 'A chatbot duplicating an existing fast keyword search that users already rate 4.7/5.' },
      { id: 'd', text: 'An unapproved shadow-AI spreadsheet macro.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'Strong initiatives pair measurable impact with feasible data, clear human oversight and real user need.',
    sourceReference: 'D&T Portfolio Prioritisation'
  },
  {
    tier: 'core',
    roleSlug: null,
    competencySlug: 'business-value-workflow-redesign',
    level: 3,
    type: 'multiple_select',
    stem: 'Six months after launching an AI knowledge assistant, usage has plateaued at 15%. Which two diagnostic actions should you lead? Select two.',
    options: [
      { id: 'a', text: 'Interview non-adopters and inspect low-rated queries to uncover trust or workflow-fit gaps.' },
      { id: 'b', text: 'Measure whether answers are actually accurate and up to date on top user intents.' },
      { id: 'c', text: 'Disable the feedback thumbs-down button.' },
      { id: 'd', text: 'Mandate daily logins via disciplinary policy.' }
    ],
    correctAnswer: { optionIds: ['a', 'b'] },
    rationale: 'Diagnosing trust, accuracy and workflow friction reveals why users abandon an AI tool.',
    sourceReference: 'D&T Value Realisation Guide'
  }
];
