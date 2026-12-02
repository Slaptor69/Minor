import { media, quizzes, sections } from './config.js';
import { achievements, resetProgress, save, state, stats } from './storage.js';
import { openWord, renderDictionary, words } from './dictionary.js';
import { renderQuiz } from './quiz.js';
import { renderListening } from './audio.js';
import { paragraphs, highlights } from './reading.js';
import { drawTrack } from './track.js';
import { announce, badge, escape, icon, setImage } from './ui.js';

const main = document.querySelector('#main');
const navigation = document.querySelector('#navigation');
const dialog = document.querySelector('#dialog');
const dialogBody = document.querySelector('#dialog-body');
const themeButton = document.querySelector('#theme');
let disposeView;

navigation.innerHTML = Object.entries(sections).map(([id, section]) => `<a href="#${id}" data-section="${id}">${icon(section.icon)}<span>${section.title}</span></a>`).join('');
document.querySelector('#settings').innerHTML = icon('settings');
document.querySelector('#close-dialog').innerHTML = icon('close');

function applyPreferences() {
  const light = state.theme === 'light';
  document.documentElement.dataset.theme = state.theme;
  document.documentElement.dataset.motion = state.motion ? 'on' : 'off';
  document.documentElement.dataset.memes = state.memes ? 'on' : 'off';
  document.querySelector('meta[name="theme-color"]').content = light ? '#f5ebdd' : '#0b1120';
  themeButton.innerHTML = icon(light ? 'moon' : 'sun');
  themeButton.setAttribute('aria-label', light ? 'Включить тёмную тему' : 'Включить светлую тему');
}

function updateStats() {
  const { percent, tests, points } = stats();
  document.querySelector('#side-percent').textContent = `${percent}%`;
  document.querySelector('#side-progress').value = percent;
  document.querySelector('#side-tests').textContent = `Завершено тестов: ${tests.length} из 5`;
  document.querySelector('#top-points').innerHTML = `${icon('bolt', 18)} <strong>${points}</strong><span>баллов</span>`;
}

function heading(kicker, title, description) {
  return `<div class="page-heading"><p class="eyebrow">${kicker}</p><h1>${title}</h1><p>${description}</p></div>`;
}

function home() {
  const { percent } = stats();
  main.innerHTML = `<section class="hero">
    <div class="hero-art" aria-hidden="true"><canvas width="840" height="585"></canvas></div>
    <div class="hero-copy">
      <p class="hero-level"><span>B2</span> Русский как иностранный</p>
      <h1>Спорт в жизни<br>человека</h1>
      <p class="hero-subtitle">Изучай русский язык через спорт</p>
      <p class="hero-description">Сила, выносливость и здоровье. Читай, слушай живую речь и закрепляй новые знания на практике.</p>
      <a class="button primary hero-button" href="#${state.lastRoute || 'reading'}">${icon('play', 21)} ${state.lastRoute ? 'Продолжить обучение' : 'Начать обучение'}</a>
    </div>
  </section>
  <a class="course-progress panel" href="#progress">
    <span class="section-icon blue">${icon('chart', 22)}</span>
    <span class="course-progress-text"><strong>Прогресс урока</strong><small>Чтение, словарь и пять тестов</small></span>
    <progress max="100" value="${percent}" aria-label="Прогресс урока"></progress>
    <strong class="progress-number">${percent}%</strong>
  </a>
  <section class="modules">
    <div class="section-heading"><h2>Разделы урока</h2></div>
    <div class="module-grid">${['reading', 'dictionary', 'listening', 'practice'].map(id => {
      const { title, icon: name, color, detail } = sections[id];
      return `<a class="panel module" href="#${id}">
        <div class="spread">${badge(name, color)}<span class="module-link-icon">${icon('chevron', 17)}</span></div>
        <h3>${title}</h3><p>${detail}</p>
      </a>`;
    }).join('')}</div>
  </section>
  <section class="panel goals">
    <h2>Учебные цели</h2>
    <ul>${['Расширить словарный запас', 'Развить навыки чтения', 'Понимать русскую речь на слух', 'Закрепить падежи и виды глаголов', 'Познакомиться со спортивной культурой России'].map(goal => `<li>${icon('check', 17)} ${goal}</li>`).join('')}</ul>
  </section>`;
  const art = main.querySelector('.hero-art');
  drawTrack(art.querySelector('canvas'));
  setImage(art, media.sports.hero);
}

