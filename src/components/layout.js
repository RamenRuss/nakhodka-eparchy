import {
  site, main, eparchy, cathedral, bishop, descriptions, titleOf,
} from '../data/site.js';
import { news } from '../data/news.js';
import { parishes } from '../data/media.js';
import { cross, icon } from './icons.js';

const navItem = (slug, title) =>
  `<li><a class="nav__link" href="#/${slug}" data-slug="${slug}">${title}</a></li>`;

const panel = (title, items) => `<li class="nav__item">
  <button type="button" class="nav__toggle" aria-expanded="false">${title} ${icon('chevron')}</button>
  <div class="nav__panel">
    <p class="nav__group-title">${title}</p>
    ${items.map((p) => `<a href="#/${p.slug}" data-slug="${p.slug}">${p.title}</a>`).join('')}
  </div>
</li>`;

const clock = new Date();
const year = clock.getFullYear();

export function renderLayout(root) {
  root.innerHTML = `
  <a class="skip-link" href="#view">Перейти к содержанию</a>

  <div class="topbar">
    <div class="wrap topbar__inner">
      <p class="topbar__place">${site.address}</p>
      <div class="topbar__links">
        <a href="#/segodnya">Сегодня</a>
        <a href="#/arhiv">Новости</a>
        <a href="#/kontakty">Контакты</a>
        <a href="#/banner">Наш баннер</a>
        <a href="#/karta-sajta">Карта сайта</a>
      </div>
    </div>
  </div>

  <header class="header" id="site-header">
    <div class="wrap header__brandrow">
      <a class="brand" href="#/">
        ${cross('brand__cross')}
        <span>
          <span class="brand__name">${site.name}</span>
          <span class="brand__tagline">${site.tagline}</span>
        </span>
      </a>
      <div class="header__actions">
        <button type="button" class="menu-btn" id="menu-btn" aria-expanded="false" aria-controls="nav-bar">
          ${icon('menu')}<span>Меню</span>
        </button>
      </div>
    </div>

    <div class="nav-bar" id="nav-bar">
      <div class="wrap">
        <nav aria-label="Главное меню">
          <ul class="nav__list">
            ${navItem('', 'Главная')}
            ${panel('Епархия', eparchy)}
            ${panel('Собор', cathedral)}
            ${navItem('segodnya', 'Сегодня')}
            ${navItem('arhiv', 'Новости')}
            ${navItem('kontakty', 'Контакты')}
            <li class="nav__search">
              <button type="button" class="btn btn--light btn--sm nav-search" data-search-toggle aria-expanded="false" aria-controls="search-panel">
                ${icon('search')}<span>Поиск</span>
              </button>
            </li>
          </ul>
        </nav>
      </div>
    </div>

    <div class="search-panel" id="search-panel" hidden>
      <div class="wrap search-panel__inner">
        <form class="search-form" role="search" id="site-search-form">
          <label class="sr-only" for="site-search">Поиск по сайту</label>
          <input id="site-search" type="search" placeholder="Поиск: расписание, храм, таинства, новости…" autocomplete="off">
          <button class="btn btn--primary" type="submit">Найти</button>
        </form>
        <ul class="search-results" id="search-results" aria-live="polite"></ul>
      </div>
    </div>
  </header>

  <main id="view" tabindex="-1"></main>

  <footer class="footer">
    <div class="wrap footer__top">
      <div>
        <div class="footer__brand">
          ${cross('brand__cross')}
          <div>
            <p class="footer__title">${site.fullName}</p>
            <p>${site.tagline}</p>
          </div>
        </div>
        <div class="footer__social">
          ${site.social.map((s) => `<a href="${s.url}" target="_blank" rel="noopener noreferrer">${icon(s.icon)} ${s.title}</a>`).join('')}
          <a href="${site.emailHref}">${icon('mail')} Написать</a>
        </div>
      </div>
      <div>
        <p class="footer__title">Разделы</p>
        <ul class="footer__list">
          ${eparchy.slice(0, 7).map((p) => `<li><a href="#/${p.slug}">${p.title}</a></li>`).join('')}
        </ul>
      </div>
      <div>
        <p class="footer__title">Собор</p>
        <ul class="footer__list">
          ${cathedral.map((p) => `<li><a href="#/${p.slug}">${p.title}</a></li>`).join('')}
        </ul>
      </div>
      <div>
        <p class="footer__title">Контакты</p>
        <p>${site.address}</p>
        <p><a href="tel:${site.phoneHref}">${site.phone}</a></p>
        <p><a href="${site.emailHref}">${site.email}</a></p>
        <p><a class="btn btn--light btn--sm" href="${site.donate}" target="_blank" rel="noopener noreferrer">Пожертвовать</a></p>
      </div>
    </div>
    <div class="wrap footer__bottom">
      <span>© ${year} Находкинская епархия Русской Православной Церкви</span>
      <span>Дизайн-макет · <a href="#/karta-sajta">Карта сайта</a> · <a href="#/banner">Наш баннер</a></span>
      <span class="footer__partners">${site.partners.map((p) => `<a href="${p.url}" target="_blank" rel="noopener noreferrer">${p.title}</a>`).join(' · ')}</span>
    </div>
  </footer>

  <button type="button" class="to-top" id="to-top" aria-label="Наверх">${icon('up')}</button>`;

  mountLayout(root);
}

