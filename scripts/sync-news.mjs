/* ==========================================================================
   Синхронизация новостей с действующим сайтом rpcne.ru
   --------------------------------------------------------------------------
   Что делает:
   1. Читает архив новостей rpcne.ru (последние страницы).
   2. Находит новости, которых ещё нет в проекте.
   3. Скачивает текст, обложку и фотогалерею каждой новой новости.
   4. Записывает их в src/data/news-live.js (файл генерируется автоматически).

   Запуск:
     npm run sync            — обновить новости
     npm run sync -- --dry   — только показать, что нового (ничего не качает)

   Скрипт идемпотентен: повторный запуск не дублирует новости и фотографии.
   ========================================================================== */
import { mkdir, readdir, writeFile, stat, rm } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const SITE = 'http://rpcne.ru';
const IMG_DIR = join(ROOT, 'public', 'images', 'news');
const OUT_FILE = join(ROOT, 'src', 'data', 'news-live.js');

const args = process.argv.slice(2);
const DRY = args.includes('--dry');
const MAX_PAGES = Number((args.find((a) => a.startsWith('--pages=')) || '').split('=')[1]) || 10;
const MAX_NEW = Number((args.find((a) => a.startsWith('--limit=')) || '').split('=')[1]) || 200;

const UA = 'Mozilla/5.0 (compatible; NakhodkaEparchyBot/1.0)';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/* --- сеть ---------------------------------------------------------------- */

async function fetchText(url, tries = 3) {
  for (let i = 0; i < tries; i++) {
    try {
      const r = await fetch(url, { headers: { 'User-Agent': UA } });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return await r.text();
    } catch (e) {
      if (i === tries - 1) throw e;
      await sleep(700 * (i + 1));
    }
  }
}

async function fetchBinary(url, referer) {
  const r = await fetch(url, { headers: { 'User-Agent': UA, Referer: referer } });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return Buffer.from(await r.arrayBuffer());
}

/* --- разбор HTML --------------------------------------------------------- */

function decodeEntities(str) {
  const map = {
    '&nbsp;': ' ', '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"',
    '&#039;': "'", '&apos;': "'", '&laquo;': '«', '&raquo;': '»',
    '&mdash;': '—', '&ndash;': '–', '&hellip;': '…', '&minus;': '−',
    '&rsquo;': '’', '&lsquo;': '‘', '&ldquo;': '“', '&rdquo;': '”',
  };
  return str
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&[a-z]+;/gi, (m) => map[m.toLowerCase()] ?? m);
}

const stripTags = (html) =>
  decodeEntities(html.replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<[^>]+>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim();

/** Список новостей из архива: [{ slug, url }] */
function parseArchive(html) {
  const items = [];
  const re = /<a href="\/index\.php\/arhiv\/([^"?#]+)"[^>]*>([\s\S]*?)<\/a>/g;
  let m;
  while ((m = re.exec(html))) {
    const slug = m[1];
    if (!/^\d+-/.test(slug)) continue;
    if (!items.some((i) => i.slug === slug)) items.push({ slug, url: `${SITE}/index.php/arhiv/${slug}` });
  }
  return items;
}

/** Дата из slug: 4035-14-12-2026g-... → 2026-12-14 */
function dateFromSlug(slug) {
  const m = /^(\d+)-(\d{1,2})-(\d{1,2})-(\d{4})/.exec(slug);
  if (!m) return null;
  const [, , d, mo, y] = m;
  return `${y}-${mo.padStart(2, '0')}-${d.padStart(2, '0')}`;
}

function idFromSlug(slug) {
  return (slug.match(/^(\d+)/) || [])[1] || '';
}

/** Текст новости на странице материала */
function parseArticle(html, slug) {
  const out = { slug, date: dateFromSlug(slug), title: '', body: [], cover: null, gallery: [], views: null };

  const h2 = /<div class="item-page">\s*<h2>\s*<a[^>]*>([\s\S]*?)<\/a>/.exec(html);
  if (h2) {
    out.title = stripTags(h2[1])
      .replace(/^\s*\d{1,2}\.\d{1,2}\.\d{2,4}\s*г?\.?\s*/, '')
      .replace(/^\s*\d{1,4}\s*г\.\s*/i, '')
      .replace(/\s*\.$/, '')
      .trim();
  }
  if (!out.title) {
    const t = /<title>([^<]+)<\/title>/.exec(html);
    out.title = t ? stripTags(t[1]).replace(/\s*—.*$/, '').trim() : slug;
  }

  const views = /Просмотров:\s*<?[^0-9]*?(\d+)/.exec(html);
  if (views) out.views = Number(views[1]);

  const toolsEnd = html.indexOf('<div class="article-tools');
  const contentStart = toolsEnd >= 0 ? html.indexOf('</div>', html.indexOf('</dl>', toolsEnd)) : 0;
  const galleryAt = html.indexOf('JoomlaWorks');
  const contentEnd = galleryAt > contentStart ? html.lastIndexOf('<!--', galleryAt) : html.length;
  let region = html.slice(contentStart >= 0 ? contentStart : 0, contentEnd > 0 ? contentEnd : undefined);

  // убрать служебные блоки
  region = region
    .replace(/<div id="it-lp">[\s\S]*?<\/div>/gi, ' ')
    .replace(/<div class="article-tools[\s\S]*$/i, ' ')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ');

  // обложка — первая картинка материала
  const cover = /<img[^>]+src="(\/images\/stories\/[^"]+)"/i.exec(region);
  if (cover && !/transparent\.gif$/i.test(cover[1])) out.cover = cover[1];

  // абзацы: сначала <p>, затем строки через <br>
  const paragraphs = [...region.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi)].map((m) => m[1]);
  if (!paragraphs.length) paragraphs.push(...region.split(/<br\s*\/?>/i));
  const cleanup = (s) =>
    stripTags(s)
      .replace(/^[\s—–-]+$/, '')
      .replace(/\s+([,.;:!?])/g, '$1')
      .trim();

  const seen = new Set();
  const pushParagraph = (raw) => {
    const text = cleanup(raw);
    if (text.length < 2) return;
    if (/^(Просмотров|Подробности|Автор):/i.test(text)) return;
    if (seen.has(text)) return;
    seen.add(text);
    out.body.push(text);
  };

  for (const raw of paragraphs) {
    // внутри абзаца старый сайт часто разделяет смысловые части через <br>
    const chunks = raw.split(/<br\s*\/?>/i);
    for (const chunk of chunks) pushParagraph(chunk);
  }

  // галерея
  const links = [...html.matchAll(/<a\b[^>]*href="(\/images\/stories\/[^"]+)"[^>]*class="sigProLink/gi)].map((m) => m[1]);
  out.gallery = [...new Set(links)];

  return out;
}

