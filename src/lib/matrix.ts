import type { OsOption } from './diagnose';

export type SupportLevel = 'best' | 'good' | 'limited' | 'none';

export interface MatrixCell {
  level: SupportLevel;
  note?: string;
}

export const OS_COLUMNS: { key: OsOption; label: string }[] = [
  { key: 'ios', label: 'iOS' },
  { key: 'android', label: 'Android' },
  { key: 'macos', label: 'macOS' },
  { key: 'windows', label: 'Windows' },
  { key: 'linux', label: 'Linux' },
  { key: 'web', label: 'Web' },
];

export const LEVEL_META: Record<SupportLevel, { symbol: string; label: string }> = {
  best: { symbol: '◎', label: '本命・最適' },
  good: { symbol: '○', label: '対応' },
  limited: { symbol: '△', label: '制約あり・途上' },
  none: { symbol: '×', label: '非対応' },
};

// 一次情報（src/content/stacks/*.md）に基づくプラットフォーム別の適性マトリクス
export const SUPPORT_MATRIX: Record<string, Partial<Record<OsOption, MatrixCell>>> = {
  web: {
    ios: { level: 'good' },
    android: { level: 'good' },
    macos: { level: 'good' },
    windows: { level: 'good' },
    linux: { level: 'good' },
    web: { level: 'best' },
  },
  pwa: {
    ios: { level: 'limited', note: 'SafariのPush・ホーム追加に制約あり' },
    android: { level: 'best' },
    macos: { level: 'good' },
    windows: { level: 'good' },
    linux: { level: 'good' },
    web: { level: 'best' },
  },
  'swift-swiftui': {
    ios: { level: 'best' },
    macos: { level: 'best' },
  },
  'kotlin-compose': {
    android: { level: 'best' },
  },
  'react-native': {
    ios: { level: 'best' },
    android: { level: 'best' },
    web: { level: 'good' },
  },
  flutter: {
    ios: { level: 'best' },
    android: { level: 'best' },
    macos: { level: 'good' },
    windows: { level: 'good' },
    linux: { level: 'good' },
    web: { level: 'limited', note: '業務アプリ向け・SEO重視サイトには不向き' },
  },
  'kmp-cmp': {
    ios: { level: 'good' },
    android: { level: 'best' },
    macos: { level: 'good' },
    windows: { level: 'good' },
    linux: { level: 'good' },
    web: { level: 'limited', note: 'Compose for Web は Beta 段階' },
  },
  capacitor: {
    ios: { level: 'good' },
    android: { level: 'good' },
    web: { level: 'best' },
  },
  tauri: {
    ios: { level: 'limited', note: 'モバイル実務面は途上' },
    android: { level: 'limited', note: 'モバイル実務面は途上' },
    macos: { level: 'best' },
    windows: { level: 'best' },
    linux: { level: 'best' },
  },
  electron: {
    macos: { level: 'best' },
    windows: { level: 'best' },
    linux: { level: 'best' },
  },
  wails: {
    macos: { level: 'best' },
    windows: { level: 'best' },
    linux: { level: 'best' },
  },
};

export function getMatrixCell(
  slug: string,
  supportedOs: readonly OsOption[],
  osKey: OsOption
): MatrixCell {
  // コンテンツ定義にないプラットフォームは必ず非対応にする
  if (!supportedOs.includes(osKey)) {
    return { level: 'none' };
  }
  return SUPPORT_MATRIX[slug]?.[osKey] ?? { level: 'good' };
}
