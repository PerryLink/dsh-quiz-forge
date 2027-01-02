# dsh-quiz-forge 实拍截图分镜草案

> 本文件仅记录实拍规划；在 `docs/screenshots/` 下生成真实 `1440×900` PNG 前，**严禁**在 11 语 README 中插入占位 `<img>` 路径。

## 拍摄目录与规格

- 本机落盘目录：`C:\dshcap\dsh-quiz-forge\`
- 分辨率与比例：`1440×900`（PNG，使用合成数学题库与匿名学号样例，严禁包含真实学生姓名或隐私成绩）

## 3 图分镜计划

1. `01-import-and-assemble.png` — 在 DSH 会话中调用 `quiz_import_bank` 与 `quiz_assemble_paper`，展示排除近期题号后精确凑出 100 分、易/中/难 30%/50%/20% 的组卷结果。
2. `02-grade-and-diagnose.png` — 调用 `quiz_grade_objective` 与 `quiz_diagnose_gaps`，展示匿名学号批量阅卷、成绩分段分布与薄弱知识点错误率排序。
3. `03-separate-export.png` — 调用 `quiz_export_docs` 后展示分离生成的学生打印卷（仅题干选项）与教师答案解析卷对比预览。
