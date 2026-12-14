/* ==========================================================================
   Форма обратной связи на странице контактов
   ========================================================================== */
import { site } from '../data/site.js';
import { icon } from './icons.js';
import { sendForm, mailtoLink, formsConfigured } from '../lib/forms.js';

export const feedbackForm = () => `<form class="form form--wide" data-feedback novalidate>
  <div class="form__grid">
    <div class="field">
      <label for="fb-name">Ваше имя</label>
      <input id="fb-name" name="name" type="text" autocomplete="name" required>
    </div>
    <div class="field">
      <label for="fb-email">Электронная почта</label>
      <input id="fb-email" name="email" type="email" autocomplete="email" required>
      <p class="field__hint">Нужна только для ответа, на сайте не публикуется.</p>
    </div>
  </div>

  <div class="field">
    <label for="fb-topic">Тема обращения</label>
    <select id="fb-topic" name="topic">
      <option>Вопрос</option>
      <option>Благодарность</option>
      <option>Предложение о сотрудничестве</option>
      <option>Сообщить об ошибке на сайте</option>
      <option>Заказать экскурсию или беседу</option>
    </select>
  </div>

  <div class="field">
    <label for="fb-message">Сообщение</label>
    <textarea id="fb-message" name="message" rows="6" required></textarea>
  </div>

  <label class="check">
    <input id="fb-consent" name="consent" type="checkbox" required>
    <span>Согласен на обработку персональных данных для ответа на обращение.</span>
  </label>

  <div class="field" aria-hidden="true" style="position:absolute;left:-9999px">
    <label for="fb-company">Не заполняйте это поле</label>
    <input id="fb-company" name="company" type="text" tabindex="-1" autocomplete="off">
  </div>

  <p class="field__error" data-form-error hidden></p>

  <div class="cluster">
    <button class="btn btn--primary" type="submit">Отправить сообщение</button>
    <a class="btn btn--ghost" href="${site.emailHref}">Написать на почту</a>
  </div>

  <p class="form__status" data-form-status role="status" aria-live="polite"></p>
  ${formsConfigured() ? '' : `<p class="field__hint">Если форма не отправится, письмо можно послать на <a href="${site.emailHref}">${site.email}</a>.</p>`}
</form>`;

const FIELD_NAMES = ['name', 'email', 'message', 'consent', 'company'];

function readForm(form) {
  return {
    name: form.elements.name.value.trim(),
    email: form.elements.email.value.trim(),
    topic: form.elements.topic ? form.elements.topic.value : '',
    message: form.elements.message.value.trim(),
    consent: form.elements.consent.checked,
    company: form.elements.company.value,
  };
}

function validate(data) {
  const errors = [];
  if (data.name.length < 2) errors.push(['name', 'Укажите имя (не менее двух символов).']);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) errors.push(['email', 'Проверьте адрес электронной почты.']);
  if (data.message.length < 10) errors.push(['message', 'Сообщение слишком короткое — напишите чуть подробнее.']);
  if (!data.consent) errors.push(['consent', 'Нужно согласие на обработку персональных данных.']);
  return errors;
}

export function initForms(root = document) {
  root.querySelectorAll('form[data-feedback]').forEach((form) => {
    if (form.dataset.bound === 'true') return;
    form.dataset.bound = 'true';

    const status = form.querySelector('[data-form-status]');
    const errorBox = form.querySelector('[data-form-error]');
    const submit = form.querySelector('button[type="submit"]');

    const setError = (text) => {
      if (!errorBox) return;
      errorBox.textContent = text;
      errorBox.hidden = !text;
    };

    const setStatus = (html, ok = false) => {
      status.innerHTML = html;
      status.classList.toggle('form__status--ok', ok);
    };

    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      setError('');
      setStatus('');

      const data = readForm(form);
      if (data.company) return; // спам-бот

      for (const name of FIELD_NAMES) {
        const field = form.elements[name];
        if (field) field.removeAttribute('aria-invalid');
      }

      const errors = validate(data);
      if (errors.length) {
        for (const [name, message] of errors) form.elements[name]?.setAttribute('aria-invalid', 'true');
        setError(errors[0][1]);
        form.elements[errors[0][0]]?.focus();
        return;
      }

      submit.disabled = true;
      const label = submit.textContent;
      submit.textContent = 'Отправляем…';
      setStatus('Отправляем сообщение…');

      const result = await sendForm({
        name: data.name,
        email: data.email,
        message: data.message,
        topic: data.topic,
        _subject: data.topic ? `${data.topic} — ${site.shortName || site.name}` : undefined,
      });

      submit.disabled = false;
      submit.textContent = label;

      if (result.ok) {
        form.reset();
        setStatus(
          `Спасибо! Сообщение отправлено. Ответим на указанную почту. Если нужно срочно — позвоните по телефону <a href="tel:${site.phoneHref}">${site.phone}</a>.`,
          true,
        );
        return;
      }

      const mail = mailtoLink({
        subject: data.topic ? `${data.topic} — ${site.shortName || site.name}` : undefined,
        lines: [`Имя: ${data.name}`, `Почта: ${data.email}`, data.topic ? `Тема: ${data.topic}` : '', '', data.message],
      });

      setStatus(
        `Не удалось отправить сообщение автоматически${result.message ? ` (${result.message})` : ''}. ` +
          `Напишите нам на <a href="${site.emailHref}">${site.email}</a> или <a href="${mail}">откройте готовое письмо</a>.`,
      );
    });
  });
}
