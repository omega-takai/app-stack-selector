import { defineConfig } from 'astro/config';
import svelte from '@astrojs/svelte';
import tailwindcss from '@tailwindcss/vite';

// 完全静的サイト生成（SSG）に固定。DB・バックエンドサーバーは使用しない。
// GitHub Pages のプロジェクトサイトで公開する場合は base: '/<repo-name>' を設定してください。
export default defineConfig({
  output: 'static',
  site: 'https://example.com',
  integrations: [svelte()],
  vite: {
    plugins: [tailwindcss()],
  },
});
