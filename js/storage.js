import { quizzes } from './config.js';

const key = 'sport-b2';
const personalWordsKey = 'sport-b2-personal-words';
const defaults = () => ({
  theme: 'dark', memes: true, motion: true, fontSize: 1,
  saved: [], studied: [], first: {}, solved: {}, completed: {}, results: {}, runs: {},
  readingDone: false, lastRoute: '', streak: 0, bestStreak: 0
});

export let state = defaults();
try {
  const saved = JSON.parse(localStorage.getItem(key) || 'null');
  if (saved && typeof saved === 'object') state = { ...state, ...saved };
} catch {
  // The lesson remains usable when browser storage is unavailable.
}

export function save() {
  try { localStorage.setItem(key, JSON.stringify(state)); } catch {}
}

export function resetProgress() {
  const { theme, memes, motion, fontSize } = state;
  state = { ...defaults(), theme, memes, motion, fontSize };
  save();
}

export function toggleWord(list, id) {
  state[list] = state[list].includes(id)
    ? state[list].filter(word => word !== id)
    : [...state[list], id];
  save();
}

export function getPersonalWords() {
  try {
    const items = JSON.parse(localStorage.getItem(personalWordsKey) || '[]');
    return Array.isArray(items) ? items : [];
  } catch {
    return [];
  }
}

export function addPersonalWord(term, definition) {
  try {
    const words = [{ term, definition }, ...getPersonalWords()];
    localStorage.setItem(personalWordsKey, JSON.stringify(words));
    return true;
  } catch {
    return false;
  }
}

export function stats() {
  const first = Object.values(state.first);
  const finished = Object.keys(state.completed).length;
  const solved = Object.keys(state.solved).length;
  const tests = Object.keys(quizzes).filter(key => state.results[key]);
  // Reading, the 30-word vocabulary goal, and 25 completed questions.
  const percent = Math.floor((finished + Number(state.readingDone) + Number(state.studied.length === 30)) / 27 * 100);
  return {
    finished, solved, tests, percent, points: solved * 10,
    firstCount: first.length,
    accuracy: first.length ? Math.round(first.filter(Boolean).length / first.length * 100) : 0
  };
}

export function achievements() {
  const { solved, tests } = stats();
  return [
    { title: 'Первый подход', detail: 'Ответь правильно на первый вопрос.', unlocked: solved > 0, icon: 'bolt' },
    { title: 'Мастер слов', detail: 'Заверши тест по лексике.', unlocked: tests.includes('vocabulary'), icon: 'cards' },
    { title: 'Острый слух', detail: 'Заверши тест по аудированию.', unlocked: tests.includes('listening'), icon: 'headphones' },
    { title: 'Грамматический атлет', detail: 'Заверши оба теста по грамматике.', unlocked: tests.includes('grammar-cases') && tests.includes('grammar-verbs'), icon: 'target' },
    { title: 'Железная выносливость', detail: 'Заверши все пять тестов.', unlocked: tests.length === 5, icon: 'flame' },
    { title: 'Чемпион русского языка', detail: 'Реши правильно все 25 вопросов.', unlocked: solved === 25, icon: 'trophy' }
  ];
}
