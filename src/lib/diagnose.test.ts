import { describe, expect, it } from 'vitest';
import {
  diagnoseStacks,
  parseAnswersFromQuery,
  serializeAnswersToQuery,
  type StackItem,
} from './diagnose';

const MOCK_STACKS: StackItem[] = [
  {
    slug: 'web',
    name: 'Web（ブラウザ）',
    order: 1,
    category: 'web',
    categoryLabel: 'Webプラットフォーム',
    tagline: 'URL配信',
    languages: ['TypeScript'],
    os: ['web', 'ios', 'android', 'windows', 'macos', 'linux'],
    rendering: 'browser',
    renderingLabel: 'ブラウザ',
    distribution: 'URL',
    distributionModes: ['url', 'oss', 'personal'],
    reviewConstraints: '審査なし',
    footprintNote: '軽量',
    webWallCapable: false,
    pros: ['即配信'],
    cons: ['オフライン非対応'],
    spikeFocus: ['表示'],
    scoreTags: { 'small-binary': 3, 'single-codebase': 3, 'web-skill': 3, 'offline-heavy': -3, 'hardware-api': -3 },
    pitfalls: [],
    lastVerifiedAt: '2026-12-28',
    sourceUrls: ['https://developer.mozilla.org/ja/docs/Web'],
  },
  {
    slug: 'pwa',
    name: 'PWA',
    order: 2,
    category: 'web',
    categoryLabel: 'Webプラットフォーム',
    tagline: 'インストール可能Web',
    languages: ['TypeScript'],
    os: ['web', 'ios', 'android', 'windows', 'macos', 'linux'],
    rendering: 'browser',
    renderingLabel: 'ブラウザ',
    distribution: 'URL / ホーム追加',
    distributionModes: ['url', 'direct', 'oss', 'personal'],
    reviewConstraints: '審査なし',
    footprintNote: '軽量',
    webWallCapable: false,
    pros: ['即配信', 'オフライン対応'],
    cons: ['iOS制約'],
    spikeFocus: ['導線'],
    scoreTags: { 'small-binary': 3, 'single-codebase': 3, 'web-skill': 3, 'offline-heavy': -1, 'hardware-api': -3 },
    pitfalls: [],
    lastVerifiedAt: '2026-12-28',
    sourceUrls: ['https://developer.mozilla.org/ja/docs/Web/Progressive_web_apps'],
  },
  {
    slug: 'swift-swiftui',
    name: 'Swift / SwiftUI',
    order: 2,
    category: 'native',
    categoryLabel: 'OSネイティブ',
    tagline: 'Apple公式',
    languages: ['Swift'],
    os: ['ios', 'macos'],
    rendering: 'native',
    renderingLabel: 'OS標準UI',
    distribution: 'App Store',
    distributionModes: ['store', 'direct', 'homebrew', 'oss', 'personal'],
    reviewConstraints: '$99',
    footprintNote: '軽量',
    webWallCapable: true,
    pros: ['最新OS対応'],
    cons: ['Apple専用'],
    spikeFocus: ['公証'],
    scoreTags: {
      'small-binary': 2,
      'low-peak-ram': 3,
      'os-native-api': 3,
      'swift-skill': 3,
      'hardware-api': 3,
      'offline-heavy': 3,
    },
    pitfalls: [],
    lastVerifiedAt: '2026-12-28',
    sourceUrls: ['https://developer.apple.com/'],
  },
  {
    slug: 'react-native',
    name: 'React Native (+ Expo)',
    order: 4,
    category: 'cross-mobile',
    categoryLabel: 'モバイルクロスPF',
    tagline: 'TS/React',
    languages: ['TypeScript'],
    os: ['ios', 'android', 'web'],
    rendering: 'native',
    renderingLabel: 'OSネイティブUI',
    distribution: 'Store',
    distributionModes: ['store', 'oss', 'personal'],
    reviewConstraints: 'ストア準拠',
    footprintNote: '標準',
    webWallCapable: true,
    pros: ['Expo'],
    cons: ['Desktop遅れ'],
    spikeFocus: ['EAS'],
    scoreTags: { 'single-codebase': 3, 'web-skill': 3, 'os-native-api': 2 },
    pitfalls: [],
    lastVerifiedAt: '2026-12-28',
    sourceUrls: ['https://reactnative.dev/'],
  },
  {
    slug: 'tauri',
    name: 'Tauri v2',
    order: 8,
    category: 'desktop',
    categoryLabel: 'デスクトップ',
    tagline: 'Rust + WebView',
    languages: ['Rust', 'TypeScript'],
    os: ['windows', 'macos', 'linux', 'ios', 'android'],
    rendering: 'webview',
    renderingLabel: 'OS標準WebView',
    distribution: 'Direct / Store',
    distributionModes: ['direct', 'store', 'homebrew', 'oss', 'personal'],
    reviewConstraints: '公証',
    footprintNote: '3〜10MB',
    webWallCapable: true,
    pros: ['軽量'],
    cons: ['WebView差'],
    spikeFocus: ['WebView2'],
    scoreTags: { 'small-binary': 3, 'rust-skill': 3, 'web-skill': 2, 'offline-heavy': 3, 'os-native-api': 1 },
    pitfalls: [],
    lastVerifiedAt: '2026-12-28',
    sourceUrls: ['https://v2.tauri.app/'],
  },
  {
    slug: 'kotlin-compose',
    name: 'Kotlin / Jetpack Compose',
    order: 4,
    category: 'native',
    categoryLabel: 'OSネイティブ',
    tagline: 'Android公式',
    languages: ['Kotlin'],
    os: ['android'],
    rendering: 'native',
    renderingLabel: 'OS標準UI',
    distribution: 'Google Play',
    distributionModes: ['store', 'direct', 'oss', 'personal'],
    reviewConstraints: '$25',
    footprintNote: '軽量',
    webWallCapable: true,
    pros: ['最新API対応'],
    cons: ['Android専用'],
    spikeFocus: ['API 36'],
    scoreTags: { 'os-native-api': 3, 'kotlin-skill': 3, 'hardware-api': 3, 'offline-heavy': 3 },
    pitfalls: [],
    lastVerifiedAt: '2026-12-28',
    sourceUrls: ['https://developer.android.com/compose'],
  },
  {
    slug: 'flutter',
    name: 'Flutter',
    order: 6,
    category: 'cross-mobile',
    categoryLabel: 'モバイルクロスPF',
    tagline: 'Impeller標準',
    languages: ['Dart'],
    os: ['ios', 'android', 'windows', 'macos', 'linux', 'web'],
    rendering: 'custom-engine',
    renderingLabel: '独自GPU描画',
    distribution: 'Store / Direct',
    distributionModes: ['store', 'direct', 'homebrew', 'oss', 'personal'],
    reviewConstraints: 'ストア準拠',
    footprintNote: '標準',
    webWallCapable: true,
    pros: ['統一UI'],
    cons: ['Dart'],
    spikeFocus: ['Impeller'],
    scoreTags: { 'single-codebase': 3, 'os-native-api': 1, 'offline-heavy': 2, 'hardware-api': 2 },
    pitfalls: [],
    lastVerifiedAt: '2026-12-28',
    sourceUrls: ['https://docs.flutter.dev/reference/supported-platforms'],
  },
  {
    slug: 'kmp-cmp',
    name: 'KMP / Compose Multiplatform',
    order: 7,
    category: 'cross-mobile',
    categoryLabel: 'モバイルクロスPF',
    tagline: 'KotlinマルチPF',
    languages: ['Kotlin'],
    os: ['ios', 'android', 'windows', 'macos', 'linux', 'web'],
    rendering: 'native',
    renderingLabel: 'ネイティブUI/CMP',
    distribution: 'Store / Direct',
    distributionModes: ['store', 'direct', 'homebrew', 'oss', 'personal'],
    reviewConstraints: 'ストア準拠',
    footprintNote: '標準',
    webWallCapable: true,
    pros: ['段階導入'],
    cons: ['Web Beta'],
    spikeFocus: ['共有境界'],
    scoreTags: { 'single-codebase': 2, 'os-native-api': 2, 'kotlin-skill': 3, 'offline-heavy': 2 },
    pitfalls: [],
    lastVerifiedAt: '2026-12-28',
    sourceUrls: ['https://www.jetbrains.com/help/kotlin-multiplatform-dev/faq.html'],
  },
  {
    slug: 'electron',
    name: 'Electron',
    order: 10,
    category: 'desktop',
    categoryLabel: 'デスクトップ',
    tagline: 'Chromium同梱',
    languages: ['TypeScript'],
    os: ['windows', 'macos', 'linux'],
    rendering: 'webview',
    renderingLabel: '同梱Chromium',
    distribution: 'Direct / Store',
    distributionModes: ['direct', 'store', 'homebrew', 'oss', 'personal'],
    reviewConstraints: '公証',
    footprintNote: '80〜200MB',
    webWallCapable: true,
    pros: ['描画一致'],
    cons: ['重い'],
    spikeFocus: ['IPC'],
    scoreTags: { 'single-codebase': 3, 'web-skill': 3, 'offline-heavy': 3, 'small-binary': -2 },
    pitfalls: [],
    lastVerifiedAt: '2026-12-28',
    sourceUrls: ['https://electronjs.org/docs/latest/'],
  },
];

