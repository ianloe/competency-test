import type { AccessRole } from '@competency/shared';

interface Props {
  accessRoles: AccessRole[];
}

export default function UserManualTab({ accessRoles }: Props) {
  return (
    <section aria-label="User and Administrator Manual">
      <div className="card">
        <h2 style={{ marginTop: 0 }}>User &amp; Administrator Manual</h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: 0 }}>
          Welcome to the Digital &amp; Technology Competency Assessment Platform. Your current roles:{' '}
          <strong>{accessRoles.join(', ') || 'staff'}</strong>.
        </p>
      </div>

      <div className="card">
        <h3>1. End-to-End Assessment Workflow (Step by Step)</h3>
        <ol style={{ paddingLeft: 20, lineHeight: 1.7 }}>
          <li>
            <strong>Administrator Setup (Manage Roles &amp; Targets):</strong> Review roles, competency weights and target levels (`0` to `4`). Seeded targets start as <code>DRAFT</code>; mark them <code>APPROVED</code> when ready.
          </li>
          <li>
            <strong>SME Question Approval (Question Bank):</strong> Seeded questions start as <code>DRAFT</code>. Only <code>APPROVED</code> questions can appear in a live test. Use filters or <em>Approve Filtered Drafts</em> to approve Core and Role questions.
          </li>
          <li>
            <strong>Staff Knowledge Test (My Assessments):</strong> Accept the PDPA and development-purpose notice, then complete Core (40 questions, 45 mins) plus your Primary Role and optional Secondary Role tests (30 questions + 2 written scenarios, 60 mins each). Answers autosave automatically.
          </li>
          <li>
            <strong>Staff Self-Rating (Self-Rating):</strong> Rate yourself from `0` to `4` per competency with brief evidence notes. If you rate yourself `4` (Expert), add Level 4 work evidence for Manager and Reviewer validation.
          </li>
          <li>
            <strong>Manager Rating (Manager Ratings):</strong> Rate each direct report from `0` to `4` with comments. You will not see the staff member&apos;s self-rating until you submit your own.
          </li>
          <li>
            <strong>Written Scenario Marking (Written Marking):</strong> SME Reviewers score written scenario responses against the published rubric (optionally requesting an AI proposal first, then confirming or overriding).
          </li>
          <li>
            <strong>Reports &amp; Dashboards:</strong> Staff view <em>My Report</em> (and export A4 PDF or CSV); Managers view <em>Team Dashboard</em>; Leadership and Admins view <em>Organisation Dashboard</em>.
          </li>
        </ol>
      </div>

      <div className="grid-2">
        <div className="card">
          <h3>2. Guide by Platform Role</h3>
          <ul style={{ paddingLeft: 18, lineHeight: 1.65 }}>
            <li>
              <strong>Staff:</strong> Use <em>My Assessments</em>, <em>Self-Rating</em>, and <em>My Report</em>. You can export your report as A4 PDF/CSV or download your personal data via <em>PDPA Export My Data</em>.
            </li>
            <li>
              <strong>Manager:</strong> Use <em>Manager Ratings</em> to rate direct reports and view their individual reports, and <em>Team Dashboard</em> for team heatmaps and critical role coverage.
            </li>
            <li>
              <strong>SME Reviewer:</strong> Use <em>Question Bank</em> to review, edit, approve, retire, import or export questions, and <em>Written Marking</em> to score written scenarios.
            </li>
            <li>
              <strong>Administrator:</strong> Use <em>Users &amp; Cycles</em> to add users, assign admin/reviewer/manager permissions and open cycles; use <em>Manage Roles &amp; Targets</em> to add new job roles, adjust weights/targets, configure OpenRouter and inspect the <em>Audit Log</em>.
            </li>
            <li>
              <strong>Leadership:</strong> Use <em>Organisation Dashboard</em> for function/role gaps, AI readiness, single points of dependency, cycle trends, and A4 PDF/CSV exports.
            </li>
          </ul>
        </div>

        <div className="card">
          <h3>3. Scoring, Levels &amp; Flags Explained</h3>
          <ul style={{ paddingLeft: 18, lineHeight: 1.65 }}>
            <li>
              <strong>Question Points:</strong> Level 1 = 1 pt, Level 2 = 2 pts, Level 3 = 3 pts. Multiple-select and ordering questions award partial credit (floored at 0).
            </li>
            <li>
              <strong>Test Level Mapping:</strong> Below 40% = Level 0; 40% to below 60% = Level 1; 60% to below 80% = Level 2; 80% and above = Level 3.
            </li>
            <li>
              <strong>Level 4 (Expert):</strong> Cannot be earned by test. Requires work evidence validated by both a Manager and an SME Reviewer.
            </li>
            <li>
              <strong>Indicative Label:</strong> Results from 5 questions per competency are labelled <em>indicative</em>.
            </li>
            <li>
              <strong>Divergence Flag:</strong> Shown when Knowledge Test, Self-Rating and Manager Rating differ by 2 or more levels.
            </li>
          </ul>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <h3>4. Privacy, PDPA &amp; Development Use</h3>
          <ul style={{ paddingLeft: 18, lineHeight: 1.65 }}>
            <li>
              <strong>Non-Punitive Purpose:</strong> This platform is strictly a development tool. It must not be used on its own for appraisal ratings, pay, promotion or exit decisions.
            </li>
            <li>
              <strong>Answer Security:</strong> Correct answers and rationales are never sent to the browser during a test and are never shown in individual reports.
            </li>
            <li>
              <strong>Small-Group Suppression:</strong> Team and Organisation dashboards automatically hide aggregate metrics for any group with fewer than 5 people.
            </li>
          </ul>
        </div>

        <div className="card">
          <h3>5. AI Features (OpenRouter)</h3>
          <ul style={{ paddingLeft: 18, lineHeight: 1.65 }}>
            <li>
              <strong>API Key Setup:</strong> Set <code>OPENROUTER_API_KEY</code> in your server <code>.env</code> file and run <code>docker compose up -d</code>. Keys are never stored in the browser.
            </li>
            <li>
              <strong>Model Selection:</strong> Admins set the model ID (e.g. <code>google/gemini-2.5-flash</code>) in <em>Manage Roles &amp; Targets</em>.
            </li>
            <li>
              <strong>Human Control:</strong> AI is used only to draft questions (saved as Draft), propose written rubric scores (must be confirmed or overridden by a human), and draft development summaries. Names, emails and staff IDs are stripped before sending.
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}
