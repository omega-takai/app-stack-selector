# StartApp Guide（アプリ開発の土台選定ガイド）

アプリ開発の着手直前に「どのプラットフォーム・開発手段・言語（土台）を選ぶべきか」を短時間で比較・絞り込みできる完全静的Webサイトです。

- **対象範囲**: Web・PWA、OSネイティブ（Swift / Kotlin）、モバイルクロスPF（React Native / Flutter / KMP / Capacitor）、デスクトップ系（Tauri v2 / Electron / Wails v3）
- **対象外（非スコープ）**: 個別Webフレームワーク選定（Astro / Next.js / Nuxt 等）、DB・インフラ選定、周辺ライブラリ構成
- **構築基盤**: Astro SSG（`output: 'static'` / Islands Architecture / MPA View Transitions（`@view-transition`）/ `@astrojs/svelte` / Tailwind CSS v4 / DB・バックエンドなし）

## セットアップ & コマンド

`mise` と `pnpm` を使用します（`mise.toml` で Node `26.15.1` / pnpm `12.5.1` を固定）。

```bash
mise install       # mise.toml で固定された Node / pnpm をセットアップ
mise run install   # 依存パッケージをインストール（pnpm install）
mise run dev       # ローカル開発サーバー起動
mise run check     # astro check（型・構文診断）
mise run test      # Vitest（診断ロジック単体テスト）
mise run build     # dist/ へ完全静的ビルド（Zodスキーマ検証含む）
mise run preview   # ビルド結果のローカル確認
mise run freshness # 180日以上更新されていないデータの検知
mise run verify    # check / test / build / freshness を順次実行
mise tasks         # 登録済みタスク一覧を表示
```

## ディレクトリ構成

- `src/content/stacks/`: 各アプリ開発土台の比較データ（Markdown + Frontmatter）
- `src/data/pitfalls.yaml`: 落とし穴カタログ（3段階警告バッジ）
- `src/data/questions.yaml`: 4問診断の設問・重み定義
- `src/content.config.ts`: Astro Content Collections の Zod スキーマ定義
- `src/lib/diagnose.ts`: 診断ロジック（クライアントサイド完結・純粋関数）
- `src/pages/`: 静的ページ（`/`, `/diagnose/`, `/compare/`, `/options/[slug]/`）および `/data/catalog.json`

## データ更新ルール

1. 比較情報の追加・更新時は必ず一次情報（公式ドキュメント）の `sourceUrls` と `lastVerifiedAt` を更新する。
2. 既存の選択肢ID・比較軸キーの削除やリネームは行わず、廃止時は `deprecated: true` と `migrationNote` を設定する。
3. コンテンツ内の選択肢に個別Webフレームワーク（Astro / Next.js 等）を追加しない。
