/* ════════════════════════════════════════════════════════
   ОБОЛОЧКА: значки · «пуск» · таскбар · часы · тосты · обои
   ════════════════════════════════════════════════════════ */
'use strict';

/* ── процедурные обои (canvas, 4 режима) ──────────────── */
const Wall = (() => {
  let cv, g, stars = [], t = 0;
  const COL = { acc:'#ffb454', acc2:'#45d6c0' };

  function palette(){
    const s = getComputedStyle(document.documentElement);
    COL.acc  = s.getPropertyValue('--acc').trim();
    COL.acc2 = s.getPropertyValue('--acc2').trim();
  }
  function resize(){
    cv.width = innerWidth; cv.height = innerHeight;
    stars = Array.from({ length: 150 }, () => ({
      x: Math.random() * cv.width, y: Math.random() * cv.height,
      z: Math.random() * .8 + .2
    }));
  }
  const modes = {
    orbit(w, h){
      g.fillStyle = '#070d12'; g.fillRect(0, 0, w, h);
      for (const s of stars){
        const x = ((s.x - t * .02 * s.z) % w + w) % w;
        g.globalAlpha = .2 + .55 * s.z;
        g.fillStyle = s.z > .75 ? COL.acc2 : '#cfe3ec';
        g.fillRect(x, s.y, s.z > .8 ? 2 : 1, s.z > .8 ? 2 : 1);
      }
      g.globalAlpha = 1;
      const px = w * .84, py = h * 1.35, pr = h * .85;
      const grd = g.createRadialGradient(px - pr*.4, py - pr*.55, pr*.2, px, py, pr);
      grd.addColorStop(0, '#13252f'); grd.addColorStop(1, '#070f15');
      g.fillStyle = grd; g.beginPath(); g.arc(px, py, pr, 0, 7); g.fill();
      g.strokeStyle = rgba(COL.acc, .45); g.lineWidth = 1.5;
      g.beginPath(); g.arc(px, py, pr, 0, 7); g.stroke();
      g.save(); g.translate(px, py); g.rotate(-.42);
      g.strokeStyle = rgba(COL.acc2, .38); g.lineWidth = 2;
      g.beginPath(); g.ellipse(0, 0, pr * 1.35, pr * .32, 0, 0, 7); g.stroke();
      const a = t * .004;
      g.fillStyle = COL.acc;
      g.beginPath(); g.arc(Math.cos(a) * pr * 1.35, Math.sin(a) * pr * .32, 4, 0, 7); g.fill();
      g.restore();
    },
    grid(w, h){
      g.fillStyle = '#070d12'; g.fillRect(0, 0, w, h);
      const hor = h * .6;
      const sky = g.createLinearGradient(0, 0, 0, hor);
      sky.addColorStop(0, '#070d12'); sky.addColorStop(1, rgba(COL.acc2, .1));
      g.fillStyle = sky; g.fillRect(0, 0, w, hor);
      g.fillStyle = rgba(COL.acc, .14);
      g.beginPath(); g.arc(w * .5, hor, h * .2, 0, 7); g.fill();
      g.strokeStyle = rgba(COL.acc, .5);
      g.beginPath(); g.arc(w * .5, hor, h * .2, 0, 7); g.stroke();
      g.lineWidth = 1; g.strokeStyle = rgba(COL.acc2, .26); g.beginPath();
      for (let i = -13; i <= 13; i++){
        g.moveTo(w / 2 + i * 16, hor);
        g.lineTo(w / 2 + i * (w / 24) * 1.5, h);
      }
      const off = (t * 1.5) % 26;
      for (let k = 0; k < 20; k++){
        const d = k * 26 + off, y = hor + d * d * .0016;
        if (y > h + 40) break;
        g.moveTo(0, y); g.lineTo(w, y);
      }
      g.stroke();
    },
    wave(w, h){
      g.fillStyle = '#070d12'; g.fillRect(0, 0, w, h);
      for (let L = 0; L < 4; L++){
        g.strokeStyle = rgba(L % 2 ? COL.acc : COL.acc2, .5 - L * .1);
        g.lineWidth = L ? 1 : 1.6;
        g.beginPath();
        for (let x = 0; x <= w; x += 5){
          const y = h * .5 +
            Math.sin(x * .011 + t * .028 + L * 1.9) *
            (34 + L * 22) * Math.sin(t * .004 + L * .8);
          x ? g.lineTo(x, y) : g.moveTo(x, y);
        }
        g.stroke();
      }
    },
    noise(w, h){
      g.fillStyle = '#070d12'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 120; i++){
        g.fillStyle = rgba('#cfe3ec', Math.random() * .16);
        g.fillRect(Math.random() * w, Math.random() * h, 2, 2);
      }
      if (t % 130 < 3){
        g.fillStyle = rgba(COL.acc, .06);
        g.fillRect(0, Math.random() * h, w, 8);
      }
      g.fillStyle = rgba(COL.acc2, .8);
      const bx = (t * 1.2) % (w + 80) - 40;
      g.fillRect(bx, h * .28 + Math.sin(t * .01) * 30, 3, 3);
    }
  };
  function loop(){
    t++;
    if (!$('#desktop').hidden){
      const w = cv.width, h = cv.height;
      (modes[Z.state.wall] || modes.orbit)(w, h);
    }
    requestAnimationFrame(loop);
  }
  function init(){
    cv = $('#wallpaper'); g = cv.getContext('2d');
    palette(); resize();
    addEventListener('resize', resize);
    loop();
  }
  return { init, palette };
})();

