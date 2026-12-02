import { media, quizzes, correctReactions, incorrectReactions } from './config.js';
import { state, save, stats } from './storage.js';
import { escape, icon, badge, announce, setImage } from './ui.js';

const letters = ['A', 'B', 'C', 'D'];
const choose = list => list[Math.floor(Math.random() * list.length)];
const newRun = () => ({ index: 0, entries: [], done: false });

async function load(path, id) {
  const response = await fetch(`./${path}/${id}.json`);
  if (!response.ok) throw new Error('Quiz data unavailable');
  return response.json();
}

function quizDataIsValid(questions, answers) {
  return questions.length === 5 && answers.length === 5
    && new Set(questions.map(question => question.id)).size === 5
    && questions.every((question, index) => {
      const answer = answers[index];
      return question.id === answer.id && question.text
        && letters.every(letter => question.options[letter]) && letters.includes(answer.correct) && answer.explanation;
    });
}

export async function renderQuiz(root, id, changed, celebrated) {
  const meta = quizzes[id];
  if (!meta) return;
  root.innerHTML = '<p class="panel empty" role="status">Загружаем вопросы…</p>';
  let questions, answers;
  try {
    [questions, answers] = await Promise.all([load('questions', id), load('answers', id)]);
    if (!quizDataIsValid(questions, answers)) throw new Error('Incomplete quiz data');
  } catch {
    root.innerHTML = '<div class="panel empty"><p>Не удалось загрузить задания.</p><button class="button secondary" type="button">Загрузить ещё раз</button></div>';
    root.querySelector('button').onclick = () => renderQuiz(root, id, changed, celebrated);
    return;
  }
  if (!root.isConnected) return;
  let run = state.runs[id] ||= newRun();
  let selected = '';
  let review = false;
  let reaction = null;
  let celebration = false;

  function result() {
    const correct = run.entries.filter(entry => entry.firstCorrect).length;
    const errors = questions.length - correct;
    const positive = correct >= 3;
    const photos = media.testResults[positive ? 'positive' : 'practice'];
    const photo = photos[Math.floor((run.photoRoll ?? 0) * photos.length)];
    const title = !errors ? 'Без ошибок!' : positive ? 'Хороший результат!' : 'Есть что потренировать';
    const mistakes = questions.flatMap((question, index) => {
      const entry = run.entries[index];
      if (entry.firstCorrect) return [];
      const answer = answers[index];
      return [`<li><strong>${escape(question.text)}</strong>
        <p>Первый ответ — ${escape(question.options[entry.firstChoice])}.</p>
        <p>Правильный ответ — ${escape(question.options[answer.correct])}.</p><p>${escape(answer.explanation)}</p></li>`];
    });
    root.innerHTML = `<section class="panel quiz-result">
      <div class="result-overview">
        <div class="result-summary">
          ${badge(positive ? 'trophy' : 'target', positive ? 'amber' : 'blue')}
          <h2 tabindex="-1">${title}</h2>
          <p>Результат по первым ответам в этом прохождении</p>
          <div class="result-metrics"><span><strong>${correct} / ${questions.length}</strong>Верно</span><span><strong>${correct * 20}%</strong>Точность</span><span><strong>${errors}</strong>Ошибки</span></div>
        </div>
        <div class="result-photo" aria-hidden="true"></div>
      </div>
      <div class="celebration"></div>
      <div class="inline-actions result-actions">
        <button type="button" class="button primary" data-action="restart">${icon('restart')} Пройти ещё раз</button>
        ${errors ? `<button type="button" class="button secondary" data-action="review" aria-expanded="${review}">${review ? 'Скрыть ошибки' : 'Посмотреть ошибки'}</button>` : ''}
        <a class="button secondary" href="#progress">Мой прогресс</a>
      </div>
      ${review ? `<ol class="mistakes">${mistakes.join('')}</ol>` : ''}
    </section>`;
    setImage(root.querySelector('.result-photo'), { src: photo });
    if (celebration && state.memes) {
      setImage(root.querySelector('.celebration'), { src: celebration, alt: '' });
    }
  }

  function render(focus) {
    if (run.done) {
      result();
    } else {
      const question = questions[run.index];
      const answer = answers[run.index];
      const entry = run.entries[run.index];
      const status = entry?.status;
      const locked = Boolean(status && status !== 'retry');
      const done = status === 'correct' || status === 'revealed';
      const options = letters.map(letter => {
        const checked = letter === (locked ? entry.lastChoice : selected);
        const color = done && letter === answer.correct ? ' correct' : locked && checked ? ' incorrect' : '';
        return `<label class="option${color}">
          <input type="radio" name="answer" value="${letter}" ${checked ? 'checked' : ''} ${locked ? 'disabled' : ''}>
          <span class="letter">${letter}</span><span>${escape(question.options[letter])}</span>
          ${color ? icon(color === ' correct' ? 'check' : 'close', 19) : ''}
        </label>`;
      }).join('');
      const score = run.entries.filter(item => item.firstCorrect).length;
      const attempted = run.index + Number(done);
      root.innerHTML = `<section class="panel quiz-panel">
        <div class="spread quiz-meta"><span>Вопрос ${run.index + 1} из ${questions.length}</span><span>${icon('check', 17)} ${score} верно с первого раза</span></div>
        <progress value="${attempted}" max="${questions.length}" aria-label="Прогресс теста"></progress>
        <h2 tabindex="-1" id="quiz-question">${escape(question.text)}</h2>
        <fieldset aria-labelledby="quiz-question"><legend class="sr-only">Варианты ответа</legend>${options}</fieldset>
        ${locked ? `<div class="feedback ${status}" tabindex="-1" data-focus="feedback"><div><strong>${escape(reaction?.message || (status === 'correct' ? 'Верно!' : status === 'revealed' ? 'Правильный ответ' : 'Попробуй ещё раз!'))}</strong>
          <p>${done ? escape(answer.explanation) : 'Выбранный вариант неверен. Можно ответить ещё раз или открыть объяснение.'}</p></div><div class="reaction-media"></div></div>` : ''}
        <div class="inline-actions">
          ${!locked ? `<button type="button" class="button primary" data-action="check" ${selected ? '' : 'disabled'}>Проверить</button>` : ''}
          ${status === 'wrong' ? '<button type="button" class="button primary" data-action="retry">Повторить попытку</button><button type="button" class="button secondary" data-action="reveal">Показать правильный ответ</button>' : ''}
          ${done ? `<button type="button" class="button primary" data-action="next">${run.index === questions.length - 1 ? 'Посмотреть результат' : 'Следующий вопрос'}</button>` : ''}
        </div>
      </section>`;
      if (reaction?.image && state.memes) {
        setImage(root.querySelector('.reaction-media'), { src: reaction.image, alt: '' });
      }
    }
    if (focus) root.querySelector(focus)?.focus();
  }

  root.onchange = event => {
    if (event.target.name !== 'answer') return;
    selected = event.target.value;
    root.querySelector('[data-action="check"]').disabled = false;
  };

  root.onclick = event => {
    const action = event.target.closest('[data-action]')?.dataset.action;
    if (!action) return;
    const question = questions[run.index];
    const answer = answers[run.index];
    const entry = run.entries[run.index];
    reaction = null;
    switch (action) {
      case 'check': {
        if (!selected || (entry && entry.status !== 'retry')) return;
        const correct = selected === answer.correct;
        const alreadySolved = Boolean(state.solved[question.id]);
        run.entries[run.index] = {
          firstChoice: entry?.firstChoice ?? selected,
          firstCorrect: entry?.firstCorrect ?? correct,
          lastChoice: selected,
          status: correct ? 'correct' : 'wrong'
        };
        if (!Object.hasOwn(state.first, question.id)) {
          state.first[question.id] = correct;
          state.streak = correct ? state.streak + 1 : 0;
          state.bestStreak = Math.max(state.bestStreak, state.streak);
        }
        if (correct) {
          state.solved[question.id] = true;
          state.completed[question.id] = true;
        }
        const message = choose(correct ? correctReactions : incorrectReactions);
        reaction = {
          message: correct && !alreadySolved ? `${message} +10 баллов` : message,
          image: choose(media.memes[correct ? 'correct' : 'incorrect'])
        };
        break;
      }
      case 'retry':
        entry.status = 'retry';
        selected = '';
        break;
      case 'reveal':
        entry.status = 'revealed';
        state.completed[question.id] = true;
        break;
      case 'next':
        if (run.index === questions.length - 1) {
          const before = stats().tests.length;
          run.done = true;
          run.photoRoll = Math.random();
          const score = run.entries.filter(item => item.firstCorrect).length;
          state.results[id] = { score, best: Math.max(score, state.results[id]?.best ?? 0) };
          if (before === 4 && stats().tests.length === 5) {
            celebration = choose(media.memes.celebration);
            celebrated();
            announce('Все пять тестов завершены. Получено достижение «Железная выносливость».');
          }
        } else {
          run.index++;
          selected = '';
        }
        break;
      case 'restart':
        run = state.runs[id] = newRun();
        selected = '';
        review = false;
        celebration = false;
        break;
      case 'review':
        review = !review;
        break;
      default:
        return;
    }
    save();
    changed();
    const focus = { check: '.feedback', reveal: '.feedback', retry: 'input', review: '[data-action="review"]' };
    render(focus[action] || 'h2');
  };
  render();
}
