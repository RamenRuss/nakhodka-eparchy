import { dateParts, formatDate, plural } from '../lib/format.js';
import { cross } from './icons.js';

export const newsCard = (n) => {
  const { day, month, year } = dateParts(n.date);
  const media = n.image
    ? `<a class="news-card__media" href="#/novost/${n.slug}" aria-hidden="true" tabindex="-1"><img src="${n.image}" alt="" loading="lazy"></a>`
    : `<a class="news-card__media news-card__media--empty" href="#/novost/${n.slug}" aria-hidden="true" tabindex="-1">${cross('')}</a>`;

  return `<article class="news-card">
    ${media}
    <div class="news-card__body">
      <time class="news-card__date" datetime="${n.date}">${day} ${month} ${year}</time>
      <h3 class="news-card__title"><a href="#/novost/${n.slug}">${n.title}</a></h3>
      ${n.excerpt ? `<p class="news-card__excerpt">${n.excerpt}</p>` : ''}
      <div class="news-card__foot">
        <a class="tag" href="#/arhiv?tag=${encodeURIComponent(n.tags?.[0] || 'Епархия')}">${n.tags?.[0] || 'Епархия'}</a>
        <a class="news-card__more" href="#/novost/${n.slug}">Читать</a>
      </div>
    </div>
  </article>`;
};

export const newsGrid = (items) => `<div class="news-grid">${items.map(newsCard).join('')}</div>`;

export const newsRow = (n) => {
  const { day, month } = dateParts(n.date);
  return `<li>
    <a href="#/novost/${n.slug}">
      <time datetime="${n.date}"><b>${day}</b> ${month.slice(0, 3)}</time>
      <div>
        <h3>${n.title}</h3>
        ${n.excerpt ? `<p>${n.excerpt}</p>` : ''}
      </div>
      <span class="news-list__arrow" aria-hidden="true">→</span>
    </a>
  </li>`;
};

export const newsRows = (items) => `<ul class="news-list">${items.map(newsRow).join('')}</ul>`;

export const relatedNews = (current, items, count = 3) => {
  const others = items.filter((n) => n.slug !== current.slug);
  const sameTag = others.filter((n) => n.tags.some((t) => current.tags.includes(t)));
  const list = [...new Set([...sameTag, ...others])].slice(0, count);
  return `<section class="band band--tint related"><div class="wrap">
    <div class="section-head"><div><p class="eyebrow">Читайте также</p><h2>Другие новости</h2></div><a class="section-head__link" href="#/arhiv">Весь архив</a></div>
    ${newsGrid(list)}
  </div></section>`;
};

export const newsCountLabel = (n) => `${n} ${plural(n, ['новость', 'новости', 'новостей'])}`;
