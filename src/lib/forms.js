/* ==========================================================================
   Отправка форм
   --------------------------------------------------------------------------
   Формы работают без собственного сервера. Поддерживаются три способа,
   настраиваются в src/data/site.js → forms:

   1. endpoint  — свой обработчик (Cloudflare Worker, Google Apps Script и т.п.)
   2. accessKey — Web3Forms: ключ выдаётся на web3forms.com по e-mail
   3. email     — FormSubmit: письма приходят на указанный адрес
                  (первое письмо нужно один раз подтвердить)

   Если ничего не настроено, форма предложит отправить письмо обычной почтой.
   ========================================================================== */
import { site } from '../data/site.js';

const TIMEOUT = 20000;
const SUBJECT = `Сообщение с сайта «${site.shortName || site.name}»`;

export const formsConfig = () => site.forms || {};

export const formsConfigured = () => {
  const c = formsConfig();
  return Boolean(c.endpoint || c.accessKey || c.email);
};

const normalize = (payload) => {
  const data = { ...payload };
  delete data.company; // ловушка для спама
  return data;
};

export async function sendForm(payload) {
  const cfg = formsConfig();
  const data = normalize(payload);
  const subject = payload.subject || SUBJECT;

  let url;
  let body;

  if (cfg.endpoint) {
    url = cfg.endpoint;
    body = { ...data, subject };
  } else if (cfg.accessKey) {
    url = 'https://api.web3forms.com/submit';
    body = {
      access_key: cfg.accessKey,
      subject,
      from_name: site.name,
      ...data,
    };
  } else if (cfg.email) {
    url = `https://formsubmit.co/ajax/${encodeURIComponent(cfg.email)}`;
    body = {
      ...data,
      _subject: subject,
      _template: 'table',
      _captcha: 'false',
    };
  } else {
    return { ok: false, code: 'not-configured' };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT);

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(body),
      signal: controller.signal,
    });

    const json = await res.json().catch(() => ({}));

    if (!res.ok) {
      const detail = json.message || json.error || `HTTP ${res.status}`;
      return { ok: false, code: 'http', message: detail };
    }
    if (json.success === 'false' || json.success === false) {
      return { ok: false, code: 'rejected', message: json.message || '' };
    }
    return { ok: true, message: json.message || '' };
  } catch (error) {
    const aborted = error && error.name === 'AbortError';
    return {
      ok: false,
      code: aborted ? 'timeout' : 'network',
      message: aborted ? 'Сервер не ответил вовремя' : 'Нет связи с сервером',
    };
  } finally {
    clearTimeout(timer);
  }
}

/** Ссылка на письмо в обычной почте — резервный способ отправки. */
export function mailtoLink({ subject = SUBJECT, lines = [] } = {}) {
  const body = lines.filter(Boolean).join('\n');
  const to = formsConfig().email || site.email;
  return `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
