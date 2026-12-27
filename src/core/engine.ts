import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

export type Difficulty = 'easy' | 'medium' | 'hard';
export type QuestionType = 'single_choice' | 'multi_choice' | 'true_false' | 'short_answer';

export interface QuizQuestion {
  id: string;
  type: QuestionType;
  topic: string;
  difficulty: Difficulty;
  points: number;
  stem: string;
  options: string[];
  answer: string;
  explanation: string;
}

export interface QuizBank {
  schemaVersion: 1;
  questions: QuizQuestion[];
}

export interface AssembledPaper {
  paperId: string;
  title: string;
  totalPoints: number;
  questionIds: string[];
  questions: QuizQuestion[];
  difficultyBreakdown: Record<Difficulty, number>;
}

function atomicWrite(filePath: string, content: string): void {
  const abs = resolve(filePath);
  mkdirSync(dirname(abs), { recursive: true });
  const tmp = `${abs}.${process.pid}.${Date.now()}.tmp`;
  writeFileSync(tmp, content, 'utf8');
  renameSync(tmp, abs);
}

export function loadQuizBank(bankPath: string): QuizBank {
  const abs = resolve(bankPath);
  if (!existsSync(abs)) return { schemaVersion: 1, questions: [] };
  const parsed = JSON.parse(readFileSync(abs, 'utf8')) as Partial<QuizBank>;
  return { schemaVersion: 1, questions: Array.isArray(parsed.questions) ? parsed.questions : [] };
}

export function saveQuizBank(bankPath: string, bank: QuizBank): void {
  atomicWrite(bankPath, JSON.stringify(bank, null, 2) + '\n');
}

