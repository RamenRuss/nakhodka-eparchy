// Сбор фотографий к новостям с действующего сайта rpcne.ru.
// Запуск: node scripts/scrape-galleries.mjs [--dry]
import { mkdir, writeFile, stat } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { extname, join } from 'node:path';
import { news } from '../src/data/news.js';

const BASE = 'http://rpcne.ru';
const OUT = join(process.cwd(), 'public', 'images', 'news');
const dry = process.argv.includes('--dry');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function fetchText(url, tries = 3) {
  for (let i = 0; i < tries; i++) {
    try {
      const r = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' } });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return await r.text();
    } catch (e) {
      if (i === tries - 1) throw e;
      await sleep(600 * (i + 1));
    }
  }
}

function galleryUrls(html) {
  const anchors = [...html.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>[\s\S]{0,300}?<img[^>]*sigProImg/gi)]
    .map((m) => m[1])
    .filter((u) => /\/images\/stories\//i.test(u));

  if (anchors.length) return [...new Set(anchors)];

  // запасной вариант: все картинки из stories, кроме баннеров
  return [...new Set([...html.matchAll(/\/images\/stories\/[^"'\s)]+/g)].map((m) => m[0]))]
    .filter((u) => !/\/banner\//i.test(u));
}

const report = [];

for (const [i, n] of news.entries()) {
  const id = (n.slug.match(/^\d+/) || [String(i + 1)])[0];
  const pageUrl = `${BASE}/index.php/arhiv/${n.slug}`;
  let urls = [];
  try {
    urls = galleryUrls(await fetchText(pageUrl));
  } catch (e) {
    console.warn(`! ${n.slug}: ${e.message}`);
  }

  report.push({ slug: n.slug, id, count: urls.length, urls });

  if (!dry && urls.length) {
    const dir = join(OUT, id);
    if (!existsSync(dir)) await mkdir(dir, { recursive: true });
    let k = 0;
    for (const u of urls) {
      const abs = u.startsWith('http') ? u : BASE + (u.startsWith('/') ? u : `/${u}`);
      k += 1;
      const ext = (extname(new URL(abs).pathname) || '.jpg').toLowerCase();
      const name = String(k).padStart(2, '0') + ext;
      const dest = join(dir, name);
      try {
        if (existsSync(dest) && (await stat(dest)).size > 1000) continue;
        const r = await fetch(abs, { headers: { 'User-Agent': 'Mozilla/5.0', Referer: pageUrl } });
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        const buf = Buffer.from(await r.arrayBuffer());
        if (buf.length < 500) throw new Error('too small');
        await writeFile(dest, buf);
        console.log(`  ${id}/${name} ${(buf.length / 1024).toFixed(0)} KB`);
      } catch (e) {
        console.warn(`  ! ${id}/${name}: ${e.message}`);
      }
      await sleep(120);
    }
  }

  await sleep(200);
}

console.log('\nИТОГО');
for (const r of report) console.log(`${r.id}  ${r.count} фото  ${r.slug.slice(0, 60)}`);
const total = report.reduce((s, r) => s + r.count, 0);
console.log(`Всего фотографий: ${total}`);

await writeFile(join(process.cwd(), 'scripts', '_galleries.json'), JSON.stringify(report, null, 2));
