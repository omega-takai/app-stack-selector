import { defineConfig } from 'astro/config';
import svelte from '@astrojs/svelte';
import tailwindcss from '@tailwindcss/vite';

// 完全静的サイト生成（SSG）に固定。DB・バックエンドサーバーは使用しない。
// 本番は Cloudflare Workers Static Assets（startapp-guide）で配信する。
export default defineConfig({
  output: 'static',
  site: 'https://startapp-guide.omega-playground.workers.dev',
  integrations: [svelte()],
  vite: {
    plugins: [tailwindcss()],
  },
});