describe('diagnoseStacks', () => {
  it('URL共有のみを選ぶとWeb・PWAを推奨する', () => {
    const res = diagnoseStacks(MOCK_STACKS, {
      os: ['ios', 'android'],
      dist: 'url',
      priorities: ['single-codebase'],
      requirements: 'none',
    });
    const slugs = res.recommended.map((r) => r.stack.slug);
    expect(slugs).toContain('web');
    expect(slugs).toContain('pwa');
    expect(res.relaxedNote).toBeNull();
  });

  it('Q4でハードウェア/確実なPushを選ぶとWeb・PWAともに除外される', () => {
    const res = diagnoseStacks(MOCK_STACKS, {
      os: ['ios'],
      dist: 'store',
      priorities: ['os-native-api'],
      requirements: 'hardware-push',
    });
    const slugs = res.recommended.map((r) => r.stack.slug);
    expect(slugs).not.toContain('web');
    expect(slugs).not.toContain('pwa');
    expect(res.recommended[0]?.stack.slug).toBe('swift-swiftui');
  });

  it('Win+macOS・直接配布・軽さ+Rust重視ならTauriが1位になる', () => {
    const res = diagnoseStacks(MOCK_STACKS, {
      os: ['windows', 'macos'],
      dist: 'direct',
      priorities: ['small-binary', 'rust-skill'],
      requirements: 'local-resident',
    });
    expect(res.recommended[0]?.stack.slug).toBe('tauri');
  });

  it('URL共有＋ローカル常駐のように矛盾条件でも段階緩和してフォールバックする', () => {
    const res = diagnoseStacks(MOCK_STACKS, {
      os: ['windows'],
      dist: 'url',
      priorities: ['web-skill'],
      requirements: 'local-resident',
    });
    expect(res.recommended.length).toBeGreaterThan(0);
    expect(res.relaxedNote).not.toBeNull();
  });

  it('URLクエリのシリアライズとパースが往復一致する', () => {
    const original = {
      os: ['ios', 'android'] as const,
      dist: 'store' as const,
      priorities: ['single-codebase', 'web-skill'],
      requirements: 'hardware-push' as const,
    };
    const qs = serializeAnswersToQuery({ ...original, os: [...original.os] });
    const parsed = parseAnswersFromQuery(qs);
    expect(parsed).toEqual(original);
  });

  it('dist=homebrew でデスクトップ対応候補が選ばれ Web/PWA/RN が除外される', () => {
    const res = diagnoseStacks(MOCK_STACKS, {
      os: [],
      dist: 'homebrew',
      priorities: ['small-binary'],
      requirements: 'none',
    });
    const slugs = res.recommended.map((r) => r.stack.slug);
    expect(slugs).toContain('tauri');
    expect(slugs).toContain('swift-swiftui');
    expect(slugs).not.toContain('web');
    expect(slugs).not.toContain('pwa');
    expect(slugs).not.toContain('react-native');
  });

  it('dist=personal かつ iOS を含む場合、ネイティブ候補に7日署名期限の注意文が付く', () => {
    const res = diagnoseStacks(MOCK_STACKS, {
      os: ['ios'],
      dist: 'personal',
      priorities: ['swift-skill'],
      requirements: 'none',
    });
    const swift = res.recommended.find((r) => r.stack.slug === 'swift-swiftui');
    expect(swift).toBeDefined();
    expect(swift?.reason).toContain('7日で署名期限切れ');
  });

  it('新配布経路（homebrew/oss/personal）および未指定のクエリ往復が一致する', () => {
    for (const dist of ['homebrew', 'oss', 'personal', ''] as const) {
      const original = {
        os: ['macos'] as const,
        dist,
        priorities: ['small-binary'],
        requirements: 'none' as const,
      };
      const qs = serializeAnswersToQuery({ ...original, os: [...original.os] });
      const parsed = parseAnswersFromQuery(qs);
      expect(parsed).toEqual(original);
    }
    expect(parseAnswersFromQuery('?dist=any').dist).toBe('');
  });

  it('macOS と Web を同時選択した場合に両方対応する候補が選ばれる', () => {
    const res = diagnoseStacks(MOCK_STACKS, {
      os: ['macos', 'web'],
      dist: '',
      priorities: ['web-skill'],
      requirements: 'none',
    });
    expect(res.relaxedNote).toBeNull();
    const slugs = res.recommended.map((r) => r.stack.slug);
    expect(slugs).toContain('web');
    expect(slugs).toContain('pwa');
    expect(slugs).not.toContain('swift-swiftui');
  });

  it('条件緩和時に未対応OSや未適合配布経路を理由文で「対応」と誤表示しない', () => {
    const swiftOnly = diagnoseStacks(
      MOCK_STACKS.filter((s) => s.slug === 'swift-swiftui'),
      {
        os: ['ios', 'windows'],
        dist: 'url',
        priorities: ['swift-skill'],
        requirements: 'none',
      }
    );
    expect(swiftOnly.relaxedNote).not.toBeNull();
    const reason = swiftOnly.recommended[0]?.reason ?? '';
    expect(reason).not.toContain('iOS・Windowsに対応');
    expect(reason).not.toContain('URL共有で');
    expect(reason).toContain('希望のうちiOSに対応');
  });

  it('macOSのみ選択時はSwift/SwiftUIが第1推奨になり、KMPは1位にならない', () => {
    const res = diagnoseStacks(MOCK_STACKS, {
      os: ['macos'],
      dist: '',
      priorities: [],
      requirements: 'none',
    });
    expect(res.recommended[0]?.stack.slug).toBe('swift-swiftui');
    expect(res.recommended[0]?.stack.slug).not.toBe('kmp-cmp');
    const topSlugs = [
      ...res.recommended.map((r) => r.stack.slug),
      ...(res.runnerUp ? [res.runnerUp.stack.slug] : []),
    ];
    expect(topSlugs).toContain('tauri');
    expect(topSlugs).toContain('electron');
  });

  it('iOSのみ選択時はSwift/SwiftUIが第1推奨になる', () => {
    const res = diagnoseStacks(MOCK_STACKS, {
      os: ['ios'],
      dist: '',
      priorities: [],
      requirements: 'none',
    });
    expect(res.recommended[0]?.stack.slug).toBe('swift-swiftui');
  });

  it('Androidのみ選択時はKotlin/Jetpack Composeが第1推奨になる', () => {
    const res = diagnoseStacks(MOCK_STACKS, {
      os: ['android'],
      dist: '',
      priorities: [],
      requirements: 'none',
    });
    expect(res.recommended[0]?.stack.slug).toBe('kotlin-compose');
  });

  it('iOS + macOS選択時はSwift/SwiftUIが第1推奨になる', () => {
    const res = diagnoseStacks(MOCK_STACKS, {
      os: ['ios', 'macos'],
      dist: '',
      priorities: [],
      requirements: 'none',
    });
    expect(res.recommended[0]?.stack.slug).toBe('swift-swiftui');
  });

  it('Webのみ選択時は第1推奨がweb、第2推奨がpwaになる', () => {
    const res = diagnoseStacks(MOCK_STACKS, {
      os: ['web'],
      dist: '',
      priorities: [],
      requirements: 'none',
    });
    expect(res.recommended[0]?.stack.slug).toBe('web');
    expect(res.recommended[1]?.stack.slug).toBe('pwa');
  });

  it('macOSのみでもQ3でrust-skillを選べばTauriが第1推奨になる', () => {
    const res = diagnoseStacks(MOCK_STACKS, {
      os: ['macos'],
      dist: '',
      priorities: ['rust-skill'],
      requirements: 'none',
    });
    expect(res.recommended[0]?.stack.slug).toBe('tauri');
  });

  it('macOS + personal + os-native-api では Swift -> Tauri -> Electron の順になり、部分的適合の理由文に好相性と誤表示しない', () => {
    const res = diagnoseStacks(MOCK_STACKS, {
      os: ['macos'],
      dist: 'personal',
      priorities: ['os-native-api'],
      requirements: 'none',
    });
    expect(res.recommended.map((r) => r.stack.slug)).toEqual(['swift-swiftui', 'tauri']);
    expect(res.runnerUp?.stack.slug).toBe('electron');
    expect(res.recommended[1]?.reason).not.toContain('好相性');
  });

  it('macOS + personal + os-native-api + kotlin-skill では Swift -> KMP -> Tauri の順になる', () => {
    const res = diagnoseStacks(MOCK_STACKS, {
      os: ['macos'],
      dist: 'personal',
      priorities: ['os-native-api', 'kotlin-skill'],
      requirements: 'none',
    });
    expect(res.recommended.map((r) => r.stack.slug)).toEqual(['swift-swiftui', 'kmp-cmp']);
    expect(res.runnerUp?.stack.slug).toBe('tauri');
  });

  it('breakdown.criteria の points 合計が score と厳密一致し、未選択の基礎軸が referenceAxes に入る', () => {
    const res = diagnoseStacks(MOCK_STACKS, {
      os: ['macos'],
      dist: 'personal',
      priorities: ['os-native-api'],
      requirements: 'none',
    });
    const all = [...res.recommended, ...(res.runnerUp ? [res.runnerUp] : [])];
    for (const item of all) {
      const sum = Math.round(item.breakdown.criteria.reduce((acc, c) => acc + c.points, 0) * 10) / 10;
      expect(sum).toBe(item.score);
      expect(item.breakdown.criteria.map((c) => c.key)).toEqual(['os', 'dist', 'os-native-api']);
      expect(item.breakdown.referenceAxes.map((c) => c.key)).toEqual([
        'small-binary',
        'single-codebase',
      ]);
    }
    const [swift, tauri, electron] = all;
    expect(swift?.breakdown.criteria.find((c) => c.key === 'os-native-api')).toMatchObject({
      level: 'best',
      points: 6,
    });
    expect(tauri?.breakdown.criteria.find((c) => c.key === 'os-native-api')).toMatchObject({
      level: 'limited',
      points: 2,
    });
    expect(electron?.breakdown.criteria.find((c) => c.key === 'os-native-api')).toMatchObject({
      level: 'none',
      points: 0,
    });
  });
});
