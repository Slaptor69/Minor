import { addPersonalWord, getPersonalWords, state, toggleWord } from './storage.js';
import { escape, icon, announce } from './ui.js';

// Порядок соответствует идентификаторам подсказок в тексте.
export const words = [
  ['Выносливость', 'endurance', 'существительное', 'Способность долго переносить нагрузку и сохранять работоспособность.', 'Длительные пробежки развивают выносливость.'],
  ['Физическая нагрузка', 'physical exertion', 'словосочетание', 'Усилие, которого требует от организма физическая работа.', 'Тренер постепенно увеличивал физическую нагрузку.'],
  ['Силовая тренировка', 'strength training', 'словосочетание', 'Занятие, на котором мышцы работают с сопротивлением для развития силы.', 'После силовой тренировки я записываю результаты.'],
  ['Восстановление', 'recovery', 'существительное', 'Возвращение организма к привычному состоянию после нагрузки.', 'Хороший сон способствует восстановлению после тренировки.'],
  ['Дисциплина', 'discipline', 'существительное', 'Привычка соблюдать правила, режим или намеченный план.', 'Дисциплина помогла ей регулярно тренироваться.'],
  ['Сила воли', 'willpower', 'словосочетание', 'Способность придерживаться решения, несмотря на трудности.', 'Чтобы выйти на пробежку в дождь, нужна сила воли.'],
  ['Взаимодействовать', 'to interact', 'глагол, несов. вид', 'Действовать вместе с другими людьми, согласуя свои действия.', 'На площадке важно взаимодействовать с партнёрами.'],
  ['Совершенствовать', 'to improve', 'глагол, несов. вид', 'Делать что-либо лучше, точнее или эффективнее.', 'Пловчиха совершенствует технику поворота.'],
  ['Преодолевать', 'to overcome', 'глагол, несов. вид', 'Справляться с препятствием или успешно проходить трудный участок.', 'На длинной дистанции нужно преодолевать усталость.'],
  ['Самочувствие', 'well-being', 'существительное', 'То, как человек ощущает своё физическое или душевное состояние.', 'Я выбираю нагрузку с учётом самочувствия.'],
  ['Единоборства', 'martial arts', 'существительное, мн. ч.', 'Виды спорта, в которых два соперника ведут поединок по правилам.', 'В секции единоборств подростки занимаются дзюдо.'],
  ['Соревнование', 'competition', 'существительное', 'Состязание, на котором участники сравнивают свои результаты.', 'Весной команда выступит на городском соревновании.'],
  ['Увлечение', 'hobby', 'существительное', 'Занятие, которому человек посвящает свободное время с интересом.', 'Со временем плавание стало её любимым увлечением.'],
  ['Достижение', 'achievement', 'существительное', 'Успешный результат или процесс, в ходе которого человек получает такой результат.', 'Для новичка пять километров без остановки — большое достижение.'],
  ['Физическая подготовка', 'physical conditioning', 'словосочетание', 'Развитие силы, выносливости и других физических качеств.', 'Зимой команда уделяет больше времени физической подготовке.'],
  ['Тренажёрный зал', 'gym', 'словосочетание', 'Помещение с оборудованием для физических упражнений.', 'В нашем тренажёрном зале есть беговые дорожки.'],
  ['Физическая активность', 'physical activity', 'словосочетание', 'Движение тела, которое требует работы мышц и расхода энергии.', 'Прогулка до работы тоже считается физической активностью.'],
  ['Укреплять', 'to strengthen', 'глагол, несов. вид', 'Делать более сильным или устойчивым.', 'Эти упражнения помогают укреплять мышцы спины.'],
  ['Справляться', 'to cope', 'глагол, несов. вид', 'Успешно действовать в трудной ситуации или выполнять сложную задачу.', 'Прогулки помогают мне справляться со стрессом.'],
  ['Стремиться', 'to strive', 'глагол, несов. вид', 'Прилагать усилия, чтобы достичь желаемого.', 'Спортсмен стремится к новому личному рекорду.'],
  ['Ответственность', 'responsibility', 'существительное', 'Обязанность отвечать за свои действия и их последствия.', 'Капитан несёт ответственность за решения команды на поле.'],
  ['Усилие', 'effort', 'существительное', 'Применение физической силы или напряжение ради результата.', 'Последний подъём потребовал немалых усилий.'],
  ['Техника безопасности', 'safety procedures', 'словосочетание', 'Правила, соблюдение которых помогает избежать травм и других опасностей.', 'Перед занятием тренер объяснил технику безопасности.'],
  ['Образ жизни', 'lifestyle', 'словосочетание', 'Совокупность повседневных привычек и занятий человека.', 'Поездки на велосипеде стали частью её образа жизни.'],
  ['Любительский', 'amateur', 'прилагательное', 'Относящийся к занятию, которое человек выбирает для себя и которым не занимается профессионально.', 'Мы записались на любительский турнир по волейболу.'],
  ['Постепенно', 'gradually', 'наречие', 'Медленно, небольшими шагами или поэтапно.', 'После перерыва он постепенно вернулся к прежнему темпу.'],
  ['Поддерживать', 'to maintain', 'глагол, несов. вид', 'Помогать сохранять состояние или уровень чего-либо.', 'Регулярные прогулки помогают поддерживать хорошую форму.'],
  ['Неудача', 'failure', 'существительное', 'Случай, когда достичь ожидаемого результата не удалось.', 'После неудачи бегун изменил свой план подготовки.'],
  ['Поставленная цель', 'set goal', 'словосочетание', 'Результат, которого человек решил достичь.', 'Она достигла поставленной цели и впервые пробежала полумарафон.'],
  ['Грамотный подход', 'informed approach', 'словосочетание', 'Способ действий, основанный на знаниях и учёте важных условий.', 'Грамотный подход к тренировкам включает дни отдыха.']
].map(([term, translation, part, definition, example], index) => ({ id: index + 1, term, translation, part, definition, example }));