/* --- текст для карточки -------------------------------------------------- */

function makeExcerpt(body, title) {
  const first = body.find((p) => p.length > 40) || body[0] || title;
  if (first.length <= 180) return first;
  const cut = first.slice(0, 180);
  const sp = cut.lastIndexOf(' ');
  return `${cut.slice(0, sp > 100 ? sp : 180).replace(/[,;:—–-]$/, '')}…`;
}

const TAG_RULES = [
  ['Архиерей', /епископ|архипастыр|владык|преосвященн/i],
  ['Паломничество', /паломн|мощ(и|ей|ам)|святын[яь]/i],
  ['Молодёжь', /молод[её]ж|юнош|студент|воскресн[а-я]* школ|скаут/i],
  ['Образование', /школ|урок|лекци|ученик|гимнази|детск[а-я]* сад|олимпиад|конкурс чтец/i],
  ['Социальное служение', /милосерд|интернат|больниц|паллиатив|благотвор|помощ[а-я]* пожил|солнышко|инвалид|госпитан|сирот/i],
  ['Богослужение', /литурги|всенощн|молебен|крестн[а-я]* ход|богослужен|проповед|причаст|освящ/i],
];

function guessTags(text) {
  const tags = TAG_RULES.filter(([, re]) => re.test(text)).map(([t]) => t);
  if (!tags.length) return ['Епархия'];
  return tags.slice(0, 2);
}

/* --- изображения --------------------------------------------------------- */

let sharp = null;
async function getSharp() {
  if (!sharp) {
    try {
      sharp = (await import('sharp')).default;
    } catch {
      console.warn('  · sharp не установлен — изображения сохраняются без сжатия');
      sharp = false;
    }
  }
  return sharp;
}

async function saveImage(url, dest, maxWidth = 1600) {
  if (existsSync(dest)) {
    const s = await stat(dest);
    if (s.size > 1000) return true;
  }
  const abs = url.startsWith('http') ? url : SITE + url;
  const buf = await fetchBinary(abs, `${SITE}/`);
  if (buf.length < 500) throw new Error('слишком маленький файл');

  const img = await getSharp();
  if (img) {
    const out = await img(buf)
      .rotate()
      .resize({ width: maxWidth, withoutEnlargement: true })
      .jpeg({ quality: 82, mozjpeg: true })
      .toBuffer();
    await writeFile(dest.replace(/\.(jpe?g|png|gif)$/i, '.jpg'), out);
    return true;
  }
  await writeFile(dest.replace(/\.(jpe?g|png|gif)$/i, '.jpg'), buf);
  return true;
}

/* --- основная работа ----------------------------------------------------- */

async function readExisting() {
  const slugs = new Set();
  const curated = await import(`../src/data/news.js?t=${Date.now()}`);
  for (const n of curated.news) slugs.add(n.slug);
  let live = [];
  if (existsSync(OUT_FILE)) {
    try {
      const mod = await import(`../src/data/news-live.js?t=${Date.now()}`);
      live = mod.liveNews || [];
      for (const n of live) slugs.add(n.slug);
    } catch (e) {
      console.warn('! не удалось прочитать news-live.js:', e.message);
    }
  }
  return { slugs, live };
}

