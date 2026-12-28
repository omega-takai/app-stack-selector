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

export interface EvaluationCriterion {
  key: string;
  label: string;
  level: SupportLevel;
  detail: string;
  points: number;
  selected: boolean;
}

export interface ScoreBreakdown {
  criteria: EvaluationCriterion[];
  referenceAxes: EvaluationCriterion[];
  maxPossibleScore: number;
}

export interface ScoredStack {
  stack: StackItem;
  score: number;
  priorityMatches: number;
  reason: string;
  breakdown: ScoreBreakdown;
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
  best: 6,
  good: 2,
  limited: -2,
  none: -6,
};

const REFERENCE_AXIS_KEYS = ['os-native-api', 'small-binary', 'single-codebase'] as const;

const round1 = (n: number): number => Math.round(n * 10) / 10;

function getOsFlags(selectedOs: OsOption[]) {
  const isAppleOnly = selectedOs.every((o) => o === 'ios' || o === 'macos');
  const isAndroidOnly = selectedOs.length === 1 && selectedOs[0] === 'android';
  const isWebOnly = selectedOs.length === 1 && selectedOs[0] === 'web';
  const isDesktopOnly = selectedOs.every(
    (o) => o === 'macos' || o === 'windows' || o === 'linux'
  );
  const isMobileBoth =
    selectedOs.length === 2 && selectedOs.includes('ios') && selectedOs.includes('android');
  return { isAppleOnly, isAndroidOnly, isWebOnly, isDesktopOnly, isMobileBoth };
}

function calcOsFitAndSpecificity(
  stack: StackItem,
  selectedOs: OsOption[]
): { score: number; level: SupportLevel; detail: string } {
  if (selectedOs.length === 0) return { score: 0, level: 'good', detail: '指定なし' };

  const levels = selectedOs.map((o) => getMatrixCell(stack.slug, stack.os, o).level);
  const osFitScore =
    levels.reduce((sum, level) => sum + MATRIX_LEVEL_SCORE[level], 0) / selectedOs.length;
  const allBest = levels.every((level) => level === 'best');
  const hasNone = levels.some((level) => level === 'none');
  const hasLimited = levels.some((level) => level === 'limited');

  const { isAppleOnly, isAndroidOnly, isWebOnly, isDesktopOnly, isMobileBoth } =
    getOsFlags(selectedOs);

  let specificityBonus = 0;
  let detail = '希望OSに対応';
  if (isAppleOnly && stack.category === 'native' && allBest) {
    specificityBonus = 3.0;
    detail = 'OS公式ネイティブ';
  } else if (isAndroidOnly && stack.category === 'native' && allBest) {
    specificityBonus = 3.0;
    detail = 'OS公式ネイティブ';
  } else if (isWebOnly && stack.category === 'web') {
    specificityBonus = 3.0;
    detail = 'Webネイティブ';
  } else if (isDesktopOnly && stack.category === 'desktop' && allBest) {
    specificityBonus = 1.5;
    detail = 'デスクトップ特化';
  } else if (isMobileBoth && stack.category === 'cross-mobile') {
    specificityBonus = 2.0;
    detail = 'モバイル両OSクロスPF';
  } else if (hasNone) {
    detail = '一部未対応あり';
  } else if (allBest) {
    detail = '希望OSに最適';
  } else if (hasLimited) {
    detail = '一部制約あり';
  }

  const level: SupportLevel = hasNone
    ? 'none'
    : allBest
      ? 'best'
      : hasLimited
        ? 'limited'
        : 'good';

  return { score: osFitScore + specificityBonus, level, detail };
}

function evaluateAxis(
  stack: StackItem,
  key: string
): { level: SupportLevel; detail: string; effectiveVal: number } {
  if (key === 'small-binary') {
    const effectiveVal =
      (stack.scoreTags['small-binary'] ?? 0) + (stack.scoreTags['low-peak-ram'] ?? 0) * 0.5;
    if (effectiveVal >= 3) return { level: 'best', detail: '軽量・省メモリ', effectiveVal };
    if (effectiveVal >= 1.5) return { level: 'good', detail: '比較的軽量', effectiveVal };
    if (effectiveVal > 0) return { level: 'limited', detail: '標準的', effectiveVal };
    return { level: 'none', detail: '重め・要確認', effectiveVal };
  }

  const val = stack.scoreTags[key] ?? 0;
  if (val >= 3) return { level: 'best', detail: '強い適性', effectiveVal: val };
  if (val === 2) return { level: 'good', detail: '好相性', effectiveVal: val };
  if (val === 1) return { level: 'limited', detail: '部分対応', effectiveVal: val };
  if (val === 0) return { level: 'none', detail: '非特化', effectiveVal: val };
  return { level: 'none', detail: '不向き', effectiveVal: val };
}

