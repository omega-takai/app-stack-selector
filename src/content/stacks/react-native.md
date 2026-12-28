---
name: React Native (+ Expo)
order: 5
category: cross-mobile
categoryLabel: モバイルクロスPF
tagline: New Architecture一本化とExpo標準化。Web/TS人材の厚みで最速商用化。
languages:
  - TypeScript / JavaScript
os:
  - ios
  - android
  - web
rendering: native
renderingLabel: OSネイティブUI（JSI / Fabric）
distribution: App Store / Google Play（Expo EAS Build・OTA更新対応）
distributionModes:
  - store
  - oss
  - personal
reviewConstraints: 【配信時】各ストア規約・審査に準拠（Apple年額$99 / Play初回$25）／【自分用のみ】開発ビルド無料（iOS実機は7日署名制限）
footprintNote: コールドスタート300〜620ms帯・ネイティブUI描画
webWallCapable: true
pros:
  - 非同期ブリッジ廃止（New Architecture一本化）により通信遅延・起動速度が大幅改善
  - JS/TSの圧倒的な採用母数とExpo（EAS Build / Router / OTA）の高い開発体験
  - 実行時に本物のOSネイティブ部品を描画するため操作感が自然
cons:
  - Windows/macOS版（Microsoft主導）は本家より数マイナー版遅れ・保守期間が短い
  - 高度なネイティブ連携ではSwift/Kotlinのネイティブモジュール記述が必要になる
spikeFocus:
  - Expo（EAS Build）でのiOS/Android実機ビルド時間とデバッグ体験の確認
  - 必要なネイティブモジュール（課金・通知・BLE等）のNew Architecture対応状況確認
  - ストア提出用ビルドとOTA更新フローの疎通
scoreTags:
  single-codebase: 3
  web-skill: 3
  os-native-api: 2
  offline-heavy: 2
  hardware-api: 2
  small-binary: 1
pitfalls:
  - apple-fee-sandbox-notarization
  - google-play-closed-testing
  - os-design-and-tracking-lag
lastVerifiedAt: 2026-12-28
sourceUrls:
  - https://reactnative.dev/architecture/landing-page
  - https://docs.expo.dev/
---
Web・React経験のある個人やチームが、iOS＋Androidの商用アプリ（SaaS・EC・SNS・業務アプリ）を最速で立ち上げて継続運用する際の王道です。
