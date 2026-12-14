import { site, main, eparchy, cathedral, bishop, titleOf } from '../data/site.js';
import { news } from '../data/news.js';
import { parishes } from '../data/media.js';
import { pageHead } from '../components/ui.js';
import { icon } from '../components/icons.js';

const linkList = (items) => `<ul class="sitemap__list">${items
  .map((p) => `<li><a href="${p.href || `#/${p.slug}`}">${p.title}</a></li>`)
  .join('')}</ul>`;

export default () => ({
  title: 'Карта сайта',
  description: 'Полный список страниц сайта Находкинской епархии: разделы, новости, храмы, святыни и контакты.',
  html: `${pageHead({
    title: 'Карта сайта',
    lead: 'Все разделы и страницы сайта Находкинской епархии в одном месте.',
    items: [{ title: 'Карта сайта' }],
  })}
  <section class="band">
    <div class="wrap">
      <div class="sitemap">
        <section class="sitemap__group">
          <h2>Главная и общие разделы</h2>
          ${linkList([
            { href: '#/', title: 'Главная' },
            ...main.map((p) => ({ slug: p.slug, title: titleOf(p.slug) || p.title })),
            { href: `#/${bishop.slug}`, title: bishop.title },
          ])}
        </section>

        <section class="sitemap__group">
          <h2>Епархия</h2>
          ${linkList(eparchy.map((p) => ({ slug: p.slug, title: titleOf(p.slug) || p.title })))}
        </section>

        <section class="sitemap__group">
          <h2>Казанский собор</h2>
          ${linkList(cathedral.map((p) => ({ slug: p.slug, title: titleOf(p.slug) || p.title })))}
        </section>

        <section class="sitemap__group">
          <h2>Храмы и приходы</h2>
          ${linkList(parishes.map((p) => ({ href: p.href, title: `${p.title} — ${p.place}` })))}
        </section>

        <section class="sitemap__group sitemap__group--wide">
          <h2>Новости</h2>
          ${linkList(news.map((n) => ({ href: `#/novost/${n.slug}`, title: n.title })))}
        </section>

        <section class="sitemap__group">
          <h2>Служебные страницы</h2>
          ${linkList([
            { href: '#/banner', title: 'Наш баннер' },
            { href: '#/karta-sajta', title: 'Карта сайта' },
          ])}
        </section>

        <section class="sitemap__group">
          <h2>Официальные ресурсы</h2>
          <ul class="sitemap__list">
            <li><a href="${site.oldSite}" target="_blank" rel="noopener noreferrer">Действующий сайт епархии ${icon('external')}</a></li>
            ${site.partners.map((p) => `<li><a href="${p.url}" target="_blank" rel="noopener noreferrer">${p.title} ${icon('external')}</a></li>`).join('')}
          </ul>
        </section>
      </div>

      <div class="callout" style="margin-top:var(--space-7)">
        <span class="callout__icon">${icon('search')}</span>
        <div>
          <h3>Не нашли нужную страницу?</h3>
          <p>Воспользуйтесь поиском в шапке сайта или напишите в информационный отдел епархии: <a href="${site.emailHref}">${site.email}</a>.</p>
        </div>
      </div>
    </div>
  </section>`,
});
