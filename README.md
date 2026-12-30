# dsh-quiz-forge

[![npm version](https://img.shields.io/npm/v/dsh-quiz-forge?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-quiz-forge)
[![License: Apache-2.0](https://img.shields.io/badge/license-Apache--2.0-3366CC?style=flat-square&labelColor=2B3245)](LICENSE)
[![dshfind downloads](https://dshfind.com/api/badge/PerryLink/dsh-quiz-forge?metric=downloads)](https://dshfind.com/plugins/PerryLink/dsh-quiz-forge?ref=badge)

简体中文 | [English](README-en.md)

**面向 DeepSeek Harness 的离线题库管理、确定性约束组卷与学情诊断插件：支持 Markdown 题库反解析、精确总分与难度配比组卷（排除近期已考题）、客观题批量阅卷、班级薄弱知识点诊断及学生卷/答案卷分离导出。**

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式） · Node `^24.22.3 || >=26.13.1` · Apache-2.0 · Zero native deps
<!-- /automd:compat -->

> **双轴隐私边界**：轴1 执行隔离：`Plugin Local-Only`（题库、试卷、学生作答与成绩统计全部在本机离线运行，零学生数据外泄）；轴2 端到端数据边界：`Egress: Unknown (Host-Managed)`（班级成绩分布与薄弱知识点诊断报告会进入宿主 LLM 上下文，建议用学号/匿名代号替代真实姓名）。

## 简介

`dsh-quiz-forge`（Cordis 行 ID `perrylink-quiz-forge`）面向一线教师、高校助教与企业内训师。让大模型直接出卷常常总分算不对、难度配比失衡或重复考上周刚考过的原题。本插件采用确定性约束求解与子集和凑分算法，严格满足目标总分与易/中/难比例并排除指定历史题号；考后一键批量批改客观题、输出成绩分段分布与按错误率排序的薄弱知识点清单，并将学生试卷与教师答案解析卷分离导出。

## 快速上手

1. 在 DSH 工作区安装插件：

```bash
dsh plugin --profile <name> add dsh-quiz-forge
```

2. 确认 profile 中已挂载 `perrylink-quiz-forge`：

```powershell
dsh --profile <name> --dump-config | Select-String 'perrylink-quiz-forge'
```

### 装完后第一句试试

> 把 `./exams/math-bank.md` 导入本地题库，排除上次月考的 5 道题，按易 30%、中 50%、难 20% 组一套精确 100 分的期中卷，分别导出学生打印卷和教师答案解析卷。

卸载请执行 `dsh plugin --profile <name> remove dsh-quiz-forge`。


### 从 DSH Desktop 市场安装

所有 PerryLink 插件均可在 DSH Desktop 内置市场中浏览：**市场 → 来源 → 添加来源 → 粘贴** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ 选中**。安装仍需通过市场的 npm 身份校验与你的确认。

## 核心能力

- **Markdown 题库反解析与去重**：自动解析题干、选项、标准答案、知识点、难度与分值并按内容哈希去重。
- **确定性约束组卷**：基于难度预算分配 + 子集和动态规划精确凑足目标总分，支持排除近期已考 `excludeQuestionIds` 与限定知识点范围。
- **批量客观题阅卷**：自动归一多选字母排序与大小写，输出个人得分、错题列表、班级均分、最高/最低分与 90+/80+/60+/<60 分段分布。
- **薄弱知识点与高频错题诊断**：按知识点错误率与单题错误率双维度排序，精准定位下节课讲评重点。
- **卷答严格分离导出**：同时原子生成不含答案的学生试卷与附解析的教师参考答案卷，防误发泄题。

## 工作原理

`quiz_import_bank` 维护本地 JSON 题库；`quiz_assemble_paper` 确定性选出满足约束的题号集合；`quiz_export_docs` 分别渲染学生卷与答案卷；考后经 `quiz_grade_objective` 与 `quiz_diagnose_gaps` 完成批改与学情诊断。

## 命令、工具与界面

插件注册 5 个核心工具，无独立 Web UI：

| 工具名 | 权限/风险 | 用途 |
| --- | --- | --- |
| `quiz_import_bank` | R1（本地写入） | 从 Markdown 文本或结构化数组导入并去重本地题库 |
| `quiz_assemble_paper` | R0（只读） | 按精确总分、难度比例与排除题号确定性组装试卷 |
| `quiz_grade_objective` | R0（只读） | 批量批改学生客观题作答并统计班级均分与成绩分布 |
| `quiz_diagnose_gaps` | R0（只读） | 按知识点与单题错误率排序，输出班级薄弱环节诊断 |
| `quiz_export_docs` | R1（本地写入） | 分别导出干净的可打印学生试卷与独立教师答案解析卷 |

## 配置

```yaml
- insert:
    - id: perrylink-quiz-forge
      name: 'dsh-quiz-forge'
```

## 安全边界、权限与已知限制

- **学生隐私保护**：建议在 `studentId` 中使用学号或匿名编码，全流程离线零云端上传。
- **主观题边界**：`quiz_grade_objective` 专注单选、多选与判断等确定性客观题批改；开放式简答题仍由教师复核给分。

## 兼容性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式）
- **Node.js**：`^24.22.3 || >=26.13.1`
- **Peer Dependencies**：`@deepseek-ai/dsh-tools >=0.4.0-rc.1 <0.5.0-0`、`@deepseek-ai/cordis >=4.0.5 <5.0.0`

## FAQ

- **多选题学生填 `BA` 而标准答案是 `AB` 会判错吗？**
  不会。阅卷引擎会对客观题选项字母做规范化排序比对，`BA` 与 `AB` 均判正确。
- **如果题库里现有分值组合凑不出精确 100 分怎么办？**
  子集和算法会自动返回不超过目标总分的最优可达组合，并在返回结果中明确标出实际 `totalPoints`。
- **学生试卷里会不小心漏出答案或解析吗？**
  不会。`quiz_export_docs` 强制写入两个独立文件，学生卷仅含题干与选项。

## 生态与互操作

可与 `dsh-officegen`（将 Markdown 试卷转为排版精美的 Word/PDF）及 `dsh-ingest`（扫描旧纸质试卷入库）协同使用。

## 开发与许可证

```bash
pnpm install
pnpm run check
```

基于 Apache-2.0 许可证发布。

<!-- automd:footer -->
© PerryLink · Apache-2.0 · `dsh-quiz-forge`
<!-- /automd:footer -->
