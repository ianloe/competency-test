# Administrator Guide

## 1. Purpose & Non-Punitive Governance
This platform is a capability development tool. Every assessment notice, report and export displays the statement that results must not be used on their own to decide appraisal ratings, pay, promotion or exit.

## 2. Managing Roles, Competencies & Target Levels
- Open **Manage Roles & Targets** (visible to `admin` users).
- Add new roles (such as *AI Solution Architect* or *AI Security Engineer*) without code changes.
- Edit competency weights and role target levels (`0` to `4`). Seeded targets start as `draft`; mark them `approved` once signed off.
- Scoring thresholds (`40%`, `60%`, `80%`) are versioned in `framework_versions`.

## 3. Question Bank & SME Review Workflow
- All seeded questions start in `draft` status. **Only `approved` questions** can appear in live assessments.
- SME Reviewers (`sme_reviewer`) and Admins (`admin`) can filter, edit, approve, retire, import (JSON/CSV) and export questions in the **Question Bank** tab.
- Written scenarios are scored against published rubrics in the **Written Marking** tab.

## 4. Three Signals & Level 4 Validation
- Knowledge test, self-rating and manager rating are always reported separately.
- Managers cannot view a staff member's self-rating until they submit their own rating.
- Level 4 (Expert) cannot be earned by test; it requires work evidence plus both Manager and SME Reviewer approval.

## 5. PDPA & Auditability
- Staff can export or request erasure of their personal data via the PDPA controls.
- Administrative actions, question approvals, score changes and exports are recorded in `audit_logs`.
- Aggregated Team and Organisation views automatically suppress any group with fewer than 5 people.
