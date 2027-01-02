<div align="center">

# dsh-quiz-forge

**面向 DeepSeek Harness 的離線題庫管理、確定性約束組卷與學情診斷外掛：支援 Markdown 題庫反解析、精確總分與難度配比組卷（排除近期已考題）、客觀題批次閱卷、班級薄弱知識點診斷及學生卷/答案卷分離匯出。**

[简体中文](README.md) | [English](README-en.md) | **繁體中文** | [日本語](README-ja.md) | [한국어](README-ko.md) | [हिन्दी](README-hi.md) | [Español](README-es.md) | [Português](README-pt.md) | [Français](README-fr.md) | [Deutsch](README-de.md) | [Русский](README-ru.md)

`v0.1.2` · DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · [Apache-2.0](LICENSE) · [市場詳情](docs/MARKET-zh.md)

</div>

`dsh-quiz-forge`（Cordis 行 ID `perrylink-quiz-forge`）採用確定性約束求解與子集合和動態規劃演算法，精準組出符合總分與難度配比的試卷並排除歷史題號，考後批次批改客觀題、輸出薄弱知識點排序並分離匯出學生卷與教師解析卷。

## 快速上手

1. 在 DSH 工作區安裝外掛：

```bash
dsh plugin --profile <name> add dsh-quiz-forge
```

2. 確認 profile 已掛載 `perrylink-quiz-forge`：

```powershell
dsh --profile <name> --dump-config | Select-String 'perrylink-quiz-forge'
```

3. 安裝後第一句試試：

> 把 `./exams/math-bank.md` 匯入本地題庫，排除上次月考的 5 題，依易 30%、中 50%、難 20% 組一套精確 100 分的期中卷，分別匯出學生列印卷與教師答案解析卷。

解除安裝請執行 `dsh plugin --profile <name> remove dsh-quiz-forge`。

## 核心能力

- **Markdown 題庫反解析與去重**：自動擷取題幹、選項、答案、知識點、難度與配分並依雜湊去重。
- **確定性約束組卷**：難度預算分配加子集合和演算法湊足目標總分，支援 `excludeQuestionIds`。
- **批次客觀題閱卷**：自動正規化多選字母順序與大小寫，輸出個人分數、班級均分與分數區間分佈。
- **薄弱知識點診斷與卷答分離匯出**：依錯誤率排序並原子寫入獨立學生卷與教師解析卷。

## 命令、工具與介面

外掛註冊 5 個核心工具，無獨立 Web UI：

| 工具名 | 權限/風險 | 用途 |
| :--- | :--- | :--- |
| `quiz_import_bank` | R1（本地寫入） | 從 Markdown 或結構化陣列匯入並去重本地題庫 |
| `quiz_assemble_paper` | R0（唯讀） | 依精確總分、難度比例與排除題號確定性組卷 |
| `quiz_grade_objective` | R0（唯讀） | 批次批改客觀題作答並統計班級均分與分佈 |
| `quiz_diagnose_gaps` | R0（唯讀） | 依知識點與單題錯誤率排序輸出薄弱環節診斷 |
| `quiz_export_docs` | R1（本地寫入） | 分離匯出可列印學生卷與獨立教師答案解析卷 |

## 配置

本外掛無需額外配置鍵，安裝後透過 `cordis.patch.yml` 自動掛載：

```yaml
- insert:
    - id: perrylink-quiz-forge
      name: 'dsh-quiz-forge'
```

## 安全邊界與相容性

- **雙軸隱私邊界**：執行隔離為 `Plugin Local-Only`（全離線本地運行）；端到端資料邊界為 `Egress: Unknown (Host-Managed)`（建議 `studentId` 使用匿名學號）。
- **閱卷邊界**：專注單選、多選與判斷等客觀題，開放式簡答題仍由教師批改；可搭配 `dsh-officegen` 與 `dsh-ingest`。
- **相容性**：DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`；Node.js `^24.22.3 || >=26.13.1`；零原生相依。

## 開發與授權條款

```bash
pnpm install
pnpm run check
```

採用 [Apache-2.0](LICENSE) 授權條款發布。
