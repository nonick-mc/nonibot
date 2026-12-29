---
allowed-tools: Bash(git add:*), Bash(git status:*), Bash(git commit:*), AskUserQuestion
description: Create a git commit
---

## Context

- Current git status: !`git status`
- Current git diff (staged changes only): !`git diff --cached`
- Current git diff (staged and unstaged changes): !`git diff HEAD`
- Current branch: !`git branch --show-current`
- Recent commits: !`git log --oneline -10`

## Your task

変更内容を分析し、3つのコミットメッセージ候補を生成してユーザーに選択させます。

1. **変更の分析**: diffとgit statusから変更の種類・影響範囲・目的を把握
   - **ステージ済みの変更が1つでもある場合は、ステージ済みの変更（`git diff --cached`）のみを対象にし、未ステージ・未追跡の変更は分析・コミットメッセージ・スコープ判定に含めない**
   - ステージ済みの変更がない場合のみ、全変更（`git diff HEAD`と未追跡ファイル）を対象にする
2. **スコープの判定**: 変更されたファイルのパスから影響範囲を判定
   - 変更が `apps/<name>/` 配下のみ → スコープは `<name>`（例: `web`, `bot`）
   - 変更が `packages/<name>/` 配下のみ → スコープは `<name>`（例: `database`, `placeholders`, `shared`）
   - 2つ以上のプロジェクト/パッケージにまたがる、またはルート直下のファイルのみ等 → スコープは省略
3. **候補の生成**: 異なる視点で3つのメッセージを作成
   - 形式: `type(スコープ): 説明`（スコープ省略時は `type: 説明`）
   - typeはConventional Commits形式（feat/fix/docs/refactor/chore/test/style/perf/build/ci等）
   - 日本語で記述（type・スコープは英語）
   - 説明は体言止めにする（文末を「〜する」「〜した」「〜できるようにする」にせず、「追加」「変更」「修正」「適用」のような名詞で終える）
   - 各候補は異なる詳細度や視点を提供（例: 技術的詳細重視、ビジネス価値重視、シンプル表現）
   - スコープと type は3候補で原則そろえ、説明文のみ変える
4. **更新日の確認**: コミット対象のdiffに `apps/web/content/docs/**/*.mdx` の本文（frontmatterより下）の変更があり、同じファイルの `lastModified`（サイトマップの `lastmod` に使われる）が変更されていない場合は警告する
   - `lastModified` が既に今日の日付になっているファイル、新規追加・削除・リネームのみのファイル、frontmatterだけの変更は対象外
   - 警告は、次の手順のAskUserQuestionの `question` の先頭に `⚠️ lastModifiedが未変更: <ファイル名>` の形式で対象ファイルをすべて記載する（質問の画面では、それ以前の出力が見えないことがあるため）
   - 警告のみとし、`lastModified` の書き換えやコミットの中止は行わない（誤字修正など、更新が不要な場合があるため）
5. **ユーザー選択**: AskUserQuestionで3候補を提示し選択を受ける
   - 各選択肢の `label` に視点（例: `シンプル表現`）、`description` にコミットメッセージ全文を入れる
   - `preview` は使わない（左右分割の表示になり、メッセージが途中で切れるため）
6. **コミット実行**: 選択されたメッセージでコミット
   - ステージ済みの変更がある場合は追加の`git add`をせず、そのままコミットする
   - ステージ済みの変更がない場合のみ、必要に応じて`git add`してからコミットする

## コミットメッセージの例

- `feat(web): ダッシュボードにメンバー認証の設定ページを追加`
- `fix(bot): 認証ボタン押下時にロールが付与されない問題を修正`
- `feat(database): メンバー認証の設定テーブルにログ用Columnを追加`
- `refactor: DiscordMessageの値の受け渡しをリファクタリング`（複数プロジェクトに影響するためスコープなし）

## Constraint

- Claude co-authorshipフッターは不要
- メッセージは日本語（type・スコープのみ英語）
- 説明は体言止め（例: 「適用する」→「適用」、「変更する」→「変更」、「作成できるようにする」→「作成機能を追加」）
- 1行で完結（本文なし）
