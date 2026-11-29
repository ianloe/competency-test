import type { SeedQuestion } from './seedQuestionTypes.js';

export const BIGQUERY_DRAFT_QUESTIONS: SeedQuestion[] = [
  // 1. lake-lakehouse-architecture
  ...([1, 1, 1, 1, 2, 2, 2, 2, 3, 3] as const).map((level, idx): SeedQuestion => ({
    tier: 'vertical',
    roleSlug: 'data-lake-engineer-bigquery',
    competencySlug: 'lake-lakehouse-architecture',
    level,
    type: 'single_best',
    stem: `Scenario ${idx + 1} (Level ${level}): Your organisation stores raw Parquet/Iceberg files in Google Cloud Storage and wants BigQuery to query and govern them without duplicating terabytes of data. Which capability fits best?`,
    options: [
      { id: 'a', text: 'BigLake external / Apache Iceberg tables in BigQuery with unified fine-grained access control.' },
      { id: 'b', text: 'Downloading Parquet files to laptops every morning.' },
      { id: 'c', text: 'Converting all Parquet files into email attachments.' },
      { id: 'd', text: 'Disabling Cloud Storage IAM.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'BigLake unifies BigQuery governance and query execution over open-format Cloud Storage data.',
    sourceReference: 'Google Cloud BigQuery Lakehouse Docs'
  })),
  // 2. bigquery-storage-table-design
  ...([1, 1, 1, 1, 2, 2, 2, 2, 3, 3] as const).map((level, idx): SeedQuestion => ({
    tier: 'vertical',
    roleSlug: 'data-lake-engineer-bigquery',
    competencySlug: 'bigquery-storage-table-design',
    level,
    type: idx % 3 === 1 ? 'multiple_select' : 'single_best',
    stem:
      idx % 3 === 1
        ? `Scenario ${idx + 1} (Level ${level}): A 50 TB BigQuery events table is always queried by \`event_date\` and filtered by \`customer_id\` and \`country\`. Which two table design choices reduce bytes scanned? Select two.`
        : `Scenario ${idx + 1} (Level ${level}): How do BigQuery partitioning and clustering work together?`,
    options:
      idx % 3 === 1
        ? [
            { id: 'a', text: 'Partition by `event_date` (with `require_partition_filter = true`).' },
            { id: 'b', text: 'Cluster by `country, customer_id`.' },
            { id: 'c', text: 'Partition by `customer_id` when there are 50 million distinct customers.' },
            { id: 'd', text: 'Store every column as an unparsed `STRING`.' }
          ]
        : [
            { id: 'a', text: 'Partitioning divides the table into coarse segments (e.g. by day), and clustering sorts blocks within each partition by key columns.' },
            { id: 'b', text: 'Clustering replaces SQL `WHERE` clauses.' },
            { id: 'c', text: 'Partitioning is only for tables under 1 MB.' },
            { id: 'd', text: 'Clustering encrypts column names.' }
          ],
    correctAnswer: idx % 3 === 1 ? { optionIds: ['a', 'b'] } : { optionIds: ['a'] },
    rationale: 'Date partitioning + multi-column clustering prune data blocks and cut scan costs.',
    sourceReference: 'Google Cloud BigQuery Storage Docs'
  })),
  // 3. query-performance-cost-control
  ...([1, 1, 1, 1, 2, 2, 2, 2, 3, 3] as const).map((level, idx): SeedQuestion => ({
    tier: 'vertical',
    roleSlug: 'data-lake-engineer-bigquery',
    competencySlug: 'query-performance-cost-control',
    level,
    type: 'single_best',
    stem: `Scenario ${idx + 1} (Level ${level}): An analyst runs \`SELECT *\` on a 20 TB BigQuery table under on-demand pricing, causing a large unexpected bill. Which controls prevent this?`,
    options: [
      { id: 'a', text: 'Enforce `require_partition_filter`, set custom project/user byte quotas, use dry-run estimates and avoid `SELECT *`.' },
      { id: 'b', text: 'Grant every analyst `roles/bigquery.admin`.' },
      { id: 'c', text: 'Disable `INFORMATION_SCHEMA` job views.' },
      { id: 'd', text: 'Run every query twice to verify cost.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'Partition-filter enforcement, byte quotas and column pruning control on-demand scan costs.',
    sourceReference: 'Google Cloud BigQuery Cost Control'
  })),
  // 4. ingestion-and-transformation
  ...([1, 1, 1, 1, 2, 2, 2, 2, 3, 3] as const).map((level, idx): SeedQuestion => ({
    tier: 'vertical',
    roleSlug: 'data-lake-engineer-bigquery',
    competencySlug: 'ingestion-and-transformation',
    level,
    type: 'single_best',
    stem: `Scenario ${idx + 1} (Level ${level}): Which BigQuery ingestion API is recommended for high-throughput, low-latency streaming with exactly-once semantics?`,
    options: [
      { id: 'a', text: 'BigQuery Storage Write API.' },
      { id: 'b', text: 'Manual browser CSV upload.' },
      { id: 'c', text: 'Single-row SQL `INSERT` statements in a loop.' },
      { id: 'd', text: 'Copying files into `apps/web/dist`.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'The BigQuery Storage Write API is the modern high-throughput, schema-validated streaming ingestion path.',
    sourceReference: 'Google Cloud BigQuery Storage Write API'
  })),
  // 5. access-control-rls-cls
  ...([1, 1, 1, 1, 2, 2, 2, 2, 3, 3] as const).map((level, idx): SeedQuestion => ({
    tier: 'vertical',
    roleSlug: 'data-lake-engineer-bigquery',
    competencySlug: 'access-control-rls-cls',
    level,
    type: 'single_best',
    stem: `Scenario ${idx + 1} (Level ${level}): Regional analysts may query an orders table, but must only see rows for their own country and must see masked ` + '`customer_email`' + ` values. Which BigQuery features enforce this natively?`,
    options: [
      { id: 'a', text: 'Row-level access policies combined with Dataplex/Data Catalog policy tags and dynamic data masking.' },
      { id: 'b', text: 'Sharing one service account key across all regions.' },
      { id: 'c', text: 'Hiding columns only in the BI chart CSS.' },
      { id: 'd', text: 'Exporting separate unencrypted CSVs via email.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'BigQuery row-level access policies and column-level policy tags/masking enforce fine-grained access at the engine layer.',
    sourceReference: 'Google Cloud BigQuery Security Docs'
  })),
  // 6. reliability-lifecycle-bq-ai-ml
  ...([1, 1, 1, 1, 2, 2, 2, 2, 3, 3] as const).map((level, idx): SeedQuestion => ({
    tier: 'vertical',
    roleSlug: 'data-lake-engineer-bigquery',
    competencySlug: 'reliability-lifecycle-bq-ai-ml',
    level,
    type: 'single_best',
    stem: `Scenario ${idx + 1} (Level ${level}): An engineer accidentally runs a ` + '`DELETE`' + ` without a ` + '`WHERE`' + ` clause on a critical BigQuery table 2 hours ago. How can you recover the data cleanly?`,
    options: [
      { id: 'a', text: 'Use BigQuery time travel (`FOR SYSTEM_TIME AS OF`) within the configured retention window to restore the table.' },
      { id: 'b', text: 'Re-enter 10 million rows by hand.' },
      { id: 'c', text: 'Restart the analyst\'s laptop.' },
      { id: 'd', text: 'Drop the dataset.' }
    ],
    correctAnswer: { optionIds: ['a'] },
    rationale: 'BigQuery time travel allows point-in-time queries and restoration within the configured time-travel window.',
    sourceReference: 'Google Cloud BigQuery Time Travel & AI/ML Docs'
  })),
  // 2 Written Scenarios
  {
    tier: 'vertical',
    roleSlug: 'data-lake-engineer-bigquery',
    competencySlug: 'bigquery-storage-table-design',
    level: 3,
    type: 'written_scenario',
    stem: 'Scenario: Your BigQuery analytics warehouse has grown to 120 TB across raw, staging and mart datasets, and monthly query + storage costs have risen 45%. Design an optimisation and FinOps plan covering partitioning/clustering, storage billing models, slot/reservation governance, materialised views and cost-attribution monitoring.',
    options: [],
    correctAnswer: {},
    rubric: [
      { criterion: 'Table design', maxPoints: 3, description: 'Applies date partitioning, require_partition_filter and appropriate clustering keys.' },
      { criterion: 'Query & slot governance', maxPoints: 3, description: 'Covers reservations/autoscaling, byte quotas, materialised views and BI Engine.' },
      { criterion: 'Storage optimisation', maxPoints: 2, description: 'Evaluates physical vs logical storage billing, table expiration and partition lifecycle.' },
      { criterion: 'FinOps monitoring', maxPoints: 2, description: 'Uses INFORMATION_SCHEMA.JOBS_BY_PROJECT for cost attribution and anomaly alerts.' }
    ],
    rationale: 'Assesses BigQuery architecture and FinOps mastery.',
    sourceReference: 'BigQuery Engineer Rubric'
  },
  {
    tier: 'vertical',
    roleSlug: 'data-lake-engineer-bigquery',
    competencySlug: 'access-control-rls-cls',
    level: 3,
    type: 'written_scenario',
    stem: 'Scenario: You are building a multi-country customer analytics lakehouse in BigQuery containing Singapore PDPA-regulated PII alongside aggregated operational metrics, plus a warehouse-native vector search/LLM enrichment pipeline (`ML.GENERATE_TEXT` / `VECTOR_SEARCH`). Design the access-control architecture (IAM, authorised views, row-level and column-level security with masking) and explain how PII is protected before calling remote AI models.',
    options: [],
    correctAnswer: {},
    rubric: [
      { criterion: 'IAM & dataset boundaries', maxPoints: 3, description: 'Separates raw PII datasets from curated marts using least-privilege IAM and authorised views.' },
      { criterion: 'RLS & CLS masking', maxPoints: 3, description: 'Implements row-level access policies and policy-tag column masking.' },
      { criterion: 'AI/ML PII protection', maxPoints: 2, description: 'Strips/masks PII before ML.GENERATE_TEXT or embedding calls and governs remote model connections.' },
      { criterion: 'Auditability', maxPoints: 2, description: 'Enables Cloud Audit Logs and periodic access reviews.' }
    ],
    rationale: 'Assesses BigQuery security-by-design and safe warehouse AI integration.',
    sourceReference: 'BigQuery Engineer Rubric'
  }
];
