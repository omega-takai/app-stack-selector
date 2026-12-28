---
name: Kotlin / Jetpack Compose
order: 4
category: native
categoryLabel: OSネイティブ
tagline: Android公式の「Compose First」標準。将来のKMP拡張へも自然につながる。
languages:
  - Kotlin
os:
  - android
rendering: native
renderingLabel: OS標準UI（Jetpack Compose）
distribution: Google Play / 企業内配布（APK・AAB）
distributionModes:
  - store
  - direct
  - oss
  - personal
reviewConstraints: 【配信時】Google Play初回$25（個人は12人・14日テスト必須）／【自分用のみ】APK直接インストールで無料・審査不要
footprintNote: 配布数MB〜十数MB・ネイティブ性能
webWallCapable: true
pros:
  - Google公式の「Compose First」標準でMaterial 3 Expressive・API 36へ最速対応
  - Bluetooth・NFC・バックグラウンド処理などAndroid端末APIを制約なく利用可能
  - ロジックをそのままKotlin Multiplatform（KMP）へ段階拡張しやすい
cons:
  - Android専用（iOS対応にはSwift併用またはKMP化が必要）
  - 個人アカウントは本番公開前の12人・14日クローズドテストが進行上の壁になりやすい
spikeFocus:
  - Android 16（API 36）のEdge-to-Edgeと予測型戻るジェスチャーの挙動確認
  - 必要な端末権限・バックグラウンド処理の実機検証
  - Google Play Consoleのテストトラック疎通とテスター確保計画
scoreTags:
  small-binary: 2
  low-peak-ram: 3
  os-native-api: 3
  kotlin-skill: 3
  offline-heavy: 3
  hardware-api: 3
  single-codebase: -1
pitfalls:
  - google-play-closed-testing
  - japan-store-fee-and-os-share
lastVerifiedAt: 2026-12-28
sourceUrls:
  - https://developer.android.com/compose
  - https://support.google.com/googleplay/android-developer/answer/14151465?hl=en
---
Android専用の業務端末アプリやハードウェア密結合アプリ、あるいはAndroid主軸で立ち上げて将来的にKMPでiOS展開を見据える構成に最適です。
