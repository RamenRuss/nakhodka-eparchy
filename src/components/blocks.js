import { icon } from './icons.js';
import { escapeHtml } from '../lib/format.js';
import { feedbackForm } from './forms.js';

const isExternal = (href) => /^https?:\/\//.test(href);

const anchor = (item) => {
  const href = item.href || '#';
  const ext = item.external || isExternal(href);
  return `<a href="${escapeHtml(href)}"${ext ? ' target="_blank" rel="noopener noreferrer"' : ''}>${item.text}</a>`;
};

const button = (b) => {
  const variant = b.variant === 'ghost' ? ' btn--ghost' : b.variant === 'accent' ? ' btn--accent' : ' btn--primary';
  const ext = b.external || isExternal(b.href);
  return `<a class="btn${variant}" href="${escapeHtml(b.href)}"${ext ? ' target="_blank" rel="noopener noreferrer"' : ''}>${b.label}${ext ? icon('external') : ''}</a>`;
};

const blockRenderers = {
  p: (b) => `<p>${b.text}</p>`,

  feedback: (b) => `<div class="feedback-block">
    ${b.title ? `<h2${b.id ? ` id="${escapeHtml(b.id)}"` : ''}>${b.title}</h2>` : ''}
    ${b.text ? `<p>${b.text}</p>` : ''}
    ${feedbackForm()}
  </div>`,

  h2: (b) => `<h2${b.id ? ` id="${escapeHtml(b.id)}"` : ''}>${b.text}</h2>`,

  h3: (b) => `<h3${b.id ? ` id="${escapeHtml(b.id)}"` : ''}>${b.text}</h3>`,

  list: (b) => {
    const tag = b.ordered ? 'ol' : 'ul';
    const cls = b.columns ? ' class="list-columns"' : '';
    const items = b.items
      .map((it) => `<li>${typeof it === 'string' ? it : anchor(it)}</li>`)
      .join('');
    return `<${tag}${cls}>${items}</${tag}>`;
  },

  facts: (b) => `<dl class="facts">${b.rows
    .map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`)
    .join('')}</dl>`,

  stats: (b) => `<ul class="statgrid${b.dark ? ' statgrid--dark' : ''}">${b.items
    .map((s) => `<li class="stat"><b>${s.value}</b><span>${s.label}</span></li>`)
    .join('')}</ul>`,

  cards: (b) => `<div class="cardgrid${b.columns === 2 ? ' cardgrid--2' : ''}">${b.items
    .map((c) => {
      const tag = c.href ? 'a' : 'div';
      const href = c.href ? ` href="${escapeHtml(c.href)}"${c.external || isExternal(c.href) ? ' target="_blank" rel="noopener noreferrer"' : ''}` : '';
      const media = c.image
        ? `<span class="info-card__media"><img src="${escapeHtml(c.image)}" alt="${escapeHtml(c.imageAlt || '')}" loading="lazy"></span>`
        : '';
      return `<${tag} class="info-card"${href}>${media}${c.meta ? `<span class="info-card__meta">${c.meta}</span>` : ''}<h3>${c.title}</h3>${c.text ? `<p>${c.text}</p>` : ''}</${tag}>`;
    })
    .join('')}</div>`,

  tiles: (b) => `<div class="tilegrid">${b.items
    .map((t) => `<a class="tile${b.light ? ' tile--light' : ''}" href="${escapeHtml(t.href)}">${t.title}</a>`)
    .join('')}</div>`,

  gallery: (b) => `<div class="gallery${b.tall ? ' gallery--tall' : ''}"${b.id ? ` id="${escapeHtml(b.id)}"` : ''}>${b.items
    .map((p) => `<button type="button" class="gallery__item" data-lightbox data-src="${escapeHtml(p.src)}" data-caption="${escapeHtml(p.caption || p.alt || '')}" aria-label="Открыть фотографию: ${escapeHtml(p.caption || p.alt || '')}"><img src="${escapeHtml(p.src)}" alt="${escapeHtml(p.alt || '')}" loading="lazy"></button>`)
    .join('')}</div>`,

  schedule: (b) => `<div class="schedule-grid">${b.items
    .map((p) => `<figure><button type="button" data-lightbox data-src="${escapeHtml(p.src)}" data-caption="${escapeHtml(p.caption)}" aria-label="Открыть расписание: ${escapeHtml(p.caption)}"><img src="${escapeHtml(p.src)}" alt="${escapeHtml(p.alt)}" loading="lazy"></button><figcaption>${p.caption}</figcaption></figure>`)
    .join('')}</div>`,

  albums: (b) => `<div class="album-grid">${b.items
    .map((a) => `<button type="button" class="album-card" data-scroll="#photo-gallery"><span class="album-card__cover"><img src="${escapeHtml(a.cover)}" alt="" loading="lazy"><span class="album-card__count">${a.photos.length} фото</span></span><span class="album-card__body"><h3>${a.title}</h3><p>${a.date}${a.place ? ` · ${a.place}` : ''}</p></span></button>`)
    .join('')}</div>`,

  videos: (b) => `<div class="video-grid">${b.items
    .map((v) => `<a class="video-card" href="${escapeHtml(v.href)}" target="_blank" rel="noopener noreferrer"><span class="video-card__icon">${icon('play')}</span><span><h3>${v.title}</h3><span>Смотреть видео</span></span></a>`)
    .join('')}</div>`,

  parishes: (b) => `<div class="parish-grid">${b.items
    .map((p) => `<a class="parish-card" href="${escapeHtml(p.href)}"><img src="${escapeHtml(p.image)}" alt="${escapeHtml(p.title)}" loading="lazy"><span class="parish-card__body"><h3>${p.title}</h3><span>${p.place}</span></span></a>`)
    .join('')}</div>`,

  saints: (b) => `<div class="saints-grid">${b.items
    .map((s) => `<article class="saint-card"><div class="saint-card__head"><span class="saint-card__avatar" aria-hidden="true">${s.title.replace(/^(Святой|Святая|Священномученик|Преподобный|Преподобномученик|Блаженный|Благоверный|Исповедник|Иоанн)\s*/i, '').charAt(0)}</span><div><h3>${s.title}</h3>${s.short ? `<div class="saint-card__feast">${s.short}</div>` : ''}</div></div><details><summary>Подробнее</summary><p>${s.text}</p></details></article>`)
    .join('')}</div>`,

  contacts: (b) => `<h2 class="sr-only">Контакты и телефоны</h2><div class="contact-grid">${b.items
    .map((c) => `<div class="contact-card"><h3>${c.icon ? icon(c.icon) : ''}${c.title}</h3>${c.lines
      .map(([k, v]) => {
        const value = String(v);
        const href = value.includes('@')
          ? `mailto:${value}`
          : /^\+?[\d\s()-]{10,}$/.test(value)
            ? `tel:${value.replace(/[^\d+]/g, '')}`
            : '';
        return `<p>${k}: ${href ? `<a href="${href}">${value}</a>` : value}</p>`;
      })
      .join('')}${c.note ? `<p class="contact-card__note">${c.note}</p>` : ''}</div>`)
    .join('')}</div>`,

  timeline: (b) => `<ul class="timeline">${b.items
    .map((t) => `<li><b>${t.year}</b>${t.text ? `<p>${t.text}</p>` : ''}</li>`)
    .join('')}</ul>`,

  accordion: (b) => `<div class="accordion">${b.items
    .map((a, i) => `<details${(b.openFirst && i === 0) ? ' open' : ''}><summary>${a.title}</summary><div class="accordion__body">${a.text}</div></details>`)
    .join('')}</div>`,

  note: (b) => `<div class="note${b.tone === 'warn' ? ' note--warn' : ''}">${b.text}</div>`,

  callout: (b) => `<div class="callout"><span class="callout__icon">${icon(b.icon || 'phone')}</span><div><p class="callout__title">${b.title}</p><p>${b.text}${b.href ? ` <a href="${escapeHtml(b.href)}"${isExternal(b.href) ? ' target="_blank" rel="noopener noreferrer"' : ''}>${b.linkText || 'Подробнее'}${isExternal(b.href) ? ' ↗' : ''}</a>` : ''}</p></div></div>`,

  buttons: (b) => `<div class="cluster">${b.items.map(button).join('')}</div>`,

  figure: (b) => `<figure class="figure${b.variant ? ` figure--${b.variant}` : ''}"><img src="${escapeHtml(b.src)}" alt="${escapeHtml(b.alt || '')}" loading="lazy">${b.caption ? `<figcaption>${b.caption}</figcaption>` : ''}</figure>`,

  map: (b) => `<div class="map"><iframe src="${escapeHtml(b.src)}" title="${escapeHtml(b.title || 'Карта')}" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe></div>`,

  req: (b) => `<div class="req-list">${b.rows
    .map(([k, v]) => `<div><b>${k}:</b> ${v}</div>`)
    .join('')}</div>`,

  code: (b) => `<div class="code-block"><pre><code>${escapeHtml(b.code)}</code></pre><button type="button" class="btn btn--sm btn--light" data-copy>${icon('copy')} Копировать</button></div>`,

  article: (b) => `<article class="article">
    <header class="article__head">
      ${b.eyebrow ? `<p class="eyebrow">${b.eyebrow}</p>` : ''}
      <h2 class="article__title">${b.title}</h2>
      ${b.meta ? `<div class="article__meta">${b.meta}</div>` : ''}
    </header>
    <div class="article__body">${b.paragraphs.map((p) => `<p>${p}</p>`).join('')}</div>
    ${b.source ? `<p class="article__source">${b.source}${b.sourceHref ? ` <a href="${b.sourceHref}" target="_blank" rel="noopener noreferrer">Открыть источник ↗</a>` : ''}</p>` : ''}
  </article>`,

  /* Богослужебные указания дня — текст приводится дословно. */
  bu: (b) => {
    const body = b.paragraphs
      .map((p) => {
        const cls = /^Примечание\./.test(p)
          ? ' class="bu__remark"'
          : /^(Каноны:|По входе – тропари и кондаки:)$/.test(p)
            ? ' class="bu__label"'
            : '';
        return `<p${cls}>${escapeHtml(p)}</p>`;
      })
      .join('');
    const notes = b.notes?.length
      ? `<div class="bu__notes">${b.notes.map((n) => `<p>${escapeHtml(n)}</p>`).join('')}</div>`
      : '';
    const source = b.source
      ? `<p class="bu__source">Источник: <a href="${escapeHtml(b.source.href)}" target="_blank" rel="noopener noreferrer">${escapeHtml(b.source.title)}</a></p>`
      : '';
    return `<article class="bu">
      <header class="bu__head">
        <h3 class="bu__title">${escapeHtml(b.title)}</h3>
        ${b.subtitle ? `<p class="bu__subtitle">${escapeHtml(b.subtitle)}</p>` : ''}
      </header>
      <div class="bu__body">${body}</div>
      ${notes}
      ${source}
    </article>`;
  },
};

const gridLabels = {
  cards: 'Материалы',
  albums: 'Фотоальбомы',
  videos: 'Видеозаписи',
  parishes: 'Храмы и приходы',
  saints: 'Святые',
};

export function renderBlocks(blocks = []) {
  let seenH2 = false;
  return blocks
    .map((b) => {
      const render = blockRenderers[b.type];
      if (!render) return '';
      let prefix = '';
      if (!seenH2 && gridLabels[b.type]) {
        prefix = `<h2 class="sr-only">${gridLabels[b.type]}</h2>`;
      }
      if (b.type === 'h2' || b.type === 'article') seenH2 = true;
      return prefix + render(b);
    })
    .join('');
}
