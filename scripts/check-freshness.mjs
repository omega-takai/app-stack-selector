import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const THRESHOLD_DAYS = 180;
const now = Date.now();
const stale = [];

function checkText(fileLabel, content) {
  const matches = [...content.matchAll(/lastVerifiedAt:\s*["']?(\d{4}-\d{2}-\d{2})["']?/g)];
  for (const m of matches) {
    const dateStr = m[1];
    const diffDays = Math.floor((now - Date.parse(dateStr)) / (1000 * 60 * 60 * 24));
    if (diffDays > THRESHOLD_DAYS) {
      stale.push(`${fileLabel}: lastVerifiedAt=${dateStr} (${diffDays}日前)`);
    }
  }
}

const stacksDir = join(process.cwd(), 'src/content/stacks');
for (const file of readdirSync(stacksDir)) {
  if (file.endsWith('.md')) {
    checkText(`stacks/${file}`, readFileSync(join(stacksDir, file), 'utf8'));
  }
}

checkText('data/pitfalls.yaml', readFileSync(join(process.cwd(), 'src/data/pitfalls.yaml'), 'utf8'));

if (stale.length > 0) {
  console.warn('[FRESHNESS WARNING] 180日以上未更新の項目があります:');
  for (const item of stale) console.warn('  -', item);
  process.exitCode = 1;
} else {
  console.log('[FRESHNESS OK] 全データの最終確認日は180日以内です。');
}
