---
name: Tauri v2
order: 9
category: desktop
categoryLabel: デスクトップ / ハイブリッド
tagline: OS標準WebView＋Rust。3〜10MBの極軽量配布と最小権限セキュリティ。
languages:
  - Rust
  - TypeScript / HTML / CSS
os:
  - windows
  - macos
  - linux
  - ios
  - android
rendering: webview
renderingLabel: OS標準WebView（WebView2 / WKWebView / WebKitGTK）
distribution: インストーラ / DMG（公証）/ Microsoft Store / ストア配布
distributionModes:
  - direct
  - store
  - homebrew
  - oss
  - personal
reviewConstraints: 【配信時】macOS直販はApple年額$99＋公証必須、MS Storeは無料登録可／【自分用のみ】全OS無料・署名/公証不要
footprintNote: 配布3〜10MB / 待機RAM 30〜80MB / 起動200〜500ms未満（※負荷時ピーク約480MB）
webWallCapable: true
pros:
  - 配布容量3〜10MB・待機RAM 30〜80MBと軽量で、常駐ツールや個人配布に強い
  - Capabilityベースの最小権限セキュリティ設計とRustの高速バックエンド
  - 任意のWebフロントエンド資産をそのままUIに採用可能
cons:
  - OS標準WebView（Safari系/Chromium系/WebKitGTK）間の描画・API差異検証が必須
  - 負荷時のピークメモリは約480MBとWebView帯であり、完全ネイティブ並みではない
  - v2のモバイル対応は実務面（プラグイン・自動テスト基盤）でまだ途上
spikeFocus:
  - Windows（WebView2）・macOS（WKWebView）双方でのCSS/JS挙動差の確認
  - Rustコマンド境界の型設計とファイルアクセス権限（Capability）設定
  - macOS公証＋自動アップデータまたはWindows MSIXパッケージ作成の疎通
scoreTags:
  small-binary: 3
  single-codebase: 2
  web-skill: 2
  rust-skill: 3
  offline-heavy: 3
  hardware-api: 2
  os-native-api: 1
pitfalls:
  - webview-diff-and-peak-ram
  - apple-fee-sandbox-notarization
  - mobile-maturity-gap
lastVerifiedAt: 2026-12-28
sourceUrls:
  - https://v2.tauri.app/start/
  - https://v2.tauri.app/blog/tauri-20/
  - https://v2.tauri.app/reference/webview-versions/
---
Web技術で軽量なデスクトップアプリや常駐ユーティリティを作りたい場合の最有力候補です。モバイルまで本格展開する場合は成熟度の見極めが必要です。
