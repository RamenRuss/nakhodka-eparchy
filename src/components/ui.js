import { eparchy, cathedral, bishop, site } from '../data/site.js';
import { icon, cross } from './icons.js';

export function crumbs(items = []) {
  const all = [{ title: 'Главная', href: '#/' }, ...items];
  return `<ul class="crumbs">${all
    .map((c) => `<li>${c.href ? `<a href="${c.href}">${c.title}</a>` : c.title}</li>`)
    .join('')}</ul>`;
}

export function pageHead({ title, lead = '', items = [], dark = false }) {
  return `<section class="pagehead${dark ? ' pagehead--dark' : ''}">
    <div class="wrap">
      ${crumbs(items)}
      <h1>${title}</h1>
      ${lead ? `<p class="lead">${lead}</p>` : ''}
    </div>
  </section>`;
}

export function sectionHead(title, linkHref = '', linkText = '', eyebrow = '') {
  return `<div class="section-head">
    <div>${eyebrow ? `<p class="eyebrow">${eyebrow}</p>` : ''}<h2>${title}</h2><div class="ornament">${cross('')}</div></div>
    ${linkHref ? `<a class="section-head__link" href="${linkHref}">${linkText}</a>` : ''}
  </div>`;
}

export function subnav(current) {
  const group = (title, items) => `<p class="subnav__title">${title}</p><ul class="subnav__list">${items
    .map((p) => `<li><a href="#/${p.slug}"${p.slug === current ? ' aria-current="page"' : ''}>${p.title}</a></li>`)
    .join('')}</ul>`;

  return `<nav class="subnav" aria-label="Разделы сайта">
    ${group('Епархия', eparchy)}
    ${group('Собор', cathedral)}
  </nav>`;
}

export function sideBishop() {
  return `<div class="side-card side-card--bishop">
    <a href="#/${bishop.slug}"><img src="${bishop.photo}" alt="${bishop.title}"></a>
    <p class="big"><a href="#/${bishop.slug}">${bishop.title}</a></p>
    <p class="muted small">Правящий архиерей Находкинской епархии</p>
  </div>`;
}

export function sideToday() {
  return `<div class="today-card">
    <h2 class="today-card__title">Сегодня в Церкви</h2>
    <p class="today-card__date">12 декабря 2026</p>
    <p>Суббота, седмица 28-я по Пятидесятнице. Рождественский пост.</p>
    <p><a href="#/segodnya">Церковный календарь →</a></p>
  </div>`;
}

export function sideHelp() {
  return `<div class="side-card">
    <h3>Нужна помощь?</h3>
    <p>Если вы оказались в трудной ситуации, обратитесь в епархию. Здесь подскажут, куда обратиться и чем можно помочь.</p>
    <a class="btn btn--primary btn--block" href="#/nuzhna-pomoshch">Нужна помощь</a>
    <a class="btn btn--ghost btn--block" href="${site.donate}" target="_blank" rel="noopener noreferrer">Пожертвовать</a>
  </div>`;
}

export function sidebar(current, { bishop: showBishop = true, today: showToday = true } = {}) {
  return `<aside class="page-side">
    ${subnav(current)}
    ${showBishop ? sideBishop() : ''}
    ${showToday ? sideToday() : ''}
  </aside>`;
}

export function innerLayout(content, current, { wide = false, sidebar: side = '' } = {}) {
  if (wide) {
    return `<div class="wrap inner inner--wide"><div class="page">${content}</div></div>`;
  }
  return `<div class="wrap inner"><div class="page">${content}</div>${side || sidebar(current)}</div>`;
}

export const iconText = (name, text) => `${icon(name)} <span>${text}</span>`;
