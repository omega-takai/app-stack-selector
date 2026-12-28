import { getMatrixCell, type SupportLevel } from './matrix';

export type OsOption = 'ios' | 'android' | 'windows' | 'macos' | 'linux' | 'web';
export type DistOption = 'url' | 'store' | 'direct' | 'homebrew' | 'oss' | 'personal';
export type ReqOption = 'none' | 'local-resident' | 'hardware-push';

export interface PitfallItem {
  id: string;
  title: string;
  severity: 'critical' | 'warning' | 'info';
  oneLineSummary: string;
  triggerCondition: string;
  mitigation: string;
}

export interface StackItem {
  slug: string;
  name: string;
  order: number;
  category: string;
  categoryLabel: string;
  tagline: string;
  languages: string[];
  os: OsOption[];
  rendering: string;
  renderingLabel: string;
  distribution: string;
  distributionModes: DistOption[];
  reviewConstraints: string;
  footprintNote: string;
  webWallCapable: boolean;
  pros: string[];
  cons: string[];
  spikeFocus: string[];
  scoreTags: Record<string, number>;
  pitfalls: PitfallItem[];
  lastVerifiedAt: string;
  sourceUrls: string[];
  deprecated?: boolean;
}

export interface DiagnosisAnswers {
  os: OsOption[];
  dist: DistOption | '';
  priorities: string[];
  requirements: ReqOption;
}

export interface ScoredStack {
  stack: StackItem;
  score: number;
  priorityMatches: number;
  reason: string;
}

export interface DiagnosisResult {
  recommended: ScoredStack[];
  runnerUp: ScoredStack | null;
  relaxedNote: string | null;
}

export const OS_LABELS: Record<OsOption, string> = {
  ios: 'iOS',
  android: 'Android',
  windows: 'Windows',
  macos: 'macOS',
  linux: 'Linux',
  web: 'Web',
};

export const DIST_LABELS: Record<DistOption, string> = {
  url: 'URL共有',
  store: 'ストア配布',
  direct: '直接配布',
  homebrew: 'Homebrew等のパッケージマネージャ配布',
  oss: 'OSS・ソース配布',
  personal: '自分専用（配布なし・ローカル利用）',
};

export const PRIORITY_LABELS: Record<string, string> = {
  'small-binary': '軽さ・省リソース',
  'single-codebase': '単一コードベース',
  'os-native-api': 'OS最新UI・深い統合',
  'web-skill': 'Web/TSスキル活用',
  'swift-skill': 'Swiftスキル活用',
  'kotlin-skill': 'Kotlinスキル活用',
  'rust-skill': 'Rust活用',
  'go-skill': 'Go活用',
};

export const REQ_LABELS: Record<ReqOption, string> = {
  none: '特になし / 軽度なオフラインキャッシュのみ',
  'local-resident': 'ローカルファイル直接操作・常駐が必須',
  'hardware-push': 'Bluetooth・NFC・USB連携、またはiOSでの確実なPush通知・ウィジェット必須',
};

function matchesOs(stack: StackItem, selectedOs: OsOption[]): boolean {
  if (selectedOs.length === 0) return true;
  if (selectedOs.length === 1 && selectedOs[0] === 'web') {
    return stack.os.includes('web');
  }
  return selectedOs.every((target) => stack.os.includes(target));
}

function matchesDist(stack: StackItem, dist: DistOption | ''): boolean {
  if (!dist) return true;
  if (dist === 'url') {
    return stack.category === 'web' && stack.distributionModes.includes('url');
  }
  return stack.distributionModes.includes(dist);
}

function matchesRequirements(stack: StackItem, req: ReqOption): boolean {
  if (req === 'none') return true;
  return stack.webWallCapable;
}

