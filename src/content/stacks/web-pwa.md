---
name: Web / PWA
order: 99
category: web
categoryLabel: Webプラットフォーム
tagline: URL共有で全端末へ即時配信。審査・手数料ゼロの最短ベースライン。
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
distribution: URL共有（Android TWA / Windows Store登録も可）
distributionModes:
  - url
  - direct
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
  - iOS Safariに自動インストール促進APIがなく、SNS/LINE内ブラウザから追加不可
  - Bluetooth/NFC/USB連携や汎用バックグラウンド同期、ローカルファイル操作に強い制約
  - iOSのstandaloneモードでは戻るスワイプ無効・SafariとlocalStorage分離に配慮が必要
spikeFocus:
  - iOS実機（Safari・LINE内ブラウザ）でのホーム画面追加導線と挙動確認
  - オフライン復帰時とDeclarative Web Pushの到達確認
  - レスポンシブ操作感と認証（Passkey/Cookie）の維持確認
scoreTags:
  small-binary: 3
  single-codebase: 3
  web-skill: 3
  os-native-api: -2
  offline-heavy: -2
  hardware-api: -3
pitfalls:
  - ios-pwa-limits
  - japan-store-fee-and-os-share
lastVerifiedAt: 2026-12-28
deprecated: true
migrationNote: 「Web（ブラウザ）」と「PWA」を個別に比較できるよう分割しました。最新の情報は Web（/options/web/）および PWA（/options/pwa/）をご覧ください。
sourceUrls:
  - https://developer.mozilla.org/ja/docs/Web/Progressive_web_apps
  - https://webkit.org/blog/16574/webkit-features-in-safari-18-4/
---
「本当にインストール型ネイティブアプリが必要か？」を検証する最初の基準点です。情報サービス、SaaS、会員ポータル、社内ツールなど、端末ハードウェア連携やiOSでの高到達率プッシュ通知が中核でなければ最も合理的な選択になります。

※本サイトは土台選定に特化しているため、Web/PWA採用後の個別Webフレームワーク選定は対象外としています。
