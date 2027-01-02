<div align="center">

# dsh-quiz-forge

**DeepSeek Harness 向けオフライン問題バンク管理・制約ベース試験編成・弱点診断プラグイン：Markdown 問題集の解析、正確な満点・難易度比率・既出除外による出題編成、客観問題一括採点、弱点トピック診断、生徒用/解答解説用の分離出力を提供します。**

[简体中文](README.md) | [English](README-en.md) | [繁體中文](README-zh-TW.md) | **日本語** | [한국어](README-ko.md) | [हिन्दी](README-hi.md) | [Español](README-es.md) | [Português](README-pt.md) | [Français](README-fr.md) | [Deutsch](README-de.md) | [Русский](README-ru.md)

`v0.1.2` · DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · [Apache-2.0](LICENSE) · [Market Details](docs/MARKET-en.md)

</div>

`dsh-quiz-forge`（Cordis 行 ID `perrylink-quiz-forge`）は、難易度予算配分と部分和動的計画法により目標点数・難易度比率を満たす試験を決定論的に編成し、客観問題の一括採点、弱点トピック診断、生徒用問題用紙と教師用解答解説の分離出力をオフラインで実行します。

## クイックスタート

1. DSH ワークスペースにプラグインをインストールします：

```bash
dsh plugin --profile <name> add dsh-quiz-forge
```

2. プロファイルに `perrylink-quiz-forge` が登録されていることを確認します：

```powershell
dsh --profile <name> --dump-config | Select-String 'perrylink-quiz-forge'
```

3. 最初のプロンプト例：

> `./exams/math-bank.md` をローカル問題バンクに取り込み、前回の 5 問を除外して易 30%・中 50%・難 20% でちょうど 100 点の中間試験を編成し、生徒用と教師用解答を別ファイルで出力してください。

アンインストールは `dsh plugin --profile <name> remove dsh-quiz-forge` です。

## 主な機能

- **Markdown 問題バンク解析と重複排除**：問題文・選択肢・正答・トピック・難易度・配点を抽出しハッシュで重複排除。
- **決定論的制約編成**：難易度配分と部分和 DP で目標点数を厳密に編成し `excludeQuestionIds` を除外。
- **客観問題の一括採点**：複数選択の順不同（`BA` と `AB`）を正規化し、個人得点・クラス平均・得点帯分布を算出。
- **弱点診断と問題/解答の分離出力**：誤答率順に弱点トピックを抽出し、解答を含まない生徒用紙と教師用解説を分離出力。

## コマンド・ツール・UI

独立した Web UI は持たず、5 つのツールを登録します：

| ツール名 | リスク | 用途 |
| :--- | :--- | :--- |
| `quiz_import_bank` | R1（ローカル書込） | Markdown または構造化配列からローカル問題バンクを取り込み重複排除 |
| `quiz_assemble_paper` | R0（読取専用） | 目標満点・難易度比率・除外 ID に基づき試験を決定論的に編成 |
| `quiz_grade_objective` | R0（読取専用） | 客観問題を一括採点しクラス平均と得点分布を集計 |
| `quiz_diagnose_gaps` | R0（読取専用） | トピック別・設問別の誤答率から弱点領域を診断 |
| `quiz_export_docs` | R1（ローカル書込） | 印刷可能な生徒用試験用紙と教師用解答解説を分離出力 |

## 設定

追加の設定キーは不要です。`cordis.patch.yml` により自動でマウントされます：

```yaml
- insert:
    - id: perrylink-quiz-forge
      name: 'dsh-quiz-forge'
```

## セキュリティ境界と互換性

- **二軸プライバシー境界**：実行分離は `Plugin Local-Only`（完全オフライン）、エンドツーエンド境界は `Egress: Unknown (Host-Managed)` です（`studentId` には匿名 ID の利用を推奨）。
- **採点範囲**：単一選択・複数選択・正誤問題に対応し、記述式は教師が確認します。`dsh-officegen`・`dsh-ingest` と連携可能。
- **互換性**：DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`、Node.js `^24.22.3 || >=26.13.1`、ネイティブ依存なし。

## 開発とライセンス

```bash
pnpm install
pnpm run check
```

[Apache-2.0](LICENSE) ライセンスで公開されています。
