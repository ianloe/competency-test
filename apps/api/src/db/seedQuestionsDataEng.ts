import type { SeedQuestion } from './seedQuestionTypes.js';

export const DATA_ENG_DRAFT_QUESTIONS: SeedQuestion[] = [
  // 1. data-modelling (4 L1, 4 L2, 2 L3)
  {
    tier: 'vertical',
    roleSlug: 'data-engineer',
    competencySlug: 'data-modelling',
    level: 1,
    type: 'single_best',
    stem: 'In a dimensional star schema for an e-commerce analytics warehouse, what is the role of a fact table?',
    options: [
      { id: 'a', text: 'It stores quantitative measurements or events (such as order amount) at a defined grain with foreign keys to dimensions.' },
      { id: 'b', text: 'It stores only static lookup descriptions with no numeric measures.' },
      { id: 'c', text: 'It replaces the need for primary keys in all tables.' },
      { id: 'd', text: 'It stores frontend CSS theme settings.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'Fact tables record measurable events/observations at an explicit grain, linked to descriptive dimensions.',
    sourceReference: 'D&T Data Modelling Standard'
  },
  {
    tier: 'vertical',
    roleSlug: 'data-engineer',
    competencySlug: 'data-modelling',
    level: 1,
    type: 'single_best',
    stem: 'Why is defining the exact "grain" of a table the first step in dimensional modelling?',
    options: [
      { id: 'a', text: 'It specifies what a single row represents, preventing accidental double-counting in joins and aggregations.' },
      { id: 'b', text: 'It determines the font size used in BI dashboards.' },
      { id: 'c', text: 'It compresses CSV files by 90%.' },
      { id: 'd', text: 'It removes the need for SQL `GROUP BY`.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'Clear grain prevents fan-out joins and duplicate metric aggregation.',
    sourceReference: 'D&T Data Modelling Standard'
  },
  {
    tier: 'vertical',
    roleSlug: 'data-engineer',
    competencySlug: 'data-modelling',
    level: 1,
    type: 'multiple_select',
    stem: 'Which two characteristics describe a Slowly Changing Dimension (SCD) Type 2 table? Select two.',
    options: [
      { id: 'a', text: 'It preserves historical attribute versions by inserting a new row with effective start/end timestamps.' },
      { id: 'b', text: 'It typically uses a surrogate key alongside the natural business key.' },
      { id: 'c', text: 'It overwrites old attribute values in place without keeping history.' },
      { id: 'd', text: 'It deletes the dimension row whenever a fact row is inserted.' }
    ],
    correctAnswer: { optionIds: ['a', 'b'] },
    rationale: 'SCD Type 2 tracks historical changes using versioned rows, validity windows and surrogate keys.',
    sourceReference: 'D&T Data Modelling Standard'
  },
  {
    tier: 'vertical',
    roleSlug: 'data-engineer',
    competencySlug: 'data-modelling',
    level: 1,
    type: 'single_best',
    stem: 'An analyst joins `orders` (1 row per order) to `order_items` (multiple rows per order) and sums `orders.shipping_fee`. Why is the total inflated?',
    options: [
      { id: 'a', text: 'Joining header-level measures to line-item grain repeats the order-level shipping fee for every item.' },
      { id: 'b', text: 'SQL `SUM()` automatically multiplies numbers by 2.' },
      { id: 'c', text: 'Foreign keys cannot join integer columns.' },
      { id: 'd', text: 'The database ran out of memory.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'Mixing header and line-item grains in a flat join causes fan-out duplication.',
    sourceReference: 'D&T Data Modelling Standard'
  },
  {
    tier: 'vertical',
    roleSlug: 'data-engineer',
    competencySlug: 'data-modelling',
    level: 2,
    type: 'single_best',
    stem: 'You are modelling customer addresses for a compliance audit that needs to reconstruct exact customer residency as of any past date. Which dimension pattern should you use?',
    options: [
      { id: 'a', text: 'SCD Type 2 with `valid_from`, `valid_to` and `is_current` columns.' },
      { id: 'b', text: 'SCD Type 1 overwriting the address column.' },
      { id: 'c', text: 'Store only the latest address in a temporary view.' },
      { id: 'd', text: 'Concatenate all past addresses into a single comma-separated string.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'SCD Type 2 supports point-in-time historical reconstruction accurately.',
    sourceReference: 'D&T Data Modelling Standard'
  },
  {
    tier: 'vertical',
    roleSlug: 'data-engineer',
    competencySlug: 'data-modelling',
    level: 2,
    type: 'ordering',
    stem: 'Order the steps for designing a new domain mart from raw operational tables.',
    options: [
      { id: 'a', text: 'Confirm business questions, key metrics and required reporting grain with stakeholders.' },
      { id: 'b', text: 'Profile source tables for keys, nulls, duplicates and historical change behaviour.' },
      { id: 'c', text: 'Design conformed dimensions and fact tables with explicit contracts.' },
      { id: 'd', text: 'Implement transformations, tests and documentation in the semantic/catalogue layer.' }
    ],
    correctAnswer: { orderedIds: ['a', 'b', 'c', 'd'] },
    rationale: 'Business grain -> source profiling -> dimensional design -> build, test & document.',
    sourceReference: 'D&T Data Modelling Standard'
  },
  {
    tier: 'vertical',
    roleSlug: 'data-engineer',
    competencySlug: 'data-modelling',
    level: 2,
    type: 'multiple_select',
    stem: 'Which two practices prevent breaking downstream BI dashboards when an upstream operational source adds or renames a column? Select two.',
    options: [
      { id: 'a', text: 'Isolate raw ingestion schemas from curated presentation marts via a staging/integration layer.' },
      { id: 'b', text: 'Enforce explicit schema contracts and avoid `SELECT *` in production models.' },
      { id: 'c', text: 'Expose raw operational tables directly to BI users.' },
      { id: 'd', text: 'Disable schema checks in CI.' }
    ],
    correctAnswer: { optionIds: ['a', 'b'] },
    rationale: 'Layered modelling and explicit column selection absorb upstream churn safely.',
    sourceReference: 'D&T Data Modelling Standard'
  },
  {
    tier: 'vertical',
    roleSlug: 'data-engineer',
    competencySlug: 'data-modelling',
    level: 2,
    type: 'single_best',
    stem: 'Two departments define "Active Customer" differently in their local marts, causing conflicting executive reports. What modelling practice resolves this?',
    options: [
      { id: 'a', text: 'Create a governed conformed dimension/metric definition in the shared semantic layer with clear ownership.' },
      { id: 'b', text: 'Hide one department\'s dashboard.' },
      { id: 'c', text: 'Average the two numbers in Excel.' },
      { id: 'd', text: 'Rename both columns to `metric_x`.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'Conformed dimensions and governed metric definitions ensure a single source of truth.',
    sourceReference: 'D&T Data Modelling Standard'
  },
  {
    tier: 'vertical',
    roleSlug: 'data-engineer',
    competencySlug: 'data-modelling',
    level: 3,
    type: 'single_best',
    stem: 'An event-sourced microservices platform emits nested JSON payloads whose optional attributes evolve weekly. You need both fast analytical queries on core fields and full auditability of raw attributes. What modelling approach fits best?',
    options: [
      { id: 'a', text: 'Promote stable core attributes to typed columns in curated tables while retaining the raw/extra JSON payload in a structured `JSON`/`VARIANT` column with schema versioning.' },
      { id: 'b', text: 'Run `ALTER TABLE` manually every morning for every new JSON key.' },
      { id: 'c', text: 'Drop all evolving attributes on ingestion without logging.' },
      { id: 'd', text: 'Store the entire table as an unparsed CSV string.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'Hybrid typed core columns + versioned semi-structured payload balances query performance and schema evolution.',
    sourceReference: 'D&T Data Modelling Standard'
  },
  {
    tier: 'vertical',
    roleSlug: 'data-engineer',
    competencySlug: 'data-modelling',
    level: 3,
    type: 'multiple_select',
    stem: 'When designing a shared enterprise data product consumed by both BI dashboards and ML feature pipelines, which two design choices are critical? Select two.',
    options: [
      { id: 'a', text: 'Include immutable event timestamps and ingestion timestamps so ML pipelines avoid point-in-time data leakage.' },
      { id: 'b', text: 'Publish clear SLAs, semantic definitions and deprecation policies for consumers.' },
      { id: 'c', text: 'Backfill future target labels into historical feature rows.' },
      { id: 'd', text: 'Allow undocumented breaking column deletions.' }
    ],
    correctAnswer: { optionIds: ['a', 'b'] },
    rationale: 'Bitemporal timestamps prevent ML leakage, and contracts/SLAs protect diverse consumers.',
    sourceReference: 'D&T Data Product Standard'
  },

  // 2. batch-streaming-pipelines (4 L1, 4 L2, 2 L3)
  {
    tier: 'vertical',
    roleSlug: 'data-engineer',
    competencySlug: 'batch-streaming-pipelines',
    level: 1,
    type: 'single_best',
    stem: 'What does it mean for a data pipeline to be "idempotent"?',
    options: [
      { id: 'a', text: 'Re-running the pipeline for the same partition or input produces the exact same target state without duplicate rows.' },
      { id: 'b', text: 'The pipeline only runs once a year.' },
      { id: 'c', text: 'The pipeline deletes the entire database on failure.' },
      { id: 'd', text: 'The pipeline ignores all primary keys.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'Idempotency makes retries and backfills safe without creating duplicates.',
    sourceReference: 'D&T Pipeline Engineering'
  },
  {
    tier: 'vertical',
    roleSlug: 'data-engineer',
    competencySlug: 'batch-streaming-pipelines',
    level: 1,
    type: 'single_best',
    stem: 'When should a team choose batch processing over real-time streaming?',
    options: [
      { id: 'a', text: 'When downstream consumers only need hourly or daily updates and simpler operations/lower cost are preferred.' },
      { id: 'b', text: 'When fraud alerts must trigger within 500 milliseconds.' },
      { id: 'c', text: 'Never; streaming is always mandatory.' },
      { id: 'd', text: 'Only when the dataset has fewer than 10 rows.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'Batch pipelines are simpler and cheaper when sub-minute latency is not required.',
    sourceReference: 'D&T Pipeline Engineering'
  },
  {
    tier: 'vertical',
    roleSlug: 'data-engineer',
    competencySlug: 'batch-streaming-pipelines',
    level: 1,
    type: 'multiple_select',
    stem: 'What is the purpose of a Dead-Letter Queue (DLQ) in a streaming ingestion pipeline? Select two.',
    options: [
      { id: 'a', text: 'Isolate malformed or unparseable records without crashing or blocking healthy events.' },
      { id: 'b', text: 'Allow engineers to inspect, fix and replay failed records later.' },
      { id: 'c', text: 'Silently discard all records permanently.' },
      { id: 'd', text: 'Bypass authentication on the message broker.' }
    ],
    correctAnswer: { optionIds: ['a', 'b'] },
    rationale: 'DLQs preserve pipeline availability while retaining failed messages for diagnosis and replay.',
    sourceReference: 'D&T Pipeline Engineering'
  },
  {
    tier: 'vertical',
    roleSlug: 'data-engineer',
    competencySlug: 'batch-streaming-pipelines',
    level: 1,
    type: 'single_best',
    stem: 'A daily incremental pipeline uses `WHERE updated_at > last_run_timestamp` and `INSERT INTO target` without deduplication. A record updated twice in one day appears twice. Why?',
    options: [
      { id: 'a', text: 'Append-only `INSERT` without `MERGE`/upsert or partition overwrite duplicates updated keys.' },
      { id: 'b', text: 'SQL timestamps cannot compare dates.' },
      { id: 'c', text: 'PostgreSQL indexes duplicate rows automatically.' },
      { id: 'd', text: 'The network cable dropped packets.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'Incremental updates require `MERGE`/upsert or partition replacement to remain idempotent.',
    sourceReference: 'D&T Pipeline Engineering'
  },
  {
    tier: 'vertical',
    roleSlug: 'data-engineer',
    competencySlug: 'batch-streaming-pipelines',
    level: 2,
    type: 'single_best',
    stem: 'A mobile app buffers analytics events offline and uploads them up to 48 hours late. Your hourly pipeline partitions by processing time and misses late events. What should you change?',
    options: [
      { id: 'a', text: 'Partition and aggregate by event timestamp with a lookback/watermark window (e.g. reprocessing the trailing 48 to 72 hours).' },
      { id: 'b', text: 'Discard any event older than 1 hour.' },
      { id: 'c', text: 'Ask mobile users never to go offline.' },
      { id: 'd', text: 'Switch the database clock back by 48 hours.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'Event-time windowing with bounded late-arrival reprocessing handles offline clients accurately.',
    sourceReference: 'D&T Pipeline Engineering'
  },
  {
    tier: 'vertical',
    roleSlug: 'data-engineer',
    competencySlug: 'batch-streaming-pipelines',
    level: 2,
    type: 'ordering',
    stem: 'Order the steps for safely backfilling 90 days of historical data in a production partitioned table.',
    options: [
      { id: 'a', text: 'Verify pipeline idempotency and test the backfill logic on a single staging partition.' },
      { id: 'b', text: 'Execute the backfill in bounded date chunks to avoid overwhelming source/target resources.' },
      { id: 'c', text: 'Run data quality and row-count reconciliation checks across backfilled partitions.' },
      { id: 'd', text: 'Re-enable normal incremental schedules and notify downstream consumers.' }
    ],
    correctAnswer: { orderedIds: ['a', 'b', 'c', 'd'] },
    rationale: 'Test on 1 partition -> chunked execution -> validate quality -> resume normal schedule.',
    sourceReference: 'D&T Pipeline Engineering'
  },
  {
    tier: 'vertical',
    roleSlug: 'data-engineer',
    competencySlug: 'batch-streaming-pipelines',
    level: 2,
    type: 'multiple_select',
    stem: 'Which two mechanisms help handle schema evolution safely in an event-streaming pipeline? Select two.',
    options: [
      { id: 'a', text: 'Use a Schema Registry enforcing backward-compatible changes.' },
      { id: 'b', text: 'Require producers to add optional fields with defaults rather than changing existing field types in place.' },
      { id: 'c', text: 'Allow producers to rename fields at will without versioning.' },
      { id: 'd', text: 'Parse events by positional comma index only.' }
    ],
    correctAnswer: { optionIds: ['a', 'b'] },
    rationale: 'Schema registries and backward-compatible evolution prevent consumer crashes.',
    sourceReference: 'D&T Pipeline Engineering'
  },
  {
    tier: 'vertical',
    roleSlug: 'data-engineer',
    competencySlug: 'batch-streaming-pipelines',
    level: 2,
    type: 'single_best',
    stem: 'You need to replicate changes from a transactional PostgreSQL database into an analytical warehouse with minimal impact on OLTP queries. Which pattern is best?',
    options: [
      { id: 'a', text: 'Log-based Change Data Capture (CDC) reading the database write-ahead log (WAL), or reading from a dedicated read replica.' },
      { id: 'b', text: 'Running `SELECT *` full-table scans on the primary OLTP table every 30 seconds.' },
      { id: 'c', text: 'Taking manual pg_dump files every hour on the primary.' },
      { id: 'd', text: 'Asking the web app to write to two databases without transactions.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'Log-based CDC captures inserts, updates and deletes with minimal OLTP load.',
    sourceReference: 'D&T Pipeline Engineering'
  },
  {
    tier: 'vertical',
    roleSlug: 'data-engineer',
    competencySlug: 'batch-streaming-pipelines',
    level: 3,
    type: 'single_best',
    stem: 'A streaming pipeline delivers at-least-once events, and downstream aggregations must remain exact despite duplicate deliveries and out-of-order arrivals. What architecture achieves this?',
    options: [
      { id: 'a', text: 'Deduplicate by deterministic event ID within a stateful watermarked window and write idempotent upserts keyed by event/window ID.' },
      { id: 'b', text: 'Assume duplicates never happen in distributed networks.' },
      { id: 'c', text: 'Divide all final counts by 1.05.' },
      { id: 'd', text: 'Disable consumer offsets.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'Deterministic deduplication + idempotent sinks deliver effectively-once semantics.',
    sourceReference: 'D&T Pipeline Engineering'
  },
  {
    tier: 'vertical',
    roleSlug: 'data-engineer',
    competencySlug: 'batch-streaming-pipelines',
    level: 3,
    type: 'multiple_select',
    stem: 'During a traffic spike, a streaming consumer falls behind by 2 million messages and begins OOM-crashing on restart. Which two actions stabilise it? Select two.',
    options: [
      { id: 'a', text: 'Bound in-flight batch/prefetch size and apply backpressure so memory stays constant.' },
      { id: 'b', text: 'Scale consumer partitions/workers horizontally and tune checkpoint intervals.' },
      { id: 'c', text: 'Commit offsets before processing messages so the lag disappears.' },
      { id: 'd', text: 'Increase prefetch to 500,000 messages per worker.' }
    ],
    correctAnswer: { optionIds: ['a', 'b'] },
    rationale: 'Bounded prefetch/backpressure prevents OOM, while horizontal scaling drains backlog safely.',
    sourceReference: 'D&T Pipeline Engineering'
  },

  // 3. sql-and-python (4 L1, 4 L2, 2 L3)
  {
    tier: 'vertical',
    roleSlug: 'data-engineer',
    competencySlug: 'sql-and-python',
    level: 1,
    type: 'single_best',
    stem: 'In SQL, what is the key difference between `WHERE` and `HAVING`?',
    options: [
      { id: 'a', text: '`WHERE` filters individual rows before grouping; `HAVING` filters grouped results after `GROUP BY`.' },
      { id: 'b', text: '`HAVING` runs before `FROM`.' },
      { id: 'c', text: '`WHERE` can only filter numbers.' },
      { id: 'd', text: 'They are identical in all queries.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: '`WHERE` filters pre-aggregation rows; `HAVING` filters post-aggregation groups.',
    sourceReference: 'D&T SQL & Python Guide'
  },
  {
    tier: 'vertical',
    roleSlug: 'data-engineer',
    competencySlug: 'sql-and-python',
    level: 1,
    type: 'single_best',
    stem: 'Why should you avoid building SQL queries in Python using string f-strings with user-supplied values?',
    options: [
      { id: 'a', text: 'It exposes the application to SQL injection vulnerabilities; always use parameterised queries.' },
      { id: 'b', text: 'Python f-strings do not support integers.' },
      { id: 'c', text: 'Parameterised queries make SQL syntax invalid.' },
      { id: 'd', text: 'f-strings only work on Windows.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'Parameterised queries separate SQL structure from untrusted values.',
    sourceReference: 'D&T Secure Coding'
  },
  {
    tier: 'vertical',
    roleSlug: 'data-engineer',
    competencySlug: 'sql-and-python',
    level: 1,
    type: 'multiple_select',
    stem: 'Which two SQL constructs help you rank the latest status record per user without collapsing other columns? Select two.',
    options: [
      { id: 'a', text: 'A Common Table Expression (CTE) using `ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY updated_at DESC)`.' },
      { id: 'b', text: 'Filtering the ranked CTE where `rn = 1`.' },
      { id: 'c', text: 'Using `CROSS JOIN` on the table with itself.' },
      { id: 'd', text: 'Using `SELECT DISTINCT *` without ordering.' }
    ],
    correctAnswer: { optionIds: ['a', 'b'] },
    rationale: 'Window functions (`ROW_NUMBER`) with `PARTITION BY` cleanly select the latest row per group.',
    sourceReference: 'D&T SQL & Python Guide'
  },
  {
    tier: 'vertical',
    roleSlug: 'data-engineer',
    competencySlug: 'sql-and-python',
    level: 1,
    type: 'single_best',
    stem: 'In SQL, a `LEFT JOIN` returns fewer rows than expected because you added `WHERE right_table.status = \'ACTIVE\'`. Why?',
    options: [
      { id: 'a', text: 'The `WHERE` clause filters out unmatched rows where `right_table.status` is `NULL`, turning it into an effective `INNER JOIN`.' },
      { id: 'b', text: '`LEFT JOIN` never includes unmatched rows.' },
      { id: 'c', text: 'String comparisons in `WHERE` are case-insensitive.' },
      { id: 'd', text: 'The `ON` clause ran after `ORDER BY`.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'Put right-table filters inside the `LEFT JOIN ... ON` condition if you want to preserve unmatched left rows.',
    sourceReference: 'D&T SQL & Python Guide'
  },
  {
    tier: 'vertical',
    roleSlug: 'data-engineer',
    competencySlug: 'sql-and-python',
    level: 2,
    type: 'single_best',
    stem: 'A Python ETL script loads a 12 GB CSV into a single pandas DataFrame on an 8 GB container and crashes with OOM. What is the cleanest fix?',
    options: [
      { id: 'a', text: 'Process the file in streaming chunks or use a columnar/lazy engine (such as Polars or DuckDB) with projection/predicate pushdown.' },
      { id: 'b', text: 'Convert the CSV to JSON first so it gets larger.' },
      { id: 'c', text: 'Ignore the OOM error in a `try/except` block.' },
      { id: 'd', text: 'Load the file twice.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'Chunked streaming or out-of-core engines (DuckDB/Polars) keep memory bounded.',
    sourceReference: 'D&T SQL & Python Guide'
  },
  {
    tier: 'vertical',
    roleSlug: 'data-engineer',
    competencySlug: 'sql-and-python',
    level: 2,
    type: 'ordering',
    stem: 'Order the logical evaluation sequence of a SQL `SELECT` query (useful when debugging aliases and filters).',
    options: [
      { id: 'a', text: '`FROM` and `JOIN` tables' },
      { id: 'b', text: '`WHERE` row filtering' },
      { id: 'c', text: '`GROUP BY` and `HAVING` aggregation filtering' },
      { id: 'd', text: '`SELECT` expressions, `ORDER BY` and `LIMIT`' }
    ],
    correctAnswer: { orderedIds: ['a', 'b', 'c', 'd'] },
    rationale: 'SQL evaluates FROM/JOIN -> WHERE -> GROUP BY/HAVING -> SELECT -> ORDER BY/LIMIT.',
    sourceReference: 'D&T SQL & Python Guide'
  },
  {
    tier: 'vertical',
    roleSlug: 'data-engineer',
    competencySlug: 'sql-and-python',
    level: 2,
    type: 'multiple_select',
    stem: 'Which two Python practices make data transformation code easier to test and maintain? Select two.',
    options: [
      { id: 'a', text: 'Separate pure transformation functions (taking dataframes/records and returning outputs) from I/O side effects.' },
      { id: 'b', text: 'Use type hints, explicit exception handling and pinned dependency versions.' },
      { id: 'c', text: 'Put database writes inside module-level import statements.' },
      { id: 'd', text: 'Use bare `except: pass` around every function.' }
    ],
    correctAnswer: { optionIds: ['a', 'b'] },
    rationale: 'Pure functions + typing + pinned deps enable fast unit testing without live databases.',
    sourceReference: 'D&T Python Standards'
  },
  {
    tier: 'vertical',
    roleSlug: 'data-engineer',
    competencySlug: 'sql-and-python',
    level: 2,
    type: 'single_best',
    stem: 'A SQL query joins two 50-million-row tables and filters on `DATE(created_at) = \'2026-11-01\'`, causing a full table scan despite an index/partition on `created_at`. Why?',
    options: [
      { id: 'a', text: 'Wrapping the indexed/partitioned column in `DATE(...)` prevents index or partition pruning; use a range predicate `>=` and `<`.' },
      { id: 'b', text: 'SQL cannot filter dates in November.' },
      { id: 'c', text: 'Indexes only work on `TEXT` columns.' },
      { id: 'd', text: '`=` is slower than `LIKE`.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'Non-sargable functions on columns defeat index/partition pruning; use half-open timestamp ranges.',
    sourceReference: 'D&T SQL Performance'
  },
  {
    tier: 'vertical',
    roleSlug: 'data-engineer',
    competencySlug: 'sql-and-python',
    level: 3,
    type: 'single_best',
    stem: 'A Python pipeline enriches 100,000 rows by calling an external REST API one row at a time inside a `for` loop, taking 4 hours. How should you refactor it?',
    options: [
      { id: 'a', text: 'Use bounded-concurrency async/batch requests (e.g. `asyncio` semaphore + connection pooling), deduplicate repeated keys and checkpoint progress.' },
      { id: 'b', text: 'Spawn 100,000 simultaneous threads without rate limits.' },
      { id: 'c', text: 'Rewrite the `for` loop as a `while` loop.' },
      { id: 'd', text: 'Remove all error handling so each call is shorter.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'Bounded concurrency with deduplication and checkpointing maximises throughput without overwhelming the API.',
    sourceReference: 'D&T Python Standards'
  },
  {
    tier: 'vertical',
    roleSlug: 'data-engineer',
    competencySlug: 'sql-and-python',
    level: 3,
    type: 'multiple_select',
    stem: 'When reviewing a complex SQL transformation PR, which two subtle bugs should you check for? Select two.',
    options: [
      { id: 'a', text: '`NOT IN (subquery)` returning zero rows when the subquery contains a `NULL` value.' },
      { id: 'b', text: 'Integer division truncating decimals in averages unless cast to numeric/float.' },
      { id: 'c', text: 'Using uppercase `SELECT` keywords.' },
      { id: 'd', text: 'Using meaningful CTE names.' }
    ],
    correctAnswer: { optionIds: ['a', 'b'] },
    rationale: '`NOT IN` with `NULL`s and integer division are classic silent SQL correctness bugs.',
    sourceReference: 'D&T SQL & Python Guide'
  },

  // 4. data-quality-testing (4 L1, 4 L2, 2 L3)
  {
    tier: 'vertical',
    roleSlug: 'data-engineer',
    competencySlug: 'data-quality-testing',
    level: 1,
    type: 'single_best',
    stem: 'Which four basic assertions form the standard baseline check on any curated warehouse table?',
    options: [
      { id: 'a', text: 'Primary key uniqueness, non-null required keys, accepted domain values and referential integrity.' },
      { id: 'b', text: 'Font family, colour contrast, button padding and screen width.' },
      { id: 'c', text: 'CPU brand, fan speed, disk serial and BIOS version.' },
      { id: 'd', text: 'Alphabetical column sorting only.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'Uniqueness, not-null, accepted values and relationships catch most structural data defects.',
    sourceReference: 'D&T Data Quality Standard'
  },
  {
    tier: 'vertical',
    roleSlug: 'data-engineer',
    competencySlug: 'data-quality-testing',
    level: 1,
    type: 'single_best',
    stem: 'What is a "data freshness" test?',
    options: [
      { id: 'a', text: 'A check verifying that the most recent record timestamp is within the expected SLA window.' },
      { id: 'b', text: 'A check that table names are newly invented.' },
      { id: 'c', text: 'A check that deletes data every morning.' },
      { id: 'd', text: 'A check that converts UTC to local time.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'Freshness checks detect silent upstream pipeline stalls even when no job threw an error.',
    sourceReference: 'D&T Data Quality Standard'
  },
  {
    tier: 'vertical',
    roleSlug: 'data-engineer',
    competencySlug: 'data-quality-testing',
    level: 1,
    type: 'multiple_select',
    stem: 'Why should data quality checks run BEFORE publishing a newly built table partition to production consumers? Select two.',
    options: [
      { id: 'a', text: 'It prevents corrupted or incomplete data from reaching executive dashboards and ML models (write-audit-publish).' },
      { id: 'b', text: 'It allows automated quarantine or rollback before downstream dependencies read the bad batch.' },
      { id: 'c', text: 'It guarantees zero cloud storage cost.' },
      { id: 'd', text: 'It eliminates the need for unit tests on Python code.' }
    ],
    correctAnswer: { optionIds: ['a', 'b'] },
    rationale: 'Write-audit-publish (WAP) isolates bad batches before consumers see them.',
    sourceReference: 'D&T Data Quality Standard'
  },
  {
    tier: 'vertical',
    roleSlug: 'data-engineer',
    competencySlug: 'data-quality-testing',
    level: 1,
    type: 'single_best',
    stem: 'A pipeline succeeds with exit code 0, but row count dropped from 500,000 to 12. Why did standard job-failure alerting miss this?',
    options: [
      { id: 'a', text: 'Infrastructure status only checks whether code crashed, not whether data volume or distribution is healthy.' },
      { id: 'b', text: 'Exit code 0 means 500,000 rows were written.' },
      { id: 'c', text: 'SQL databases do not count rows.' },
      { id: 'd', text: 'Alerts only work on Fridays.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'Volume and distribution checks are needed to catch silent partial-data failures.',
    sourceReference: 'D&T Data Quality Standard'
  },
  {
    tier: 'vertical',
    roleSlug: 'data-engineer',
    competencySlug: 'data-quality-testing',
    level: 2,
    type: 'single_best',
    stem: 'What is the difference between a unit test on a SQL/dbt model and a production data-quality test?',
    options: [
      { id: 'a', text: 'Unit tests verify transformation logic on small fixed mock inputs in CI; data-quality tests validate real production data invariants.' },
      { id: 'b', text: 'Unit tests run only in production; data-quality tests run only on laptops.' },
      { id: 'c', text: 'There is no difference.' },
      { id: 'd', text: 'Unit tests cannot test `CASE WHEN` branches.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'Both are needed: unit tests prove code logic on edge cases, while data tests guard live data.',
    sourceReference: 'D&T Data Quality Standard'
  },
  {
    tier: 'vertical',
    roleSlug: 'data-engineer',
    competencySlug: 'data-quality-testing',
    level: 2,
    type: 'ordering',
    stem: 'Order the steps of the Write-Audit-Publish (WAP) pattern for a daily warehouse table.',
    options: [
      { id: 'a', text: 'Write transformed batch output to an isolated staging table or branch.' },
      { id: 'b', text: 'Run schema, uniqueness, null, referential and volume checks against the staged output.' },
      { id: 'c', text: 'If checks pass, atomically swap/merge into the production table.' },
      { id: 'd', text: 'If checks fail, halt publication, quarantine diagnostics and alert the on-call owner.' }
    ],
    correctAnswer: { orderedIds: ['a', 'b', 'c', 'd'] },
    rationale: 'Stage -> audit -> atomic publish on pass -> halt & alert on fail.',
    sourceReference: 'D&T Data Quality Standard'
  },
  {
    tier: 'vertical',
    roleSlug: 'data-engineer',
    competencySlug: 'data-quality-testing',
    level: 2,
    type: 'multiple_select',
    stem: 'A team suffers from "alert fatigue" because 40 minor data-quality warnings fire every morning and everyone ignores them. Which two fixes restore signal? Select two.',
    options: [
      { id: 'a', text: 'Classify checks into blocking errors (page/halt) versus non-blocking warnings (daily digest).' },
      { id: 'b', text: 'Fix or retire chronically noisy checks and route each alert to a named data owner.' },
      { id: 'c', text: 'Delete all data-quality checks.' },
      { id: 'd', text: 'Send alerts to an unmonitored email alias.' }
    ],
    correctAnswer: { optionIds: ['a', 'b'] },
    rationale: 'Severity tiering and clear ownership keep alerts actionable.',
    sourceReference: 'D&T Data Quality Standard'
  },
  {
    tier: 'vertical',
    roleSlug: 'data-engineer',
    competencySlug: 'data-quality-testing',
    level: 2,
    type: 'single_best',
    stem: 'An upstream API begins sending negative values for `order_quantity`, breaking downstream margin calculations. Which control stops this at the source boundary?',
    options: [
      { id: 'a', text: 'A data contract and range assertion (`order_quantity >= 0`) at ingestion with quarantine routing.' },
      { id: 'b', text: 'Replacing negative numbers with `ABS()` silently without telling anyone.' },
      { id: 'c', text: 'Letting the BI tool crash.' },
      { id: 'd', text: 'Changing the column type to `TEXT`.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'Range contracts and quarantine prevent silent corruption while alerting source owners.',
    sourceReference: 'D&T Data Quality Standard'
  },
  {
    tier: 'vertical',
    roleSlug: 'data-engineer',
    competencySlug: 'data-quality-testing',
    level: 3,
    type: 'single_best',
    stem: 'You manage 200 tables where seasonal spikes (such as 11.11 sales) make static row-count thresholds fail noisily. How should you design volume anomaly detection?',
    options: [
      { id: 'a', text: 'Use day-of-week and seasonal rolling baselines with statistical bounds, paired with hard floor checks for zero-row failures.' },
      { id: 'b', text: 'Disable volume checks during November.' },
      { id: 'c', text: 'Set the threshold to `>= 1` row for every table.' },
      { id: 'd', text: 'Ask engineers to adjust thresholds manually every day.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'Seasonality-aware statistical baselines reduce false positives while catching real drops.',
    sourceReference: 'D&T Data Quality Standard'
  },
  {
    tier: 'vertical',
    roleSlug: 'data-engineer',
    competencySlug: 'data-quality-testing',
    level: 3,
    type: 'multiple_select',
    stem: 'When establishing cross-team data contracts between operational software engineers and data engineers, which two elements must be included? Select two.',
    options: [
      { id: 'a', text: 'Versioned schema definition, semantic meaning of fields and backward-compatibility rules.' },
      { id: 'b', text: 'Freshness/completeness SLAs and a joint change-notification process before breaking updates.' },
      { id: 'c', text: 'Internal database root passwords.' },
      { id: 'd', text: 'Frontend React component styles.' }
    ],
    correctAnswer: { optionIds: ['a', 'b'] },
    rationale: 'Contracts align producers and consumers on schema, semantics, SLAs and change management.',
    sourceReference: 'D&T Data Contracts'
  },

  // 5. orchestration-cicd-observability (4 L1, 4 L2, 2 L3)
  {
    tier: 'vertical',
    roleSlug: 'data-engineer',
    competencySlug: 'orchestration-cicd-observability',
    level: 1,
    type: 'single_best',
    stem: 'In a Directed Acyclic Graph (DAG) orchestrator, why must dependencies be acyclic?',
    options: [
      { id: 'a', text: 'Cycles create infinite dependency loops where tasks can never determine a valid execution order.' },
      { id: 'b', text: 'Databases cannot store graphs.' },
      { id: 'c', text: 'Acyclic graphs run only in Python.' },
      { id: 'd', text: 'Cycles double storage costs.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'A DAG guarantees a deterministic topological execution order without circular deadlocks.',
    sourceReference: 'D&T Orchestration Guide'
  },
  {
    tier: 'vertical',
    roleSlug: 'data-engineer',
    competencySlug: 'orchestration-cicd-observability',
    level: 1,
    type: 'single_best',
    stem: 'Why should pipeline SQL and Python changes go through Git pull requests and CI checks instead of being edited directly in production?',
    options: [
      { id: 'a', text: 'Peer review, automated linting/tests and audit history catch bugs before they corrupt production data.' },
      { id: 'b', text: 'Git automatically writes SQL queries for you.' },
      { id: 'c', text: 'Production servers cannot run text files.' },
      { id: 'd', text: 'CI disables all database permissions.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'GitOps + CI ensures traceability, peer review and automated verification.',
    sourceReference: 'D&T CI/CD Standard'
  },
  {
    tier: 'vertical',
    roleSlug: 'data-engineer',
    competencySlug: 'orchestration-cicd-observability',
    level: 1,
    type: 'multiple_select',
    stem: 'Which two pieces of metadata should every failed pipeline alert include to speed up incident triage? Select two.',
    options: [
      { id: 'a', text: 'DAG/job name, logical execution date/partition and direct link to task logs.' },
      { id: 'b', text: 'Owner team and downstream SLA impact.' },
      { id: 'c', text: 'Unredacted PII from failed rows.' },
      { id: 'd', text: 'Random motivational quotes.' }
    ],
    correctAnswer: { optionIds: ['a', 'b'] },
    rationale: 'Actionable alerts give partition context, log links, ownership and impact without leaking PII.',
    sourceReference: 'D&T Observability Guide'
  },
  {
    tier: 'vertical',
    roleSlug: 'data-engineer',
    competencySlug: 'orchestration-cicd-observability',
    level: 1,
    type: 'single_best',
    stem: 'What is "data lineage"?',
    options: [
      { id: 'a', text: 'Tracking where data originates, how it is transformed across jobs and which downstream tables or reports consume it.' },
      { id: 'b', text: 'Sorting table rows alphabetically.' },
      { id: 'c', text: 'Backing up Docker images.' },
      { id: 'd', text: 'Compressing log files.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'Lineage enables root-cause debugging and impact analysis before schema changes.',
    sourceReference: 'D&T Observability Guide'
  },
  {
    tier: 'vertical',
    roleSlug: 'data-engineer',
    competencySlug: 'orchestration-cicd-observability',
    level: 2,
    type: 'single_best',
    stem: 'A developer hardcodes `WHERE event_date = CURRENT_DATE()` inside a daily DAG task. When the task fails on Sunday and is re-run on Monday, it processes Monday\'s date instead of Sunday\'s. How do you fix this?',
    options: [
      { id: 'a', text: 'Pass the orchestrator\'s logical execution/data-interval date as an explicit parameter into the task.' },
      { id: 'b', text: 'Never re-run failed tasks.' },
      { id: 'c', text: 'Change the server timezone.' },
      { id: 'd', text: 'Run the job every 5 minutes.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'Parameterising by logical interval date makes runs deterministic and backfillable.',
    sourceReference: 'D&T Orchestration Guide'
  },
  {
    tier: 'vertical',
    roleSlug: 'data-engineer',
    competencySlug: 'orchestration-cicd-observability',
    level: 2,
    type: 'ordering',
    stem: 'Order the CI/CD workflow for promoting a warehouse transformation PR safely.',
    options: [
      { id: 'a', text: 'Run SQL/Python linting, unit tests and schema compilation in CI.' },
      { id: 'b', text: 'Execute modified models and data tests in an isolated ephemeral/staging schema ("slim CI").' },
      { id: 'c', text: 'Complete peer code review and merge to main.' },
      { id: 'd', text: 'Deploy to production and monitor the next scheduled run.' }
    ],
    correctAnswer: { orderedIds: ['a', 'b', 'c', 'd'] },
    rationale: 'Static checks -> isolated slim-CI run -> peer review & merge -> production deploy & monitor.',
    sourceReference: 'D&T CI/CD Standard'
  },
  {
    tier: 'vertical',
    roleSlug: 'data-engineer',
    competencySlug: 'orchestration-cicd-observability',
    level: 2,
    type: 'multiple_select',
    stem: 'Which two practices keep an orchestrator responsive and maintainable as DAG count grows? Select two.',
    options: [
      { id: 'a', text: 'Keep top-level DAG files lightweight (avoid heavy database queries or API calls during DAG parsing).' },
      { id: 'b', text: 'Use pools/concurrency limits to protect shared downstream databases from thundering herds.' },
      { id: 'c', text: 'Fetch 10 million rows inside the DAG definition file.' },
      { id: 'd', text: 'Schedule all 300 DAGs at 00:00:00 simultaneously with unlimited retries.' }
    ],
    correctAnswer: { optionIds: ['a', 'b'] },
    rationale: 'Fast DAG parsing and concurrency pools prevent scheduler stalls and DB overload.',
    sourceReference: 'D&T Orchestration Guide'
  },
  {
    tier: 'vertical',
    roleSlug: 'data-engineer',
    competencySlug: 'orchestration-cicd-observability',
    level: 2,
    type: 'single_best',
    stem: 'Downstream finance reports must run only after three independent upstream ingestion jobs complete. How should you coordinate this?',
    options: [
      { id: 'a', text: 'Use dataset-aware triggers or cross-DAG sensors rather than guessing a fixed wall-clock delay.' },
      { id: 'b', text: 'Schedule finance reports 4 hours later and hope upstream jobs finished.' },
      { id: 'c', text: 'Run finance reports first.' },
      { id: 'd', text: 'Merge all unrelated systems into one giant script.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'Event/dataset-driven dependencies eliminate fragile time-offset guessing.',
    sourceReference: 'D&T Orchestration Guide'
  },
  {
    tier: 'vertical',
    roleSlug: 'data-engineer',
    competencySlug: 'orchestration-cicd-observability',
    level: 3,
    type: 'single_best',
    stem: 'An upstream schema change breaks 14 downstream marts at 03:00. You want to identify all affected executive dashboards within seconds and isolate the root cause. Which observability capability enables this?',
    options: [
      { id: 'a', text: 'Automated column-level lineage integrated with run-state telemetry and alert routing.' },
      { id: 'b', text: 'Searching engineers\' Slack messages manually.' },
      { id: 'c', text: 'Turning off error logging.' },
      { id: 'd', text: 'Rebuilding every dashboard from scratch.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'Column-level lineage + run telemetry immediately maps upstream failures to downstream impact.',
    sourceReference: 'D&T Observability Guide'
  },
  {
    tier: 'vertical',
    roleSlug: 'data-engineer',
    competencySlug: 'orchestration-cicd-observability',
    level: 3,
    type: 'multiple_select',
    stem: 'When defining Service Level Objectives (SLOs) for critical data pipelines, which two metrics are most meaningful to business consumers? Select two.',
    options: [
      { id: 'a', text: 'Data freshness/availability by agreed morning cut-off time (e.g. 99.5% ready by 08:00 SGT).' },
      { id: 'b', text: 'Percentage of batches passing all critical data-quality gates without manual intervention.' },
      { id: 'c', text: 'Total number of Python lines in the repository.' },
      { id: 'd', text: 'Container image size in megabytes.' }
    ],
    correctAnswer: { optionIds: ['a', 'b'] },
    rationale: 'Timeliness by business cut-off and quality pass rate measure what consumers actually rely on.',
    sourceReference: 'D&T Data SLAs'
  },

  // 6. preparing-data-for-ai-rag (4 L1, 4 L2, 2 L3)
  {
    tier: 'vertical',
    roleSlug: 'data-engineer',
    competencySlug: 'preparing-data-for-ai-rag',
    level: 1,
    type: 'single_best',
    stem: 'Why must documents be split into smaller "chunks" before generating embeddings for a RAG system?',
    options: [
      { id: 'a', text: 'Embedding models have token limits and focused chunks yield more precise semantic retrieval than whole 100-page files.' },
      { id: 'b', text: 'Vector databases only store 10-character strings.' },
      { id: 'c', text: 'Chunking automatically translates documents into English.' },
      { id: 'd', text: 'Chunking removes all PII.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'Appropriately sized chunks fit embedding limits and keep retrieval focused on relevant passages.',
    sourceReference: 'D&T AI Data Preparation'
  },
  {
    tier: 'vertical',
    roleSlug: 'data-engineer',
    competencySlug: 'preparing-data-for-ai-rag',
    level: 1,
    type: 'single_best',
    stem: 'When preparing internal support transcripts for an AI search index, what should happen to customer NRIC numbers and phone numbers?',
    options: [
      { id: 'a', text: 'Detect and redact or mask PII before indexing, unless strictly required and governed under PDPA.' },
      { id: 'b', text: 'Leave all NRICs in plain text so anyone can search them.' },
      { id: 'c', text: 'Duplicate NRICs into every chunk metadata field.' },
      { id: 'd', text: 'Convert NRICs to uppercase.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'PII minimisation and redaction before indexing prevent accidental disclosure via RAG answers.',
    sourceReference: 'D&T PDPA & AI Standard'
  },
  {
    tier: 'vertical',
    roleSlug: 'data-engineer',
    competencySlug: 'preparing-data-for-ai-rag',
    level: 1,
    type: 'multiple_select',
    stem: 'Which two metadata fields should be attached to every chunk stored in an enterprise RAG vector index? Select two.',
    options: [
      { id: 'a', text: 'Source document ID, version/effective date and section title for citations and freshness filtering.' },
      { id: 'b', text: 'Access control / sensitivity tags so retrieval respects user permissions.' },
      { id: 'c', text: 'The database administrator\'s home phone number.' },
      { id: 'd', text: 'Random unindexed binary blobs.' }
    ],
    correctAnswer: { optionIds: ['a', 'b'] },
    rationale: 'Provenance/version metadata and ACL tags enable accurate citations and secure retrieval.',
    sourceReference: 'D&T AI Data Preparation'
  },
  {
    tier: 'vertical',
    roleSlug: 'data-engineer',
    competencySlug: 'preparing-data-for-ai-rag',
    level: 1,
    type: 'single_best',
    stem: 'A RAG pipeline extracts text from PDFs that contain complex multi-column tables, turning rows into jumbled words. What is the impact?',
    options: [
      { id: 'a', text: 'Retrieval and LLM answers will misread table relationships; use layout-aware parsing (such as Markdown tables).' },
      { id: 'b', text: 'Embeddings automatically fix jumbled tables.' },
      { id: 'c', text: 'It only affects image files.' },
      { id: 'd', text: 'Vector search becomes 10x faster.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'Poor document parsing ("garbage in, garbage out") degrades RAG accuracy; preserve table structure.',
    sourceReference: 'D&T AI Data Preparation'
  },
  {
    tier: 'vertical',
    roleSlug: 'data-engineer',
    competencySlug: 'preparing-data-for-ai-rag',
    level: 2,
    type: 'single_best',
    stem: 'Policy documents are updated weekly, and old versions are archived. How should your RAG ingestion pipeline keep the vector index clean?',
    options: [
      { id: 'a', text: 'Track document content hashes, delete/replace chunks for updated or deleted docs and filter out archived versions.' },
      { id: 'b', text: 'Append new chunks every week without removing old versions.' },
      { id: 'c', text: 'Rebuild the entire index manually once a year.' },
      { id: 'd', text: 'Let the LLM guess which policy version is newer.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'Incremental hash-based sync with tombstones/deletes prevents stale or contradictory chunks.',
    sourceReference: 'D&T AI Data Preparation'
  },
  {
    tier: 'vertical',
    roleSlug: 'data-engineer',
    competencySlug: 'preparing-data-for-ai-rag',
    level: 2,
    type: 'ordering',
    stem: 'Order the stages of an enterprise RAG document ingestion pipeline.',
    options: [
      { id: 'a', text: 'Extract text and structure (headings, tables) from source documents.' },
      { id: 'b', text: 'Scrub/redact unwanted PII and attach source, version and ACL metadata.' },
      { id: 'c', text: 'Chunk content using structure-aware boundaries with controlled overlap.' },
      { id: 'd', text: 'Generate embeddings and upsert chunks/vectors idempotently into the index.' }
    ],
    correctAnswer: { orderedIds: ['a', 'b', 'c', 'd'] },
    rationale: 'Parse -> clean/tag -> chunk -> embed & upsert.',
    sourceReference: 'D&T AI Data Preparation'
  },
  {
    tier: 'vertical',
    roleSlug: 'data-engineer',
    competencySlug: 'preparing-data-for-ai-rag',
    level: 2,
    type: 'multiple_select',
    stem: 'Users search for exact product codes (such as `ERR-4092`) in a pure semantic vector search and get poor matches. Which two improvements fix this? Select two.',
    options: [
      { id: 'a', text: 'Add hybrid search combining lexical/BM25 keyword matching with dense vector similarity.' },
      { id: 'b', text: 'Extract exact identifiers into structured metadata filters.' },
      { id: 'c', text: 'Increase chunk size to 50,000 tokens.' },
      { id: 'd', text: 'Remove product codes from documents.' }
    ],
    correctAnswer: { optionIds: ['a', 'b'] },
    rationale: 'Hybrid search (BM25 + vector) and metadata filtering handle exact codes far better than pure embeddings.',
    sourceReference: 'D&T AI Data Preparation'
  },
  {
    tier: 'vertical',
    roleSlug: 'data-engineer',
    competencySlug: 'preparing-data-for-ai-rag',
    level: 2,
    type: 'single_best',
    stem: 'Why should chunking respect document headings and paragraphs rather than cutting strictly every 500 characters mid-word?',
    options: [
      { id: 'a', text: 'Structure-aware chunking preserves semantic coherence and avoids splitting sentences or table rows in half.' },
      { id: 'b', text: '500-character strings cannot be stored in PostgreSQL.' },
      { id: 'c', text: 'Headings increase embedding API cost to zero.' },
      { id: 'd', text: 'Character splitting is illegal under PDPA.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'Coherent chunks retain context and improve both retrieval precision and LLM comprehension.',
    sourceReference: 'D&T AI Data Preparation'
  },
  {
    tier: 'vertical',
    roleSlug: 'data-engineer',
    competencySlug: 'preparing-data-for-ai-rag',
    level: 3,
    type: 'single_best',
    stem: 'You are building a RAG data pipeline over SharePoint, Confluence and Google Drive where permissions change daily. How do you ensure a user never retrieves a chunk from a newly restricted document?',
    options: [
      { id: 'a', text: 'Sync document/group ACLs continuously into index metadata and enforce mandatory user-principal pre-filtering at query time (or post-filter verified against live ACLs).' },
      { id: 'b', text: 'Only sync permissions once per quarter.' },
      { id: 'c', text: 'Ask the LLM in the system prompt not to mention confidential documents.' },
      { id: 'd', text: 'Grant all employees read access to all SharePoint sites.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'Continuous ACL sync and mandatory query-time filtering enforce real-time access boundaries.',
    sourceReference: 'D&T AI Data Governance'
  },
  {
    tier: 'vertical',
    roleSlug: 'data-engineer',
    competencySlug: 'preparing-data-for-ai-rag',
    level: 3,
    type: 'multiple_select',
    stem: 'Before approving a corpus of 500,000 internal documents for fine-tuning or RAG, which two data-quality and governance checks should you automate? Select two.',
    options: [
      { id: 'a', text: 'Near-duplicate detection (e.g. MinHash/content hash) so repeated templates do not crowd out top-K retrieval.' },
      { id: 'b', text: 'Automated PII/secret scanning, classification tagging and stale-document expiry checks.' },
      { id: 'c', text: 'Verifying every document uses the same font.' },
      { id: 'd', text: 'Removing all dates from documents.' }
    ],
    correctAnswer: { optionIds: ['a', 'b'] },
    rationale: 'Deduplication improves retrieval diversity, while PII/secret/freshness checks protect governance.',
    sourceReference: 'D&T AI Data Preparation'
  },

  // 2 Written Work Scenarios for Data Engineer
  {
    tier: 'vertical',
    roleSlug: 'data-engineer',
    competencySlug: 'preparing-data-for-ai-rag',
    level: 3,
    type: 'written_scenario',
    stem: 'Scenario: Your organisation wants to build an internal AI assistant over 80,000 engineering runbooks, PDF architecture specs and incident post-mortems stored across Confluence and object storage. Some post-mortems contain customer names and NRICs, and 20% of documents are restricted to security teams. Design the end-to-end data pipeline to prepare and maintain this RAG corpus. Cover: (1) parsing and chunking strategy, (2) PII redaction and access-control metadata, (3) incremental updates and deletions, and (4) data quality checks.',
    options: [],
    correctAnswer: {},
    rubric: [
      { criterion: 'Parsing & chunking', maxPoints: 3, description: 'Handles HTML/Markdown/PDF tables with structure-aware chunking and hierarchy metadata.' },
      { criterion: 'PII & ACL governance', maxPoints: 3, description: 'Includes automated PII/secret scanning before indexing and ACL metadata for query-time filtering.' },
      { criterion: 'Incremental sync & idempotency', maxPoints: 2, description: 'Uses content hashing, idempotent upserts and tombstone/deletion handling for updated or removed docs.' },
      { criterion: 'Quality & observability', maxPoints: 2, description: 'Defines ingestion checks (empty parse rate, deduplication, freshness SLA, DLQ for failed files).' }
    ],
    rationale: 'Assesses practical Data Engineering design for production RAG data pipelines.',
    sourceReference: 'Data Engineer Assessment Rubric'
  },
  {
    tier: 'vertical',
    roleSlug: 'data-engineer',
    competencySlug: 'batch-streaming-pipelines',
    level: 3,
    type: 'written_scenario',
    stem: 'Scenario: A payments microservice emits transaction events to a message broker with at-least-once delivery. Events can arrive up to 24 hours late due to partner batch settlements, and downstream finance teams require an accurate daily reconciliation mart by 07:00 SGT. Design the pipeline and data model. Cover: (1) deduplication and late-arriving data handling, (2) data model grain and idempotent writes, (3) Write-Audit-Publish quality gates, and (4) SLO alerting.',
    options: [],
    correctAnswer: {},
    rubric: [
      { criterion: 'Deduplication & late arrivals', maxPoints: 3, description: 'Uses deterministic transaction/event IDs, event-time partitioning and a 24-48h lookback/merge window.' },
      { criterion: 'Model grain & idempotency', maxPoints: 3, description: 'Defines clear transaction grain and idempotent MERGE or partition-replace writes.' },
      { criterion: 'Quality gates (WAP)', maxPoints: 2, description: 'Validates uniqueness, null keys, non-negative/reconciled totals before publishing to finance.' },
      { criterion: 'Orchestration & SLOs', maxPoints: 2, description: 'Sets 07:00 SGT freshness SLO, DLQ for malformed events and actionable owner alerts.' }
    ],
    rationale: 'Assesses end-to-end pipeline reliability, idempotency and financial reconciliation rigour.',
    sourceReference: 'Data Engineer Assessment Rubric'
  }
];