/* ── оболочка ─────────────────────────────────────────── */
const UI = (() => {
  let inited = false;

  const SND_ON  = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9 9 0 0 1 0 13"/></svg>';
  const SND_OFF = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>';

  function init(){
    if (inited) return; inited = true;
    buildIcons(); buildStart(); bindMenus(); bindTray();
    document.addEventListener('wm:changed', renderTasks);
    document.addEventListener('z:changed', soundIcon);
    Wall.init(); clock(); setInterval(clock, 1000);
    addEventListener('keydown', e => { if (e.key === 'Escape') closeMenus(); });
  }

  /* часы */
  function clock(){
    const d = new Date();
    const date = `${DAYS[d.getDay()]} · ${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
    const t = p2(d.getHours()) + ':' + p2(d.getMinutes());
    if ($('#tbClock')){ $('#tbClock').textContent = t; $('#tbDate').textContent = date; }
    if (!$('#login').hidden){
      $('#lgTime').textContent = t; $('#lgDate').textContent = date;
    }
  }

  /* значки рабочего стола — ИСПРАВЛЕНО:
     мгновенное выделение на pointerdown, запуск по dblclick / Enter / Space,
     на сенсорных экранах — одиночный тап; защита от двойного запуска */
  function buildIcons(){
    const box = $('#desktopIcons'); box.innerHTML = '';
    const coarse = matchMedia('(pointer: coarse)').matches;
    for (const id of APP_ORDER){
      const a = APPS[id];
      const d = document.createElement('div');
      d.className = 'dicon'; d.tabIndex = 0;
      d.setAttribute('role', 'button');
      d.title = coarse ? 'нажмите — открыть' : 'двойной клик — открыть';
      d.innerHTML = `<span class="di-ic">${a.icon}</span><span class="di-lab">${a.title}</span>`;

      let lastLaunch = 0;
      const select = () => {
        $$('.dicon').forEach(x => x.classList.remove('sel'));
        d.classList.add('sel');
      };
      const launch = () => {
        const now = Date.now();
        if (now - lastLaunch < 450) return;
        lastLaunch = now;
        d.classList.add('launching');
        setTimeout(() => d.classList.remove('launching'), 320);
        Sound.click();
        WM.open(id);
      };

      d.addEventListener('pointerdown', select);
      d.addEventListener('click', () => { select(); if (coarse) launch(); });
      d.addEventListener('dblclick', e => { e.preventDefault(); launch(); });
      d.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' '){ e.preventDefault(); select(); launch(); }
      });
      box.appendChild(d);
    }
  }

  /* меню «пуск» */
  function buildStart(){
    const box = $('#smApps'); box.innerHTML = '';
    for (const id of APP_ORDER){
      const a = APPS[id];
      const r = document.createElement('div');
      r.className = 'smrow';
      r.innerHTML = `${a.icon}<div><b>${a.title}</b><i>${a.desc || ''}</i></div>`;
      r.onclick = () => { closeMenus(); Sound.click(); WM.open(id); };
      box.appendChild(r);
    }
    $('#smReboot').onclick = () => Boot.reboot();
    $('#smOff').onclick    = () => Boot.off();
  }

  function bindMenus(){
    $('#startBtn').onclick = e => {
      e.stopPropagation();
      const m = $('#startMenu');
      m.classList.toggle('hidden');
      $('#startBtn').classList.toggle('open', !m.classList.contains('hidden'));
      Sound.click();
    };
    document.addEventListener('pointerdown', e => {
      if (!e.target.closest('#startMenu,#startBtn')){
        $('#startMenu').classList.add('hidden');
        $('#startBtn').classList.remove('open');
      }
      if (!e.target.closest('#ctxMenu')) $('#ctxMenu').classList.add('hidden');
      if (!e.target.closest('.dicon')) $$('.dicon.sel').forEach(d => d.classList.remove('sel'));
    });
    $('#desktop').addEventListener('contextmenu', e => {
      if (e.target.closest('.window,#taskbar,#startMenu')) return;
      e.preventDefault(); openCtx(e.clientX, e.clientY);
    });
  }

  function openCtx(x, y){
    const m = $('#ctxMenu');
    const items = [
      { t:'обои · следующая', s:WALL_RU[Z.state.wall], f:() => { cycleWall(); toast('Обои', 'режим: ' + WALL_RU[Z.state.wall]); } },
      { t:'тема · следующая', s:THEME_RU[Z.state.theme], f:() => { cycleTheme(); toast('Тема', 'установлена: ' + THEME_RU[Z.state.theme]); } },
      { sep:true },
      { t:'открыть терминал', f:() => WM.open('terminal') },
      { t:'обновить рабочий стол', f:() => { buildIcons(); Sound.click(); } },
      { t:'о системе', f:() => WM.open('settings') }
    ];
    m.innerHTML = items.map((it, i) => it.sep ? '<div class="csep"></div>' :
      `<div class="citem" data-i="${i}">${it.t}${it.s ? `<small>${it.s}</small>` : ''}</div>`).join('');
    m.querySelectorAll('.citem').forEach(el =>
      el.onclick = () => { m.classList.add('hidden'); items[+el.dataset.i].f(); });
    m.classList.remove('hidden');
    m.style.left = Math.min(x, innerWidth - m.offsetWidth - 8) + 'px';
    m.style.top  = Math.min(y, innerHeight - m.offsetHeight - 60) + 'px';
  }

  function closeMenus(){
    $('#startMenu').classList.add('hidden');
    $('#startBtn').classList.remove('open');
    $('#ctxMenu').classList.add('hidden');
  }

  /* панель задач */
  function renderTasks(){
    const box = $('#taskItems'); box.innerHTML = '';
    for (const w of WM.list()){
      const a = APPS[w.appId];
      const b = document.createElement('button');
      b.className = 'titem' + (w.id === WM.activeId && !w.min ? ' on' : '');
      b.innerHTML = `${a.icon}<span>${a.title}</span>`;
      b.onclick = () => {
        if (w.min){ WM.restore(w); WM.focus(w.id); }
        else if (WM.activeId === w.id) WM.minimize(w.id);
        else WM.focus(w.id);
      };
      box.appendChild(b);
    }
  }

  /* трей */
  function bindTray(){
    soundIcon();
    $('#traySound').onclick = () => {
      Z.state.sound = !Z.state.sound; Z.save();
      if (Z.state.sound) Sound.click();
      soundIcon();
      toast('Звук', Z.state.sound ? 'включён' : 'выключен');
    };
  }
  function soundIcon(){ $('#traySound').innerHTML = Z.state.sound ? SND_ON : SND_OFF; }

  /* уведомления — клик закрывает */
  function toast(title, body){
    const box = $('#toasts');
    const el = document.createElement('div');
    el.className = 'toast';
    el.title = 'нажмите, чтобы закрыть';
    el.innerHTML = `<b>${title}</b>${body ? `<span>${body}</span>` : ''}`;
    el.addEventListener('click', () => {
      el.classList.add('out');
      setTimeout(() => el.remove(), 350);
    });
    box.appendChild(el);
    Sound.notify();
    setTimeout(() => el.classList.add('out'), 4200);
    setTimeout(() => el.remove(), 4600);
  }

  function setUser(name){ $('#smUser').textContent = 'оператор · ' + name.toLowerCase(); }

  return { init, toast, closeMenus, setUser, clock };
})();