---
name: Swift / SwiftUI
order: 3
category: native
categoryLabel: OSネイティブ
tagline: Apple全OSで最高品質の体験と最新OS機能へ初日対応する公式標準。
languages:
  - Swift
os:
  - ios
  - macos
rendering: native
renderingLabel: OS標準UI（UIKit / AppKit橋渡し）
distribution: App Store / Mac App Store / macOS直販（DMG + 公証）
distributionModes:
  - store
  - direct
  - homebrew
  - oss
  - personal
reviewConstraints: 【配信時】Apple年額$99・審査あり（Mac直販も公証必須）／【自分用のみ】Macは無料・公証不要（iOS実機は無料IDだと7日署名制限）
footprintNote: 配布数MB〜・ネイティブ級の省メモリと高速起動
webWallCapable: true
pros:
  - iOS 27 / macOS 27のLiquid GlassやSiri AI（App Intents）へ初日自動適合
  - iPhone / iPad / Mac / visionOS間でロジック・UIを広く共有可能
  - ハードウェア連携・ウィジェット・アクセシビリティで最高水準の品質
cons:
  - Apple製品専用（Android・Windowsは別開発が必要）
  - macOSの高度なメニューバー・リッチテキスト等ではAppKit併用が依然前提
  - Mac App StoreはApp Sandbox必須のため開発ツール系はストア外直販設計が必要
spikeFocus:
  - SwiftUI単体で収まる範囲とAppKit/UIKit橋渡しが必要な箇所の切り分け
  - macOS直販の場合はHardened Runtime・Notarization（notarytool）の疎通
  - 対象OS最小バージョンでのLiquid Glass表示確認
scoreTags:
  small-binary: 2
  low-peak-ram: 3
  os-native-api: 3
  swift-skill: 3
  offline-heavy: 3
  hardware-api: 3
  single-codebase: -1
pitfalls:
  - apple-fee-sandbox-notarization
  - os-design-and-tracking-lag
lastVerifiedAt: 2026-12-28
sourceUrls:
  - https://developer.apple.com/jp/documentation/swiftui
  - https://developer.apple.com/documentation/security/notarizing-macos-software-before-distribution
---
iPhone・Macユーザーに特化したコンシューマーアプリ、クリエイター向けツール、常駐ユーティリティにおいて最強の選択肢です。macOS 27でIntel Macサポートが終了しApple Silicon専用化が進む中、公式エコシステムの恩恵を最大限に受けられます。