export function canSpeak() {
  return 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
}

export function speak(word) {
  if (!canSpeak()) return;
  const phrase = new SpeechSynthesisUtterance(word.term);
  phrase.lang = 'ru-RU';
  const russian = speechSynthesis.getVoices().find(voice => /^ru(?:-|_|$)/i.test(voice.lang));
  if (russian) phrase.voice = russian;
  phrase.rate = 0.9;
  phrase.addEventListener('error', event => {
    if (!['canceled', 'interrupted'].includes(event.error)) announce('Не удалось воспроизвести произношение. Проверьте наличие русского голоса в браузере.');
  });
  speechSynthesis.cancel();
  speechSynthesis.speak(phrase);
}

function pronunciation(word) {
  return canSpeak() ? `<button class="icon-button" data-speak="${word.id}" aria-label="Прослушать произношение: ${word.term}" title="Прослушать произношение">${icon('volume')}</button>` : '';
}

export function wordDetails(word, heading = '') {
  return `<h2 ${heading}>${word.term}</h2><p class="translation" lang="en">${word.translation}</p>
    <p class="word-part">${word.part}</p><p>${word.definition}</p><blockquote>${word.example}</blockquote>`;
}

function wordActions(word) {
  const saved = state.saved.includes(word.id);
  const studied = state.studied.includes(word.id);
  return `${pronunciation(word)}
    <button class="icon-button" data-list="saved" data-id="${word.id}" aria-pressed="${saved}" aria-label="${saved ? 'Удалить из личного словаря' : 'Добавить в личный словарь'}: ${word.term}" title="${saved ? 'Удалить из личного словаря' : 'Добавить в личный словарь'}">${icon('bookmark')}</button>
    <button class="word-study" data-list="studied" data-id="${word.id}" aria-pressed="${studied}">${icon('check', 17)} ${studied ? 'Изучено' : 'Отметить изученным'}</button>`;
}

function handleWordAction(event, refresh, changed) {
  const button = event.target.closest('button');
  if (!button) return;
  if (button.dataset.speak) speak(words[Number(button.dataset.speak) - 1]);
  if (!button.dataset.list) return;
  const { list, id } = button.dataset;
  toggleWord(list, Number(id));
  refresh();
  changed();
  return { list, id };
}

export function openWord(dialogBody, id, changed) {
  const word = words[id - 1];
  function render() {
    dialogBody.innerHTML = `<div class="word-dialog">${wordDetails(word, 'id="dialog-title"')}<div class="inline-actions">${wordActions(word)}</div></div>`;
  }
  render();
  dialogBody.onclick = event => {
    const action = handleWordAction(event, render, changed);
    if (action) dialogBody.querySelector(`[data-list="${action.list}"]`).focus();
  };
}