function scoreCandidates(candidates: StackItem[], answers: DiagnosisAnswers): ScoredStack[] {
  const selectedPrios = answers.priorities.slice(0, 2);
  const selectedPrioSet = new Set(selectedPrios);

  const scored: ScoredStack[] = candidates.map((stack) => {
    const criteria: EvaluationCriterion[] = [];

    const osEval = calcOsFitAndSpecificity(stack, answers.os);
    if (answers.os.length > 0) {
      criteria.push({
        key: 'os',
        label: '希望OSへの特化度',
        level: osEval.level,
        detail: osEval.detail,
        points: round1(osEval.score),
        selected: true,
      });
    }

    const distMatched = Boolean(answers.dist && stack.distributionModes.includes(answers.dist));
    const distFit = distMatched ? 1 : 0;
    if (answers.dist) {
      const iosSevenDayNote =
        distMatched &&
        answers.dist === 'personal' &&
        answers.os.includes('ios') &&
        stack.category !== 'web';
      criteria.push({
        key: 'dist',
        label: '配布経路との適合',
        level: !distMatched ? 'none' : iosSevenDayNote ? 'limited' : 'best',
        detail: !distMatched
          ? '要件緩和により表示'
          : iosSevenDayNote
            ? '可（iOSは7日署名制限）'
            : '適合',
        points: round1(2 * distFit),
        selected: true,
      });
    }

    let priorityMatches = 0;
    const matchedPrios: string[] = [];

    for (const prio of selectedPrios) {
      const rawVal = stack.scoreTags[prio] ?? 0;
      const axis = evaluateAxis(stack, prio);
      // 強い適性（2以上）のときだけ「好相性」としてカウント・理由表示する
      if (rawVal >= 2) {
        priorityMatches += 1;
        matchedPrios.push(prio);
      }
      criteria.push({
        key: prio,
        label: PRIORITY_LABELS[prio] ?? prio,
        level: axis.level,
        detail: axis.detail,
        points: round1(2 * axis.effectiveVal),
        selected: true,
      });
    }

    if (answers.requirements !== 'none') {
      const tagKey =
        answers.requirements === 'local-resident' ? 'offline-heavy' : 'hardware-api';
      const val = stack.scoreTags[tagKey] ?? 0;
      const reqFit = val >= 2 ? 1 : 0;
      criteria.push({
        key: 'req',
        label:
          answers.requirements === 'local-resident'
            ? 'ローカル操作・常駐'
            : '端末連携・確実な通知',
        level: val >= 3 ? 'best' : val >= 2 ? 'good' : val >= 1 ? 'limited' : 'none',
        detail: val >= 3 ? '標準対応' : val >= 2 ? '対応' : val >= 1 ? '制約あり' : '不向き',
        points: round1(1 * reqFit),
        selected: true,
      });
    }

    const referenceAxes: EvaluationCriterion[] = REFERENCE_AXIS_KEYS.filter(
      (key) => !selectedPrioSet.has(key)
    ).map((key) => {
      const axis = evaluateAxis(stack, key);
      return {
        key,
        label: PRIORITY_LABELS[key] ?? key,
        level: axis.level,
        detail: axis.detail,
        points: 0,
        selected: false,
      };
    });

    const score = round1(criteria.reduce((sum, c) => sum + c.points, 0));
    return {
      stack,
      score,
      priorityMatches,
      reason: buildReason(stack, answers, matchedPrios),
      breakdown: {
        criteria,
        referenceAxes,
        maxPossibleScore: 1,
      },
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

  const maxScore = Math.max(1, scored[0]?.score ?? 1);
  for (const item of scored) {
    item.breakdown.maxPossibleScore = maxScore;
  }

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
