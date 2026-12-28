---
name: PWA
order: 2
category: web
categoryLabel: Webプラットフォーム
tagline: Webにホーム追加・オフラインキャッシュ・Web Pushを加えたインストール可能Webアプリ。
languages:
  - TypeScript / JavaScript
  - HTML / CSS (+ Service Worker)
os:
  - web
  - ios
  - android
  - windows
  - macos
  - linux
rendering: browser
renderingLabel: ブラウザエンジン（Service Worker / Manifest）
distribution: URL共有＋ホーム画面追加（Android TWA / Windows Store登録も可）
distributionModes:
  - url
  - direct
  - oss
  - personal
reviewConstraints: ストア審査なし・手数料0%（iOS Safariはホーム追加・Pushに独自制約あり）
footprintNote: 初回読み込み数100KB〜数MB＋オフラインキャッシュ
webWallCapable: false
pros:
  - URL共有のままストア審査・手数料なしでホーム画面追加やオフラインキャッシュを実現
  - AndroidやPC（Chrome/Edge）ではインストール促進UIやWeb Pushが扱いやすい
  - Web技術資産をそのまま活用でき、更新も即時反映可能
cons:
  - iOS Safariに自動インストール促進APIがなく、SNS/LINE内ブラウザから追加不可
  - iOSのstandaloneモードでは戻るスワイプ無効・SafariとlocalStorage分離に配慮が必要
  - Bluetooth/NFC/USB連携や汎用バックグラウンド同期、ローカルファイル操作に強い制約
spikeFocus:
  - iOS実機（Safari・LINE内ブラウザ）でのホーム画面追加導線と挙動確認
  - オフライン復帰時とDeclarative Web Pushの到達確認
  - standaloneモード時の戻る導線・認証（Passkey/Cookie）維持確認
scoreTags:
  small-binary: 3
  single-codebase: 3
  web-skill: 3
  os-native-api: -1
  offline-heavy: -1
  hardware-api: -3
pitfalls:
  - ios-pwa-limits
  - japan-store-fee-and-os-share
lastVerifiedAt: 2026-12-28
sourceUrls:
  - https://developer.mozilla.org/ja/docs/Web/Progressive_web_apps
  - https://webkit.org/blog/16574/webkit-features-in-safari-18-4/
---
URL共有の手軽さを保ちつつ、ホーム画面アイコン・オフラインキャッシュ・Web Push通知まで踏み込みたい場合の選択肢です。AndroidやPC中心なら実用度が高い一方、iOSでのインストール導線やPush到達率が中核要件になる場合はモバイルクロスPFやネイティブも比較してください。
