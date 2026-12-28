---
name: Flutter
order: 6
category: cross-mobile
categoryLabel: モバイルクロスPF
tagline: 全6OSでImpeller標準化。高統一デザインと滑らかなアニメーションの優等生。
languages:
  - Dart
os:
  - ios
  - android
  - windows
  - macos
  - linux
  - web
rendering: custom-engine
renderingLabel: 独自GPU描画（Impeller）
distribution: App Store / Google Play / デスクトップ配布 / Web（Wasm）
distributionModes:
  - store
  - direct
  - homebrew
  - oss
  - personal
reviewConstraints: 【配信時】各ストア審査・Mac公証が必要／【自分用のみ】PC・Androidは無料・審査不要（iOS実機は7日署名制限）
footprintNote: 高コード共有率（60〜98%）・全6ネイティブOSでShader Jank解消
webWallCapable: true
pros:
  - Flutter 3.50時点で全6ネイティブOSにImpeller標準展開、滑らかなUI描画を実現
  - OSを問わずピクセル単位で統一されたブランドデザインを単一チームで維持可能
  - FFIgen / JNIgenによるネイティブAPI直接呼び出しも安定化
cons:
  - OS標準UIを使わないためiOS 27のLiquid Glass等のOS刷新にはパッケージ追従待ち
  - Dartの採用母数はTypeScript/JavaScriptより小さい
  - Flutter WebはSEO重視の一般公開サイトより業務ツール・アプリ向き
spikeFocus:
  - 対象OSすべてでの実機ビルド・アニメーション性能（Impeller）確認
  - 必要な外部SDK（決済・認証・地図等）のFlutterプラグイン成熟度確認
  - iOS/Android固有の操作感（戻る挙動・フォント描画）の許容度チェック
scoreTags:
  single-codebase: 3
  os-native-api: 1
  offline-heavy: 2
  hardware-api: 2
  small-binary: 1
  low-peak-ram: 1
pitfalls:
  - apple-fee-sandbox-notarization
  - google-play-closed-testing
  - os-design-and-tracking-lag
lastVerifiedAt: 2026-12-28
sourceUrls:
  - https://docs.flutter.dev/reference/supported-platforms
---
新規立ち上げで「iOS＋Android（さらにPCや業務Webも）を統一デザインで高品質に作りたい」場合の最有力候補です。