export function importQuestionBank(input: {
  bankPath: string;
  rawMarkdown?: string;
  questions?: Array<Omit<QuizQuestion, 'id'> & { id?: string }>;
}): { imported: number; deduplicated: number; totalQuestions: number } {
  const bank = loadQuizBank(input.bankPath);
  const existing = new Set(bank.questions.map((q) => q.id));
  const incoming: QuizQuestion[] = [];

  if (input.questions) {
    for (const q of input.questions) {
      const id = q.id ?? `q_${createHash('sha256').update(`${q.topic}:${q.stem}`).digest('hex').slice(0, 8)}`;
      incoming.push({ ...q, id });
    }
  }

  if (input.rawMarkdown) {
    const blocks = input.rawMarkdown
      .replace(/\r\n/g, '\n')
      .split(/\n(?=###\s+|\d+\.\s+)/)
      .map((b) => b.trim())
      .filter((b) => b.length >= 6);

    for (const block of blocks) {
      const lines = block.split('\n').map((l) => l.trim()).filter(Boolean);
      const stem = lines[0].replace(/^(?:###\s+|\d+\.\s+)/, '').trim();
      const options = lines.filter((l) => /^[A-F][.、)]\s*/.test(l));
      const answer = /(?:答案|Answer)[：:\s]+([A-Za-z0-9,，对错TF]+)/i.exec(block)?.[1]?.trim().toUpperCase() ?? '';
      const topic = /(?:知识点|Topic)[：:\s]+([^\n]+)/i.exec(block)?.[1]?.trim() ?? '通用';
      const diffRaw = /(?:难度|Difficulty)[：:\s]+(easy|medium|hard|易|中|难)/i.exec(block)?.[1]?.toLowerCase() ?? 'medium';
      const difficulty: Difficulty =
        diffRaw === 'easy' || diffRaw === '易' ? 'easy' : diffRaw === 'hard' || diffRaw === '难' ? 'hard' : 'medium';
      const points = Number(/(?:分值|Points)[：:\s]+(\d+)/i.exec(block)?.[1] ?? 5);
      const explanation = /(?:解析|Explanation)[：:\s]+([^\n]+)/i.exec(block)?.[1]?.trim() ?? '';
      const type: QuestionType = options.length >= 2 ? (answer.length > 1 ? 'multi_choice' : 'single_choice') : 'short_answer';
      const id = `q_${createHash('sha256').update(`${topic}:${stem}`).digest('hex').slice(0, 8)}`;
      incoming.push({ id, type, topic, difficulty, points, stem, options, answer, explanation });
    }
  }

  let imported = 0;
  let deduplicated = 0;
  for (const q of incoming) {
    if (existing.has(q.id)) {
      deduplicated += 1;
      continue;
    }
    existing.add(q.id);
    bank.questions.push(q);
    imported += 1;
  }

  saveQuizBank(input.bankPath, bank);
  return { imported, deduplicated, totalQuestions: bank.questions.length };
}

export function assembleExamPaper(input: {
  bankPath: string;
  title: string;
  targetTotalPoints: number;
  difficultyRatio?: { easy: number; medium: number; hard: number };
  excludeQuestionIds?: string[];
  topics?: string[];
}): AssembledPaper {
  const bank = loadQuizBank(input.bankPath);
  const exclude = new Set(input.excludeQuestionIds ?? []);
  const topicFilter = input.topics && input.topics.length > 0 ? new Set(input.topics) : null;

  const pool = bank.questions
    .filter((q) => !exclude.has(q.id) && (!topicFilter || topicFilter.has(q.topic)))
    .sort((a, b) => a.id.localeCompare(b.id));

  const ratio = input.difficultyRatio ?? { easy: 0.3, medium: 0.5, hard: 0.2 };
  const budgets: Record<Difficulty, number> = {
    easy: Math.round(input.targetTotalPoints * ratio.easy),
    medium: Math.round(input.targetTotalPoints * ratio.medium),
    hard: input.targetTotalPoints - Math.round(input.targetTotalPoints * ratio.easy) - Math.round(input.targetTotalPoints * ratio.medium),
  };

  const picked: QuizQuestion[] = [];
  const used = new Set<string>();
  const pickedPts: Record<Difficulty, number> = { easy: 0, medium: 0, hard: 0 };

  const tryPickForDiff = (diff: Difficulty) => {
    const candidates = pool.filter((q) => q.difficulty === diff && !used.has(q.id)).sort((a, b) => b.points - a.points);
    for (const q of candidates) {
      if (pickedPts[diff] + q.points <= budgets[diff]) {
        picked.push(q);
        used.add(q.id);
        pickedPts[diff] += q.points;
      }
    }
  };

  tryPickForDiff('hard');
  tryPickForDiff('medium');
  tryPickForDiff('easy');

  // Fill exact remaining points deterministically using subset-sum DP if needed
  let currentTotal = picked.reduce((s, q) => s + q.points, 0);
  const remainingTarget = input.targetTotalPoints - currentTotal;
  if (remainingTarget > 0) {
    const leftovers = pool.filter((q) => !used.has(q.id) && q.points <= remainingTarget);
    const dp = new Map<number, QuizQuestion[]>();
    dp.set(0, []);
    for (const q of leftovers) {
      const entries = Array.from(dp.entries());
      for (const [sum, list] of entries) {
        const next = sum + q.points;
        if (next <= remainingTarget && !dp.has(next)) {
          dp.set(next, [...list, q]);
        }
      }
    }
    const exact = dp.get(remainingTarget);
    if (exact) {
      for (const q of exact) {
        picked.push(q);
        used.add(q.id);
        pickedPts[q.difficulty] += q.points;
      }
      currentTotal = input.targetTotalPoints;
    } else {
      // Closest reachable sum <= remainingTarget
      const bestSum = Math.max(...Array.from(dp.keys()));
      for (const q of dp.get(bestSum) ?? []) {
        picked.push(q);
        used.add(q.id);
        pickedPts[q.difficulty] += q.points;
      }
      currentTotal += bestSum;
    }
  }

  const paperId = `paper_${createHash('sha256').update(`${input.title}:${picked.map((q) => q.id).join(',')}`).digest('hex').slice(0, 8)}`;
  return {
    paperId,
    title: input.title,
    totalPoints: currentTotal,
    questionIds: picked.map((q) => q.id),
    questions: picked,
    difficultyBreakdown: pickedPts,
  };
}

export interface StudentSubmission {
  studentId: string;
  answers: Record<string, string>;
}

export interface GradedStudent {
  studentId: string;
  score: number;
  maxScore: number;
  accuracyPct: number;
  wrongQuestionIds: string[];
}

export function gradeObjectiveSubmissions(input: {
  bankPath: string;
  questionIds: string[];
  submissions: StudentSubmission[];
}): {
  results: GradedStudent[];
  classAverage: number;
  highestScore: number;
  lowestScore: number;
  distribution: Record<string, number>;
} {
  const bank = loadQuizBank(input.bankPath);
  const qMap = new Map(bank.questions.map((q) => [q.id, q]));
  const paperQs = input.questionIds.map((id) => qMap.get(id)).filter((q): q is QuizQuestion => Boolean(q));
  const maxScore = paperQs.reduce((s, q) => s + q.points, 0);

  const distribution: Record<string, number> = { '90-100%': 0, '80-89%': 0, '60-79%': 0, '<60%': 0 };
  const results: GradedStudent[] = [];

  for (const sub of input.submissions) {
    let score = 0;
    const wrongQuestionIds: string[] = [];
    for (const q of paperQs) {
      const expected = q.answer.replace(/[^A-Za-z0-9对错TF]/g, '').toUpperCase().split('').sort().join('');
      const actual = (sub.answers[q.id] ?? '').replace(/[^A-Za-z0-9对错TF]/g, '').toUpperCase().split('').sort().join('');
      if (expected && actual === expected) {
        score += q.points;
      } else {
        wrongQuestionIds.push(q.id);
      }
    }
    const pct = maxScore > 0 ? Number(((score / maxScore) * 100).toFixed(1)) : 0;
    if (pct >= 90) distribution['90-100%'] += 1;
    else if (pct >= 80) distribution['80-89%'] += 1;
    else if (pct >= 60) distribution['60-79%'] += 1;
    else distribution['<60%'] += 1;

    results.push({ studentId: sub.studentId, score, maxScore, accuracyPct: pct, wrongQuestionIds });
  }

  const scores = results.map((r) => r.score);
  const classAverage = scores.length ? Number((scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(2)) : 0;
  return {
    results,
    classAverage,
    highestScore: scores.length ? Math.max(...scores) : 0,
    lowestScore: scores.length ? Math.min(...scores) : 0,
    distribution,
  };
}

export function diagnoseWeakTopics(input: {
  bankPath: string;
  questionIds: string[];
  submissions: StudentSubmission[];
}): {
  weakTopics: Array<{ topic: string; errorRatePct: number; wrongCount: number; totalAttempts: number }>;
  hardestQuestions: Array<{ questionId: string; topic: string; errorRatePct: number }>;
} {
  const bank = loadQuizBank(input.bankPath);
  const qMap = new Map(bank.questions.map((q) => [q.id, q]));
  const graded = gradeObjectiveSubmissions(input);

  const topicStats = new Map<string, { wrong: number; total: number }>();
  const qWrongCounts = new Map<string, number>();

  for (const qId of input.questionIds) {
    const q = qMap.get(qId);
    if (!q) continue;
    const entry = topicStats.get(q.topic) ?? { wrong: 0, total: 0 };
    entry.total += input.submissions.length;
    topicStats.set(q.topic, entry);
    qWrongCounts.set(qId, 0);
  }

  for (const r of graded.results) {
    for (const qId of r.wrongQuestionIds) {
      qWrongCounts.set(qId, (qWrongCounts.get(qId) ?? 0) + 1);
      const q = qMap.get(qId);
      if (q) {
        const entry = topicStats.get(q.topic);
        if (entry) entry.wrong += 1;
      }
    }
  }

  const weakTopics = Array.from(topicStats.entries())
    .map(([topic, s]) => ({
      topic,
      errorRatePct: s.total > 0 ? Number(((s.wrong / s.total) * 100).toFixed(1)) : 0,
      wrongCount: s.wrong,
      totalAttempts: s.total,
    }))
    .sort((a, b) => b.errorRatePct - a.errorRatePct);

  const hardestQuestions = Array.from(qWrongCounts.entries())
    .map(([questionId, wrong]) => ({
      questionId,
      topic: qMap.get(questionId)?.topic ?? '通用',
      errorRatePct:
        input.submissions.length > 0 ? Number(((wrong / input.submissions.length) * 100).toFixed(1)) : 0,
    }))
    .sort((a, b) => b.errorRatePct - a.errorRatePct)
    .slice(0, 10);

  return { weakTopics, hardestQuestions };
}

export function exportPaperAndKey(input: {
  bankPath: string;
  title: string;
  questionIds: string[];
  paperOutputPath: string;
  answerKeyOutputPath: string;
}): { paperOutputPath: string; answerKeyOutputPath: string; questionCount: number; totalPoints: number } {
  const bank = loadQuizBank(input.bankPath);
  const qMap = new Map(bank.questions.map((q) => [q.id, q]));
  const qs = input.questionIds.map((id) => qMap.get(id)).filter((q): q is QuizQuestion => Boolean(q));
  const totalPoints = qs.reduce((s, q) => s + q.points, 0);

  const paperLines = [`# ${input.title}`, '', `总分：${totalPoints} 分 | 题量：${qs.length} 题`, ''];
  const keyLines = [`# ${input.title} — 参考答案与解析`, ''];

  qs.forEach((q, idx) => {
    paperLines.push(`### ${idx + 1}. (${q.points}分) ${q.stem}`, '');
    for (const opt of q.options) paperLines.push(`- ${opt}`);
    paperLines.push('');

    keyLines.push(`- **第 ${idx + 1} 题**（${q.topic} / ${q.difficulty} / ${q.points}分）：答案 **${q.answer}**${q.explanation ? ` — ${q.explanation}` : ''}`);
  });

  const pOut = resolve(input.paperOutputPath);
  const kOut = resolve(input.answerKeyOutputPath);
  atomicWrite(pOut, paperLines.join('\n') + '\n');
  atomicWrite(kOut, keyLines.join('\n') + '\n');

  return {
    paperOutputPath: pOut,
    answerKeyOutputPath: kOut,
    questionCount: qs.length,
    totalPoints,
  };
}
