---
name: Electron
order: 10
category: desktop
categoryLabel: デスクトップ / ハイブリッド
tagline: Chromium＋Node.js同梱。OS間の描画完全一致と豊富な商用実績。
languages:
  - TypeScript / JavaScript (Node.js)
os:
  - windows
  - macos
  - linux
rendering: webview
renderingLabel: 同梱Chromium（完全一致）
distribution: インストーラ / DMG（公証）/ Microsoft Store / Mac App Store
distributionModes:
  - direct
  - store
  - homebrew
  - oss
  - personal
reviewConstraints: 【配信時】macOS直販はApple年額$99＋公証必須（Mac App StoreはSandbox制約）／【自分用のみ】全OS無料・署名/公証不要
footprintNote: 配布80〜200MB / 待機RAM 150〜400MB / 起動1〜5秒
webWallCapable: true
pros:
  - 特定バージョンのChromium同梱によりWin/Mac/Linuxで1pxの狂いなく描画一致
  - フロントからバックエンドまでTypeScript＋Node.js一本で完結し学習コストが低い
  - WebUSB / WebHID / Web Bluetooth等のハードウェアAPIやVS Code等の豊富な知見
cons:
  - 配布容量80〜200MB・待機RAM 150〜400MBと重く、軽量常駐ツールには不向き
  - 自動更新やコード署名・公証のパイプライン整備が必須
spikeFocus:
  - メインプロセス／レンダラー間（IPC）のセキュリティ設計（contextIsolation）
  - 起動時間と待機メモリの許容ライン確認
  - electron-builder / ForgeでのWin・Mac署名および自動更新の疎通
scoreTags:
  single-codebase: 3
  web-skill: 3
  offline-heavy: 3
  hardware-api: 2
  small-binary: -2
  low-peak-ram: -3
pitfalls:
  - electron-footprint
  - apple-fee-sandbox-notarization
lastVerifiedAt: 2026-12-28
sourceUrls:
  - https://electronjs.org/docs/latest/
---
OS間の描画差異検証コストをゼロにし、TypeScript/Node.jsだけで高機能なデスクトップアプリ（エディタ、チャット、業務クライアント等）を最速で開発したい場合の定番解です。
