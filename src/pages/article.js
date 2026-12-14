import { news, newsBySlug } from '../data/news.js';
import { newsGalleries } from '../data/news-galleries.js';
import { site, bishop } from '../data/site.js';
import { crumbs, iconText } from '../components/ui.js';
import { relatedNews } from '../components/news.js';
import { icon } from '../components/icons.js';
import { formatDate, escapeHtml } from '../lib/format.js';
import notFound from './notFound.js';

const MONTHS_IN_TEXT = 'января|февраля|марта|апреля|мая|июня|июля|августа|сентября|октября|ноября|декабря';

/* Если материал начинается с даты («13 декабря 2026 года, ...»), буквица
   увеличивала только первую цифру — «1» вырастала, а «3» оставалась мелкой.
   Выделяем крупно всё число, а месяц и год оставляем обычным текстом. */
const LEADING_DAY = new RegExp(`^(\\d{1,2})(?=\\s+(?:${MONTHS_IN_TEXT}))`, 'i');

const bodyHtml = (paragraphs) => paragraphs.map((text, index) => {
  if (index !== 0) return `<p>${text}</p>`;
  const match = text.match(LEADING_DAY);
  if (!match) return `<p>${text}</p>`;
  return `<p class="has-dropnum"><span class="article__dropnum">${match[1]}</span>${text.slice(match[1].length)}</p>`;
}).join('');

export default (slug) => {
  const n = newsBySlug(slug);
  if (!n) return notFound();

  const gallery = newsGalleries[n.slug] || [];

  const url = `${location.origin}${location.pathname}#/novost/${n.slug}`;
  const shareText = encodeURIComponent(n.title);

  return {
    title: n.title,
    description: n.excerpt,
    image: n.image,
    type: 'article',
    published: n.date,
    author: n.author,
    html: `
    <section class="pagehead pagehead--dark">
      <div class="wrap">
        ${crumbs([{ title: 'Архив новостей', href: '#/arhiv' }, { title: n.title }])}
        <div class="article__meta">
          <time datetime="${n.date}">${formatDate(n.date)}</time>
          ${n.author ? `<span>${n.author}</span>` : ''}
          ${n.views ? `<span>${n.views} просмотров</span>` : ''}
        </div>
        <h1>${n.title}</h1>
        ${n.excerpt ? `<p class="lead">${n.excerpt}</p>` : ''}
      </div>
    </section>

    <section class="band">
      <div class="wrap">
        <article class="article">
          ${n.image ? `<figure class="article__cover"><img src="${n.image}" alt="${n.title}"><figcaption>Фото: пресс-служба Находкинской епархии</figcaption></figure>` : ''}
          <div class="article__body">
            ${bodyHtml(n.body)}
          </div>

          ${gallery.length ? `<div class="article__gallery">
            <p class="eyebrow">Фотографии</p>
            <div class="gallery">
              ${gallery.map((src, i) => {
                const caption = `${n.title} — фото ${i + 1}`;
                return `<button type="button" class="gallery__item" data-lightbox data-src="${escapeHtml(src)}" data-caption="${escapeHtml(caption)}" aria-label="Открыть фотографию ${i + 1}"><img src="${escapeHtml(src)}" alt="${escapeHtml(caption)}" loading="lazy"></button>`;
              }).join('')}
            </div>
          </div>` : ''}

          <div class="article__tags cluster">
            ${n.tags.map((t) => `<a class="tag" href="#/arhiv?tag=${encodeURIComponent(t)}">${t}</a>`).join('')}
          </div>

          <div class="share">
            <span>Поделиться:</span>
            <a class="tag" href="https://vk.com/share.php?url=${encodeURIComponent(url)}" target="_blank" rel="noopener noreferrer">ВКонтакте</a>
            <a class="tag" href="https://t.me/share/url?url=${encodeURIComponent(url)}&text=${shareText}" target="_blank" rel="noopener noreferrer">Telegram</a>
            <button type="button" class="tag" data-copy-link>${icon('copy')} Скопировать ссылку</button>
            <button type="button" class="tag" data-print>Печать</button>
          </div>

          <p class="article__source">
            Источник: <a href="${site.oldSite}arhiv/${n.slug}" target="_blank" rel="noopener noreferrer">публикация на действующем сайте епархии ↗</a>
          </p>
        </article>
      </div>
    </section>

    ${relatedNews(n, news)}
    <section class="band band--tint">
      <div class="wrap grid-main">
        <div>
          <p class="eyebrow">О епархии</p>
          <h2>Больше о Находкинской епархии</h2>
          <p class="lead">История епархии, храмы и приходы, расписание богослужений и контакты епархиального управления.</p>
          <div class="cluster">
            <a class="btn btn--primary" href="#/o-eparkhii">О епархии</a>
            <a class="btn btn--ghost" href="#/dukhovenstvo">Храмы и приходы</a>
            <a class="btn btn--ghost" href="#/kontakty">Контакты</a>
          </div>
        </div>
        <div class="side-card side-card--bishop">
          <a href="#/${bishop.slug}"><img src="${bishop.photo}" alt="${bishop.title}" loading="lazy"></a>
          <p class="big"><a href="#/${bishop.slug}">${bishop.title}</a></p>
          <p class="muted small">Правящий архиерей</p>
        </div>
      </div>
    </section>`,
    mount(view) {
      const copy = view.querySelector('[data-copy-link]');
      copy?.addEventListener('click', async () => {
        const original = copy.innerHTML;
        try {
          await navigator.clipboard.writeText(url);
          copy.textContent = 'Ссылка скопирована';
        } catch {
          copy.textContent = 'Не удалось скопировать';
        }
        setTimeout(() => { copy.innerHTML = original; }, 1800);
      });
      view.querySelector('[data-print]')?.addEventListener('click', () => window.print());
    },
  };
};
