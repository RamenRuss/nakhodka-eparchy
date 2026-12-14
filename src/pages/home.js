import { site, eparchy, bishop } from '../data/site.js';
import { news } from '../data/news.js';
import { newsGrid } from '../components/news.js';
import { sectionHead } from '../components/ui.js';

/* Главная — сразу лента новостей, как на епархиальных сайтах.
   Блоки оформления отделены от данных: новости берутся из data/news.js. */

export default () => ({
  title: 'Главная',
  type: 'home',
  description: 'Официальный сайт Находкинской епархии: новости, расписание богослужений, Казанский кафедральный собор, храмы и приходы Приморского края.',
  html: `
  <section class="hero">
    <img class="hero__bg" src="${site.heroImage}" alt="${site.heroImageAlt}" fetchpriority="high" decoding="async">
    <span class="hero__veil" aria-hidden="true"></span>
    <div class="wrap hero__grid">
      <div class="hero__text">
        <h1 class="hero__title">Епархия<br>Находкинская и Преображенская
          <span class="hero__title-sub">Приморской митрополии<br>Русской Православной Церкви</span>
        </h1>
      </div>
    </div>
    <p class="hero__credit">Фото: <a href="${site.heroPhoto.href}" target="_blank" rel="noopener noreferrer">${site.heroPhoto.author}</a>, ${site.heroPhoto.license}</p>
  </section>

  <section class="band">
    <div class="wrap">
      ${sectionHead('Новости епархии', '#/arhiv', 'Архив новостей', 'Жизнь епархии')}
      ${newsGrid(news.slice(0, 9))}
      <p class="cluster" style="margin-top:var(--space-6)">
        <a class="btn btn--ghost" href="#/arhiv">Все новости</a>
      </p>
    </div>
  </section>

  <section class="band band--tint">
    <div class="wrap">
      ${sectionHead('О епархии', '#/o-eparkhii', 'Подробнее', 'Приморская митрополия')}
      <div class="grid-main">
        <div>
          <p class="lead">Находкинская епархия образована 27 июля 2011 года. Она объединяет приходы на юге Приморского края: в Находке, Партизанске, Фокино, Большом Камне и окрестностях.</p>
          <ul class="statgrid">
            <li class="stat"><b>36</b><span>храмов, часовен и молитвенных домов</span></li>
            <li class="stat"><b>24</b><span>зарегистрированных прихода</span></li>
            <li class="stat"><b>4</b><span>благочиния</span></li>
            <li class="stat"><b>2011</b><span>год образования епархии</span></li>
          </ul>
          <div class="tilegrid" style="margin-top:var(--space-5)">
            ${eparchy.slice(0, 8).map((p) => `<a class="tile" href="#/${p.slug}">${p.title}</a>`).join('')}
          </div>
        </div>
        <div class="side-card side-card--bishop">
          <a href="#/${bishop.slug}"><img src="${bishop.photo}" alt="${bishop.title}" loading="lazy"></a>
          <p class="big"><a href="#/${bishop.slug}">${bishop.title}</a></p>
          <p class="muted small">Правящий архиерей с 2011 года</p>
          <a class="btn btn--ghost btn--block" href="#/${bishop.slug}">Биография</a>
        </div>
      </div>
    </div>
  </section>`,
});

