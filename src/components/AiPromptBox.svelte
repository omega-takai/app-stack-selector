<script lang="ts">
  import { onMount } from 'svelte';
  import { parseAnswersFromQuery, type DiagnosisAnswers } from '../lib/diagnose';
  import { buildAiPrompt, type PromptStackInput } from '../lib/prompt';

  interface Props {
    stack: PromptStackInput;
  }

  let { stack }: Props = $props();

  let answers = $state<Partial<DiagnosisAnswers> | undefined>(undefined);
  let hasContext = $state(false);
  let copyStatus = $state('');
  let codeEl = $state<HTMLElement | null>(null);

  const promptText = $derived(buildAiPrompt(stack, answers));

  onMount(() => {
    const params = new URLSearchParams(window.location.search);
    const hasAnswers =
      params.has('os') || params.has('dist') || params.has('prio') || params.has('req');
    if (hasAnswers) {
      answers = parseAnswersFromQuery(window.location.search);
      hasContext = true;
    }
  });

  async function copyPrompt() {
    try {
      await navigator.clipboard.writeText(promptText);
      copyStatus = 'プロンプトをコピーしました！';
    } catch {
      if (codeEl) {
        const range = document.createRange();
        range.selectNodeContents(codeEl);
        const sel = window.getSelection();
        sel?.removeAllRanges();
        sel?.addRange(range);
      }
      copyStatus = 'テキストを選択しました（Ctrl/Cmd + C でコピー）';
    }
  }
</script>

<div class="grid gap-7 rounded-[24px] border border-blurple/45 bg-not-quite-black p-[clamp(2rem,3.5vw,3rem)]">
  <div class="grid gap-5">
    <div>
      <p class="eyebrow">AI PROMPT</p>
      <h2 id="ai-prompt-heading" class="m-0 mb-2.5 text-[clamp(1.25rem,1.1rem+0.6vw,1.65rem)]">
        AIにこの技術スタックで開発を依頼する
      </h2>
      <p class="m-0 max-w-[62ch] text-[0.95rem] text-fog">
        以下のプロンプトをそのままコピーして、ChatGPT・Claude・Gemini やコーディングエージェントに貼り付けて使えます。
      </p>
    </div>

    <div class="flex flex-wrap items-center gap-3.5">
      {#if hasContext}
        <span class="badge badge-accent">診断条件を反映中</span>
      {/if}
      <button type="button" class="btn btn-primary" onclick={copyPrompt}>
        プロンプトをコピー
      </button>
      {#if copyStatus}
        <span class="text-[0.9rem] font-medium text-spring-green" role="status" aria-live="polite">
          {copyStatus}
        </span>
      {/if}
    </div>
  </div>

  <pre
    class="m-0 max-h-[30rem] overflow-y-auto whitespace-pre-wrap break-words rounded-[16px] border border-snow/10 bg-dark-charcoal p-6 font-mono text-[0.88rem] leading-[1.7] text-snow"
    tabindex="0"
  ><code bind:this={codeEl}>{promptText}</code></pre>
</div>
