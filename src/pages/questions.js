import { site } from '../data/site.js';
import { faq } from '../data/faq.js';
import { pageHead, innerLayout, subnav, sideBishop } from '../components/ui.js';
import { icon } from '../components/icons.js';
import { sendForm, mailtoLink } from '../lib/forms.js';

export default () => ({
  title: 'Вопрос священнику',
  description: 'Задать вопрос священнику Находкинской епархии и прочитать ответы на уже опубликованные вопросы о вере и церковной жизни.',
  html: `${pageHead({
    title: 'Вопрос священнику',
    lead: 'Задайте вопрос о вере, церковной жизни и подготовке к таинствам. Ответы публикуются после модерации.',
    items: [{ title: 'Вопрос священнику' }],
  })}
  ${innerLayout(`
    <div class="prose">
      <p>На этой странице можно задать вопрос священнику. Вопросы о вере, молитве, таинствах и церковном укладе помогают разобраться в том, что бывает непонятно с первого взгляда. Если вопрос касается личной ситуации, лучше поговорить со священником лично.</p>

      <div class="callout">
        <span class="callout__icon">${icon('mail')}</span>
        <div>
          <p class="callout__title">Куда приходит вопрос</p>
          <p>Сообщение уходит в информационный отдел епархии: <a href="${site.emailHref}">${site.email}</a>. Ответ на вопрос и сам вопрос после модерации могут быть опубликованы на этой странице.</p>
        </div>
      </div>

      <h2>Задать вопрос</h2>
      <form class="form" id="ask-form" novalidate>
        <div class="field">
          <label for="ask-name">Ваше имя</label>
          <input id="ask-name" name="name" type="text" autocomplete="name" required aria-describedby="ask-name-hint">
          <p class="field__hint" id="ask-name-hint">Как к вам обращаться в ответе.</p>
        </div>
        <div class="field">
          <label for="ask-email">Электронная почта для ответа</label>
          <input id="ask-email" name="email" type="email" autocomplete="email" required aria-describedby="ask-email-hint">
          <p class="field__hint" id="ask-email-hint">Адрес не публикуется на сайте.</p>
        </div>
        <div class="field">
          <label for="ask-question">Вопрос</label>
          <textarea id="ask-question" name="question" rows="6" required aria-describedby="ask-question-hint"></textarea>
          <p class="field__hint" id="ask-question-hint">Опишите ситуацию кратко и по существу. Пожалуйста, не указывайте чужие персональные данные.</p>
        </div>
        <label class="check">
          <input id="ask-consent" name="consent" type="checkbox" required>
          <span>Согласен на обработку персональных данных и публикацию вопроса без указания адреса электронной почты.</span>
        </label>
        <div class="field" aria-hidden="true" style="position:absolute;left:-9999px">
          <label for="ask-company">Не заполняйте это поле</label>
          <input id="ask-company" name="company" type="text" tabindex="-1" autocomplete="off">
        </div>
        <p class="field__error" id="ask-error" hidden></p>
        <div class="cluster">
          <button class="btn btn--primary" type="submit">Отправить вопрос</button>
          <a class="btn btn--ghost" href="${site.emailHref}">Написать на почту</a>
        </div>
        <div class="form__status" id="ask-status" role="status" aria-live="polite"></div>
      </form>

      <h2>Опубликованные вопросы</h2>
      <div class="accordion">
        ${faq.map((f, i) => `<details${i === 0 ? ' open' : ''}>
          <summary>${f.question}</summary>
          <div class="accordion__body">
            <p class="muted small">Спрашивает: ${f.author}</p>
            <p>${f.answer}</p>
          </div>
        </details>`).join('')}
      </div>

      <p class="note">Опубликованные ответы носят общий характер и не заменяют личную беседу со священником. Если ситуация требует исповеди или духовного совета, обратитесь в храм.</p>
    </div>
  `, 'questions', {
    sidebar: `<aside class="page-side">
      ${subnav('questions')}
      <div class="side-card">
        <h3>Нужен личный разговор?</h3>
        <p>После богослужения можно обратиться к священнику собора. В канцелярии подскажут, когда удобнее прийти.</p>
        <p><a href="tel:${site.phoneHref}">${site.phone}</a></p>
        <p><a href="${site.emailHref}">${site.email}</a></p>
      </div>
      ${sideBishop()}
    </aside>`,
  })}`,
  mount(view) {
    const form = view.querySelector('#ask-form');
    const status = view.querySelector('#ask-status');
    const error = view.querySelector('#ask-error');
    const fields = {
      name: view.querySelector('#ask-name'),
      email: view.querySelector('#ask-email'),
      question: view.querySelector('#ask-question'),
      consent: view.querySelector('#ask-consent'),
      company: view.querySelector('#ask-company'),
    };

    const setError = (message) => {
      error.textContent = message;
      error.hidden = !message;
    };

    const mark = (field, valid) => {
      field.setAttribute('aria-invalid', valid ? 'false' : 'true');
    };

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      setError('');
      status.classList.remove('form__status--ok');
      status.textContent = '';

      if (fields.company.value) return;

      const name = fields.name.value.trim();
      const email = fields.email.value.trim();
      const question = fields.question.value.trim();
      const consent = fields.consent.checked;

      const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
      mark(fields.name, name.length >= 2);
      mark(fields.email, emailOk);
      mark(fields.question, question.length >= 10);
      mark(fields.consent, consent);

      if (name.length < 2) {
        setError('Пожалуйста, укажите имя (не менее двух символов).');
        fields.name.focus();
        return;
      }
      if (!emailOk) {
        setError('Проверьте адрес электронной почты.');
        fields.email.focus();
        return;
      }
      if (question.length < 10) {
        setError('Вопрос слишком короткий — опишите его подробнее.');
        fields.question.focus();
        return;
      }
      if (!consent) {
        setError('Нужно согласие на обработку персональных данных.');
        fields.consent.focus();
        return;
      }

      const button = form.querySelector('button[type="submit"]');
      const label = button.textContent;
      button.disabled = true;
      button.textContent = 'Отправляем…';
      status.textContent = 'Отправляем вопрос…';

      const result = await sendForm({
        name,
        email,
        question,
        _subject: `Вопрос священнику от ${name}`,
      });

      button.disabled = false;
      button.textContent = label;

      if (result.ok) {
        form.reset();
        status.innerHTML =
          'Спасибо! Вопрос отправлен. Ответ придёт на указанную почту; наиболее частые вопросы мы публикуем на этой странице.';
        status.classList.add('form__status--ok');
        return;
      }

      const mail = mailtoLink({
        subject: `Вопрос священнику от ${name}`,
        lines: [`Имя: ${name}`, `Почта для ответа: ${email}`, '', 'Вопрос:', question],
      });

      status.innerHTML =
        `Не удалось отправить вопрос автоматически${result.message ? ` (${result.message})` : ''}. ` +
        `Напишите на <a href="${site.emailHref}">${site.email}</a> или <a href="${mail}">откройте готовое письмо</a>.`;
    });
  },
});
