import { news, allTags } from '../data/news.js';
import { pageHead } from '../components/ui.js';
import { newsGrid, newsCountLabel } from '../components/news.js';
import { icon } from '../components/icons.js';
import { plural } from '../lib/format.js';

const PAGE_SIZE = 9;

function readParams() {
  const raw = location.hash.split('?')[1] || '';
  const params = new URLSearchParams(raw);
  return {
    q: params.get('q') || '',
    tag: params.get('tag') || '',
    page: Math.max(1, Number(params.get('page')) || 1),
  };
}

export default () => ({
  title: 'Архив новостей',
  description: 'Все новости Находкинской епархии: богослужения, архиерейские визиты, социальное служение, образование и жизнь приходов.',
  html: `${pageHead({
    title: 'Архив новостей',
    lead: 'Богослужения, архиерейские визиты, социальное служение, образование и жизнь приходов.',
    items: [{ title: 'Архив новостей' }],
  })}
  <section class="band">
    <div class="wrap">
      <div class="filters">
        <div class="filters__row">
          <div class="searchbox">
            ${icon('search')}
            <label class="sr-only" for="news-search">Поиск по новостям</label>
            <input id="news-search" type="search" placeholder="Поиск по новостям, например: литургия" autocomplete="off">
          </div>
          <label class="sr-only" for="news-tag">Тема новостей</label>
          <select class="filter-select" id="news-tag">
            <option value="">Все темы</option>
            ${allTags.map((t) => `<option value="${t}">${t}</option>`).join('')}
          </select>
        </div>
        <div class="filters__row filters__row--split">
          <span class="filters__count" id="news-count"></span>
          <span class="filters__count">Сначала новые</span>
        </div>
      </div>
      <h2 class="sr-only">Результаты поиска по новостям</h2>
      <div id="news-results" aria-live="polite"></div>
      <nav class="pager" id="news-pager" aria-label="Страницы архива"></nav>
    </div>
  </section>`,
  mount(view) {
    const state = readParams();
    const search = view.querySelector('#news-search');
    const tag = view.querySelector('#news-tag');
    const results = view.querySelector('#news-results');
    const pager = view.querySelector('#news-pager');
    const count = view.querySelector('#news-count');

    search.value = state.q;
    tag.value = state.tag;

    const filtered = () => {
      const q = state.q.toLowerCase().replace(/ё/g, 'е').trim();
      return news.filter((n) => {
        const text = `${n.title} ${n.excerpt} ${n.tags.join(' ')} ${n.body?.join(' ') || ''}`.toLowerCase().replace(/ё/g, 'е');
        return (!q || text.includes(q)) && (!state.tag || n.tags.includes(state.tag));
      });
    };

    const syncHash = () => {
      const params = new URLSearchParams();
      if (state.q) params.set('q', state.q);
      if (state.tag) params.set('tag', state.tag);
      if (state.page > 1) params.set('page', state.page);
      const qs = params.toString();
      history.replaceState(null, '', `#/arhiv${qs ? `?${qs}` : ''}`);
    };

    const render = () => {
      const list = filtered();
      const pages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
      state.page = Math.min(state.page, pages);
      const start = (state.page - 1) * PAGE_SIZE;
      const slice = list.slice(start, start + PAGE_SIZE);

      count.textContent = `${newsCountLabel(list.length)}${state.q || state.tag ? ' по запросу' : ''}`;

      results.innerHTML = slice.length
        ? newsGrid(slice)
        : `<div class="empty-state"><p>По вашему запросу ничего не найдено.</p><p><button type="button" class="btn btn--ghost btn--sm" data-reset>Сбросить фильтры</button></p></div>`;

      const pagesRange = [];
      for (let i = 1; i <= pages; i += 1) pagesRange.push(i);
      pager.innerHTML = pages > 1
        ? `<button type="button" class="btn btn--sm btn--ghost" data-page="${state.page - 1}" ${state.page === 1 ? 'disabled' : ''}>← Назад</button>
           <span class="pager__links">${pagesRange.map((p) => `<button type="button" class="btn btn--sm ${p === state.page ? 'btn--primary' : 'btn--ghost'}" data-page="${p}" ${p === state.page ? 'aria-current="page"' : ''}>${p}</button>`).join('')}</span>
           <button type="button" class="btn btn--sm btn--ghost" data-page="${state.page + 1}" ${state.page === pages ? 'disabled' : ''}>Вперёд →</button>`
        : '';

      syncHash();
    };

    let timer;
    search.addEventListener('input', () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        state.q = search.value.trim();
        state.page = 1;
        render();
      }, 160);
    });

    tag.addEventListener('change', () => {
      state.tag = tag.value;
      state.page = 1;
      render();
    });

    view.addEventListener('click', (e) => {
      const pageBtn = e.target.closest('[data-page]');
      if (pageBtn && !pageBtn.disabled) {
        state.page = Number(pageBtn.dataset.page);
        render();
        view.querySelector('#news-results')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
      if (e.target.closest('[data-reset]')) {
        state.q = '';
        state.tag = '';
        state.page = 1;
        search.value = '';
        tag.value = '';
        render();
      }
    });

    render();
  },
});