function buildReason(stack: StackItem, answers: DiagnosisAnswers, matchedPrios: string[]): string {
  let platformText: string;
  if (answers.os.length > 0) {
    const matchedOs = answers.os.filter((o) => stack.os.includes(o));
    if (matchedOs.length === answers.os.length) {
      platformText = `${matchedOs.map((o) => OS_LABELS[o]).join('・')}に対応。`;
    } else if (matchedOs.length > 0) {
      platformText = `希望のうち${matchedOs.map((o) => OS_LABELS[o]).join('・')}に対応（不足分は別基盤の併用を検討）。`;
    } else {
      platformText = `${stack.os.map((o) => OS_LABELS[o]).slice(0, 3).join('・')}向け。`;
    }
  } else if (stack.os.length >= 5) {
    platformText = '主要プラットフォームに幅広く対応。';
  } else {
    platformText = `${stack.os.map((o) => OS_LABELS[o]).join('・')}に対応。`;
  }

  let distText = '';
  if (answers.dist && matchesDist(stack, answers.dist)) {
    if (answers.dist === 'personal') {
      distText = '自分専用（配信なし）で審査不要で始めやすく、';
    } else if (answers.dist === 'url') {
      distText = 'URL共有で審査・インストール不要で届けられ、';
    } else {
      distText = `${DIST_LABELS[answers.dist]}に対応し、`;
    }
  }

  const prioText =
    matchedPrios.length > 0
      ? `重視した「${matchedPrios.map((p) => PRIORITY_LABELS[p] ?? p).join('・')}」と好相性の有力候補です。`
      : `「${stack.renderingLabel}」でバランスの取れた候補です。`;
  const iosPersonalNote =
    answers.dist === 'personal' && answers.os.includes('ios') && stack.category !== 'web'
      ? '（自分用iOS実機は無料Apple IDだと7日で署名期限切れになる点に注意）'
      : '';
  return `${platformText}${distText}${prioText}${iosPersonalNote}`;
}

const MATRIX_LEVEL_SCORE: Record<SupportLevel, number> = {
  best: 3,
  good: 1.5,
  limited: -1.5,
  none: -4,
};

function calcOsFitAndSpecificity(stack: StackItem, selectedOs: OsOption[]): number {
  if (selectedOs.length === 0) return 0;

  const levels = selectedOs.map((o) => getMatrixCell(stack.slug, stack.os, o).level);
  const osFitScore =
    levels.reduce((sum, level) => sum + MATRIX_LEVEL_SCORE[level], 0) / selectedOs.length;
  const allBest = levels.every((level) => level === 'best');

  const isAppleOnly = selectedOs.every((o) => o === 'ios' || o === 'macos');
  const isAndroidOnly = selectedOs.length === 1 && selectedOs[0] === 'android';
  const isWebOnly = selectedOs.length === 1 && selectedOs[0] === 'web';
  const isDesktopOnly =
    selectedOs.every((o) => o === 'macos' || o === 'windows' || o === 'linux') &&
    selectedOs.some((o) => o === 'windows' || o === 'linux');
  const isMobileBoth =
    selectedOs.length === 2 && selectedOs.includes('ios') && selectedOs.includes('android');

  let specificityBonus = 0;
  if (isAppleOnly && stack.category === 'native' && allBest) {
    specificityBonus = 2.5;
  } else if (isAndroidOnly && stack.category === 'native' && allBest) {
    specificityBonus = 2.5;
  } else if (isWebOnly && stack.category === 'web') {
    specificityBonus = 2.5;
  } else if (isDesktopOnly && stack.category === 'desktop') {
    specificityBonus = 1.5;
  } else if (isMobileBoth && stack.category === 'cross-mobile') {
    specificityBonus = 1.5;
  }

  return osFitScore + specificityBonus;
}

