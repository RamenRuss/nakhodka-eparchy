// Генерация src/data/news-galleries.js по скачанным папкам public/images/news/<id>.
// Запуск: node scripts/build-galleries.mjs
import { readdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { news } from '../src/data/news.js';
import { liveNews } from '../src/data/news-live.js';

const DIR = join(process.cwd(), 'public', 'images', 'news');
const OUT = join(process.cwd(), 'src', 'data', 'news-galleries.js');

const liveSlugs = new Set(liveNews.map((n) => n.slug));

const byId = new Map();
for (const n of news) {
  if (liveSlugs.has(n.slug)) continue; // галереи автоматических новостей лежат в news-live.js
  const id = (n.slug.match(/^\d+/) || [])[0];
  if (id) byId.set(id, n.slug);
}

const entries = [];
for (const name of await readdir(DIR)) {
  if (!/^\d+$/.test(name)) continue;
  const slug = byId.get(name);
  if (!slug) continue;
  const dir = join(DIR, name);
  if (!existsSync(dir)) continue;
  const files = (await readdir(dir))
    .filter((f) => /\.(jpe?g|png|webp)$/i.test(f))
    .sort((a, b) => a.localeCompare(b, 'en', { numeric: true }));
  if (!files.length) continue;
  entries.push([slug, files.map((f) => `images/news/${name}/${f}`)]);
}

const body = entries
  .map(([slug, files]) => `  ${JSON.stringify(slug)}: [\n${files.map((f) => `    ${JSON.stringify(f)},`).join('\n')}\n  ],`)
  .join('\n');

const content = `/* ==========================================================================
   Фотографии к новостям (скачаны с rpcne.ru)
   --------------------------------------------------------------------------
   Файл сгенерирован: node scripts/build-galleries.mjs
   Ключ — slug новости, значение — массив путей к фотографиям.
   Галереи автоматически загруженных новостей — в news-live.js.
   ========================================================================== */
import { liveGalleries } from './news-live.js';

const baseGalleries = {
${body}
};

export const newsGalleries = { ...baseGalleries, ...liveGalleries };
`;

const { writeFile } = await import('node:fs/promises');
await writeFile(OUT, content);
console.log(`news-galleries.js: ${entries.length} новостей, ${entries.reduce((s, [, f]) => s + f.length, 0)} фото`);