function showDialog(content) {
  dialogBody.onclick = null;
  dialogBody.innerHTML = content;
  dialog.showModal();
  return dialogBody;
}

function reading() {
  main.innerHTML = `${heading('Чтение · B2', 'Спорт в жизни человека: сила, выносливость и здоровье', 'Нажимай на выделенные слова, чтобы открыть перевод, определение и пример.')}
    <article class="panel reading-panel">
      <div class="spread reading-tools"><span>${icon('book', 19)} Учебный текст</span>
        <div class="inline-actions" role="group" aria-label="Размер текста">
          <button type="button" class="icon-button" data-font="-1" aria-label="Уменьшить текст">А−</button>
          <button type="button" class="icon-button" data-font="1" aria-label="Увеличить текст">А+</button>
        </div>
      </div>
      <div class="reading-text"></div>
      <div class="inline-actions reading-actions">
        <button type="button" class="button primary" id="reading-done">${icon('check')} Завершить чтение</button>
        <a class="button secondary" href="#quiz/reading">Перейти к тесту</a>
      </div>
    </article>`;
  const body = main.querySelector('.reading-text');
  const pattern = new RegExp(`(${Object.keys(highlights).join('|')})`, 'g');
  paragraphs.forEach((text, index) => {
    const paragraph = document.createElement('p');
    paragraph.innerHTML = text.split(pattern).map(part => Object.hasOwn(highlights, part)
      ? `<button type="button" class="highlight" data-word="${highlights[part]}">${escape(part)}</button>` : escape(part)).join('');
    body.append(paragraph);
    if (!media.sports.reading[index + 1]) return;
    const figure = document.createElement('figure');
    setImage(figure, media.sports.reading[index + 1]);
    body.append(figure);
  });
  const controls = [...main.querySelectorAll('[data-font]')];
  const sizes = [1, 1.12, 1.24, 1.36, 1.48];
  function textSize() {
    body.style.setProperty('--reading-size', `${sizes[state.fontSize]}rem`);
    controls[0].disabled = state.fontSize === 0;
    controls[1].disabled = state.fontSize === sizes.length - 1;
  }
  controls.forEach(button => {
    button.onclick = () => {
      state.fontSize += Number(button.dataset.font);
      save();
      textSize();
    };
  });
  textSize();
  body.onclick = event => {
    const id = Number(event.target.closest('[data-word]')?.dataset.word);
    if (!id) return;
    openWord(dialogBody, id, updateStats);
    dialog.showModal();
  };
  main.querySelector('#reading-done').onclick = () => {
    state.readingDone = true;
    save();
    announce('Чтение завершено.');
    location.hash = 'quiz/reading';
  };
}

function dictionary() {
  main.innerHTML = `${heading('Лексика · B2', 'Словарь', 'Вспомни значение слова, затем переверни карточку. Сохраняй полезную лексику и отмечай изученные слова.')}<div id="dictionary-content"></div>`;
  renderDictionary(main.querySelector('#dictionary-content'), updateStats, showDialog);
}

function listening() {
  main.innerHTML = `${heading('Аудирование · B2', 'Спорт в диалогах', 'Потренируй понимание русской речи на слух.')}<div id="listening"></div>`;
  disposeView = renderListening(main.querySelector('#listening'));
}

const tips = {
  vocabulary: 'Обрати внимание на окружение слова. Например, «переносить нагрузку» означает выдерживать физическое усилие.',
  'grammar-cases': 'Задай вопрос от главного слова. «Увлекаться чем?» требует творительного падежа, а «готовиться к чему?» — дательного.',
  'grammar-verbs': 'Несовершенный вид описывает процесс или повторение, например «плавал по утрам». Совершенный вид передаёт завершённое действие, например «проплыл дистанцию».'
};

