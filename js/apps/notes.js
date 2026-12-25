/* ═══ ЗАМЕТКИ · бортовой журнал с автосохранением ═══ */
'use strict';

APPS.notes = {
  title: 'Заметки',
  desc: 'бортовой журнал',
  size: [520, 400],
  single: true,
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h9l4 4v14H6z"/><path d="M15 3v4h4"/><path d="M9 11h7M9 14h7M9 17h4"/></svg>',

  launch(body){
    body.classList.add('app-notes');
    body.innerHTML = `
      <div class="n-head"><span class="n-count"></span><span class="n-save">заметки · автосохранение</span></div>
      <textarea spellcheck="false" placeholder="пишите сюда…"></textarea>`;
    const ta = body.querySelector('textarea');
    const cnt = body.querySelector('.n-count');
    const save = body.querySelector('.n-save');

    const DEF =
      'Добро пожаловать в ЗАРЯ-16.\n\n' +
      'Это ваш бортовой журнал — всё написанное здесь\n' +
      'сохраняется в памяти браузера автоматически.\n\n' +
      '— двойной клик по значку запускает приложение;\n' +
      '— правая кнопка по столу открывает меню;\n' +
      '— в терминале введите «помощь».';

    const inject = localStorage.getItem('zarya.notes.inject');
    if (inject != null){
      ta.value = inject;
      localStorage.removeItem('zarya.notes.inject');
    } else {
      ta.value = localStorage.getItem('zarya.notes') || DEF;
    }

    const upd = () => cnt.textContent = ta.value.length + ' симв.';
    upd();

    let tm = null;
    ta.addEventListener('input', () => {
      upd();
      clearTimeout(tm);
      tm = setTimeout(() => {
        localStorage.setItem('zarya.notes', ta.value);
        const d = new Date();
        save.textContent = 'сохранено · ' + p2(d.getHours()) + ':' + p2(d.getMinutes());
      }, 400);
    });
    setTimeout(() => ta.focus(), 60);
  }
};