function scoreCandidates(candidates: StackItem[], answers: DiagnosisAnswers): ScoredStack[] {
  const scored = candidates.map((stack) => {
    const osScore = calcOsFitAndSpecificity(stack, answers.os);

    let prioScore = 0;
    let priorityMatches = 0;
    const matchedPrios: string[] = [];

    for (const prio of answers.priorities.slice(0, 2)) {
      const val = stack.scoreTags[prio] ?? 0;
      prioScore += val;
      if (val > 0) {
        priorityMatches += 1;
        matchedPrios.push(prio);
      }
      if (prio === 'small-binary') {
        prioScore += (stack.scoreTags['low-peak-ram'] ?? 0) * 0.5;
      }
    }

    const distFit = answers.dist && stack.distributionModes.includes(answers.dist) ? 1 : 0;
    let reqFit = 0;
    if (answers.requirements === 'local-resident') {
      reqFit = (stack.scoreTags['offline-heavy'] ?? 0) >= 2 ? 1 : 0;
    } else if (answers.requirements === 'hardware-push') {
      reqFit = (stack.scoreTags['hardware-api'] ?? 0) >= 2 ? 1 : 0;
    } else {
      reqFit = 0.5;
    }

    const score = Math.round((osScore + 3 * prioScore + 2 * distFit + 1 * reqFit) * 10) / 10;
    return {
      stack,
      score,
      priorityMatches,
      reason: buildReason(stack, answers, matchedPrios),
    };
  });

  // 決定的タイブレーク:
  // スコア降順 -> Q3一致数降順 -> order昇順（王道定義順） -> 候補名昇順
  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (b.priorityMatches !== a.priorityMatches) return b.priorityMatches - a.priorityMatches;
    if (a.stack.order !== b.stack.order) return a.stack.order - b.stack.order;
    return a.stack.name.localeCompare(b.stack.name, 'en');
  });

  return scored;
}

export function diagnoseStacks(stacks: StackItem[], answers: DiagnosisAnswers): DiagnosisResult {
  const active = stacks.filter((s) => !s.deprecated);

  // 厳格フィルタ
  let filtered = active.filter(
    (s) =>
      matchesOs(s, answers.os) &&
      matchesDist(s, answers.dist) &&
      matchesRequirements(s, answers.requirements)
  );
  let relaxedNote: string | null = null;

  // 全候補除外時の段階緩和: Q4 -> Q2 -> Q1
  if (filtered.length === 0) {
    filtered = active.filter((s) => matchesOs(s, answers.os) && matchesDist(s, answers.dist));
    if (filtered.length > 0) {
      relaxedNote = 'すべての条件を同時に満たす候補がなかったため、端末・オフライン要件（Q4）を緩めて近い候補を表示しています。';
    }
  }
  if (filtered.length === 0) {
    filtered = active.filter((s) => matchesOs(s, answers.os));
    if (filtered.length > 0) {
      relaxedNote = 'すべての条件を同時に満たす候補がなかったため、配布経路（Q2）と端末要件（Q4）を緩めて近い候補を表示しています。';
    }
  }
  if (filtered.length === 0) {
    filtered = active;
    relaxedNote = '選んだプラットフォームすべてを1つで満たす候補がなかったため、全候補から近い順に表示しています（Webとネイティブの併用などもご検討ください）。';
  }

  const ranked = scoreCandidates(filtered, answers);
  const recommended = ranked.slice(0, 2);
  const runnerUp = ranked.length > 2 ? ranked[2] : null;

  return { recommended, runnerUp, relaxedNote };
}

export function serializeAnswersToQuery(answers: DiagnosisAnswers): string {
  const params = new URLSearchParams();
  if (answers.os.length > 0) params.set('os', answers.os.join(','));
  if (answers.dist) params.set('dist', answers.dist);
  if (answers.priorities.length > 0) params.set('prio', answers.priorities.slice(0, 2).join(','));
  if (answers.requirements !== 'none') params.set('req', answers.requirements);
  const qs = params.toString();
  return qs ? `?${qs}` : '';
}

export function parseAnswersFromQuery(search: string): DiagnosisAnswers {
  const params = new URLSearchParams(search);
  const validOs: OsOption[] = ['ios', 'android', 'windows', 'macos', 'linux', 'web'];
  const osRaw = (params.get('os') ?? '').split(',').filter(Boolean);
  const os = osRaw.filter((v): v is OsOption => validOs.includes(v as OsOption));

  const validDist: DistOption[] = ['url', 'store', 'direct', 'homebrew', 'oss', 'personal'];
  const distRaw = params.get('dist') ?? '';
  const dist: DistOption | '' = validDist.includes(distRaw as DistOption)
    ? (distRaw as DistOption)
    : '';

  const priorities = (params.get('prio') ?? '').split(',').filter(Boolean).slice(0, 2);

  const reqRaw = params.get('req') ?? 'none';
  const requirements: ReqOption =
    reqRaw === 'local-resident' || reqRaw === 'hardware-push' ? reqRaw : 'none';

  return { os, dist, priorities, requirements };
}
