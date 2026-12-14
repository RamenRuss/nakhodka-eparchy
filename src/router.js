import home from './pages/home.js';
import archive from './pages/news.js';
import article from './pages/article.js';
import section from './pages/section.js';
import bishopPage from './pages/bishop.js';
import parish from './pages/parish.js';
import sitemap from './pages/sitemap.js';
import notFound from './pages/notFound.js';
import { setActive } from './components/layout.js';
import { initReveal } from './components/interactions.js';
import { initForms } from './components/forms.js';
import { bishop, site } from './data/site.js';

/* ==========================================================================
   МАРШРУТИЗАТОР
   --------------------------------------------------------------------------
   Адреса строятся на хэше: #/slug, #/novost/:slug, #/khram/:slug.
   Такой вариант работает на любом статическом хостинге без настройки сервера.
   ========================================================================== */

function parseRoute() {
  const raw = location.hash.replace(/^#\/?/, '');
  const [pathPart, query = ''] = raw.split('?');
  const path = pathPart.replace(/\/+$/, '');
  const parts = path
    .split('/')
    .filter(Boolean)
    .map((s) => {
      try {
        return decodeURIComponent(s);
      } catch {
        return s;
      }
    });
  return { parts, query: new URLSearchParams(query) };
}

function resolve() {
  const { parts } = parseRoute();
  if (!parts.length) return home();

  const [head, ...rest] = parts;

  if (head === 'novost') return rest[0] ? article(rest[0]) : notFound();
  if (head === 'khram') return rest[0] ? parish(rest[0]) : notFound();
  if (head === bishop.slug) return bishopPage();
  if (head === 'karta-sajta') return sitemap();
  if (head === 'arhiv') return archive();

  return section(head);
}

/* --- SEO ------------------------------------------------------------------ */

const ensureMeta = (key, value, attr = 'name') => {
  if (!value) return;
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.append(el);
  }
  el.setAttribute('content', value);
};

const ensureLink = (rel, href) => {
  let el = document.head.querySelector(`link[rel="${rel}"]`);
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', rel);
    document.head.append(el);
  }
  el.setAttribute('href', href);
};

const absolute = (url) => {
  if (!url) return '';
  try {
    return new URL(url, `${location.origin}${location.pathname}`).href;
  } catch {
    return url;
  }
};

function applyMeta(page, url) {
  const title = page.title ? `${page.title} — ${site.name}` : site.name;
  document.title = title;

  const description = (page.description || site.description).slice(0, 300);
  const image = absolute(page.image || 'images/cathedral.jpg');

  ensureMeta('description', description);
  ensureMeta('robots', page.noindex ? 'noindex, nofollow' : 'index, follow');
  ensureLink('canonical', url);

  ensureMeta('og:site_name', site.name, 'property');
  ensureMeta('og:title', title, 'property');
  ensureMeta('og:description', description, 'property');
  ensureMeta('og:type', page.type === 'article' ? 'article' : 'website', 'property');
  ensureMeta('og:url', url, 'property');
  ensureMeta('og:image', image, 'property');
  ensureMeta('og:locale', 'ru_RU', 'property');

  ensureMeta('twitter:card', 'summary_large_image');
  ensureMeta('twitter:title', title);
  ensureMeta('twitter:description', description);
  ensureMeta('twitter:image', image);

  if (page.type === 'article' && page.published) {
    ensureMeta('article:published_time', page.published, 'property');
  }
}

function buildSchema(page, url) {
  const base = {
    '@context': 'https://schema.org',
    inLanguage: 'ru',
    url,
  };

  if (page.type === 'article') {
    return {
      ...base,
      '@type': 'NewsArticle',
      headline: page.title,
      description: page.description,
      image: [absolute(page.image || 'images/cathedral.jpg')],
      datePublished: page.published,
      dateModified: page.published,
      author: { '@type': 'Person', name: page.author || 'Пресс-служба Находкинской епархии' },
      publisher: {
        '@type': 'Organization',
        name: site.fullName,
        url: `${location.origin}${location.pathname}`,
      },
      mainEntityOfPage: url,
    };
  }

  if (page.type === 'parish') {
    return {
      ...base,
      '@type': 'Church',
      name: page.title,
      description: page.description,
      image: absolute(page.image),
      address: { '@type': 'PostalAddress', addressCountry: 'RU', addressLocality: page.title },
      parentOrganization: { '@type': 'Organization', name: site.fullName },
    };
  }

  if (page.type === 'home') {
    return {
      ...base,
      '@type': 'WebSite',
      name: site.fullName,
      alternateName: site.name,
      description: site.description,
      publisher: {
        '@type': 'Organization',
        name: site.fullName,
        url: `${location.origin}${location.pathname}`,
        email: site.email,
        telephone: site.phone,
        address: {
          '@type': 'PostalAddress',
          postalCode: '692900',
          addressCountry: 'RU',
          addressLocality: 'Находка',
          streetAddress: 'Находкинский проспект, 33',
        },
      },
    };
  }

  return {
    ...base,
    '@type': 'WebPage',
    name: page.title || site.name,
    description: page.description || site.description,
    isPartOf: {
      '@type': 'WebSite',
      name: site.name,
      url: `${location.origin}${location.pathname}`,
    },
  };
}

function applySchema(page, url) {
  document.getElementById('page-schema')?.remove();
  if (page.noindex) return;
  const script = document.createElement('script');
  script.type = 'application/ld+json';
  script.id = 'page-schema';
  script.textContent = JSON.stringify(buildSchema(page, url));
  document.head.append(script);
}

/* --- Запуск --------------------------------------------------------------- */

export function startRouter(view) {
  let first = true;

  const render = () => {
    const { parts } = parseRoute();
    const key = parts[0] || '';
    const page = resolve();

    view.innerHTML = page.html;
    page.mount?.(view);
    initForms(view);
    initReveal(view);

    const url = `${location.origin}${location.pathname}${location.hash || ''}`;
    applyMeta(page, url);
    applySchema(page, url);
    setActive(key);

    window.scrollTo(0, 0);
    if (!first) view.focus({ preventScroll: true });
    first = false;
  };

  addEventListener('hashchange', render);
  render();
}
