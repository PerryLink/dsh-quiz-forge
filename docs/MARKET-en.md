# dsh-quiz-forge — Market Details

**Offline Exam Assembler & Grader**: Parses and deduplicates local Markdown question banks, deterministically assembles exams by exact target points, difficulty ratios, and excluded history IDs, grades objective answers in batch, diagnoses weak topics, and exports separate student and answer-key papers.

## Problem Solved

Asking an LLM to assemble an exam directly often yields wrong point totals, skewed difficulty distributions, or repeated questions from recent tests. `dsh-quiz-forge` (Cordis row ID `perrylink-quiz-forge`) uses deterministic difficulty-budget allocation and subset-sum dynamic programming across 5 local offline tools.

## Registered Tools

| Tool | Risk Level | Purpose |
| :--- | :---: | :--- |
| `quiz_import_bank` | R1 (local write) | Imports and content-hash deduplicates local question banks from Markdown or JSON |
| `quiz_assemble_paper` | R0 (read-only) | Deterministically selects questions by exact total points, difficulty mix, and exclusions |
| `quiz_grade_objective` | R0 (read-only) | Batch-grades single-choice, multi-choice, and true/false answers with score bands |
| `quiz_diagnose_gaps` | R0 (read-only) | Ranks weak topics and high-miss questions by error rate for targeted review |
| `quiz_export_docs` | R1 (local write) | Exports separate clean student exam papers and teacher answer-key documents |

## Security & Privacy Boundaries

- **Execution Isolation (Plugin Local-Only)**: Question banks, exams, student submissions, and analytics run completely offline with zero outbound plugin traffic.
- **End-to-End Data Boundary (Host-Managed)**: Aggregated score distributions and gap reports enter the host LLM context; use anonymized `studentId` codes instead of real student names.
- **Grading Scope**: `quiz_grade_objective` targets deterministic objective items (normalizing multi-choice letter order); open-ended responses remain teacher-graded.

## Compatibility & Interop

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (adapted for `0.4.1-alpha.1` PTC default mode)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Ecosystem**: Pairs with `dsh-officegen` (Word/PDF formatting) and `dsh-ingest` (digitizing legacy paper exams).
- **License**: [Apache-2.0](../LICENSE)
