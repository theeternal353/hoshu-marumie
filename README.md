# まる見え政治資金（日本保守党版）改変ソース

チームみらいが公開している「まる見え政治資金」（https://github.com/team-mirai/marumie 、AGPL-3.0）を改変し、日本保守党の政治資金を表示するためにWeb公開しているサイトの、対応するソースコードです。AGPL-3.0第13条に基づき公開します。

## 対応する公開サイト

- 基本編: https://hoshu-seijishikin.pages.dev/ （ソース: `basic/`）
- 収入編: https://hoshu-seijishikin-income.pages.dev/ （ソース: `income/`、静的HTMLとして公開しているもの）
- 支出編: https://hoshu-seijishikin-expense.pages.dev/ （ソース: `expense/`、静的HTMLとして公開しているもの）

いずれも非公式サイトです。日本保守党・チームみらいのいずれとも関係ありません。データはAIで収集・整理したもので、最終的な内容は総務省等が公表する公式の政治資金収支報告書で確認してください。個人寄附者はイニシャル表示のみで、実名・住所等の個人情報は含みません。

## 構成

- `basic/` … 元ソース `team-mirai/marumie`（コミット `6e6ad8d0bcc9d2707b055831002da090757432a6`）の改変版一式（webapp / admin / shared / scripts / prisma / supabase / docs 等）。改変点は `NOTICE.md` を参照。
- `income/` `expense/` … 収入編・支出編として公開している静的サイトのHTML/CSS/JS。
- `LICENSE` … GNU Affero General Public License v3.0 全文。
- `NOTICE.md` … 原作・改変の表示。

画像等のバイナリファイルと、依存パッケージ（node_modules）、ビルド生成物、環境変数ファイル（.env）は含みません。`.env.example` のみ含みます。

## ビルドについて

基本編は元リポジトリと同様、pnpmワークスペース構成です。`basic/package.json` および `basic/README.md`、`basic/webapp/` 配下の設定を参照してください。公開サイトは静的書き出ししたものを配信しています。公開後に表示調整（アクセス計測タグ、題名、リンク追加等）を静的ファイルへ直接加えた箇所があります。

## ライセンス

GNU Affero General Public License v3.0（`LICENSE` 参照）。元ソースの著作権表示を維持しています。
