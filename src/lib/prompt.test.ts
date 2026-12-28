import { describe, expect, it } from 'vitest';
import { buildAiPrompt, type PromptStackInput } from './prompt';

const SWIFT_STACK: PromptStackInput = {
  name: 'Swift / SwiftUI',
  categoryLabel: 'OSネイティブ',
  languages: ['Swift'],
  os: ['ios', 'macos'],
  renderingLabel: 'OS標準UI（UIKit / AppKit橋渡し）',
  distribution: 'App Store / Mac App Store / macOS直販（DMG + 公証）',
  reviewConstraints: 'Apple Developer Program年額$99・審査あり（Mac直販も公証必須）',
  pitfalls: [
    {
      severity: 'critical',
      title: 'Apple開発者登録と公証',
      oneLineSummary: 'Mac直販でも公証が必須',
      mitigation: '開発初期からnotarytoolの疎通を確認する',
    },
  ],
  spikeFocus: ['SwiftUI単体とAppKit橋渡し範囲の切り分け'],
};

describe('buildAiPrompt', () => {
  it('診断条件なしでもスタック情報・落とし穴・スパイク項目・概要欄を含むプロンプトを生成する', () => {
    const prompt = buildAiPrompt(SWIFT_STACK);
    expect(prompt).toContain('Swift / SwiftUI');
    expect(prompt).toContain('Swift');
    expect(prompt).toContain('iOS / macOS');
    expect(prompt).toContain('[致命的] Apple開発者登録と公証');
    expect(prompt).toContain('SwiftUI単体とAppKit橋渡し範囲の切り分け');
    expect(prompt).toContain('作りたいアプリの概要');
    expect(prompt).not.toContain('## 診断で選んだ条件');
  });

  it('診断条件ありの場合にOS・配布経路・重視点・端末要件を反映する', () => {
    const prompt = buildAiPrompt(SWIFT_STACK, {
      os: ['ios', 'macos'],
      dist: 'personal',
      priorities: ['small-binary', 'swift-skill'],
      requirements: 'local-resident',
    });
    expect(prompt).toContain('対象プラットフォーム: iOS / macOS');
    expect(prompt).toContain('自分専用（配布なし・ローカル利用）');
    expect(prompt).toContain(
      'ストア審査・Apple年額$99・macOS公証・Google Playテスト要件は不要'
    );
    expect(prompt).toContain('ローカルビルド／実行手順を優先すること');
    expect(prompt).toContain('## 診断で選んだ条件');
    expect(prompt).toContain('軽さ・省リソース / Swiftスキル活用');
    expect(prompt).toContain('ローカルファイル直接操作・常駐が必須');
  });
});
