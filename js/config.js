// Все пути начинаются от корня сайта. Для новых файлов обновите этот список.
export const media = {
  audio: './audio/sport.mp3',
  source: 'https://learnrussianweb.net/russian-communication-sports/',
  transcript: '',
  sports: {
    hero: { src: './images/sports/hero-ronaldo.webp' },
    reading: {
      2: { src: './images/sports/guler-on-field.webp', alt: 'Футболист на поле поднимает руку после игрового эпизода' },
      3: { src: './images/sports/gym.webp', alt: 'Два спортсмена в тренажёрном зале' }
    },
    headings: {
      dictionary: { src: './images/sports/ronaldo-bellingham.webp' },
      practice: { src: './images/sports/team-on-field.webp' },
      progress: { src: './images/sports/bellingham-trophy.webp' }
    }
  },
  testResults: {
    positive: [
      './images/memes/correct/bellingham-celebrates.webp',
      './images/memes/correct/ronaldo-celebrates.webp'
    ],
    practice: [
      './images/memes/incorrect/ronaldo-rest.webp',
      './images/memes/incorrect/bellingham-on-field.webp'
    ]
  },
  memes: { correct: [], incorrect: [], celebration: [] }
};

export const sections = {
  home: { title: 'Главная', icon: 'home' },
  reading: { title: 'Чтение', icon: 'book', color: 'blue', detail: 'Текст, лексика и тест' },
  dictionary: { title: 'Словарь', icon: 'cards', color: 'violet', detail: '30 слов и выражений' },
  listening: { title: 'Аудирование', icon: 'headphones', color: 'teal', detail: 'Диалоги и тест' },
  practice: { title: 'Упражнения', icon: 'target', color: 'amber', detail: 'Лексика и грамматика' },
  progress: { title: 'Мой прогресс', icon: 'chart' }
};

export const quizzes = {
  reading: { title: 'Тест по чтению', icon: 'book', color: 'blue', section: 'reading', detail: 'Проверь, как ты понял текст о спорте.' },
  listening: { title: 'Тест по аудированию', icon: 'headphones', color: 'teal', section: 'listening', detail: 'Вспомни детали четырёх спортивных диалогов.' },
  vocabulary: { title: 'Спортивная лексика', icon: 'cards', color: 'violet', section: 'practice', detail: 'Выбери значение слова или близкое по смыслу выражение.' },
  'grammar-cases': { title: 'Падежи', icon: 'book', color: 'blue', section: 'practice', detail: 'Подбери падеж по смыслу и грамматической связи.' },
  'grammar-verbs': { title: 'Виды глаголов', icon: 'target', color: 'amber', section: 'practice', detail: 'Определи, где важен процесс, а где — результат.' }
};

export const correctReactions = ['Отлично!', 'Настоящий чемпион!', 'Вот это результат!', 'Русский язык прокачан!', 'Новый личный рекорд!', 'Ты в отличной языковой форме!', 'Мощный подход!', 'Просто машина!'];
export const incorrectReactions = ['Ещё один подход!', 'Даже чемпионы ошибаются.', 'Небольшая разминка не повредит!', 'Не сдавайся!', 'Попробуй ещё раз!', 'Тренировка продолжается!'];
