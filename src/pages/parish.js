import { site, bishop } from '../data/site.js';
import { parishes, findParish } from '../data/media.js';
import { pageHead } from '../components/ui.js';
import { renderBlocks } from '../components/blocks.js';
import notFound from './notFound.js';

const isCathedral = (p) => p.slug === 'kazanskij-sobor';

export default (slug) => {
  const parish = findParish(slug);
  if (!parish) return notFound();

  const cathedral = isCathedral(parish);
  const others = parishes.filter((p) => p.slug !== parish.slug).slice(0, 4);

  const blocks = cathedral
    ? [
        {
          type: 'p',
          text: 'Казанский кафедральный собор — главный храм Находкинской и Преображенской епархии. Здесь совершает богослужения правящий архиерей, находятся чтимые святыни и работает иконная лавка.',
        },
        {
          type: 'facts',
          rows: [
            ['Статус', 'Кафедральный собор'],
            ['Престол', 'Казанской иконы Божией Матери'],
            ['Адрес', site.address],
            ['Телефон канцелярии', site.phone],
            ['Телефон иконной лавки', site.phoneShop],
          ],
        },
        {
          type: 'buttons',
          items: [
            { label: 'О храме', href: '#/o-khrame' },
            { label: 'Расписание богослужений', href: '#/raspisanie-bogosluzhenij', variant: 'ghost' },
            { label: 'Святыни храма', href: '#/svyatyni-khrama', variant: 'ghost' },
          ],
        },
      ]
    : [
        {
          type: 'p',
          text: `${parish.title} — приход Находкинской епархии Русской Православной Церкви. Храм расположен в ${parish.place}. Приход входит в состав одного из четырёх благочиний епархии.`,
        },
        {
          type: 'facts',
          rows: [
            ['Приход', parish.title],
            ['Населённый пункт', parish.place],
            ['Епархия', site.fullName],
            ['Благочиние', 'Уточняйте в епархиальном управлении'],
          ],
        },
        {
          type: 'p',
          text: 'Расписание богослужений, контактные данные настоятеля и точный адрес храма уточняйте в канцелярии епархии. Перед поездкой лучше позвонить: время служб может меняться в зависимости от церковного календаря и обстоятельств прихода.',
        },
        {
          type: 'callout',
          icon: 'phone',
          title: 'Уточнить информацию',
          text: `Канцелярия епархии: ${site.phone}. Электронная почта: ${site.email}.`,
          href: '#/kontakty',
          linkText: 'Все контакты',
        },
      ];

  return {
    title: parish.title,
    description: `${parish.title}, ${parish.place}. Приход Находкинской епархии Русской Православной Церкви.`,
    image: parish.image,
    type: 'parish',
    html: `${pageHead({
      title: parish.title,
      lead: `${parish.place} · Находкинская епархия`,
      items: [
        { title: 'Духовенство', href: '#/dukhovenstvo' },
        { title: parish.title },
      ],
      dark: cathedral,
    })}
    <section class="band">
      <div class="wrap inner">
        <div class="page">
          <figure class="parish-hero">
            <img src="${parish.image}" alt="${parish.title}">
            <figcaption>${parish.title}, ${parish.place}. Фото: rpcne.ru</figcaption>
          </figure>
          <div class="prose">
            ${renderBlocks(blocks)}
            <h2>Как добраться</h2>
            <p>Точный адрес храма и удобный маршрут подскажут в епархиальном управлении. Также можно воспользоваться картой на странице «Контакты».</p>
            <div class="cluster">
              <a class="btn btn--primary" href="#/kontakty">Контакты епархии</a>
              <a class="btn btn--ghost" href="#/raspisanie-bogosluzhenij">Расписание собора</a>
              <a class="btn btn--ghost" href="#/dukhovenstvo">Все храмы</a>
            </div>
            <div class="note">Сведения о приходе приведены по материалам действующего сайта епархии. Адрес, телефон и расписание богослужений уточняйте в епархиальном управлении.</div>
          </div>
        </div>
        <aside class="page-side">
          <div class="side-card side-card--bishop">
            <a href="#/${bishop.slug}"><img src="${bishop.photo}" alt="${bishop.title}" loading="lazy"></a>
            <p class="big"><a href="#/${bishop.slug}">${bishop.title}</a></p>
            <p class="muted small">Правящий архиерей Находкинской епархии</p>
          </div>
          <div class="side-card">
            <h3>Другие храмы</h3>
            <ul class="subnav__list">
              ${others.map((p) => `<li><a href="${p.href}">${p.title}</a></li>`).join('')}
            </ul>
          </div>
        </aside>
      </div>
    </section>`,
  };
};
