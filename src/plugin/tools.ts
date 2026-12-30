import { defineTool } from '@deepseek-ai/dsh-tools'
import {
  assembleExamPaper,
  diagnoseWeakTopics,
  exportPaperAndKey,
  gradeObjectiveSubmissions,
  importQuestionBank,
} from '../core/engine.js'

const MAX_OUTPUT_BYTES = 7800

function boundedJson(payload: unknown): string {
  const text = JSON.stringify(payload, null, 2)
  if (Buffer.byteLength(text, 'utf8') <= MAX_OUTPUT_BYTES) return text
  return `${text.slice(0, MAX_OUTPUT_BYTES - 80)}\n... [truncated to <=8KB]`
}

function text(value: string): { type: 'text'; text: string }[] {
  return [{ type: 'text', text: value }]
}

export function createQuizForgeTools() {
  const importBankTool = defineTool({
    name: 'quiz_import_bank',
    description: 'Reverse-parse Markdown/text or structured questions into a deduplicated local question bank.',
    parameters: {
      bankPath: { type: 'string', required: true, description: 'Local question bank path' },
      rawMarkdown: { type: 'string' },
      questions: {
        type: 'array',
        items: {
          type: 'object',
          additionalProperties: false,
          properties: {
            id: { type: 'string' },
            type: { type: 'string', enum: ['single_choice', 'multi_choice', 'true_false', 'short_answer'], required: true },
            topic: { type: 'string', required: true },
            difficulty: { type: 'string', enum: ['easy', 'medium', 'hard'], required: true },
            points: { type: 'integer', required: true },
            stem: { type: 'string', required: true },
            options: { type: 'array', items: { type: 'string' }, default: [] },
            answer: { type: 'string', required: true },
            explanation: { type: 'string', default: '' },
          },
        },
      },
    },
    output: {
      schema: { type: 'string' },
      render: (_args, value) => text(value),
    },
    async execute(args) {
      const questions = args.questions?.map((q) => ({
        ...q,
        options: q.options ?? [],
        explanation: q.explanation ?? '',
      }))
      return boundedJson(importQuestionBank({ ...args, questions }))
    },
  })

  const assemblePaperTool = defineTool({
    name: 'quiz_assemble_paper',
    description:
      'Deterministically assemble an exam paper matching target total points and difficulty ratios while excluding recent exam question IDs.',
    parameters: {
      bankPath: { type: 'string', required: true },
      title: { type: 'string', required: true },
      targetTotalPoints: { type: 'integer', required: true },
      difficultyRatio: {
        type: 'object',
        additionalProperties: false,
        properties: {
          easy: { type: 'number', required: true },
          medium: { type: 'number', required: true },
          hard: { type: 'number', required: true },
        },
        description: 'Target easy/medium/hard ratios (sum to 1)',
      },
      excludeQuestionIds: { type: 'array', items: { type: 'string' } },
      topics: { type: 'array', items: { type: 'string' } },
    },
    output: {
      schema: { type: 'string' },
      render: (_args, value) => text(value),
    },
    isConcurrencySafe: () => true,
    async execute(args) {
      return boundedJson(assembleExamPaper(args))
    },
  })

  const SUBMISSIONS_SCHEMA = {
    type: 'array',
    required: true,
    items: {
      type: 'object',
      additionalProperties: false,
      properties: {
        studentId: { type: 'string', required: true },
        answers: { type: 'object', additionalProperties: true, required: true, description: 'Question ID to answer map' },
      },
    },
  } as const

  const gradeTool = defineTool({
    name: 'quiz_grade_objective',
    description: 'Batch-grade objective student submissions and compute class score distribution.',
    parameters: {
      bankPath: { type: 'string', required: true },
      questionIds: { type: 'array', items: { type: 'string' }, required: true },
      submissions: SUBMISSIONS_SCHEMA,
    },
    output: {
      schema: { type: 'string' },
      render: (_args, value) => text(value),
    },
    isConcurrencySafe: () => true,
    async execute(args) {
      const submissions = args.submissions.map((s) => ({
        studentId: s.studentId,
        answers: s.answers as Record<string, string>,
      }))
      return boundedJson(gradeObjectiveSubmissions({ ...args, submissions }))
    },
  })

  const diagnoseTool = defineTool({
    name: 'quiz_diagnose_gaps',
    description: 'Diagnose weak knowledge topics and highest-error questions across class submissions.',
    parameters: {
      bankPath: { type: 'string', required: true },
      questionIds: { type: 'array', items: { type: 'string' }, required: true },
      submissions: SUBMISSIONS_SCHEMA,
    },
    output: {
      schema: { type: 'string' },
      render: (_args, value) => text(value),
    },
    isConcurrencySafe: () => true,
    async execute(args) {
      const submissions = args.submissions.map((s) => ({
        studentId: s.studentId,
        answers: s.answers as Record<string, string>,
      }))
      return boundedJson(diagnoseWeakTopics({ ...args, submissions }))
    },
  })

  const exportDocsTool = defineTool({
    name: 'quiz_export_docs',
    description: 'Export a clean printable student exam paper and a separate teacher answer key.',
    parameters: {
      bankPath: { type: 'string', required: true },
      title: { type: 'string', required: true },
      questionIds: { type: 'array', items: { type: 'string' }, required: true },
      paperOutputPath: { type: 'string', required: true },
      answerKeyOutputPath: { type: 'string', required: true },
    },
    output: {
      schema: { type: 'string' },
      render: (_args, value) => text(value),
    },
    async execute(args) {
      return boundedJson(exportPaperAndKey(args))
    },
  })

  return [importBankTool, assemblePaperTool, gradeTool, diagnoseTool, exportDocsTool]
}
