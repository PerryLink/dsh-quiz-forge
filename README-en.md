# dsh-quiz-forge

[简体中文](README.md) | English

> Exam and quiz generator with question-bank management, blueprint-based paper assembly, deterministic objective grading, and knowledge-gap diagnostics (`perrylink-quiz-forge`).

<!-- automd:compat -->
- **DSH Compatibility**: `>=0.4.0-rc.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25 || >=26.13.1`
- **Data Flow**: 100% local question bank and grading engine; zero student data uploaded
- **License**: Apache-2.0
<!-- /automd:compat -->

## Overview

`dsh-quiz-forge` helps educators, trainers, and self-learners build structured assessments without manual formatting or grading errors. Import question banks, assemble balanced exam papers by topic and difficulty blueprint, grade objective responses deterministically, diagnose weak knowledge points, and export clean exam/answer sheets.

## Quick Start

Install the plugin in DeepSeek Harness:

```bash
dsh plugin add dsh-quiz-forge
```

Or configure it in `cordis.patch.yml`:

```yaml
plugins:
  perrylink-quiz-forge:
    bankDir: ~/.dsh/quiz-forge
```

**First prompt to try**:

> Import `linear-algebra-bank.json`, assemble a 20-question midterm (40% easy, 40% medium, 20% hard), grade these student answers, diagnose the weakest chapters, and export both student and answer-key sheets.

## Core Capabilities

- **Structured Question Bank Import**: Validates stems, options, answer keys, difficulty tags, and knowledge points (`quiz_import_bank`).
- **Blueprint Paper Assembly**: Generates balanced exams respecting topic weights, difficulty ratios, and zero-duplicate constraints (`quiz_assemble_paper`).
- **Deterministic Objective Grading**: Scores single-choice, multi-choice, true/false, and exact fill-in-the-blank answers with zero arithmetic errors (`quiz_grade_objective`).
- **Knowledge-Gap Diagnostics**: Aggregates accuracy by knowledge tag to identify weak concepts for targeted review (`quiz_diagnose_gaps`).
- **Dual-Version Export**: Outputs clean student papers and separate teacher answer keys with explanations (`quiz_export_docs`).

## How It Works

1. Load questions into the local bank via `quiz_import_bank`.
2. Assemble a balanced test via `quiz_assemble_paper` and export printable sheets via `quiz_export_docs`.
3. Grade submissions (`quiz_grade_objective`) and run mastery diagnostics (`quiz_diagnose_gaps`).

## Tools

| Tool | Purpose | Side Effects |
| --- | --- | --- |
| `quiz_import_bank` | Validate and import a JSON/Markdown question bank into local storage | Writes local bank |
| `quiz_assemble_paper` | Assemble an exam paper matching topic, difficulty, and point blueprints | Writes paper manifest |
| `quiz_grade_objective` | Deterministically grade objective answers and compute exact scores | Read-only |
| `quiz_diagnose_gaps` | Analyze error patterns by knowledge point and difficulty band | Read-only |
| `quiz_export_docs` | Export separate student exam and teacher answer-key Markdown/HTML docs | Writes output files |

## Configuration

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `bankDir` | `string` | `~/.dsh/quiz-forge` | Local directory for question banks and generated papers |

## Security & Privacy Boundaries

- **Local-Only Student Records**: Grades, submissions, and proprietary exam banks stay strictly on disk.
- **Deterministic Scoring**: Objective grading runs in pure TypeScript logic—never LLM approximation.

## Compatibility

Tested against DeepSeek Harness `0.4.0-rc.1`, `@deepseek-ai/cordis` `4.2.x`, and Node.js `24.9+`.

## FAQ

**Does it support partial credit on multiple-select questions?**
Yes. `quiz_grade_objective` supports configurable all-or-nothing or partial-credit scoring modes.

## Ecosystem

Part of the **PerryLink DSH Plugin Ecosystem**. Pairs with `dsh-read-vocab` and `dsh-ebook-desk` for study workflows.

## Development & License

```bash
pnpm install
pnpm run check
```

Licensed under the **Apache-2.0** License.

<!-- automd:footer -->
