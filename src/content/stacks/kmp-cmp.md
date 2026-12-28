---
name: KMP / Compose Multiplatform
order: 7
category: cross-mobile
categoryLabel: モバイルクロスPF
tagline: ロジック共有のみ〜UI共有まで段階導入できるKotlinマルチプラットフォーム。
languages:
  - Kotlin (+ 必要に応じSwift)
os:
  - ios
  - android
  - windows
  - macos
  - linux
  - web
rendering: native
renderingLabel: ネイティブUI または 独自描画（CMP）
distribution: App Store / Google Play / デスクトップ配布
distributionModes:
  - store
  - direct
  - homebrew
  - oss
  - personal
reviewConstraints: 【配信時】各ストア審査・Mac公証が必要／【自分用のみ】PC・Androidは無料・審査不要（iOS実機は7日署名制限）
footprintNote: CMP iOSはSwiftUI比約+9MB・デスクトップはJVMメモリ負荷あり
webWallCapable: true
pros:
  - 通信・DB・業務ロジックのみ共有しUIはSwiftUI/Composeで100%ネイティブ化できる
  - Compose Multiplatform（1.13系）はiOS/Android/Desktopが安定版、1画面単位の段階導入が可能
  - 既存Android/Kotlin資産を活かしてクロスPF化しやすい
cons:
  - Compose for WebはBeta、Swift ExportはAlpha段階（2026年末時点）
  - iOS固有SDK周りのサードパーティエコシステムはRN/Flutterほど厚くない
spikeFocus:
  - ロジックのみ共有（UIネイティブ）かCMP UI共有かの境界決定
  - Xcode上でのKotlinフレームワーク連携・デバッグ体験の検証
  - iOS実機でのアプリサイズ増加とスクロール・日本語入力挙動の確認
scoreTags:
  single-codebase: 2
  os-native-api: 3
  kotlin-skill: 3
  offline-heavy: 2
  hardware-api: 2
  low-peak-ram: 1
pitfalls:
  - mobile-maturity-gap
  - apple-fee-sandbox-notarization
  - google-play-closed-testing
lastVerifiedAt: 2026-12-28
sourceUrls:
  - https://www.jetbrains.com/help/kotlin-multiplatform-dev/faq.html
  - https://blog.jetbrains.com/kotlin/2025/05/compose-multiplatform-1-8-0-released-compose-multiplatform-for-ios-is-stable-and-production-ready/
  - https://blog.jetbrains.com/kotlin/2025/09/compose-multiplatform-1-9-0-compose-for-web-beta/
---
既存ネイティブ資産を活かしつつロジックの二重実装をなくしたいチームや、Kotlinスキルが厚い開発者にとって第3の主力選択肢です。
