/* ==========================================================================
   ИНТЕРАКТИВ: лайтбокс, копирование кода, плавная прокрутка
   ========================================================================== */

let started = false;
let lightbox;
let items = [];
let index = 0;
let lastFocus = null;

function ensureLightbox() {
  if (lightbox) return lightbox;
  lightbox = document.createElement('div');
  lightbox.className = 'lightbox';
  lightbox.setAttribute('role', 'dialog');
  lightbox.setAttribute('aria-modal', 'true');
  lightbox.setAttribute('aria-label', 'Просмотр изображения');
  lightbox.setAttribute('aria-hidden', 'true');
  lightbox.innerHTML = `
    <div class="lightbox__bar">
      <span class="lightbox__counter" aria-live="polite"></span>
      <button type="button" data-lb-close aria-label="Закрыть просмотр">✕</button>
    </div>
    <div class="lightbox__stage">
      <button type="button" data-lb-prev aria-label="Предыдущее изображение">‹</button>
      <img alt="">
      <button type="button" data-lb-next aria-label="Следующее изображение">›</button>
    </div>
    <div class="lightbox__caption"></div>`;
  document.body.append(lightbox);

  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) close();
  });
  lightbox.querySelector('[data-lb-close]').addEventListener('click', close);
  lightbox.querySelector('[data-lb-prev]').addEventListener('click', () => show(index - 1));
  lightbox.querySelector('[data-lb-next]').addEventListener('click', () => show(index + 1));
  return lightbox;
}

function update() {
  const item = items[index];
  if (!item) return;
  const img = lightbox.querySelector('img');
  img.src = item.src;
  img.alt = item.alt || item.caption || '';
  lightbox.querySelector('.lightbox__counter').textContent = `${index + 1} / ${items.length}`;
  lightbox.querySelector('.lightbox__caption').textContent = item.caption || '';
  const multiple = items.length > 1;
  lightbox.querySelector('[data-lb-prev]').style.visibility = multiple ? 'visible' : 'hidden';
  lightbox.querySelector('[data-lb-next]').style.visibility = multiple ? 'visible' : 'hidden';
}

function show(next) {
  index = (next + items.length) % items.length;
  update();
}

function open(list, start) {
  ensureLightbox();
  items = list;
  index = start;
  lastFocus = document.activeElement;
  update();
  lightbox.classList.add('is-open');
  lightbox.setAttribute('aria-hidden', 'false');
  document.body.classList.add('no-scroll');
  lightbox.querySelector('[data-lb-close]').focus();
}

function close() {
  if (!lightbox) return;
  lightbox.classList.remove('is-open');
  lightbox.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('no-scroll');
  if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus();
}

document.addEventListener('keydown', (e) => {
  if (!lightbox || !lightbox.classList.contains('is-open')) return;
  if (e.key === 'Escape') close();
  if (e.key === 'ArrowLeft') show(index - 1);
  if (e.key === 'ArrowRight') show(index + 1);
});

function handleLightbox(trigger) {
  const scope = trigger.closest('.gallery, .schedule-grid') || trigger.parentElement;
  const nodes = [...scope.querySelectorAll('[data-lightbox]')];
  const list = nodes.map((n) => {
    const img = n.querySelector('img');
    return {
      src: n.dataset.src,
      caption: n.dataset.caption || img?.alt || '',
      alt: img?.alt || '',
    };
  });
  open(list, Math.max(0, nodes.indexOf(trigger)));
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.append(area);
    area.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch { ok = false; }
    area.remove();
    return ok;
  }
}

function handleCopy(button) {
  const block = button.closest('.code-block');
  const code = block?.querySelector('code')?.textContent || '';
  const original = button.innerHTML;
  copyText(code).then((ok) => {
    button.innerHTML = ok ? '✓ Скопировано' : 'Не удалось';
    setTimeout(() => { button.innerHTML = original; }, 1800);
  });
}

export function initInteractions() {
  if (started) return;
  started = true;
  ensureLightbox();

  document.addEventListener('click', (e) => {
    const trigger = e.target.closest('[data-lightbox]');
    if (trigger) {
      e.preventDefault();
      handleLightbox(trigger);
      return;
    }

    const copy = e.target.closest('[data-copy]');
    if (copy) {
      e.preventDefault();
      handleCopy(copy);
      return;
    }

    const scroll = e.target.closest('[data-scroll]');
    if (scroll) {
      e.preventDefault();
      const target = document.querySelector(scroll.dataset.scroll);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        target.setAttribute('tabindex', '-1');
        target.focus({ preventScroll: true });
      }
    }
  });
}

export function initReveal(root = document) {
  const items = root.querySelectorAll('.reveal');
  if (!items.length || !('IntersectionObserver' in window)) {
    items.forEach((el) => el.classList.add('is-in'));
    return;
  }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-in');
        io.unobserve(entry.target);
      }
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
  items.forEach((el) => io.observe(el));
}