function practice() {
  main.innerHTML = `${heading('Практика · B2', 'Упражнения', 'Закрепи спортивную лексику, падежи и виды глаголов. В каждом блоке пять вопросов.')}
    <div class="practice-grid">${Object.entries(quizzes).filter(([, quiz]) => quiz.section === 'practice').map(([id, quiz]) => `<article class="panel practice-card">
      ${badge(quiz.icon, quiz.color)}<h2>${quiz.title}</h2><p>${quiz.detail}</p>
      <details><summary>Подсказка перед тестом</summary><p>${tips[id]}</p></details>
      <a class="button primary" href="#quiz/${id}">${state.results[id] ? 'Открыть результат' : state.runs[id]?.entries.length ? 'Продолжить' : 'Открыть упражнения'}</a>
    </article>`).join('')}</div>`;
}

function celebrate() {
  if (!state.motion || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const layer = document.createElement('div');
  layer.className = 'confetti';
  layer.setAttribute('aria-hidden', 'true');
  const colors = ['#77abff', '#64e2c3', '#ffcf7e', '#e7a5ff'];
  for (let i = 0; i < 48; i++) {
    const piece = document.createElement('i');
    piece.style.setProperty('--left', `${Math.random() * 100}%`);
    piece.style.setProperty('--delay', `${Math.random() * .55}s`);
    piece.style.setProperty('--turn', `${Math.random() * 860 - 430}deg`);
    piece.style.setProperty('--color', colors[i % colors.length]);
    layer.append(piece);
  }
  document.body.append(layer);
  window.setTimeout(() => layer.remove(), 3200);
}

function progress() {
  const { points, solved, percent, tests, accuracy, firstCount } = stats();
  const completed = [
    ...(state.readingDone ? ['Чтение'] : []),
    ...(state.studied.length === words.length ? ['Словарь'] : []),
    ...(tests.includes('listening') ? ['Аудирование'] : []),
    ...(Object.keys(quizzes).filter(id => quizzes[id].section === 'practice').every(id => tests.includes(id)) ? ['Упражнения'] : [])
  ];
  main.innerHTML = `${heading('Статистика · B2', 'Мой прогресс', 'Твои результаты, сохранённые слова и достижения.')}
    <section class="panel overall">
      <div class="spread"><h2>Прогресс курса</h2><strong>${percent}%</strong></div>
      <progress value="${percent}" max="100" aria-label="Прогресс курса"></progress>
      <p>Пройди чтение, изучи все слова и заверши 25 вопросов. После правильного ответа или просмотра решения вопрос считается завершённым.</p>
    </section>
    <div class="metrics">
      ${[['bolt', 'blue', `${points} / 250`, 'Баллы'], ['check', 'teal', `${solved} / 25`, 'Решено правильно'], ['target', 'violet', firstCount ? `${accuracy}%` : '—', 'Верно с первой попытки'], ['cards', 'amber', `${state.studied.length} / 30`, 'Изучено слов'], ['flame', 'amber', state.streak, `Серия · рекорд ${state.bestStreak}`]].map(([name, color, value, label]) => `<div class="panel metric">${badge(name, color)}<strong>${value}</strong><span>${label}</span></div>`).join('')}
    </div>
    <div class="progress-grid">
      <section class="panel report"><h2>Результаты тестов</h2>
        <ul class="report-list">${Object.entries(quizzes).map(([id, quiz]) => {
          const result = state.results[id];
          return `<li><a href="#quiz/${id}">${icon(quiz.icon, 18)} ${quiz.title}</a><span>${result ? `${result.score} из 5 · лучший ${result.best}` : state.runs[id]?.entries.length ? 'В процессе' : 'Не начат'}</span></li>`;
        }).join('')}</ul>
        <h3>Завершённые разделы</h3>
        <p>${completed.length ? completed.join(' · ') : 'Здесь появятся пройденные разделы.'}</p>
      </section>
      <section class="panel report"><h2>Достижения</h2>
        <ul class="achievements">${achievements().map(item => `<li class="${item.unlocked ? 'unlocked' : ''}">${badge(item.icon, item.unlocked ? 'amber' : 'neutral')}
        <div><strong>${item.title}</strong><small>${item.detail}</small></div><span class="sr-only">${item.unlocked ? 'Получено' : 'Ещё не получено'}</span>${item.unlocked ? icon('check', 18) : ''}</li>`).join('')}</ul>
      </section>
    </div>
    <section class="panel report saved-words"><h2>Сохранённые слова</h2>
      ${state.saved.length ? `<div class="word-chips">${words.filter(word => state.saved.includes(word.id)).map(word => `<button type="button" data-word="${word.id}">${word.term}</button>`).join('')}</div>` : '<p>Добавь нужные слова в личный словарь, чтобы вернуться к ним здесь.</p>'}
      <a class="button secondary" href="#dictionary">Открыть словарь</a>
    </section>
    <button class="button danger" type="button" id="reset">Сбросить прогресс</button>`;
  main.querySelector('.saved-words').onclick = event => {
    const id = Number(event.target.closest('[data-word]')?.dataset.word);
    if (!id) return;
    openWord(dialogBody, id, updateStats);
    dialog.addEventListener('close', () => {
      if (location.hash === '#progress') {
        render();
        (main.querySelector(`[data-word="${id}"]`) || main.querySelector('.saved-words a')).focus();
      }
    }, { once: true });
    dialog.showModal();
  };
  main.querySelector('#reset').onclick = () => {
    showDialog('<h2 id="dialog-title">Сбросить прогресс?</h2><p>Баллы, результаты тестов, изученные и сохранённые слова будут удалены из этого браузера.</p><div class="inline-actions"><form method="dialog"><button class="button secondary" autofocus>Отмена</button></form><button class="button danger" id="confirm-reset">Сбросить</button></div>');
    dialogBody.querySelector('#confirm-reset').onclick = () => {
      resetProgress();
      dialog.close();
      render();
      main.focus();
      announce('Прогресс сброшен.');
    };
  };
}

function quiz(id) {
  const meta = quizzes[id];
  main.innerHTML = `<a class="back-link" href="#${meta.section}">${sections[meta.section].title}</a>
    ${heading('Тест · 5 вопросов', meta.title, meta.detail)}<div id="quiz"></div>`;
  renderQuiz(main.querySelector('#quiz'), id, updateStats, celebrate);
}

function render(focus = false) {
  const route = location.hash.slice(1);
  if (route === 'main') {
    main.focus();
    return;
  }
  const [page, id] = route.split('/');
  const views = { home, reading, dictionary, listening, practice, progress };
  const isQuiz = page === 'quiz' && Object.hasOwn(quizzes, id);
  const section = isQuiz ? quizzes[id].section : Object.hasOwn(views, page) ? page : 'home';
  disposeView?.();
  disposeView = undefined;
  if (dialog.open) dialog.close();
  navigation.querySelectorAll('a').forEach(link => {
    if (link.dataset.section === section) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  document.querySelector('#current-page').textContent = sections[section].title;
  document.title = `${isQuiz ? quizzes[id].title : sections[section].title} · Спорт без границ`;
  if (!['home', 'progress'].includes(section)) {
    state.lastRoute = isQuiz ? `quiz/${id}` : section;
    save();
  }
  if (isQuiz) quiz(id); else views[section]();
  if (!isQuiz && media.sports.headings[section]) {
    const photo = document.createElement('div');
    photo.className = 'page-photo';
    photo.dataset.photo = section;
    photo.setAttribute('aria-hidden', 'true');
    main.querySelector('.page-heading').append(photo);
    setImage(photo, media.sports.headings[section]);
  }
  if (focus) {
    window.scrollTo(0, 0);
    main.focus({ preventScroll: true });
  }
  updateStats();
}

themeButton.onclick = () => {
  state.theme = state.theme === 'dark' ? 'light' : 'dark';
  save();
  applyPreferences();
};

document.querySelector('#settings').onclick = () => {
  showDialog(`<h2 id="dialog-title">Настройки</h2>
    <label class="setting"><span><strong>Фотореакции в тестах</strong><small>Показывать фотографии рядом с результатом</small></span><input type="checkbox" data-setting="memes" ${state.memes ? 'checked' : ''}></label>
    <label class="setting"><span><strong>Анимации</strong><small>Переходы, реакции и конфетти</small></span><input type="checkbox" data-setting="motion" ${state.motion ? 'checked' : ''}></label>`);
  dialogBody.querySelectorAll('input').forEach(input => {
    input.onchange = () => {
      state[input.dataset.setting] = input.checked;
      save();
      applyPreferences();
    };
  });
};

document.querySelector('.skip-link').addEventListener('click', event => {
  event.preventDefault();
  main.focus();
});
window.addEventListener('hashchange', () => render(true));
applyPreferences();
render();
