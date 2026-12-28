---
name: Capacitor (+ Ionic)
order: 8
category: cross-mobile
categoryLabel: モバイルクロスPF
tagline: 既存Webアプリを最小工数でiOS/Androidストアへ届けるWebViewブリッジ。
languages:
  - TypeScript / JavaScript
  - HTML / CSS
os:
  - ios
  - android
  - web
rendering: webview
renderingLabel: OS標準WebView
distribution: App Store / Google Play / Web
distributionModes:
  - store
  - url
  - oss
  - personal
reviewConstraints: 【配信時】各ストア審査に準拠（Apple審査4.2に注意）／【自分用のみ】Android・Webは無料（iOS実機は7日署名制限）
footprintNote: ベース容量約5〜8MB＋Web資産
webWallCapable: true
pros:
  - 既存のWebフロントエンド資産をそのまま流用して最小工数でストア配信できる
  - カメラ・プッシュ通知・生体認証などの端末APIを公式プラグインで補完可能
  - Capacitor 8でAndroid 16（API 36）に対応済み
cons:
  - 大量リストの高速スクロールや複雑なアニメーションではネイティブ/Flutterに劣る
  - Apple審査ガイドライン4.2（最小機能・Webサイト単なるラップ判定）への対策が必要
spikeFocus:
  - 既存Web UIのスマホ操作感（セーフエリア・キーボード表示・戻る操作）確認
  - 必要なネイティブプラグイン（Push/課金/カメラ）の実機動作テスト
  - ストア審査を通すためのネイティブ固有体験の設計確認
scoreTags:
  single-codebase: 3
  web-skill: 3
  small-binary: 2
  os-native-api: 1
  offline-heavy: 1
  hardware-api: 1
pitfalls:
  - apple-fee-sandbox-notarization
  - google-play-closed-testing
lastVerifiedAt: 2026-12-28
sourceUrls:
  - https://capacitorjs.com/docs
---
すでにWebアプリを持っており、1チームでWebとモバイルストア版を最小コストで同時維持したい会員向け・業務系アプリに向きます。
