import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  assembleExamPaper,
  diagnoseWeakTopics,
  exportPaperAndKey,
  gradeObjectiveSubmissions,
  importQuestionBank,
} from '../dist/core/engine.js';
import { apply, inject, name } from '../dist/plugin/index.js';

test('quiz-forge import, exact-point constraint assembly, grading, weak-topic diagnosis & export', () => {
  const dir = mkdtempSync(join(tmpdir(), 'dsh-quiz-forge-'));
  try {
    const bankPath = join(dir, 'bank.json');
    const imp = importQuestionBank({
      bankPath,
      questions: [
        { type: 'single_choice', topic: '函数', difficulty: 'easy', points: 10, stem: 'Q1', options: ['A. 1', 'B. 2'], answer: 'A', explanation: '基础' },
        { type: 'single_choice', topic: '概率', difficulty: 'medium', points: 20, stem: 'Q2', options: ['A. 1', 'B. 2'], answer: 'B', explanation: '条件概率' },
        { type: 'single_choice', topic: '微积分', difficulty: 'hard', points: 20, stem: 'Q3', options: ['A. 1', 'B. 2'], answer: 'A', explanation: '求导' },
        { type: 'single_choice', topic: '函数', difficulty: 'medium', points: 10, stem: 'Q4', options: ['A. 1', 'B. 2'], answer: 'B', explanation: '单调性' },
      ],
    });
    assert.equal(imp.imported, 4);

    const paper = assembleExamPaper({
      bankPath,
      title: '期中测验',
      targetTotalPoints: 50,
      difficultyRatio: { easy: 0.2, medium: 0.4, hard: 0.4 },
    });
    assert.equal(paper.totalPoints, 50);

    const subs = [
      { studentId: 'S01', answers: Object.fromEntries(paper.questions.map((q) => [q.id, q.answer])) },
      { studentId: 'S02', answers: Object.fromEntries(paper.questions.map((q) => [q.id, q.topic === '微积分' ? 'B' : q.answer])) },
    ];
    const graded = gradeObjectiveSubmissions({ bankPath, questionIds: paper.questionIds, submissions: subs });
    assert.equal(graded.highestScore, 50);
    assert.equal(graded.lowestScore, 30);

    const diag = diagnoseWeakTopics({ bankPath, questionIds: paper.questionIds, submissions: subs });
    assert.equal(diag.weakTopics[0].topic, '微积分');
    assert.equal(diag.weakTopics[0].errorRatePct, 50);

    const paperMd = join(dir, 'paper.md');
    const keyMd = join(dir, 'key.md');
    const exp = exportPaperAndKey({
      bankPath,
      title: '期中测验',
      questionIds: paper.questionIds,
      paperOutputPath: paperMd,
      answerKeyOutputPath: keyMd,
    });
    assert.equal(exp.totalPoints, 50);
    assert.ok(!readFileSync(paperMd, 'utf8').includes('参考答案'));
    assert.ok(readFileSync(keyMd, 'utf8').includes('参考答案'));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('plugin entry registers 5 tools', () => {
  assert.equal(name, 'dsh-quiz-forge');
  assert.deepEqual(inject, ['tools']);
  const registered = [];
  let cleanup;
  apply({
    fiber: { uid: 6, signal: { aborted: false } },
    tools: {
      register(t) {
        registered.push(t.name);
        return () => {};
      },
    },
    effect(fn) {
      cleanup = fn();
    },
  });
  assert.equal(registered.length, 5);
  cleanup();
});
