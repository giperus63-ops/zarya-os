/* ════════════════════════════════════════════════════════
   ЗАГРУЗЧИК · ЭКРАН ВХОДА · ПИТАНИЕ
   ════════════════════════════════════════════════════════ */
'use strict';

const Boot = (() => {
  let skip = false;
  const sleep = ms => new Promise(r => setTimeout(r, ms));

  const LINES = [
    'ЗАРЯ-16 · базовая система ввода-вывода в3.2',
    '© НИИ «вектор» · 1986—2026',
    '────────────────────────────────────────',
    'процессор ......... квант-86 @ 4.77 МГц ... ОК',
    'память ............ 65536 КБ .............. ОК',
    'видео ............. луч-9 · 640×400 ....... ОК',
    'звук .............. пульс-16 .............. ОК',
    'загрузка ядра ..... /система/ядро.заря .... ОК',
    'монтирование /дом ......................... ОК',
    'монтирование /программы ................... ОК',
    'драйвер окон ...... иллюминатор в3 ........ ОК',
    'демон обоев ............................ запущен',
    'демон уведомлений ...................... запущен',
    'часы ............................. синхронизированы',
    '────────────────────────────────────────',
    'передача управления оконному менеджеру…'
  ];

  async function start(){
    skip = false;
    $('#login').hidden = true; $('#desktop').hidden = true; $('#power').hidden = true;
    const boot = $('#boot');
    boot.hidden = false; boot.classList.remove('fade');
    $('#bootLogo').classList.add('hidden');
    const log = $('#bootLog'); log.textContent = '';

    const sk = () => skip = true;
    addEventListener('keydown', sk); addEventListener('pointerdown', sk);

    for (const l of LINES){
      if (skip){ log.textContent += LINES.join('\n') + '\n'; break; }
      log.textContent += l + '\n';
      await sleep(60 + Math.random() * 120);
    }
    await sleep(skip ? 80 : 420);

    $('#bootLogo').classList.remove('hidden');
    const bar = $('#bootBar'); let p = 0;
    await new Promise(res => {
      const iv = setInterval(() => {
        p += skip ? 34 : 4 + Math.random() * 9;
        bar.style.width = Math.min(100, p) + '%';
        if (p >= 100){ clearInterval(iv); res(); }
      }, 60);
    });
    await sleep(380);

    removeEventListener('keydown', sk); removeEventListener('pointerdown', sk);
    boot.classList.add('fade');
    await sleep(450);
    boot.hidden = true;
    Login.show();
  }

  function enter(name, avatar){
    Z.state.user = name || 'Оператор';
    Z.state.avatar = avatar;
    Z.save();
    Sound.boot();
    const lg = $('#login');
    lg.style.transition = 'opacity .45s'; lg.style.opacity = '0';
    setTimeout(() => { lg.hidden = true; lg.style.opacity = ''; }, 450);
    const d = $('#desktop'); d.hidden = false;
    requestAnimationFrame(() => d.classList.add('on'));
    UI.setUser(Z.state.user);
    setTimeout(() => notify('Добро пожаловать, ' + Z.state.user,
      'Система ЗАРЯ-16 готова к работе.'), 900);
    setTimeout(() => notify('Подсказка',
      'двойной клик — запуск · ПКМ по столу — меню · терминал: «помощь»'), 5200);
  }

  function reboot(){
    UI.closeMenus();
    $('#desktop').hidden = true; $('#desktop').classList.remove('on');
    const p = $('#power'); p.hidden = false;
    $('#powerMsg').innerHTML = 'идёт перезагрузка…<br><span class="dim">не отключайте питание</span>';
    $('#powerBtn').hidden = true;
    setTimeout(start, 950);
  }

  function off(){
    UI.closeMenus();
    $('#desktop').hidden = true; $('#desktop').classList.remove('on');
    const p = $('#power'); p.hidden = false;
    $('#powerMsg').innerHTML = 'ЗАРЯ-16 · сеанс завершён<br><span class="dim">питание можно отключить</span>';
    $('#powerBtn').hidden = false;
  }

  return { start, enter, reboot, off };
})();

/* ── экран входа ──────────────────────────────────────── */
const Login = (() => {
  let avatar = Z.state.avatar || 0;
  const AV = [
    { g:'◈', c:'var(--acc)'  },
    { g:'△', c:'var(--acc2)' },
    { g:'◉', c:'#6fb7ff'     }
  ];
  function show(){
    avatar = Z.state.avatar || 0;
    const box = $('#lgAvatars'); box.innerHTML = '';
    AV.forEach((a, i) => {
      const b = document.createElement('button');
      b.className = 'avatar' + (i === avatar ? ' sel' : '');
      b.style.setProperty('--c', a.c);
      b.textContent = a.g;
      b.onclick = () => { avatar = i; box.querySelectorAll('.avatar').forEach((x, j) =>
        x.classList.toggle('sel', j === i)); Sound.click(); };
      box.appendChild(b);
    });
    $('#lgName').value = Z.state.user !== 'Оператор' ? Z.state.user : '';
    $('#login').hidden = false;
    UI.clock();
  }
  function go(){ Boot.enter($('#lgName').value.trim(), avatar); }

  document.addEventListener('DOMContentLoaded', () => {
    $('#lgEnter').onclick = go;
    $('#lgName').addEventListener('keydown', e => { if (e.key === 'Enter') go(); });
    $('#powerBtn').onclick = () => { $('#power').hidden = true; Boot.start(); };
  });

  return { show };
})();
