---
name: Web（ブラウザ）
order: 1
category: web
categoryLabel: Webプラットフォーム
tagline: URL共有で全OSのブラウザから即利用。インストール・審査・手数料ゼロの最短基準。
languages:
  - TypeScript / JavaScript
  - HTML / CSS (+ WebAssembly)
os:
  - web
  - ios
  - android
  - windows
  - macos
  - linux
rendering: browser
renderingLabel: ブラウザエンジン (+ WebGPU)
distribution: URL共有（インストール不要・ブラウザ即時実行）
distributionModes:
  - url
  - oss
  - personal
reviewConstraints: ストア審査なし・プラットフォーム手数料0%
footprintNote: インストール不要（初回読み込み数100KB〜数MB）
webWallCapable: false
pros:
  - URLを送るだけで全OSから即利用でき、更新も即時反映
  - ストア審査と手数料を回避でき、開発・保守コストが最小
  - 主要4ブラウザでWebGPU対応完了、Wasm併用で高度な処理も可能
cons:
  - オフライン動作やホーム画面常駐、Web Push通知は対象外（必要な場合はPWAを検討）
  - Bluetooth/NFC/USB連携や汎用バックグラウンド同期、ローカルファイル操作に強い制約
spikeFocus:
  - 主要モバイル/PCブラウザでのレスポンシブ操作感と表示崩れ確認
  - 認証（Passkey/Cookie）と通信エラー時のリカバリ導線確認
  - 初回ロード速度とWebGPU/Wasm等の利用APIの対応ブラウザ確認
scoreTags:
  small-binary: 3
  single-codebase: 3
  web-skill: 3
  os-native-api: -2
  offline-heavy: -3
  hardware-api: -3
pitfalls:
  - japan-store-fee-and-os-share
lastVerifiedAt: 2026-12-28
sourceUrls:
  - https://developer.mozilla.org/ja/docs/Web
---
「本当にインストール型ネイティブアプリが必要か？」を検証する最初の基準点です。情報サービス、SaaS、会員ポータル、社内ツールなど、オフライン常駐や端末ハードウェア連携が不要であれば最も合理的な選択になります。ホーム画面追加・オフラインキャッシュ・Web Pushが必要な場合は「PWA」を併せて検討してください。

※本サイトは土台選定に特化しているため、採用後の個別Webフレームワーク選定は対象外としています。
