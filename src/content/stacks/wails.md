---
name: Wails v3
order: 11
category: desktop
categoryLabel: デスクトップ / ハイブリッド
tagline: Go＋OS標準WebView。Rustを避けたいGoチーム向けの軽量デスクトップ基盤。
languages:
  - Go
  - TypeScript / HTML / CSS
os:
  - windows
  - macos
  - linux
rendering: webview
renderingLabel: OS標準WebView
distribution: シングルバイナリ / インストーラ / DMG（公証）
distributionModes:
  - direct
  - homebrew
  - oss
  - personal
reviewConstraints: 【配信時】macOS直販はApple年額$99＋公証必須／【自分用のみ】全OS無料・署名/公証不要
footprintNote: 配布約15MB / 起動0.5秒未満（※負荷時ピーク約470MB）
webWallCapable: true
pros:
  - Rustの学習コストを避け、Go言語で高速・簡潔にデスクトップバックエンドを構築可能
  - 配布サイズ約15MBと軽量で、v3ではマルチウィンドウ・トレイ統合も整備
  - Goのシングルバイナリ文化や既存CLI資産をGUI化しやすい
cons:
  - OS標準WebView依存のためクロスOS描画検証が必要で、負荷時ピークは約470MB帯
  - モバイル対応はEXPERIMENTAL（iOSは単一画面のみ等）でデスクトップ専用と割り切るべき
spikeFocus:
  - Goバインディング生成とWebフロントエンド間の通信設計
  - Windows/macOSでのWebView表示差とトレイ・メニュー挙動の確認
  - クロスコンパイルと署名・公証の自動化確認
scoreTags:
  small-binary: 2
  go-skill: 3
  web-skill: 2
  offline-heavy: 3
  hardware-api: 1
  single-codebase: 2
pitfalls:
  - webview-diff-and-peak-ram
  - apple-fee-sandbox-notarization
  - mobile-maturity-gap
lastVerifiedAt: 2026-12-28
sourceUrls:
  - https://v2.wails.io/docs/introduction/
  - https://v2.wails.io/docs/guides/mobile
---
Goエンジニアが既存GoロジックやCLIツールを軽量なデスクトップアプリへ仕立てる際に、最も摩擦が少ない現実的な選択肢です。
