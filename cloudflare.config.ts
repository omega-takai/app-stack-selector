import { defineConfig } from 'cf/config';

// Astro SSG（dist/）を Workers Static Assets として配信する設定
export default defineConfig({
  worker: {
    name: 'startapp-guide',
    compatibilityDate: '2026-12-28',
    observability: {
      enabled: true,
      traces: {
        enabled: true,
      },
    },
  },
});
