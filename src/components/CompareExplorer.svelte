<script lang="ts">
  import type { OsOption } from '../lib/diagnose';

  export interface CompareStackItem {
    slug: string;
    name: string;
    category: string;
    categoryLabel: string;
    languages: string[];
    os: OsOption[];
    rendering: string;
    renderingLabel: string;
    footprintNote: string;
    reviewConstraints: string;
    pros: string[];
    cons: string[];
  }

  interface Props {
    stacks: CompareStackItem[];
  }

  let { stacks }: Props = $props();

  const OS_LABEL: Record<OsOption, string> = {
    ios: 'iOS',
    android: 'Android',
    windows: 'Win',
    macos: 'macOS',
    linux: 'Linux',
    web: 'Web',
  };

  let osFilter = $state('');
  let catFilter = $state('');
  let renFilter = $state('');
  let pinnedSlugs = $state<string[]>([]);

  const filteredStacks = $derived(
    stacks.filter((s) => {
      const okOs = !osFilter || s.os.includes(osFilter as OsOption);
      const okCat = !catFilter || s.category === catFilter;
      const okRen = !renFilter || s.rendering === renFilter;
      return okOs && okCat && okRen;
    })
  );

  const pinnedStacks = $derived(
    pinnedSlugs
      .map((slug) => stacks.find((s) => s.slug === slug))
      .filter((s): s is CompareStackItem => Boolean(s))
  );

  function togglePin(slug: string) {
    if (pinnedSlugs.includes(slug)) {
      pinnedSlugs = pinnedSlugs.filter((s) => s !== slug);
    } else if (pinnedSlugs.length >= 2) {
      pinnedSlugs = [pinnedSlugs[1], slug];
    } else {
      pinnedSlugs = [...pinnedSlugs, slug];
    }
  }

  function clearPins() {
    pinnedSlugs = [];
  }
</script>

<section class="mb-11" aria-label="比較フィルタ">
  <div class="flex flex-wrap gap-x-6 gap-y-5 rounded-[24px] border border-snow/10 bg-not-quite-black p-[clamp(2rem,3.5vw,3rem)]">
    <label class="flex min-w-0 flex-1 basis-[11rem] flex-col gap-1.5 text-[0.86rem] font-semibold text-fog">
      <span>対象プラットフォーム</span>
      <select
        bind:value={osFilter}
        class="min-h-[44px] w-full max-w-full rounded-[12px] border border-dim-grey bg-dark-charcoal px-3.5 py-2 font-sans text-[0.94rem] text-snow"
      >
        <option value="">すべて</option>
        <option value="ios">iOS</option>
        <option value="android">Android</option>
        <option value="macos">macOS</option>
        <option value="windows">Windows</option>
        <option value="linux">Linux</option>
        <option value="web">Web</option>
      </select>
    </label>

    <label class="flex min-w-0 flex-1 basis-[11rem] flex-col gap-1.5 text-[0.86rem] font-semibold text-fog">
      <span>カテゴリ</span>
      <select
        bind:value={catFilter}
        class="min-h-[44px] w-full max-w-full rounded-[12px] border border-dim-grey bg-dark-charcoal px-3.5 py-2 font-sans text-[0.94rem] text-snow"
      >
        <option value="">すべて</option>
        <option value="web">Webプラットフォーム</option>
        <option value="native">OSネイティブ</option>
        <option value="cross-mobile">モバイルクロスPF</option>
        <option value="desktop">デスクトップ / ハイブリッド</option>
      </select>
    </label>

    <label class="flex min-w-0 flex-1 basis-[11rem] flex-col gap-1.5 text-[0.86rem] font-semibold text-fog">
      <span>描画方式</span>
      <select
        bind:value={renFilter}
        class="min-h-[44px] w-full max-w-full rounded-[12px] border border-dim-grey bg-dark-charcoal px-3.5 py-2 font-sans text-[0.94rem] text-snow"
      >
        <option value="">すべて</option>
        <option value="browser">ブラウザ</option>
        <option value="native">OSネイティブUI</option>
        <option value="custom-engine">独自GPU描画</option>
        <option value="webview">WebView</option>
      </select>
    </label>
  </div>
