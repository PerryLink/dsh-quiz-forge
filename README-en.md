<div align="center">

# dsh-quiz-forge

**Offline question-bank manager, deterministic constraint-based exam assembler, and learning-gap diagnostician for DeepSeek Harness: parses Markdown banks, assembles exact-score exams with difficulty ratios and history exclusions, batch-grades objective tests, diagnoses weak topics, and exports separate student and answer-key papers.**

[简体中文](README.md) | **English** | [繁體中文](README-zh-TW.md) | [日本語](README-ja.md) | [한국어](README-ko.md) | [हिन्दी](README-hi.md) | [Español](README-es.md) | [Português](README-pt.md) | [Français](README-fr.md) | [Deutsch](README-de.md) | [Русский](README-ru.md)

`v0.1.2` · DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · [Apache-2.0](LICENSE) · [Market Details](docs/MARKET-en.md)

</div>

`dsh-quiz-forge` (Cordis row ID `perrylink-quiz-forge`) serves teachers, teaching assistants, and corporate trainers. Using deterministic difficulty-budget allocation and subset-sum dynamic programming, it assembles exams matching target scores and difficulty ratios while excluding recent questions, batch-grades objective answers, ranks weak topics, and exports clean student papers separate from teacher answer keys.

## Quick Start

1. Install the plugin in your DSH workspace:

```bash
dsh plugin --profile <name> add dsh-quiz-forge
```

2. Verify `perrylink-quiz-forge` is mounted in your profile:

```powershell
dsh --profile <name> --dump-config | Select-String 'perrylink-quiz-forge'
```

3. Try your first prompt:

> Import `./exams/math-bank.md` into the local question bank, exclude the 5 questions from last month's test, assemble an exact 100-point midterm at 30% easy / 50% medium / 20% hard, and export separate printable student and teacher answer-key papers.

Uninstall with `dsh plugin --profile <name> remove dsh-quiz-forge`. You can also browse and install via the PerryLink catalog source in DSH Desktop Market.

## Core Capabilities

- **Markdown Bank Parsing & Deduplication**: Extracts stems, options, keys, topics, difficulty, and point values with content-hash deduplication.
- **Deterministic Constraint Assembly**: Solves target totals via difficulty budgets and subset-sum DP (reporting actual `totalPoints` if an exact sum is unattainable) while honoring `excludeQuestionIds`.
- **Batch Objective Grading**: Normalizes multi-choice letter order and case (`BA` matches `AB`), outputting per-student scores, missed items, class averages, and 90+/80+/60+/<60 bands.
- **Weak-Topic Diagnostics & Separate Export**: Ranks topics and questions by error rate and atomically writes separate student exams (questions only) and teacher answer keys.

## Commands, Tools & UI

Registers 5 core tools with no standalone Web UI:

| Tool | Risk Level | Purpose |
| :--- | :--- | :--- |
| `quiz_import_bank` | R1 (local write) | Imports and deduplicates local question banks from Markdown or structured JSON |
| `quiz_assemble_paper` | R0 (read-only) | Deterministically assembles exams by target points, difficulty mix, and exclusions |
| `quiz_grade_objective` | R0 (read-only) | Batch-grades objective student answers and computes class averages and score bands |
| `quiz_diagnose_gaps` | R0 (read-only) | Ranks weak topics and high-miss questions by error rate |
| `quiz_export_docs` | R1 (local write) | Exports separate printable student exam papers and teacher answer-key documents |

## Configuration

No extra configuration keys are required. Mounting is handled automatically by `cordis.patch.yml`:

```yaml
- insert:
    - id: perrylink-quiz-forge
      name: 'dsh-quiz-forge'
```

## Security Boundaries & Compatibility

- **Dual-Axis Privacy Boundary**: Axis 1 Execution Isolation is `Plugin Local-Only` (banks, exams, submissions, and analytics run locally offline). Axis 2 End-to-End Data Boundary is `Egress: Unknown (Host-Managed)` (use anonymized `studentId` codes rather than real student names).
- **Grading & Interop Scope**: `quiz_grade_objective` covers single-choice, multi-choice, and true/false items; open-ended questions remain teacher-graded. Pairs with `dsh-officegen` and `dsh-ingest`.
- **Compatibility**: DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adapted for `0.4.1-alpha.1` PTC default mode); Node.js `^24.22.3 || >=26.13.1`; zero native dependencies.

## Development & License

```bash
pnpm install
pnpm run check
```

Released under the [Apache-2.0](LICENSE) license.