function buildSearchIndex() {
  const index = [];
  [...main, ...eparchy, ...cathedral].forEach((p) => {
    index.push({
      title: titleOf(p.slug) || p.title,
      meta: 'Раздел',
      href: `#/${p.slug}`,
      text: `${p.title} ${descriptions[p.slug] || ''}`,
    });
  });

  index.push({
    title: 'Епископ Находкинский и Преображенский Николай',
    meta: 'Архиерей',
    href: `#/${bishop.slug}`,
    text: 'епископ николай дутка архиерей биография',
  });

  parishes.forEach((p) => {
    index.push({
      title: p.title,
      meta: p.place,
      href: p.href,
      text: `${p.title} ${p.place} храм приход`,
    });
  });

  news.forEach((n) => {
    index.push({
      title: n.title,
      meta: 'Новость',
      href: `#/novost/${n.slug}`,
      text: `${n.title} ${n.excerpt} ${n.tags.join(' ')}`,
    });
  });

  return index;
}

const normalize = (s) => s.toLowerCase().replace(/ё/g, 'е').replace(/\s+/g, ' ').trim();

function mountLayout(root) {
  const header = root.querySelector('#site-header');
  const navBar = root.querySelector('#nav-bar');
  const menuBtn = root.querySelector('#menu-btn');
  const searchBtn = root.querySelector('[data-search-toggle]');
  const searchPanel = root.querySelector('#search-panel');
  const searchInput = root.querySelector('#site-search');
  const searchResults = root.querySelector('#search-results');
  const toTop = root.querySelector('#to-top');
  const index = buildSearchIndex();

  root.querySelector('.skip-link').addEventListener('click', (e) => {
    e.preventDefault();
    const main = root.querySelector('#view');
    main.focus();
    main.scrollIntoView({ block: 'start' });
  });

  const closeMenu = () => {
    navBar.classList.remove('is-open');
    header.classList.remove('is-menu-open');
    menuBtn.setAttribute('aria-expanded', 'false');
    root.querySelectorAll('.nav__item.is-open').forEach((el) => {
      el.classList.remove('is-open');
      el.querySelector('.nav__toggle')?.setAttribute('aria-expanded', 'false');
    });
  };

  menuBtn.addEventListener('click', () => {
    const open = navBar.classList.toggle('is-open');
    header.classList.toggle('is-menu-open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
  });

  root.querySelectorAll('.nav__toggle').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.nav__item');
      const open = !item.classList.contains('is-open');
      root.querySelectorAll('.nav__item.is-open').forEach((el) => {
        if (el !== item) {
          el.classList.remove('is-open');
          el.querySelector('.nav__toggle')?.setAttribute('aria-expanded', 'false');
        }
      });
      item.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', String(open));
    });
  });

  root.querySelectorAll('.nav__panel a, .nav__link').forEach((a) => {
    a.addEventListener('click', closeMenu);
  });

  const closeSearch = () => {
    searchPanel.hidden = true;
    searchBtn.setAttribute('aria-expanded', 'false');
  };

  searchBtn.addEventListener('click', () => {
    const open = searchPanel.hidden;
    searchPanel.hidden = !open;
    searchBtn.setAttribute('aria-expanded', String(open));
    if (open) {
      searchInput.focus();
      if (!searchResults.children.length) renderResults(index.slice(0, 6));
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !searchPanel.hidden) closeSearch();
  });

  function renderResults(items) {
    if (!items.length) {
      searchResults.innerHTML = '<li class="search-empty">Ничего не найдено. Попробуйте другой запрос.</li>';
      return;
    }
    searchResults.innerHTML = items
      .map((r) => `<li><a href="${r.href}"><span>${r.title}</span><small>${r.meta}</small></a></li>`)
      .join('');
  }

  root.querySelector('#site-search-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const q = normalize(searchInput.value);
    if (!q) return;
    const found = index.filter((r) => normalize(r.text).includes(q)).slice(0, 10);
    renderResults(found);
  });

  searchInput.addEventListener('input', () => {
    const q = normalize(searchInput.value);
    if (!q) {
      renderResults(index.slice(0, 6));
      return;
    }
    renderResults(index.filter((r) => normalize(r.text).includes(q)).slice(0, 10));
  });

  const onScroll = () => {
    toTop.classList.toggle('is-visible', window.scrollY > 560);
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
}

export function setActive(key) {
  const slug = key === 'novost'
    ? 'arhiv'
    : key === 'khram'
      ? 'dukhovenstvo'
      : key === bishop.slug
        ? 'o-eparkhii'
        : key;

  const searchPanel = document.getElementById('search-panel');
  const searchBtn = document.querySelector('[data-search-toggle]');
  if (searchPanel) searchPanel.hidden = true;
  if (searchBtn) searchBtn.setAttribute('aria-expanded', 'false');

  document.querySelectorAll('#nav-bar a[data-slug]').forEach((a) => {
    const active = a.dataset.slug === slug || (slug === '' && a.dataset.slug === '');
    if (active) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  document.getElementById('nav-bar')?.classList.remove('is-open');
  document.getElementById('menu-btn')?.setAttribute('aria-expanded', 'false');
  document.getElementById('site-header')?.classList.remove('is-menu-open');
  document.querySelectorAll('.nav__item.is-open').forEach((el) => {
    el.classList.remove('is-open');
    el.querySelector('.nav__toggle')?.setAttribute('aria-expanded', 'false');
  });
}
