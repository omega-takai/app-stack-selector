import {
  DIST_LABELS,
  OS_LABELS,
  PRIORITY_LABELS,
  REQ_LABELS,
  type DiagnosisAnswers,
  type OsOption,
  type PitfallItem,
} from './diagnose';

export interface PromptStackInput {
  name: string;
  categoryLabel: string;
  languages: string[];
  os: OsOption[];
  renderingLabel: string;
  distribution: string;
  reviewConstraints: string;
  pitfalls: Pick<PitfallItem, 'severity' | 'title' | 'oneLineSummary' | 'mitigation'>[];
  spikeFocus: string[];
}

const SEVERITY_LABELS: Record<PitfallItem['severity'], string> = {
  critical: '致命的',
  warning: '要対策',
  info: '留意',
};

export function buildAiPrompt(
  stack: PromptStackInput,
  answers?: Partial<DiagnosisAnswers>
): string {
  const selectedOs = answers?.os && answers.os.length > 0 ? answers.os : [];
  const osText =
    selectedOs.length > 0
      ? selectedOs.map((o) => OS_LABELS[o]).join(' / ')
      : stack.os.map((o) => OS_LABELS[o]).join(' / ');

  const isPersonal = answers?.dist === 'personal';
  const distText = answers?.dist
    ? `${DIST_LABELS[answers.dist]}（参考：${stack.distribution}）`
    : stack.distribution;
  const reviewText = isPersonal
    ? '配信しない自分専用利用のため、ストア審査・Apple年額$99・macOS公証・Google Playテスト要件は不要（ただしiOS実機を無料Apple IDで使う場合のみ7日ごとの再署名が必要）'
    : stack.reviewConstraints;

  const lines: string[] = [
    '以下の技術スタックを前提に、アプリの初期設計と最小プロトタイプ（MVP）の実装計画を作成してください。',
    '',
    '## 採用する技術スタック（土台）',
    `- 技術スタック: ${stack.name}（${stack.categoryLabel}）`,
    `- 主な言語: ${stack.languages.join(' / ')}`,
    `- 描画方式: ${stack.renderingLabel}`,
    `- 対象プラットフォーム: ${osText}`,
    `- 配布経路: ${distText}`,
    `- 審査・配布制約: ${reviewText}`,
  ];

  const priorities = (answers?.priorities ?? []).slice(0, 2);
  const requirements = answers?.requirements ?? 'none';
  if (priorities.length > 0 || requirements !== 'none') {
    lines.push('', '## 診断で選んだ条件');
    if (priorities.length > 0) {
      const prioText = priorities.map((p) => PRIORITY_LABELS[p] ?? p).join(' / ');
      lines.push(`- 重視ポイント: ${prioText}`);
    }
    if (requirements !== 'none') {
      lines.push(`- 端末・オフライン要件: ${REQ_LABELS[requirements]}`);
    }
  }

  if (stack.pitfalls.length > 0) {
    lines.push('', '## 着手前に配慮すべき制約・落とし穴');
    for (const pitfall of stack.pitfalls) {
      lines.push(
        `- [${SEVERITY_LABELS[pitfall.severity]}] ${pitfall.title}: ${pitfall.oneLineSummary}（回避 / 代替: ${pitfall.mitigation}）`
      );
    }
  }

  if (stack.spikeFocus.length > 0) {
    lines.push('', '## 最初に検証してほしいスパイク項目');
    for (const item of stack.spikeFocus) {
      lines.push(`- ${item}`);
    }
  }

  const requestLines = [
    '1. 推奨するディレクトリ構成と初期セットアップ手順（ツール・バージョン固定方針を含む）',
    '2. 上記の落とし穴を踏まえた設計上の注意点と回避策',
    '3. 最小プロトタイプ（MVP）を作るための段階的な実装ステップ',
  ];
  if (isPersonal) {
    requestLines.push(
      '4. 自分専用（配信なし）前提のため、ストア審査や公証・有料開発者登録を前提とせずローカルビルド／実行手順を優先すること'
    );
  }

  lines.push(
    '',
    '## 依頼内容',
    ...requestLines,
    '',
    '### 作りたいアプリの概要（ここを書き換えて使ってください）',
    '- アプリの目的:',
    '- 想定ユーザー:',
    '- 必須機能（3つ程度）:'
  );

  return lines.join('\n');
}
