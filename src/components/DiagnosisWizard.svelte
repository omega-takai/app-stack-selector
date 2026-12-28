<script lang="ts">
  import { onMount } from 'svelte';
  import {
    DIST_LABELS,
    OS_LABELS,
    PRIORITY_LABELS,
    REQ_LABELS,
    diagnoseStacks,
    parseAnswersFromQuery,
    serializeAnswersToQuery,
    type DiagnosisAnswers,
    type DistOption,
    type OsOption,
    type ReqOption,
    type ScoreBreakdown,
    type StackItem,
  } from '../lib/diagnose';
  import { LEVEL_META, OS_COLUMNS, getMatrixCell } from '../lib/matrix';

  export interface QuestionOption {
    value: string;
    label: string;
    description?: string;
  }

  export interface QuestionItem {
    id: string;
    order: number;
    text: string;
    hint: string;
    selectionType: 'single' | 'multi';
    maxSelect?: number;
    options: QuestionOption[];
  }

  interface Props {
    stacks: StackItem[];
    questions: QuestionItem[];
  }

  type RankVariant = 'primary' | 'secondary' | 'runner-up';

  let { stacks, questions }: Props = $props();

  const totalQuestions = $derived(questions.length);
  const resultStep = $derived(questions.length);

  let currentStep = $state(0);
  let selectedOs = $state<OsOption[]>([]);
  let selectedDist = $state<DistOption | ''>('');
  let selectedPriorities = $state<string[]>([]);
  let selectedReq = $state<ReqOption>('none');
  let copyStatus = $state('');
  let resultHeadingEl = $state<HTMLHeadingElement | null>(null);

  const answers = $derived<DiagnosisAnswers>({
    os: selectedOs,
    dist: selectedDist,
    priorities: selectedPriorities,
    requirements: selectedReq,
  });

  const isResultStep = $derived(currentStep === resultStep);
  const detailQuery = $derived(serializeAnswersToQuery(answers));
  const diagnosis = $derived(diagnoseStacks(stacks, answers));

  const rankedItems = $derived.by(() => {
    const list: {
      stack: StackItem;
      score: number;
      reason: string;
      breakdown: ScoreBreakdown;
      rankLabel: string;
      variant: RankVariant;
    }[] = diagnosis.recommended.map((item, idx) => ({
      stack: item.stack,
      score: item.score,
      reason: item.reason,
      breakdown: item.breakdown,
      rankLabel: idx === 0 ? 'ベストマッチ' : '対抗候補',
      variant: idx === 0 ? 'primary' : 'secondary',
    }));
    if (diagnosis.runnerUp) {
      list.push({
        stack: diagnosis.runnerUp.stack,
        score: diagnosis.runnerUp.score,
        reason: diagnosis.runnerUp.reason,
        breakdown: diagnosis.runnerUp.breakdown,
        rankLabel: '別アプローチ',
        variant: 'runner-up',
      });
    }
    return list;
  });

  const topScore = $derived(Math.max(1, ...rankedItems.map((i) => i.score)));
  const criteriaRows = $derived(
    rankedItems[0]?.breakdown.criteria.map((c) => ({ key: c.key, label: c.label })) ?? []
  );
  const referenceRows = $derived(
    rankedItems[0]?.breakdown.referenceAxes.map((c) => ({ key: c.key, label: c.label })) ?? []
  );

  function formatPoints(pts: number): string {
    const fixed = Number.isInteger(pts) ? `${pts}.0` : pts.toFixed(1);
    return pts > 0 ? `+${fixed} pt` : `${fixed} pt`;
  }

  function barWidthPercent(score: number): number {
    return Math.max(8, Math.min(100, Math.round((Math.max(0, score) / topScore) * 100)));
  }

  const severityLabel: Record<string, string> = {
    critical: '致命的',
    warning: '要対策',
    info: '留意',
  };

  function colClassOf(variant: RankVariant): string {
    return variant === 'primary' ? 'is-featured' : variant === 'secondary' ? 'is-standard' : 'is-alt';
  }

  function ctaClassOf(variant: RankVariant): string {
    return variant === 'primary'
      ? 'btn btn-primary plan-cta'
      : variant === 'secondary'
        ? 'btn btn-secondary plan-cta'
        : 'btn btn-ghost plan-cta';
  }

  function syncUrl(showResult: boolean) {
    if (typeof window === 'undefined') return;
    if (showResult) {
      const params = new URLSearchParams(detailQuery);
      params.set('view', 'result');
      history.replaceState(null, '', `${window.location.pathname}?${params.toString()}`);
    } else {
      history.replaceState(null, '', window.location.pathname);
    }
  }

  function applyAnswers(next: DiagnosisAnswers) {
    selectedOs = [...next.os];
    selectedDist = next.dist;
    selectedPriorities = [...next.priorities].slice(0, 2);
    selectedReq = next.requirements;
  }

  function goToStep(step: number, options?: { focusHeading?: boolean }) {
    const clamped = Math.max(0, Math.min(resultStep, step));
    currentStep = clamped;
    const isRes = clamped === resultStep;
    syncUrl(isRes);

    if (options?.focusHeading) {
      requestAnimationFrame(() => {
        if (isRes && resultHeadingEl) {
          resultHeadingEl.focus();
        } else {
          document.getElementById('diagnosis')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    }
  }

  function toggleOs(value: OsOption, checked: boolean) {
    if (checked) {
      if (!selectedOs.includes(value)) selectedOs = [...selectedOs, value];
    } else {
      selectedOs = selectedOs.filter((v) => v !== value);
    }
  }

  function togglePriority(value: string, max: number, checked: boolean) {
    if (checked) {
      if (!selectedPriorities.includes(value) && selectedPriorities.length < max) {
        selectedPriorities = [...selectedPriorities, value];
      }
    } else {
      selectedPriorities = selectedPriorities.filter((v) => v !== value);
    }
  }

  function handleOptionInput(question: QuestionItem, value: string, checked: boolean) {
    if (question.id === 'os') {
      toggleOs(value as OsOption, checked);
    } else if (question.id === 'dist') {
      selectedDist = value === 'any' ? '' : (value as DistOption);
    } else if (question.id === 'priority') {
      togglePriority(value, question.maxSelect ?? 2, checked);
    } else if (question.id === 'requirements') {
      selectedReq = value as ReqOption;
    }
  }

  function isChecked(questionId: string, value: string): boolean {
    if (questionId === 'os') return selectedOs.includes(value as OsOption);
    if (questionId === 'dist') return (selectedDist || 'any') === value;
    if (questionId === 'priority') return selectedPriorities.includes(value);
    if (questionId === 'requirements') return selectedReq === value;
    return false;
  }

  function restart() {
    applyAnswers({ os: [], dist: '', priorities: [], requirements: 'none' });
    copyStatus = '';
    goToStep(0, { focusHeading: true });
  }

  async function copyResultUrl() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      copyStatus = '結果URLをコピーしました';
    } catch {
      copyStatus = 'アドレスバーのURLをコピーしてください';
    }
  }

  onMount(() => {
    const params = new URLSearchParams(window.location.search);
    const hasQueryAnswers =
      params.get('view') === 'result' ||
      params.has('os') ||
      params.has('dist') ||
      params.has('prio') ||
      params.has('req');
    applyAnswers(parseAnswersFromQuery(window.location.search));
    currentStep = hasQueryAnswers ? resultStep : 0;
  });
</script>

<div id="diagnosis" class="diagnosis-root min-w-0 max-w-full" aria-label="4問診断">
  <!-- プログレスバー＆ステップドット -->
  <div class="mb-7">
    <div class="mb-3.5 flex flex-wrap items-center justify-between gap-4">
      <p class="m-0 font-display text-[0.88rem] font-extrabold tracking-[0.05em] text-hover-blurple">
        {#if isResultStep}
          STEP {totalQuestions} / {totalQuestions} 完了 — 診断結果
        {:else}
          STEP {currentStep + 1} / {totalQuestions}
        {/if}
      </p>
      <ol class="m-0 flex list-none flex-wrap items-center gap-2 p-0" aria-label="診断ステップ">
        {#each questions as q, index (q.id)}
          <li>
            <button
              type="button"
              onclick={() => goToStep(index, { focusHeading: true })}
              aria-label={`質問${index + 1}: ${q.text}`}
              aria-current={currentStep === index ? 'step' : undefined}
              class="step-dot"
              class:is-current={currentStep === index}
              class:is-done={index < currentStep}
            >
              {index + 1}
            </button>
          </li>
        {/each}
        <li>
          <button
            type="button"
            onclick={() => goToStep(resultStep, { focusHeading: true })}
            aria-label="診断結果を表示"
            aria-current={isResultStep ? 'step' : undefined}
            class="step-dot px-3.5"
            class:is-current={isResultStep}
          >
            結果
          </button>
        </li>
      </ol>
    </div>
    <progress
      class="wizard-bar"
      max={totalQuestions}
      value={isResultStep ? totalQuestions : currentStep + 1}
    >
      Step {isResultStep ? totalQuestions : currentStep + 1} / {totalQuestions}
    </progress>
  </div>

  <!-- 質問ウィザード -->
  {#if !isResultStep}
    {@const activeQuestion = questions[currentStep]}
    {#if activeQuestion}
      <form
        class="rounded-[24px] border border-snow/10 bg-not-quite-black p-[clamp(2rem,3.5vw,3rem)]"
        aria-label="アプリ開発土台診断フォーム"
        onsubmit={(e) => {
          e.preventDefault();
          goToStep(currentStep + 1, { focusHeading: true });
        }}
      >
        <fieldset class="m-0 border-0 p-0">
          <legend class="flex items-baseline gap-3 p-0 font-display text-[clamp(1.2rem,1.08rem+0.5vw,1.45rem)] font-extrabold leading-[1.35] text-snow">
            <span class="text-[0.85rem] font-extrabold tracking-[0.04em] text-hover-blurple tabular-nums" aria-hidden="true">
              {String(currentStep + 1).padStart(2, '0')}
            </span>
            <span>{activeQuestion.text}</span>
          </legend>

          <div class="mt-2.5 mb-7 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2">
            <p class="m-0 text-[0.94rem] text-fog">{activeQuestion.hint}</p>
            {#if activeQuestion.id === 'priority'}
              <p class="m-0 text-[0.86rem] font-bold text-hover-blurple tabular-nums" aria-live="polite">
                選択中: {selectedPriorities.length} / {activeQuestion.maxSelect ?? 2}
              </p>
            {/if}
          </div>

          <div class="grid grid-cols-[repeat(auto-fit,minmax(min(240px,100%),1fr))] gap-3.5">
            {#each activeQuestion.options as opt (opt.value)}
              {@const checked = isChecked(activeQuestion.id, opt.value)}
              {@const disabled =
                activeQuestion.id === 'priority' &&
                !checked &&
                selectedPriorities.length >= (activeQuestion.maxSelect ?? 2)}
              <label class="option-chip" class:is-checked={checked}>
                <input
                  type={activeQuestion.selectionType === 'multi' ? 'checkbox' : 'radio'}
                  name={activeQuestion.id}
                  value={opt.value}
                  {checked}
                  {disabled}
                  onchange={(e) =>
                    handleOptionInput(
                      activeQuestion,
                      opt.value,
                      (e.currentTarget as HTMLInputElement).checked
                    )}
                />
                <span class="block">
                  <span class="block font-semibold text-snow">{opt.label}</span>
                  {#if opt.description}
                    <small class="mt-1 block text-[0.82rem] text-fog">{opt.description}</small>
                  {/if}
                </span>
              </label>
            {/each}
          </div>
        </fieldset>

        <div class="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-dim-grey/65 pt-7">
          {#if currentStep > 0}
            <button
              type="button"
              class="btn btn-ghost"
              onclick={() => goToStep(currentStep - 1, { focusHeading: true })}
            >
              ← 戻る
            </button>
          {/if}
          <div class="ml-auto flex flex-wrap gap-3">
            {#if currentStep < totalQuestions - 1}
              <button
                type="button"
                class="btn btn-primary"
                onclick={() => goToStep(currentStep + 1, { focusHeading: true })}
              >
                次へ →
              </button>
            {:else}
              <button
                type="button"
                class="btn btn-primary btn-cta"
                onclick={() => goToStep(resultStep, { focusHeading: true })}
              >
                診断結果を見る →
              </button>
            {/if}
          </div>
        </div>
      </form>
    {/if}
  {:else}
    <!-- 診断結果（一体型 SaaS プライシング比較テーブル） -->
    <div class="mt-6" aria-live="polite">
      <div class="mx-auto mb-7 max-w-[46rem] text-center">
        <p class="eyebrow">RECOMMENDED STACKS</p>
        <h2
          id="result-heading"
          bind:this={resultHeadingEl}
          tabindex="-1"
          class="m-0 mb-3 text-[clamp(1.65rem,1.3rem+1.2vw,2.35rem)] focus:outline-none"
        >
          診断結果：おすすめ候補の比較
        </h2>
        <p class="m-0 text-[0.98rem] text-fog">
          各列のボタンから詳細ページへ進むと、落とし穴の対処法やAI依頼用プロンプトのコピーができます。
        </p>
      </div>

      <!-- 選択条件サマリー -->
      <div class="mb-9 flex flex-wrap justify-center gap-2.5" aria-label="選択した条件">
        <span class="summary-chip">
          <strong>対象プラットフォーム：</strong>
          {selectedOs.length > 0 ? selectedOs.map((o) => OS_LABELS[o]).join(' / ') : '指定なし'}
        </span>
        <span class="summary-chip">
          <strong>配布経路：</strong>
          {selectedDist ? DIST_LABELS[selectedDist] : 'こだわらない・未定'}
        </span>
        <span class="summary-chip">
          <strong>重視点：</strong>
          {selectedPriorities.length > 0
            ? selectedPriorities.map((p) => PRIORITY_LABELS[p] ?? p).join(' / ')
            : '指定なし'}
        </span>
        <span class="summary-chip">
          <strong>端末・オフライン要件：</strong>
          {selectedReq === 'none' ? '特になし' : REQ_LABELS[selectedReq]}
        </span>
      </div>

      {#if diagnosis.relaxedNote}
        <div class="mb-7 rounded-r-[12px] border-l-[3px] border-ember-orange bg-not-quite-black px-5 py-4 text-[0.92rem] text-fog">
          {diagnosis.relaxedNote}
        </div>
      {/if}

      <div class="mb-4 flex flex-wrap justify-end">
        <ul class="matrix-legend" aria-label="対応表の記号凡例">
          <li>
            <span class="legend-mark mark-best" aria-hidden="true">◎</span>
            <span>本命・最適</span>
          </li>
          <li>
            <span class="legend-mark mark-good" aria-hidden="true">○</span>
            <span>対応</span>
          </li>
          <li>
            <span class="legend-mark mark-limited" aria-hidden="true">△</span>
            <span>制約あり・途上</span>
          </li>
          <li>
            <span class="legend-mark mark-none" aria-hidden="true">×</span>
            <span>非対応</span>
          </li>
        </ul>
      </div>

      {#if rankedItems.length > 0}
        <!-- モバイル用：縦積み比較カード（横スクロールなし） -->
        <div class="mobile-pricing-view grid gap-5" aria-label="おすすめ候補の比較カード">
          {#each rankedItems as item (item.stack.slug)}
            <article class={`mobile-plan-card ${colClassOf(item.variant)}`}>
              <header class="flex flex-col gap-3">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <span class={item.variant === 'primary' ? 'badge badge-accent' : 'badge badge-os'}>
                    {item.variant === 'primary' ? `★ ${item.rankLabel}` : item.rankLabel}
                  </span>
                  <span class="text-[0.78rem] font-medium text-greyple">
                    {item.stack.categoryLabel}
                  </span>
                </div>
                <h3 class="m-0 font-display text-[1.4rem] font-extrabold leading-[1.25]">
                  <a
                    href={`/options/${encodeURIComponent(item.stack.slug)}/${detailQuery}`}
                    class="text-snow no-underline hover:text-hover-blurple hover:underline"
                  >
                    {item.stack.name}
                  </a>
                </h3>
                <p class="m-0 text-[0.9rem] leading-[1.6] text-fog">{item.reason}</p>
                <a
                  class={ctaClassOf(item.variant)}
                  href={`/options/${encodeURIComponent(item.stack.slug)}/${detailQuery}`}
                >
                  この構成で始める<span class="sr-only">（{item.stack.name}）</span> →
                </a>
              </header>

              <section class="mobile-plan-section" aria-label="順位の根拠">
                <h4 class="mobile-section-heading">順位の根拠（評価ポイント）</h4>
                <div class="mb-3.5">
                  <div class="flex items-baseline justify-between gap-2">
                    <span class="text-[0.86rem] font-semibold text-fog">総合スコア</span>
                    <span class="font-display text-[1.15rem] font-extrabold text-snow tabular-nums">
                      {Number.isInteger(item.score) ? `${item.score}.0` : item.score.toFixed(1)} pt
                      <span class="ml-1.5 text-[0.74rem] font-medium text-greyple">
                        {item.variant === 'primary' ? '1位基準' : `${barWidthPercent(item.score)}%`}
                      </span>
                    </span>
                  </div>
                  <div class="score-track mt-2" aria-hidden="true">
                    <div
                      class={`score-fill ${item.variant === 'primary' ? 'is-primary' : ''}`}
                      style={`inline-size: ${barWidthPercent(item.score)}%;`}
                    ></div>
                  </div>
                </div>
                <ul class="m-0 grid list-none gap-2.5 p-0">
                  {#each item.breakdown.criteria as c (c.key)}
                    {@const meta = LEVEL_META[c.level]}
                    <li class="flex flex-wrap items-center justify-between gap-2 rounded-[12px] bg-blurple/10 px-3 py-2.5">
                      <span class="inline-flex min-w-0 items-center gap-2">
                        <span role="img" class={`eval-mark mark-${c.level}`} aria-label={meta.label}>
                          {meta.symbol}
                        </span>
                        <span class="min-w-0 text-[0.84rem] leading-[1.35]">
                          <span class="flex flex-wrap items-center gap-1.5 font-semibold text-snow">
                            {c.label}
                            <span class="selected-os-tag">希望</span>
                          </span>
                          <span class="text-[0.8rem] text-fog">{c.detail}</span>
                        </span>
                      </span>
                      <span class={`eval-points tabular-nums ${c.points > 0 ? 'is-pos' : c.points < 0 ? 'is-neg' : 'is-zero'}`}>
                        {formatPoints(c.points)}
                      </span>
                    </li>
                  {/each}
                  {#each item.breakdown.referenceAxes as c (c.key)}
                    {@const meta = LEVEL_META[c.level]}
                    <li class="flex items-center justify-between gap-2 rounded-[12px] bg-dark-charcoal/70 px-3 py-2">
                      <span class="inline-flex min-w-0 items-center gap-2">
                        <span role="img" class={`eval-mark mark-${c.level}`} aria-label={meta.label}>
                          {meta.symbol}
                        </span>
                        <span class="min-w-0 text-[0.82rem] leading-[1.35]">
                          <span class="flex flex-wrap items-center gap-1.5 font-medium text-fog">
                            {c.label}
                            <span class="ref-tag">参考</span>
                          </span>
                          <span class="text-[0.78rem] text-greyple">{c.detail}</span>
                        </span>
                      </span>
                    </li>
                  {/each}
                </ul>
              </section>

              <section class="mobile-plan-section" aria-label="プラットフォーム対応">
                <h4 class="mobile-section-heading">プラットフォーム対応</h4>
                <div class="grid grid-cols-3 gap-2">
                  {#each OS_COLUMNS as os (os.key)}
                    {@const isSelected = selectedOs.includes(os.key)}
                    {@const cell = getMatrixCell(item.stack.slug, item.stack.os, os.key)}
                    {@const meta = LEVEL_META[cell.level]}
                    {@const accessibleLabel = cell.note
                      ? `${os.label}: ${meta.label}（${cell.note}）`
                      : `${os.label}: ${meta.label}`}
                    <div
                      class={`flex flex-col items-center gap-1 rounded-[12px] px-1.5 py-2 ${isSelected ? 'bg-blurple/18' : 'bg-dark-charcoal'}`}
                    >
                      <span class="inline-flex flex-wrap items-center justify-center gap-1 text-[0.72rem] font-semibold text-fog">
                        {os.label}
                        {#if isSelected}
                          <span class="selected-os-tag">希望</span>
                        {/if}
                      </span>
                      <span
                        role="img"
                        class={`mark mark-${cell.level}`}
                        aria-label={accessibleLabel}
                        title={cell.note ?? meta.label}
                      >
                        {meta.symbol}
                      </span>
                    </div>
                  {/each}
                </div>
              </section>

              <section class="mobile-plan-section" aria-label="主な特徴・注意点">
                <h4 class="mobile-section-heading">主な特徴・注意点</h4>
                <dl class="m-0 grid gap-3 text-[0.88rem]">
                  <div>
                    <dt class="mb-0.5 text-[0.76rem] font-bold text-greyple">主な言語</dt>
                    <dd class="m-0 font-semibold text-snow">{item.stack.languages.join(' / ')}</dd>
                  </div>
                  <div>
                    <dt class="mb-0.5 text-[0.76rem] font-bold text-greyple">描画方式</dt>
                    <dd class="m-0 text-fog">{item.stack.renderingLabel}</dd>
                  </div>
                  <div>
                    <dt class="mb-0.5 text-[0.76rem] font-bold text-greyple">容量・メモリ傾向</dt>
                    <dd class="m-0 text-fog">{item.stack.footprintNote}</dd>
                  </div>
                  <div>
                    <dt class="mb-0.5 text-[0.76rem] font-bold text-greyple">配布・審査制約</dt>
                    <dd class="m-0 text-fog">{item.stack.reviewConstraints}</dd>
                  </div>
                  <div>
                    <dt class="mb-1 text-[0.76rem] font-bold text-greyple">強み</dt>
                    <dd class="m-0">
                      <ul class="m-0 grid list-none gap-1.5 p-0 text-fog">
                        {#each item.stack.pros.slice(0, 2) as pro}
                          <li class="grid grid-cols-[1rem_1fr] items-start gap-2">
                            <span class="font-extrabold leading-[1.45] text-spring-green" aria-hidden="true">✓</span>
                            <span>{pro}</span>
                          </li>
                        {/each}
                      </ul>
                    </dd>
                  </div>
                  <div>
                    <dt class="mb-1 text-[0.76rem] font-bold text-greyple">着手前の落とし穴</dt>
                    <dd class="m-0">
                      {#if item.stack.pitfalls.length === 0}
                        <span class="text-[0.84rem] text-greyple">主要な落とし穴の登録なし</span>
                      {:else}
                        <ul class="m-0 grid list-none gap-2 p-0">
                          {#each item.stack.pitfalls.slice(0, 2) as p (p.id)}
                            <li>
                              <span class={`badge badge-${p.severity} inline-flex rounded-[12px] px-2.5 py-1.5 leading-[1.4]`}>
                                {severityLabel[p.severity]}: {p.title}
                              </span>
                            </li>
                          {/each}
                        </ul>
                      {/if}
                    </dd>
                  </div>
                </dl>
              </section>
            </article>
          {/each}
        </div>

        <!-- デスクトップ用：一体型 SaaS プライシング比較テーブル -->
        <div
          id="pricing-table-wrap"
          class="table-wrapper desktop-pricing-view"
          tabindex="0"
          role="region"
          aria-labelledby="result-heading"
        >
          <table id="pricing-compare-table" class="pricing-table">
            <caption class="sr-only">おすすめ候補の比較表（順位の根拠・プラットフォーム対応表・主な特徴）</caption>
            <thead>
              <tr class="plan-info-row">
                <th scope="col" rowspan="2" class="feature-col corner-cell">比較項目</th>
                {#each rankedItems as item (item.stack.slug)}
                  <th scope="col" class={`plan-col ${colClassOf(item.variant)}`}>
                    <div class="flex flex-col gap-3">
                      <div class="flex flex-wrap items-center justify-between gap-2">
                        <span class={item.variant === 'primary' ? 'badge badge-accent' : 'badge badge-os'}>
                          {item.variant === 'primary' ? `★ ${item.rankLabel}` : item.rankLabel}
                        </span>
                        <span class="text-[0.78rem] font-medium text-greyple">
                          {item.stack.categoryLabel}
                        </span>
                      </div>
                      <div class="font-display text-[clamp(1.25rem,1.1rem+0.45vw,1.5rem)] font-extrabold leading-[1.25]">
                        <a
                          href={`/options/${encodeURIComponent(item.stack.slug)}/${detailQuery}`}
                          class="text-snow no-underline hover:text-hover-blurple hover:underline"
                        >
                          {item.stack.name}
                        </a>
                      </div>
                      <p class="m-0 text-[0.88rem] font-normal leading-[1.6] text-fog">
                        {item.reason}
                      </p>
                    </div>
                  </th>
                {/each}
              </tr>
              <tr class="plan-cta-row">
                {#each rankedItems as item (item.stack.slug)}
                  <th scope="col" class={`plan-cta-cell ${colClassOf(item.variant)}`}>
                    <a
                      class={ctaClassOf(item.variant)}
                      href={`/options/${encodeURIComponent(item.stack.slug)}/${detailQuery}`}
                    >
                      この構成で始める<span class="sr-only">（{item.stack.name}）</span> →
                    </a>
                  </th>
                {/each}
              </tr>
            </thead>
            <tbody>
              <tr class="group-row">
                <th scope="colgroup" colspan={rankedItems.length + 1}>順位の根拠（評価ポイント）</th>
              </tr>
              <tr class="score-total-row">
                <th scope="row" class="feature-col">総合スコア</th>
                {#each rankedItems as item (item.stack.slug)}
                  <td class={`plan-cell ${colClassOf(item.variant)}`}>
                    <div class="flex items-baseline justify-between gap-2">
                      <span class="font-display text-[1.15rem] font-extrabold text-snow tabular-nums">
                        {Number.isInteger(item.score) ? `${item.score}.0` : item.score.toFixed(1)} pt
                      </span>
                      <span class="text-[0.74rem] font-medium text-greyple">
                        {item.variant === 'primary' ? '1位基準' : `${barWidthPercent(item.score)}%`}
                      </span>
                    </div>
                    <div class="score-track mt-2" aria-hidden="true">
                      <div
                        class={`score-fill ${item.variant === 'primary' ? 'is-primary' : ''}`}
                        style={`inline-size: ${barWidthPercent(item.score)}%;`}
                      ></div>
                    </div>
                  </td>
                {/each}
              </tr>
              {#each criteriaRows as row (row.key)}
                <tr class="is-selected-row">
                  <th scope="row" class="feature-col">
                    <span class="inline-flex flex-wrap items-center gap-2">
                      {row.label}
                      <span class="selected-os-tag">希望</span>
                    </span>
                  </th>
                  {#each rankedItems as item (item.stack.slug)}
                    {@const c = item.breakdown.criteria.find((x) => x.key === row.key)}
                    {#if c}
                      {@const meta = LEVEL_META[c.level]}
                      <td class={`plan-cell ${colClassOf(item.variant)}`}>
                        <div class="flex items-center justify-between gap-3">
                          <span class="inline-flex items-center gap-2 min-w-0">
                            <span
                              role="img"
                              class={`eval-mark mark-${c.level}`}
                              aria-label={meta.label}
                            >
                              {meta.symbol}
                            </span>
                            <span class="text-[0.86rem] font-medium text-snow">{c.detail}</span>
                          </span>
                          <span
                            class={`eval-points tabular-nums ${c.points > 0 ? 'is-pos' : c.points < 0 ? 'is-neg' : 'is-zero'}`}
                          >
                            {formatPoints(c.points)}
                          </span>
                        </div>
                      </td>
                    {/if}
                  {/each}
                </tr>
              {/each}
              {#each referenceRows as row (row.key)}
                <tr class="reference-row">
                  <th scope="row" class="feature-col">
                    <span class="inline-flex flex-wrap items-center gap-2">
                      {row.label}
                      <span class="ref-tag">参考</span>
                    </span>
                  </th>
                  {#each rankedItems as item (item.stack.slug)}
                    {@const c = item.breakdown.referenceAxes.find((x) => x.key === row.key)}
                    {#if c}
                      {@const meta = LEVEL_META[c.level]}
                      <td class={`plan-cell ${colClassOf(item.variant)}`}>
                        <span class="inline-flex items-center gap-2">
                          <span
                            role="img"
                            class={`eval-mark mark-${c.level}`}
                            aria-label={meta.label}
                          >
                            {meta.symbol}
                          </span>
                          <span class="text-[0.86rem] text-fog">{c.detail}</span>
                        </span>
                      </td>
                    {/if}
                  {/each}
                </tr>
              {/each}

              <tr class="group-row">
                <th scope="colgroup" colspan={rankedItems.length + 1}>プラットフォーム対応表</th>
              </tr>
              {#each OS_COLUMNS as os (os.key)}
                {@const isSelected = selectedOs.includes(os.key)}
                <tr class:is-selected-row={isSelected}>
                  <th scope="row" class="feature-col">
                    <span class="inline-flex flex-wrap items-center gap-2">
                      {os.label}
                      {#if isSelected}
                        <span class="selected-os-tag">希望</span>
                      {/if}
                    </span>
                  </th>
                  {#each rankedItems as item (item.stack.slug)}
                    {@const cell = getMatrixCell(item.stack.slug, item.stack.os, os.key)}
                    {@const meta = LEVEL_META[cell.level]}
                    {@const accessibleLabel = cell.note
                      ? `${os.label}: ${meta.label}（${cell.note}）`
                      : `${os.label}: ${meta.label}`}
                    <td class={`plan-cell plan-mark-cell ${colClassOf(item.variant)}`}>
                      <span
                        role="img"
                        class={`mark mark-${cell.level}`}
                        aria-label={accessibleLabel}
                        title={cell.note ?? meta.label}
                      >
                        {meta.symbol}
                      </span>
                    </td>
                  {/each}
                </tr>
              {/each}

              <tr class="group-row">
                <th scope="colgroup" colspan={rankedItems.length + 1}>主な特徴・注意点</th>
              </tr>
              <tr>
                <th scope="row" class="feature-col">主な言語</th>
                {#each rankedItems as item (item.stack.slug)}
                  <td class={`plan-cell ${colClassOf(item.variant)}`}>
                    <span class="font-semibold text-snow">{item.stack.languages.join(' / ')}</span>
                  </td>
                {/each}
              </tr>
              <tr>
                <th scope="row" class="feature-col">描画方式</th>
                {#each rankedItems as item (item.stack.slug)}
                  <td class={`plan-cell ${colClassOf(item.variant)}`}>
                    {item.stack.renderingLabel}
                  </td>
                {/each}
              </tr>
              <tr>
                <th scope="row" class="feature-col">容量・メモリ傾向</th>
                {#each rankedItems as item (item.stack.slug)}
                  <td class={`plan-cell ${colClassOf(item.variant)}`}>
                    {item.stack.footprintNote}
                  </td>
                {/each}
              </tr>
              <tr>
                <th scope="row" class="feature-col">配布・審査制約</th>
                {#each rankedItems as item (item.stack.slug)}
                  <td class={`plan-cell ${colClassOf(item.variant)}`}>
                    {item.stack.reviewConstraints}
                  </td>
                {/each}
              </tr>
              <tr>
                <th scope="row" class="feature-col">強み</th>
                {#each rankedItems as item (item.stack.slug)}
                  <td class={`plan-cell ${colClassOf(item.variant)}`}>
                    <ul class="m-0 grid list-none gap-2 p-0 text-[0.88rem]">
                      {#each item.stack.pros.slice(0, 2) as pro}
                        <li class="grid grid-cols-[1rem_1fr] items-start gap-2">
                          <span class="font-extrabold leading-[1.45] text-spring-green" aria-hidden="true">✓</span>
                          <span>{pro}</span>
                        </li>
                      {/each}
                    </ul>
                  </td>
                {/each}
              </tr>
              <tr>
                <th scope="row" class="feature-col">着手前の落とし穴</th>
                {#each rankedItems as item (item.stack.slug)}
                  <td class={`plan-cell ${colClassOf(item.variant)}`}>
                    {#if item.stack.pitfalls.length === 0}
                      <span class="text-[0.86rem] text-greyple">主要な落とし穴の登録なし</span>
                    {:else}
                      <ul class="m-0 grid list-none gap-2 p-0">
                        {#each item.stack.pitfalls.slice(0, 2) as p (p.id)}
                          <li>
                            <span class={`badge badge-${p.severity} inline-flex rounded-[12px] px-2.5 py-1.5 leading-[1.4]`}>
                              {severityLabel[p.severity]}: {p.title}
                            </span>
                          </li>
                        {/each}
                      </ul>
                    {/if}
                  </td>
                {/each}
              </tr>
            </tbody>
          </table>
        </div>
      {/if}

      <div class="mt-12 flex flex-wrap items-center justify-center gap-3.5 border-t border-dim-grey/65 pt-9">
        <button
          type="button"
          class="btn btn-ghost"
          onclick={() => goToStep(totalQuestions - 1, { focusHeading: true })}
        >
          ← 条件を修正する（Q4へ戻る）
        </button>
        <button type="button" class="btn btn-ghost" onclick={restart}>
          最初からやり直す
        </button>
        <button type="button" class="btn btn-secondary" onclick={copyResultUrl}>
          診断結果URLをコピー
        </button>
        {#if copyStatus}
          <span class="text-[0.9rem] font-medium text-spring-green" role="status" aria-live="polite">
            {copyStatus}
          </span>
        {/if}
      </div>

      <!-- 補足パネル -->
      <section class="page-section" aria-label="補足情報">
        <div class="rounded-[24px] border border-snow/10 bg-not-quite-black p-[clamp(2rem,3.5vw,3rem)]">
          <div class="grid grid-cols-[repeat(auto-fit,minmax(min(280px,100%),1fr))] gap-[clamp(2rem,4vw,3.5rem)]">
            <section>
              <h2 class="m-0 mb-3.5 text-[clamp(1.15rem,1.05rem+0.4vw,1.35rem)] text-snow">
                次のアクション：3日間のスパイク検証
              </h2>
              <p class="m-0 mb-4 text-[0.95rem] leading-[1.65] text-fog">
                候補を1〜2案に絞れたら、本開発前に最小構成で実機確認するとビルド時間やOS固有の詰まりどころを早めに洗い出せます。
              </p>
              <ul class="m-0 grid gap-2 pl-5 text-[0.94rem] text-fog">
                <li>主要2〜3画面の遷移とレイアウト崩れの確認</li>
                <li>ローカルデータ保存と認証フローの疎通</li>
                <li>実機ビルドと配布パッケージ（署名・公証・テスト配信）の作成テスト</li>
              </ul>
            </section>
            <div>
              <h2 class="m-0 mb-3.5 text-[clamp(1.15rem,1.05rem+0.4vw,1.35rem)] text-snow">
                用途特化の別枠目安
              </h2>
              <p class="m-0 text-[0.95rem] leading-[1.7] text-fog">
                3D空間・ゲーム表現が中核なら <strong class="text-snow">Unity / Godot / Unreal Engine</strong>、非エンジニアの高速MVP検証ならコード出力可能な <strong class="text-snow">FlutterFlow</strong> 等、Linux含むC#高密度業務アプリなら <strong class="text-snow">Avalonia UI</strong>、ピークメモリ150MB未満の極小デスクトップなら <strong class="text-snow">Rust直描画GUI（Slint等）やGTK4/Qt 6</strong> も視野に入れてください。
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  {/if}
</div>

<style>
  .step-dot {
    min-block-size: 36px;
    min-inline-size: 36px;
    padding-inline: 0.65rem;
    border-radius: var(--radius-pill);
    border: 1.5px solid var(--color-dim-grey);
    background: var(--surface-app-chrome);
    color: var(--color-fog);
    font-family: var(--font-sans);
    font-size: 0.82rem;
    font-weight: 700;
    cursor: pointer;
  }

  .step-dot:hover {
    border-color: var(--color-hover-blurple);
    color: var(--color-snow);
  }

  .step-dot.is-done {
    border-color: var(--color-spring-green);
    color: var(--color-spring-green);
    background: color-mix(in oklab, var(--color-spring-green) 14%, var(--surface-app-chrome));
  }

  .step-dot.is-current {
    border-color: var(--color-blurple);
    background: var(--color-blurple);
    color: var(--color-snow);
  }

  .wizard-bar {
    display: block;
    inline-size: 100%;
    block-size: 8px;
    border: 0;
    border-radius: var(--radius-pill);
    background: var(--surface-app-surface);
    accent-color: var(--color-blurple);
    overflow: hidden;
  }

  .wizard-bar::-webkit-progress-bar {
    background: var(--surface-app-surface);
    border-radius: var(--radius-pill);
  }

  .wizard-bar::-webkit-progress-value {
    background: var(--color-blurple);
    border-radius: var(--radius-pill);
  }

  .wizard-bar::-moz-progress-bar {
    background: var(--color-blurple);
    border-radius: var(--radius-pill);
  }

  .option-chip {
    display: flex;
    align-items: flex-start;
    gap: 0.75rem;
    padding-block: 0.95rem;
    padding-inline: 1.15rem;
    min-block-size: 52px;
    border: 1.5px solid var(--color-dim-grey);
    border-radius: var(--radius-button);
    background: var(--surface-app-surface);
    cursor: pointer;
    font-size: 0.95rem;
    line-height: 1.45;
  }

  .option-chip:hover {
    border-color: var(--color-hover-blurple);
  }

  .option-chip.is-checked {
    background: color-mix(in oklab, var(--color-blurple) 22%, var(--surface-app-surface));
    border-color: var(--color-blurple);
  }

  .option-chip input {
    margin-block-start: 0.25rem;
    flex-shrink: 0;
  }

  .summary-chip {
    display: inline-flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.2rem;
    max-inline-size: 100%;
    padding-block: 0.4rem;
    padding-inline: 0.85rem;
    border-radius: var(--radius-pill);
    background: var(--surface-app-chrome);
    border: 1px solid var(--border);
    font-size: 0.84rem;
    color: var(--color-fog);
  }

  .summary-chip strong {
    color: var(--color-snow);
  }

  /* 一体型プライシング比較テーブル */
  .pricing-table {
    inline-size: 100%;
    border-collapse: separate;
    border-spacing: 0;
    table-layout: fixed;
    font-size: 0.92rem;
  }

  .pricing-table th,
  .pricing-table td {
    padding-block: 1rem;
    padding-inline: 1.25rem;
    border-block-end: 1px solid color-mix(in oklab, var(--color-snow) 9%, transparent);
    text-align: start;
    vertical-align: top;
  }

  .pricing-table .feature-col {
    position: sticky;
    inset-inline-start: 0;
    z-index: 2;
    inline-size: 13rem;
    min-inline-size: 9.5rem;
    background: var(--surface-app-chrome);
    color: var(--color-fog);
    font-weight: 600;
    font-size: 0.88rem;
    border-inline-end: 1px solid color-mix(in oklab, var(--color-snow) 9%, transparent);
  }

  .pricing-table thead .corner-cell {
    z-index: 3;
    vertical-align: bottom;
    padding-block-end: 1.5rem;
    color: var(--color-greyple);
    font-size: 0.8rem;
    font-weight: 700;
    letter-spacing: 0.04em;
  }

  .pricing-table .plan-col {
    min-inline-size: 15.5rem;
    padding: 1.75rem 1.5rem 1.25rem;
    vertical-align: top;
    border-block-end: 0;
    border-inline-end: 1px solid color-mix(in oklab, var(--color-snow) 9%, transparent);
  }

  .pricing-table .plan-cta-cell {
    min-inline-size: 15.5rem;
    padding: 0 1.5rem 1.75rem;
    vertical-align: bottom;
    border-block-start: 0;
    border-inline-end: 1px solid color-mix(in oklab, var(--color-snow) 9%, transparent);
  }

  .pricing-table .plan-col:last-child,
  .pricing-table .plan-cta-cell:last-child,
  .pricing-table .plan-cell:last-child {
    border-inline-end: 0;
  }

  .pricing-table .plan-cell {
    min-inline-size: 15.5rem;
    padding-block: 1rem;
    padding-inline: 1.5rem;
    color: var(--color-fog);
    line-height: 1.6;
    border-inline-end: 1px solid color-mix(in oklab, var(--color-snow) 9%, transparent);
  }

  .pricing-table .plan-mark-cell {
    text-align: center;
    vertical-align: middle;
    padding-block: 0.85rem;
  }

  .pricing-table .is-featured {
    background: color-mix(in oklab, var(--color-blurple) 7%, var(--surface-app-chrome));
    border-inline-start: 1px solid color-mix(in oklab, var(--color-blurple) 40%, transparent);
    border-inline-end: 1px solid color-mix(in oklab, var(--color-blurple) 40%, transparent);
  }

  .pricing-table thead tr.plan-info-row .is-featured {
    border-block-start: 3px solid var(--color-blurple);
  }

  .pricing-table .is-alt {
    background: color-mix(in oklab, var(--surface-app-chrome) 80%, var(--surface-cosmic-page));
  }

  .plan-cta {
    inline-size: 100%;
    min-block-size: 46px;
    padding-block: 0.7rem;
    padding-inline: 1rem;
    justify-content: center;
    text-align: center;
    font-size: 0.9rem;
    white-space: nowrap;
  }

  .pricing-table .group-row th {
    background: var(--surface-app-surface);
    color: var(--color-snow);
    font-size: 0.82rem;
    font-weight: 700;
    letter-spacing: 0.04em;
    padding-block: 0.75rem;
    padding-inline: 1.25rem;
  }

  .pricing-table tbody tr.is-selected-row .feature-col {
    background: color-mix(in oklab, var(--color-blurple) 18%, var(--surface-app-chrome));
    color: var(--color-snow);
  }

  .pricing-table tbody tr.is-selected-row td {
    background: color-mix(in oklab, var(--color-blurple) 8%, transparent);
  }

  .pricing-table tbody tr.is-selected-row td.is-featured {
    background: color-mix(in oklab, var(--color-blurple) 14%, var(--surface-app-chrome));
  }

  .selected-os-tag {
    display: inline-flex;
    align-items: center;
    padding-block: 0.1rem;
    padding-inline: 0.45rem;
    border-radius: var(--radius-pill);
    background: color-mix(in oklab, var(--color-blurple) 30%, var(--surface-app-chrome));
    border: 1px solid color-mix(in oklab, var(--color-blurple) 65%, transparent);
    color: var(--color-snow);
    font-size: 0.7rem;
    font-weight: 700;
    line-height: 1.3;
  }

  .ref-tag {
    display: inline-flex;
    align-items: center;
    padding-block: 0.1rem;
    padding-inline: 0.45rem;
    border-radius: var(--radius-pill);
    background: var(--surface-app-surface);
    border: 1px solid var(--color-dim-grey);
    color: var(--color-greyple);
    font-size: 0.7rem;
    font-weight: 600;
    line-height: 1.3;
  }

  .score-track {
    block-size: 6px;
    inline-size: 100%;
    border-radius: var(--radius-pill);
    background: var(--surface-app-surface);
    overflow: hidden;
  }

  .score-fill {
    block-size: 100%;
    border-radius: var(--radius-pill);
    background: color-mix(in oklab, var(--color-hover-blurple) 65%, var(--surface-app-surface));
  }

  .score-fill.is-primary {
    background: var(--color-blurple);
  }

  .eval-mark {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    inline-size: 1.65rem;
    block-size: 1.65rem;
    flex-shrink: 0;
    border-radius: var(--radius-pill);
    font-family: var(--font-display);
    font-weight: 800;
    font-size: 0.95rem;
    line-height: 1;
  }

  .eval-points {
    flex-shrink: 0;
    font-size: 0.82rem;
    font-weight: 700;
    white-space: nowrap;
  }

  .eval-points.is-pos {
    color: var(--color-spring-green);
  }

  .eval-points.is-neg {
    color: #ff9cb8;
  }

  .eval-points.is-zero {
    color: var(--color-greyple);
  }

  .pricing-table tbody tr:not(.group-row):hover .feature-col {
    background: color-mix(in oklab, var(--surface-app-surface) 85%, var(--surface-app-chrome));
  }

  .pricing-table tbody tr:not(.group-row):hover td:not(.is-featured) {
    background: color-mix(in oklab, var(--surface-app-surface) 45%, transparent);
  }

  .pricing-table tbody tr:last-child th,
  .pricing-table tbody tr:last-child td {
    border-block-end: 0;
  }

  .pricing-table tbody tr:last-child .is-featured {
    border-block-end: 1px solid color-mix(in oklab, var(--color-blurple) 40%, transparent);
  }

  .mobile-plan-card {
    display: grid;
    gap: 1.35rem;
    padding: 1.5rem 1.25rem;
    border-radius: var(--radius-card);
    border: 1px solid var(--border);
    background: var(--surface-app-chrome);
    min-inline-size: 0;
  }

  .mobile-plan-card.is-featured {
    border-color: color-mix(in oklab, var(--color-blurple) 55%, transparent);
    border-block-start: 3px solid var(--color-blurple);
    background: color-mix(in oklab, var(--color-blurple) 7%, var(--surface-app-chrome));
  }

  .mobile-plan-card.is-alt {
    background: color-mix(in oklab, var(--surface-app-chrome) 84%, var(--surface-cosmic-page));
  }

  .mobile-plan-section {
    border-block-start: 1px solid color-mix(in oklab, var(--color-snow) 9%, transparent);
    padding-block-start: 1.15rem;
  }

  .mobile-section-heading {
    margin: 0 0 0.75rem;
    font-family: var(--font-sans);
    font-size: 0.8rem;
    font-weight: 700;
    letter-spacing: 0.04em;
    color: var(--color-greyple);
  }

  @media (min-width: 820px) {
    .mobile-pricing-view {
      display: none;
    }
  }

  @media (max-width: 819px) {
    .desktop-pricing-view {
      display: none;
    }
  }

  @media (max-width: 760px) {
    .pricing-table {
      table-layout: auto;
    }

    .pricing-table .feature-col {
      inline-size: auto;
      min-inline-size: 7.5rem;
      padding-inline: 0.85rem;
    }

    .pricing-table .plan-col,
    .pricing-table .plan-cta-cell,
    .pricing-table .plan-cell {
      min-inline-size: 14rem;
      padding-inline: 1rem;
    }
  }
</style>
