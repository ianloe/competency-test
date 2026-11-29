# User & Administrator Manual

## 1. End-to-End Assessment Workflow
1. **Administrator Setup (`Manage Roles & Targets`):** Review roles, competency weights and target levels (0 to 4). Seeded targets start as `DRAFT`; mark them `APPROVED` when ready.
2. **SME Question Approval (`Question Bank`):** Seeded questions start as `DRAFT`. Only `APPROVED` questions can appear in a live test.
3. **Staff Knowledge Test (`My Assessments`):** Acknowledge the PDPA and development-purpose notice, then complete Core (40 questions, 45 mins) plus Primary and optional Secondary Role tests (30 questions + 2 written scenarios, 60 mins each).
4. **Staff Self-Rating (`Self-Rating`):** Rate proficiency from 0 to 4 per competency with evidence notes. Level 4 requires work evidence for Manager and Reviewer validation.
5. **Manager Rating (`Manager Ratings`):** Rate direct reports from 0 to 4 with comments. Self-ratings remain hidden until the manager submits.
6. **Written Scenario Marking (`Written Marking`):** SME Reviewers score written scenarios against the published rubric.
7. **Reports & Dashboards:** View Individual Reports (with A4 PDF/CSV export), Team Dashboard, and Organisation Dashboard.

## 2. Scoring & Flags
- **Points:** Level 1 = 1 pt, Level 2 = 2 pts, Level 3 = 3 pts.
- **Thresholds:** `<40%` = Level 0, `40% to <60%` = Level 1, `60% to <80%` = Level 2, `>=80%` = Level 3.
- **Level 4 (Expert):** Requires work evidence validated by both Manager and SME Reviewer.
- **Divergence Flag:** Highlighted when Test, Self and Manager ratings differ by 2 or more levels.

## 3. Privacy & AI Controls
- Aggregated Team and Organisation views suppress groups smaller than 5 people.
- `OPENROUTER_API_KEY` is configured in `.env` on the server; the platform remains fully functional if AI is unavailable.