</section>

{#if pinnedStacks.length > 0}
  <section
    class="mb-11 rounded-[24px] border border-blurple bg-not-quite-black p-[clamp(2rem,3.5vw,3rem)]"
    aria-live="polite"
  >
    <div class="mb-6 flex flex-wrap items-center justify-between gap-3">
      <h2 class="m-0 text-[clamp(1.2rem,1.1rem+0.4vw,1.45rem)]">ピン留め2択比較</h2>
      <button type="button" class="btn btn-ghost text-[0.88rem]" onclick={clearPins}>
        ピン留め解除
      </button>
    </div>
    <div class="grid grid-cols-[repeat(auto-fit,minmax(min(260px,100%),1fr))] gap-6">
      {#each pinnedStacks as item (item.slug)}
        <article class="rounded-[16px] border border-snow/10 bg-dark-charcoal p-6">
          <h3 class="m-0 mb-4 text-[1.15rem]">
            <a
              href={`/options/${encodeURIComponent(item.slug)}/`}
              class="text-snow no-underline hover:text-hover-blurple hover:underline"
            >
              {item.name}
            </a>
          </h3>
          <dl class="m-0 grid gap-3 text-[0.9rem]">
            <div>
              <dt class="mb-0.5 text-[0.78rem] font-bold text-greyple">言語</dt>
              <dd class="m-0 leading-[1.55] text-fog">{item.languages.join(' / ')}</dd>
            </div>
            <div>
              <dt class="mb-0.5 text-[0.78rem] font-bold text-greyple">目安</dt>
              <dd class="m-0 leading-[1.55] text-fog">{item.footprintNote}</dd>
            </div>
            <div>
              <dt class="mb-0.5 text-[0.78rem] font-bold text-greyple">強み</dt>
              <dd class="m-0 leading-[1.55] text-fog">{item.pros[0] ?? '—'}</dd>
            </div>
            <div>
              <dt class="mb-0.5 text-[0.78rem] font-bold text-greyple">注意</dt>
              <dd class="m-0 leading-[1.55] text-fog">{item.cons[0] ?? '—'}</dd>
            </div>
          </dl>
        </article>
      {/each}
    </div>
  </section>
{/if}

<section aria-labelledby="compare-table-heading">
  <h2 id="compare-table-heading" class="sr-only">アプリ開発土台の詳細比較表</h2>

  {#if filteredStacks.length === 0}
    <div class="rounded-[24px] border border-snow/10 bg-not-quite-black p-10 text-center">
      <p class="m-0 mb-4 text-fog">条件に一致する候補が見つかりませんでした。</p>
      <button
        type="button"
        class="btn btn-secondary"
        onclick={() => {
          osFilter = '';
          catFilter = '';
          renFilter = '';
        }}
      >
        フィルタをリセット
      </button>
    </div>
  {:else}
    <div
      tabindex="0"
      role="region"
      aria-labelledby="compare-table-heading"
      class="table-wrapper compare-wrapper"
    >
      <table class="data-table compare-table">
        <caption class="sr-only">全{stacks.length}候補の詳細スペック比較表</caption>
        <thead>
          <tr>
            <th scope="col" class="sticky-col">土台</th>
            <th scope="col">言語</th>
            <th scope="col">対応プラットフォーム</th>
            <th scope="col">描画方式</th>
            <th scope="col">容量・メモリ傾向</th>
            <th scope="col">配布・審査制約</th>
            <th scope="col">比較</th>
          </tr>
        </thead>
        <tbody>
          {#each filteredStacks as s (s.slug)}
            {@const isPinned = pinnedSlugs.includes(s.slug)}
            <tr>
              <th scope="row" class="sticky-col">
                <a
                  href={`/options/${encodeURIComponent(s.slug)}/`}
                  class="inline-block font-bold text-snow no-underline hover:text-hover-blurple hover:underline"
                >
                  {s.name}
                </a>
                <span class="mt-0.5 block text-[0.8rem] font-normal text-greyple">
                  {s.categoryLabel}
                </span>
              </th>
              <td class="text-[0.9rem] text-fog">{s.languages.join(' / ')}</td>
              <td class="text-[0.9rem] text-fog">
                {s.os.map((o) => OS_LABEL[o] ?? o).join(' / ')}
              </td>
              <td class="text-[0.9rem] text-fog">{s.renderingLabel}</td>
              <td>{s.footprintNote}</td>
              <td>{s.reviewConstraints}</td>
              <td class="col-action whitespace-nowrap">
                <button
                  type="button"
                  class={isPinned ? 'btn btn-primary pin-btn' : 'btn pin-btn'}
                  aria-pressed={isPinned}
                  onclick={() => togglePin(s.slug)}
                >
                  {isPinned ? 'ピン中' : 'ピン留め'}
                </button>
              </td>
            </tr>
          {/each}
        </tbody>
      </table>
    </div>
  {/if}
</section>

<style>
  .sticky-col {
    position: sticky;
    inset-inline-start: 0;
    background: var(--surface-app-chrome);
    z-index: 2;
    min-inline-size: 11rem;
  }

  .compare-table thead .sticky-col {
    background: var(--surface-app-surface);
    z-index: 3;
  }

  .compare-table tbody tr:hover .sticky-col {
    background: var(--surface-app-surface);
  }

  .pin-btn {
    min-block-size: 40px;
    padding-block: 0.45rem;
    padding-inline: 0.95rem;
    font-size: 0.86rem;
  }

  .compare-table {
    --label-2: "言語";
    --label-3: "対応プラットフォーム";
    --label-4: "描画方式";
    --label-5: "容量・メモリ傾向";
    --label-6: "配布・審査制約";
  }

  @container (width < 760px) {
    .compare-wrapper {
      background: transparent;
      border: 0;
      border-radius: 0;
    }

    .compare-table,
    .compare-table thead,
    .compare-table tbody,
    .compare-table tr,
    .compare-table th,
    .compare-table td {
      display: block;
    }

    .compare-table thead {
      display: none;
    }

    .compare-table tbody {
      display: grid;
      gap: 1.15rem;
    }

    .compare-table tbody tr {
      background: var(--surface-app-chrome);
      border: 1px solid var(--border);
      border-radius: var(--radius-card);
      padding: 1.5rem;
    }

    .compare-table tbody th,
    .compare-table tbody td {
      padding: 0;
      border: 0;
      background: transparent;
      position: static;
      min-inline-size: 0;
    }

    .compare-table tbody tr:hover th,
    .compare-table tbody tr:hover td {
      background: transparent;
    }

    .compare-table tbody th {
      padding-block-end: 0.85rem;
      margin-block-end: 0.85rem;
      border-block-end: 1px solid color-mix(in oklab, var(--color-dim-grey) 65%, transparent);
    }

    .compare-table tbody td + td {
      margin-block-start: 0.65rem;
    }

    .compare-table tbody td:nth-child(2)::before {
      content: var(--label-2) "：";
      font-weight: 600;
      color: var(--color-snow);
    }
    .compare-table tbody td:nth-child(3)::before {
      content: var(--label-3) "：";
      font-weight: 600;
      color: var(--color-snow);
    }
    .compare-table tbody td:nth-child(4)::before {
      content: var(--label-4) "：";
      font-weight: 600;
      color: var(--color-snow);
    }
    .compare-table tbody td:nth-child(5)::before {
      content: var(--label-5) "：";
      font-weight: 600;
      color: var(--color-snow);
    }
    .compare-table tbody td:nth-child(6)::before {
      content: var(--label-6) "：";
      font-weight: 600;
      color: var(--color-snow);
    }

    .compare-table tbody td.col-action {
      margin-block-start: 1.1rem;
      padding-block-start: 1rem;
      border-block-start: 1px solid color-mix(in oklab, var(--color-dim-grey) 65%, transparent);
    }
  }
</style>