export function renderDictionary(root, changed, openDialog) {
  const flipped = new Set();
  root.innerHTML = `<div class="dictionary-toolbar"><label class="search">${icon('search')}<input type="search" placeholder="Поиск по словарю" aria-label="Поиск по словарю"></label>
    <div class="subnav" role="group" aria-label="Фильтр словаря"><button data-filter="all" aria-pressed="true">Все слова</button><button data-filter="saved" aria-pressed="false">Личный словарь</button></div>
    <button class="button primary" type="button" data-add-word>${icon('plus', 18)} Добавить слово</button>
    <strong id="study-count"></strong></div><div class="word-grid"></div>`;
  const input = root.querySelector('input');
  const grid = root.querySelector('.word-grid');
  let filter = 'all';
  const normalize = value => value.toLocaleLowerCase('ru').replaceAll('ё', 'е');
  function render() {
    root.querySelector('#study-count').textContent = `Изучено ${state.studied.length} из ${words.length}`;
    const query = normalize(input.value.trim());
    const matches = words.filter(word => (filter === 'all' || state.saved.includes(word.id))
      && normalize(`${word.term} ${word.translation} ${word.definition}`).includes(query));
    const personal = filter === 'saved' ? getPersonalWords().filter(word => normalize(`${word.term} ${word.definition}`).includes(query)) : [];
    const personalCards = personal.map(word => `<article class="panel personal-word" tabindex="-1">
      <p class="word-part">Моё слово</p><h2>${escape(word.term)}</h2><p class="personal-definition">${escape(word.definition)}</p></article>`);
    const courseCards = matches.map(word => {
      const back = flipped.has(word.id);
      return `<article class="word-card panel"><button class="flip-card" type="button" data-flip="${word.id}" aria-pressed="${back}">
        <span class="word-part">${word.part}</span><strong>${word.term}</strong>
        ${back ? `<span class="translation" lang="en">${word.translation}</span><span>${word.definition}</span><em>${word.example}</em>` : ''}
        <span class="flip-hint">${icon('swap', 16)} ${back ? 'Скрыть перевод' : 'Показать перевод'}</span></button>
        <div class="inline-actions">${wordActions(word)}</div></article>`;
    });
    grid.innerHTML = [...personalCards, ...courseCards].join('') || `<p class="panel empty">${query ? `По запросу «${escape(input.value.trim())}» ничего не найдено.` : 'Добавь своё слово или сохрани карточку из урока.'}</p>`;
  }
  function setFilter(value) {
    filter = value;
    root.querySelectorAll('[data-filter]').forEach(control => control.setAttribute('aria-pressed', control.dataset.filter === filter));
    render();
  }
  function showWordForm() {
    const body = openDialog(`<h2 id="dialog-title">Добавить слово</h2>
      <form class="personal-word-form">
        <label>Слово или выражение<input name="term" type="text" required maxlength="100" autofocus></label>
        <label>Описание<textarea name="definition" required maxlength="1000" rows="4"></textarea></label>
        <p class="form-error" role="alert"></p>
        <button class="button primary" type="submit">Сохранить слово</button>
      </form>`);
    const form = body.querySelector('form');
    form.onsubmit = event => {
      event.preventDefault();
      const { term, definition } = form.elements;
      const error = form.querySelector('.form-error');
      if (!term.value.trim() || !definition.value.trim()) {
        error.textContent = 'Заполни слово и описание.';
        (term.value.trim() ? definition : term).focus();
        return;
      }
      if (!addPersonalWord(term.value.trim(), definition.value.trim())) {
        error.textContent = 'Браузер не смог сохранить слово. Проверь доступ к хранилищу и попробуй ещё раз.';
        return;
      }
      body.closest('dialog').close();
      input.value = '';
      setFilter('saved');
      grid.querySelector('.personal-word')?.focus();
      announce('Слово добавлено в личный словарь.');
    };
  }
  input.addEventListener('input', render);
  root.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.dataset.filter) {
      setFilter(button.dataset.filter);
    } else if (button.hasAttribute('data-add-word')) {
      showWordForm();
    } else if (button.dataset.flip) {
      const id = Number(button.dataset.flip);
      if (flipped.has(id)) flipped.delete(id); else flipped.add(id);
      render();
      grid.querySelector(`[data-flip="${id}"]`).focus();
    } else {
      const action = handleWordAction(event, render, changed);
      if (action) (grid.querySelector(`[data-list="${action.list}"][data-id="${action.id}"]`) || root.querySelector('[aria-pressed="true"]')).focus();
    }
  });
  render();
}
