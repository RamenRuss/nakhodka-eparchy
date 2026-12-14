import { site, eparchy, cathedral } from '../data/site.js';
import { icon } from '../components/icons.js';

const links = [
  ...eparchy.slice(0, 6).map((p) => ({ href: `#/${p.slug}`, title: p.title })),
  ...cathedral.slice(0, 4).map((p) => ({ href: `#/${p.slug}`, title: p.title })),
];

export default () => ({
  title: 'Страница не найдена',
  description: 'Запрашиваемая страница не найдена. Перейдите на главную страницу сайта Находкинской епархии.',
  type: 'notFound',
  noindex: true,
  html: `<section class="notfound">
    <div class="wrap notfound__inner">
      <p class="notfound__code" aria-hidden="true">404</p>
      <h1>Страница не найдена</h1>
      <p class="lead">Возможно, страница была перемещена, адрес введён с ошибкой или материал ещё не опубликован.</p>
      <div class="cluster notfound__actions">
        <a class="btn btn--primary" href="#/">На главную</a>
        <a class="btn btn--ghost" href="#/arhiv">Архив новостей</a>
        <a class="btn btn--ghost" href="#/karta-sajta">Карта сайта</a>
      </div>
      <div class="notfound__links">
        <h2>Популярные разделы</h2>
        <div class="tilegrid">
          ${links.map((l) => `<a class="tile" href="${l.href}">${l.title}</a>`).join('')}
        </div>
      </div>
      <p class="notfound__help">
        ${icon('mail')}
        <span>Не нашли нужное? Напишите в информационный отдел: <a href="${site.emailHref}">${site.email}</a>.</span>
      </p>
    </div>
  </section>`,
});
