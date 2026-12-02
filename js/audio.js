import { media } from './config.js';
import { escape, icon } from './ui.js';

function time(seconds) {
  if (!Number.isFinite(seconds)) return '–:––';
  return `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;
}

export function renderListening(root) {
  root.innerHTML = `<div class="subnav lesson-tabs" role="group" aria-label="Разделы аудирования">
      <button type="button" aria-pressed="true" data-panel="player">Прослушивание</button>
      <button type="button" aria-pressed="false" data-panel="transcript">Транскрипция</button>
      <a href="#quiz/listening">Проверка понимания</a>
    </div>
    <section class="panel player-panel" data-listening="player">
      <div class="audio-heading"><span class="section-icon teal">${icon('headphones', 26)}</span><div><h2 lang="en">Russian Communication. Sports</h2><p>Russificate · 26 августа 2012 года</p></div></div>
      <p>Послушай четыре диалога о тренировках, активном отдыхе, фитнес-клубе и бассейне. Обрати внимание на детали, затем проверь себя.</p>
      <audio preload="metadata"></audio>
      <div class="audio-controls">
        <button type="button" class="button primary audio-play" aria-label="Воспроизвести" title="Воспроизвести" disabled>${icon('play', 26)}</button>
        <div class="audio-timeline"><input type="range" min="0" max="0" step="0.05" value="0" aria-label="Позиция воспроизведения" disabled><div class="spread"><span data-time>0:00</span><span data-duration>–:––</span></div></div>
        <button type="button" class="icon-button audio-restart" aria-label="Воспроизвести с начала" title="Воспроизвести с начала" disabled>${icon('restart')}</button>
      </div>
      <div class="audio-options">
        <label>${icon('volume')} <span>Громкость</span><input type="range" min="0" max="1" step="0.05" value="1" aria-label="Громкость" disabled></label>
        <label>Скорость <select aria-label="Скорость воспроизведения" disabled><option value="0.75">0.75×</option><option value="1" selected>1×</option><option value="1.25">1.25×</option><option value="1.5">1.5×</option></select></label>
      </div>
      <p class="audio-status" role="status">Загружаем запись…</p>
      <p class="note">Условия посещения, цены и требования в диалогах относятся к материалу 2012 года.</p>
      <div class="inline-actions">
        <a class="button primary" href="#quiz/listening">Перейти к тесту</a>
        <button type="button" class="button secondary" data-panel="transcript">Показать транскрипцию</button>
        <a class="source" data-download download="Sports.mp3" hidden>Скачать MP3</a>
        <a class="source" href="${media.source}" target="_blank" rel="noopener noreferrer">Открыть источник</a>
      </div>
    </section>
    <section class="panel player-panel" data-listening="transcript" hidden>
      <h2 tabindex="-1">Транскрипция</h2>
      ${media.transcript ? `<p class="transcript">${escape(media.transcript)}</p>` : '<p>Точный текст четырёх диалогов доступен на странице Russificate.</p>'}
      <div class="inline-actions"><a class="button primary" href="${media.source}" target="_blank" rel="noopener noreferrer">Читать у Russificate</a>
      <button type="button" class="button secondary" data-panel="player">Вернуться к прослушиванию</button></div>
    </section>`;
  const audio = root.querySelector('audio');
  const play = root.querySelector('.audio-play');
  const restart = root.querySelector('.audio-restart');
  const seek = root.querySelector('.audio-timeline input');
  const volume = root.querySelector('.audio-options input');
  const speed = root.querySelector('select');
  const status = root.querySelector('.audio-status');
  const download = root.querySelector('[data-download]');
  const controls = [play, restart, seek, volume, speed];
  const original = status.textContent;

  function unavailable() {
    controls.forEach(control => { control.disabled = true; });
    download.hidden = true;
    status.textContent = 'Запись недоступна на сайте. Подкаст и диалоги можно открыть у Russificate.';
  }

  function synchronize() {
    const duration = audio.duration;
    const available = Number.isFinite(duration) && duration > 0;
    controls.forEach(control => { control.disabled = !available; });
    download.hidden = !available;
    seek.max = available ? duration : 0;
    seek.value = audio.currentTime;
    seek.setAttribute('aria-valuetext', time(audio.currentTime));
    root.querySelector('[data-time]').textContent = time(audio.currentTime);
    root.querySelector('[data-duration]').textContent = time(duration);
    if (available && status.textContent === original) status.textContent = '';
  }

  function updatePlay() {
    const playing = !audio.paused && !audio.ended;
    const label = playing ? 'Пауза' : 'Воспроизвести';
    play.innerHTML = icon(playing ? 'pause' : 'play', 26);
    play.setAttribute('aria-label', label);
    play.title = label;
  }

  function playAudio() {
    status.textContent = '';
    audio.play().catch(() => {
      status.textContent = 'Не удалось воспроизвести запись. Попробуй ещё раз или открой источник.';
    });
  }

  root.onclick = event => {
    const panel = event.target.closest('[data-panel]')?.dataset.panel;
    if (!panel) return;
    if (panel === 'transcript') audio.pause();
    root.querySelectorAll('[data-listening]').forEach(section => { section.hidden = section.dataset.listening !== panel; });
    root.querySelectorAll('.subnav [data-panel]').forEach(button => button.setAttribute('aria-pressed', button.dataset.panel === panel));
    if (panel === 'transcript') root.querySelector('[data-listening="transcript"] h2').focus();
    else root.querySelector('.subnav [data-panel="player"]').focus();
  };
  play.onclick = () => { if (audio.paused) playAudio(); else audio.pause(); };
  restart.onclick = () => { audio.currentTime = 0; playAudio(); };
  seek.oninput = () => { audio.currentTime = Number(seek.value); synchronize(); };
  volume.oninput = () => { audio.volume = Number(volume.value); };
  speed.onchange = () => { audio.playbackRate = Number(speed.value); };
  ['loadedmetadata', 'durationchange', 'timeupdate', 'seeked'].forEach(event => audio.addEventListener(event, synchronize));
  ['play', 'pause', 'ended'].forEach(event => audio.addEventListener(event, updatePlay));
  audio.addEventListener('error', unavailable);
  if (media.audio) {
    download.href = media.audio;
    audio.src = media.audio;
  } else unavailable();
  return () => {
    audio.pause();
    audio.removeAttribute('src');
    audio.load();
  };
}
