import { describe, expect, it } from 'vitest';
import { getMatrixCell } from './matrix';

describe('getMatrixCell', () => {
  it('web と pwa で iOS の評価が分かれる（web=good / pwa=limited）', () => {
    const allOs = ['web', 'ios', 'android', 'windows', 'macos', 'linux'] as const;
    expect(getMatrixCell('web', allOs, 'ios').level).toBe('good');
    expect(getMatrixCell('pwa', allOs, 'ios').level).toBe('limited');
  });

  it('supportedOs に含まれないプラットフォームは必ず none を返す', () => {
    expect(getMatrixCell('swift-swiftui', ['ios', 'macos'], 'android').level).toBe('none');
    expect(getMatrixCell('swift-swiftui', ['ios', 'macos'], 'web').level).toBe('none');
    expect(getMatrixCell('electron', ['windows', 'macos', 'linux'], 'ios').level).toBe('none');
  });
});
