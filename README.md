<div align="center">

# dsh-quiz-forge

**面向 DeepSeek Harness 的离线题库管理、确定性约束组卷与学情诊断插件：支持 Markdown 题库反解析、精确总分与难度配比组卷（排除近期已考题）、客观题批量阅卷、班级薄弱知识点诊断及学生卷/答案卷分离导出。**

**简体中文** | [English](README-en.md) | [繁體中文](README-zh-TW.md) | [日本語](README-ja.md) | [한국어](README-ko.md) | [हिन्दी](README-hi.md) | [Español](README-es.md) | [Português](README-pt.md) | [Français](README-fr.md) | [Deutsch](README-de.md) | [Русский](README-ru.md)

`v0.1.2` · DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · [Apache-2.0](LICENSE) · [市场详情](docs/MARKET-zh.md)

</div>

`dsh-quiz-forge`（Cordis 行 ID `perrylink-quiz-forge`）面向一线教师、高校助教与企业内训师。插件采用确定性约束求解与子集和动态规划算法，严格满足目标总分与易/中/难比例并排除指定历史题号；考后一键批量批改客观题、输出成绩分段分布与薄弱知识点清单，并将学生打印卷与教师答案解析卷严格分离导出。

## 快速上手

1. 在 DSH 工作区安装插件：

```bash
dsh plugin --profile <name> add dsh-quiz-forge
```

2. 确认 profile 中已挂载 `perrylink-quiz-forge`：

```powershell
dsh --profile <name> --dump-config | Select-String 'perrylink-quiz-forge'
```

3. 装完后第一句试试：

> 把 `./exams/math-bank.md` 导入本地题库，排除上次月考的 5 道题，按易 30%、中 50%、难 20% 组一套精确 100 分的期中卷，分别导出学生打印卷和教师答案解析卷。

卸载请执行 `dsh plugin --profile <name> remove dsh-quiz-forge`。也可在 DSH Desktop 内置市场中添加 PerryLink 社区目录源后浏览并确认安装。

## 核心能力

- **Markdown 题库反解析与去重**：解析题干、选项、标准答案、知识点、难度与分值并按内容哈希去重。
- **确定性约束组卷**：基于难度预算分配 + 子集和动态规划凑足目标总分（凑不出精确值时返回最优可达组合并标出实际 `totalPoints`），支持 `excludeQuestionIds` 排除近期已考题。
- **批量客观题阅卷**：自动归一多选字母排序与大小写（如 `BA` 与 `AB` 均判正确），输出个人得分、错题列表、班级均分与 90+/80+/60+/<60 分段分布。
- **薄弱知识点诊断与卷答分离导出**：按知识点与单题错误率排序定位讲评重点，并原子生成独立的学生卷（仅题干选项）与教师答案解析卷。

## 命令、工具与界面

插件注册 5 个核心工具，无独立 Web UI：

| 工具名 | 权限/风险 | 用途 |
| :--- | :--- | :--- |
| `quiz_import_bank` | R1（本地写入） | 从 Markdown 文本或结构化数组导入并去重本地题库 |
| `quiz_assemble_paper` | R0（只读） | 按精确总分、难度比例与排除题号确定性组装试卷 |
| `quiz_grade_objective` | R0（只读） | 批量批改学生客观题作答并统计班级均分与成绩分布 |
| `quiz_diagnose_gaps` | R0（只读） | 按知识点与单题错误率排序，输出班级薄弱环节诊断 |
| `quiz_export_docs` | R1（本地写入） | 分别导出干净的可打印学生试卷与独立教师答案解析卷 |

## 配置

本插件无需额外配置键，安装后通过 `cordis.patch.yml` 自动挂载：

```yaml
- insert:
    - id: perrylink-quiz-forge
      name: 'dsh-quiz-forge'
```

## 安全边界与兼容性

- **双轴隐私边界**：轴 1 执行隔离为 `Plugin Local-Only`（题库、试卷、学生作答与成绩统计全部在本机离线运行）；轴 2 端到端数据边界为 `Egress: Unknown (Host-Managed)`（建议在 `studentId` 中使用学号或匿名代号替代真实姓名）。
- **阅卷与互操作边界**：`quiz_grade_objective` 专注单选、多选与判断等确定性客观题，开放式简答题仍由教师复核给分；可与 `dsh-officegen`、`dsh-ingest` 协同使用。
- **兼容性**：DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式）；Node.js `^24.22.3 || >=26.13.1`；零原生依赖。

## 开发与许可证

```bash
pnpm install
pnpm run check
```

基于 [Apache-2.0](LICENSE) 许可证发布。
