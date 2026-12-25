/* ═══ НАСТРОЙКИ · тема, обои, звук, о системе ═══ */
'use strict';

APPS.settings = {
  title: 'Настройки',
  desc: 'панель управления',
  size: [560, 480],
  single: true,
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="12" cy="12" r="3.2"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M19.1 4.9 17 7M7 17l-2.1 2.1"/></svg>',

  launch(body, win){
    body.classList.add('app-set');
    body.innerHTML = `
      <div class="sec"><h4>персонализация · тема</h4><div class="opt-grid" id="setThemes"></div></div>
      <div class="sec"><h4>персонализация · обои</h4><div class="opt-grid" id="setWalls"></div></div>
      <div class="sec"><h4>звук</h4>
        <div class="set-row"><span>системные сигналы «пульс»</span>
        <button class="switch" id="setSound"><i></i></button></div>
      </div>
      <div class="sec"><h4>система</h4><div id="setKv"></div></div>
      <div class="sec"><h4>о проекте</h4>
        <p class="about"><em>ЗАРЯ-16 «космос»</em> — концепт персональной ОС, целиком живущий
        в одном окне браузера: загрузчик, оконный менеджер «иллюминатор», семь приложений,
        процедурные обои и синтезатор. Всё написано вручную на
        <em>HTML + CSS + JavaScript</em>, без сервера и зависимостей.</p>
      </div>`;

    const themesBox = body.querySelector('#setThemes');
    const wallsBox = body.querySelector('#setWalls');
    const dots = { amber:['#ffb454','#45d6c0'], cobalt:['#6fb7ff','#ffd166'], garnet:['#ff6f61','#7fe0c3'] };

    themesBox.innerHTML = THEMES.map(t => `
      <div class="card" data-t="${t}">
        <span class="cn">${THEME_RU[t]}</span>
        <span class="dots"><i style="background:${dots[t][0]}"></i><i style="background:${dots[t][1]}"></i></span>
      </div>`).join('');
    themesBox.querySelectorAll('.card').forEach(c => c.onclick = () => { setTheme(c.dataset.t); Sound.click(); });

    wallsBox.innerHTML = WALLS.map(w => `
      <div class="card" data-w="${w}">
        <div class="wp-prev wp-${w}"></div>
        <span class="cn">${WALL_RU[w]}</span>
      </div>`).join('');
    wallsBox.querySelectorAll('.card').forEach(c => c.onclick = () => { setWall(c.dataset.w); Sound.click(); });

    const kv = body.querySelector('#setKv');
    const kvRows = () => kv.innerHTML = [
      ['версия', '16.3 «космос»'], ['ядро', '3.2.0'],
      ['оконный менеджер', 'иллюминатор в3'], ['звук', 'пульс-16'],
      ['память', '64 МБ'], ['оператор', Z.state.user],
      ['тема', THEME_RU[Z.state.theme]], ['обои', WALL_RU[Z.state.wall]]
    ].map(([k, v]) => `<div class="kv"><span>${k}</span><b>${v}</b></div>`).join('');
    kvRows();

    const sw = body.querySelector('#setSound');
    function reflect(){
      themesBox.querySelectorAll('.card').forEach(c =>
        c.classList.toggle('on', c.dataset.t === Z.state.theme));
      wallsBox.querySelectorAll('.card').forEach(c =>
        c.classList.toggle('on', c.dataset.w === Z.state.wall));
      sw.classList.toggle('on', Z.state.sound);
      kvRows();
    }
    sw.onclick = () => {
      Z.state.sound = !Z.state.sound; Z.save();
      document.dispatchEvent(new Event('z:changed'));
      if (Z.state.sound) Sound.click();
      reflect();
    };
    document.addEventListener('z:changed', reflect);
    win.hooks.onClose = () => document.removeEventListener('z:changed', reflect);
    reflect();
  }
};