function serialize(list) {
  const value = (v) => JSON.stringify(v);
  const obj = (n) => `  {
    slug: ${value(n.slug)},
    date: ${value(n.date)},
    title: ${value(n.title)},
    excerpt: ${value(n.excerpt)},
    image: ${value(n.image)},${n.views ? `\n    views: ${n.views},` : ''}
    tags: ${value(n.tags)},
    body: [
${n.body.map((p) => `      ${value(p)},`).join('\n')}
    ],
  },`;

  return `/* ==========================================================================
   НОВОСТИ, ЗАГРУЖЕННЫЕ АВТОМАТИЧЕСКИ С rpcne.ru
   --------------------------------------------------------------------------
   Файл генерируется скриптом: npm run sync
   Вручную не редактируйте — изменения будут перезаписаны.
   Добавлено новостей: ${list.length}.
   ========================================================================== */

export const liveNews = [
${list.map(obj).join('\n')}
];

export const liveGalleries = {
${list
  .filter((n) => n.gallery && n.gallery.length)
  .map((n) => `  ${value(n.slug)}: [\n${n.gallery.map((g) => `    ${value(g)},`).join('\n')}\n  ],`)
  .join('\n')}
};
`;
}

async function main() {
  const { slugs: known, live } = await readExisting();
  const fresh = [];

  for (let page = 0; page < MAX_PAGES; page++) {
    const url = `${SITE}/index.php/arhiv?start=${page * 10}`;
    let html;
    try {
      html = await fetchText(url);
    } catch (e) {
      console.warn(`! страница ${page + 1}: ${e.message}`);
      break;
    }
    const items = parseArchive(html);
    if (!items.length) break;

    let addedOnPage = 0;
    for (const item of items) {
      if (known.has(item.slug)) continue;
      known.add(item.slug);
      addedOnPage++;
      fresh.push(item);
      if (fresh.length >= MAX_NEW) break;
    }
    console.log(`архив, страница ${page + 1}: ${items.length} новостей, новых ${addedOnPage}`);
    if (fresh.length >= MAX_NEW) break;
    if (!addedOnPage) break;
    await sleep(250);
  }

  if (!fresh.length) {
    console.log('\nНовых новостей нет — всё актуально.');
    return;
  }

  console.log(`\nНовых новостей: ${fresh.length}. Загружаю материалы...\n`);
  const downloaded = [];

  for (const item of fresh) {
    try {
      const html = await fetchText(item.url);
      const article = parseArticle(html, item.slug);
      const id = idFromSlug(item.slug);
      const folder = join(IMG_DIR, id);

      // обложка
      let coverPath = '';
      if (article.cover && id) {
        const dest = join(IMG_DIR, `${id}.jpg`);
        if (!DRY) {
          await mkdir(IMG_DIR, { recursive: true });
          await saveImage(article.cover, dest);
        }
        coverPath = `images/news/${id}.jpg`;
      }

      // галерея
      const galleryPaths = [];
      if (article.gallery.length && id) {
        if (!DRY) await mkdir(folder, { recursive: true });
        let k = 0;
        for (const src of article.gallery) {
          k += 1;
          const name = String(k).padStart(2, '0') + '.jpg';
          if (!DRY) {
            try {
              await saveImage(src, join(folder, name));
            } catch (e) {
              console.warn(`  ! ${id}/${name}: ${e.message}`);
              continue;
            }
            await sleep(80);
          }
          galleryPaths.push(`images/news/${id}/${name}`);
        }
      }

      const entry = {
        slug: article.slug,
        date: article.date,
        title: article.title,
        excerpt: makeExcerpt(article.body, article.title),
        image: coverPath || (galleryPaths[0] || ''),
        views: article.views,
        tags: guessTags(`${article.title} ${article.body.join(' ')}`),
        body: article.body,
        gallery: galleryPaths,
      };
      downloaded.push(entry);
      console.log(`+ ${article.date}  ${article.title.slice(0, 70)}  [${article.body.length} абз., ${galleryPaths.length} фото]`);
      await sleep(200);
    } catch (e) {
      console.warn(`! ${item.slug}: ${e.message}`);
    }
  }

  if (DRY) {
    console.log('\nРежим --dry: файлы не изменены.');
    return;
  }

  const all = [...downloaded, ...live]
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));

  // чистка пустых папок
  for (const n of downloaded) {
    const id = idFromSlug(n.slug);
    const folder = join(IMG_DIR, id);
    if (existsSync(folder) && !(await readdir(folder)).length) await rm(folder, { recursive: true, force: true });
  }

  await writeFile(OUT_FILE, serialize(all));
  console.log(`\nЗаписано в src/data/news-live.js: ${all.length} новостей.`);
  console.log('Дальше: npm run build');
}

main().catch((e) => {
  console.error('Ошибка синхронизации:', e);
  process.exit(1);
});
