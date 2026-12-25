/* ═══ ТЕРМИНАЛ · командная строка ЗАРЯ-16 ═══ */
'use strict';

APPS.terminal = {
  title: 'Терминал',
  desc: 'командная строка',
  size: [660, 430],
  desktop: true,
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="1"/><path d="m7 9 3 3-3 3"/><path d="M13 15h4"/></svg>',

  launch(body, win){
    body.classList.add('app-term');
    body.innerHTML = `
      <div class="t-out"></div>
      <div class="t-in"><span class="t-ps"></span><input autocomplete="off" spellcheck="false"></div>`;
    const out = body.querySelector('.t-out');
    const inp = body.querySelector('input');
    const psEl = body.querySelector('.t-ps');

    let cwd = [], hist = [], hi = -1;
    const ps = () => `${Z.state.user.toLowerCase()}@заря ${cwd.length ? '/' + cwd.join('/') : '~'} $`;
    const refresh = () => psEl.textContent = ps();

    function print(html, cls){
      const d = document.createElement('div');
      if (cls) d.className = cls;
      d.innerHTML = html;
      out.appendChild(d);
      out.scrollTop = out.scrollHeight;
    }
    const uptime = () => {
      const m = Math.floor((Date.now() - Z.bootAt) / 60000);
      return m < 60 ? m + ' мин' : Math.floor(m / 60) + ' ч ' + (m % 60) + ' мин';
    };

    /* ── команды ── */
    const OPEN_ALIAS = {
      'терминал':'terminal','заметки':'notes','файлы':'files','проводник':'files',
      'синт':'synth','музыка':'synth','монитор':'monitor','краска':'paint','пейнт':'paint',
      'настройки':'settings','система':'settings'
    };
    const THEME_ALIAS = { 'янтарь':'amber','кобальт':'cobalt','гранат':'garnet' };
    const WALL_ALIAS  = { 'орбита':'orbit','сетка':'grid','волна':'wave','шум':'noise' };

    const CMDS = {
      'помощь': help, 'help': help,
      'clear': clear, 'очистить': clear, 'cls': clear,
      'о': about, 'about': about,
      'ls': ls, 'dir': ls,
      'cd': cd, 'pwd': () => '/' + cwd.join('/'),
      'cat': cat, 'тип': cat,
      'echo': a => esc(a.join(' ')), 'эхо': a => esc(a.join(' ')),
      'date': date, 'время': date, 'time': () => {
        const d = new Date(); return p2(d.getHours()) + ':' + p2(d.getMinutes()) + ':' + p2(d.getSeconds());
      },
      'whoami': () => esc(Z.state.user),
      'uname': () => 'ЗАРЯ-16 «космос» · ядро 3.2.0 · процессор квант-86 · ' + innerWidth + '×' + innerHeight,
      'neofetch': neofetch, 'нео': neofetch,
      'open': open, 'открыть': open,
      'тема': theme, 'theme': theme,
      'обои': wall, 'wall': wall,
      'звук': sound, 'sound': sound,
      'history': () => hist.map((h, i) => ` ${p2(i + 1)}  ${esc(h)}`).join('\n') || 'пусто',
      'cowsay': cowsay, 'корова': cowsay,
      'кофе': coffee, 'coffee': coffee,
      'sudo': () => `проверка полномочий… отказано.\nоператор «${esc(Z.state.user)}» не имеет уровня Ω.\nинцидент записан в /система/журнал.безопасности`,
      'выход': () => { setTimeout(() => WM.close(win.id), 150); return 'сеанс завершается…'; },
      'exit': () => CMDS['выход'](),
      'reboot': () => { setTimeout(Boot.reboot, 900); return 'перезагрузка через 900 мс…'; },
      'перезагрузка': () => CMDS.reboot(),
      'shutdown': () => { setTimeout(Boot.off, 900); return 'завершение работы через 900 мс…'; },
      'выключение': () => CMDS.shutdown()
    };

    function help(){
      return [
        '<span class="c-ac">команды ЗАРЯ-16</span>',
        '',
        ' помощь           список команд          нео            портрет системы',
        ' время            дата и время           кто-я          имя оператора',
        ' очистка          очистить экран         история        мои команды',
        ' эхо [текст]      вывести текст          выход          закрыть терминал',
        '',
        '<span class="c-a2">файлы</span>',
        ' ls               список каталога        кат [файл]     показать файл',
        ' кд [каталог]     перейти (… / имя)      путь           текущий каталог',
        '',
        '<span class="c-a2">система</span>',
        ' открыть [что]    запустить приложение   тема [имя]     янтарь|кобальт|гранат',
        ' обои [имя]       орбита|сетка|волна|шум звук вкл|выкл  переключить звук',
        ' корова [текст]   мудрость               кофе           пауза',
        ' перезагрузка     …                      выключение     …'
      ].join('\n');
    }
    function about(){
      return 'ЗАРЯ-16 «космос»\nконцептуальная ОС в одном окне браузера.\n' +
        'оконный менеджер «иллюминатор» · звук «пульс» · 7 приложений.\n' +
        'всё написано вручную: html + css + js, без сервера.';
    }
    function clear(){ out.innerHTML = ''; return null; }
    function ls(args){
      const node = fsGet(args[0] ? [...cwd, ...args[0].split('/')] : cwd);
      if (!node || !node.d) return '<span class="c-er">ls: нет такого каталога</span>';
      const names = Object.keys(node.c);
      if (!names.length) return '<span class="c-dm">пусто</span>';
      return names
        .sort((a, b) => (node.c[b].d ? 1 : 0) - (node.c[a].d ? 1 : 0) || a.localeCompare(b, 'ru'))
        .map(n => node.c[n].d ? `<span class="c-a2">${n}/</span>` : n).join('   ');
    }
    function cd(args){
      const t = (args[0] || '~').trim();
      if (t === '/' || t === '~') { cwd = []; return null; }
      const parts = t.split('/').filter(Boolean);
      for (const seg of parts){
        if (seg === '.'){ continue; }
        if (seg === '..'){ cwd.pop(); continue; }
        const node = fsGet([...cwd, seg]);
        if (node && node.d) cwd.push(seg);
        else return `<span class="c-er">cd: нет каталога «${esc(seg)}»</span>`;
      }
      return null;
    }
    function cat(args){
      if (!args[0]) return '<span class="c-er">cat: укажите файл</span>';
      const node = fsGet([...cwd, ...args[0].split('/')]);
      if (!node) return `<span class="c-er">cat: «${esc(args[0])}» не найден</span>`;
      if (node.d) return '<span class="c-er">cat: это каталог</span>';
      return esc(node.c);
    }
    function date(){
      const d = new Date();
      return `${WEEK[d.getDay()]}, ${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()} г.`;
    }
    function open(args){
      const key = (args[0] || '').toLowerCase();
      const id = OPEN_ALIAS[key] || (APPS[key] ? key : null);
      if (!id) return '<span class="c-er">открыть: неизвестное приложение. доступны: ' +
        Object.keys(OPEN_ALIAS).join(', ') + '</span>';
      WM.open(id);
      return '<span class="c-ok">запуск: ' + APPS[id].title.toLowerCase() + '…</span>';
    }
    function theme(args){
      const t = THEME_ALIAS[(args[0] || '').toLowerCase()];
      if (!t) return 'варианты: ' + Object.keys(THEME_RU).join(' · ');
      setTheme(t);
      return '<span class="c-ok">тема: ' + THEME_RU[t] + '</span>';
    }
    function wall(args){
      const w = WALL_ALIAS[(args[0] || '').toLowerCase()];
      if (!w) return 'варианты: ' + Object.keys(WALL_RU).join(' · ');
      setWall(w);
      return '<span class="c-ok">обои: ' + WALL_RU[w] + '</span>';
    }
    function sound(args){
      const v = (args[0] || '').toLowerCase();
      if (v === 'вкл' || v === 'on') Z.state.sound = true;
      else if (v === 'выкл' || v === 'off') Z.state.sound = false;
      else return 'звук сейчас: ' + (Z.state.sound ? 'вкл' : 'выкл') + '. звук вкл|выкл';
      Z.save(); document.dispatchEvent(new Event('z:changed'));
      return 'звук: ' + (Z.state.sound ? 'вкл' : 'выкл');
    }
    function neofetch(){
      const art =
        '      ▄▄▄▄▄▄▄▄▄▄▄\n' +
        '    ▄█▀ ▒▒▒▒▒▒▒ ▀█▄\n' +
        '   █▀ ▒▒ ◈◈◈◈◈ ▒▒ ▀█\n' +
        '   █ ▒▒ ◈ ЗАРЯ ◈ ▒▒ █\n' +
        '   █▄ ▒▒ ◈◈◈◈◈ ▒▒ ▄█\n' +
        '    ▀█▄ ▒▒▒▒▒▒▒ ▄█▀\n' +
        '      ▀▀▀▀▀▀▀▀▀▀▀';
      const info = [
        ['оператор', esc(Z.state.user)],
        ['ОС', 'ЗАРЯ-16 «космос»'],
        ['ядро', '3.2.0 · квант-86'],
        ['оконный менеджер', 'иллюминатор в3'],
        ['обои', WALL_RU[Z.state.wall] + ' · ' + THEME_RU[Z.state.theme]],
        ['память', Math.min(64, 22 + wins_count() * 7) + ' МБ / 64 МБ'],
        ['аптайм', uptime()],
        ['разрешение', innerWidth + '×' + innerHeight]
      ];
      const rows = info.map(([k, v]) => `<b>${k}</b><span>${v}</span>`).join('');
      return `<span class="c-ac">${art}</span>\n\n<span class="neo">${rows}</span>`;
    }
    const wins_count = () => WM.list().length;
    function cowsay(args){
      const t = esc(args.join(' ') || 'заря жива');
      const line = '─'.repeat(t.length + 2);
      return ` ┌${line}┐\n │ ${t} │\n └${line}┘\n        \\\n         \\\n          ◕ ᴥ ◕`;
    }
    function coffee(){
      return '      ( (\n       ) )\n    ┌─────┐\n    │▒▒▒▒▒│]\n    │▒▒▒▒▒│\n    └─────┘\n\nкофе готов. пауза — тоже часть работы.';
    }

    /* ── цикл ввода ── */
    function run(raw){
      const cmd = raw.trim().split(/\s+/);
      const name = (cmd.shift() || '').toLowerCase();
      if (!name) return;
      hist.push(raw); hi = hist.length;
      print(`<span class="c-ac">${esc(ps())}</span> ${esc(raw)}`);
      const fn = CMDS[name];
      if (!fn){
        print(`команда не найдена: ${esc(name)} · введите <span class="c-ac">помощь</span>`, 'c-er');
        Sound.error();
        return;
      }
      const res = fn(cmd);
      if (res != null) print(res);
      refresh();
    }

    inp.addEventListener('keydown', e => {
      if (e.key === 'Enter'){ const v = inp.value; inp.value = ''; run(v); }
      else if (e.key === 'ArrowUp'){ e.preventDefault(); if (hi > 0) hi--; inp.value = hist[hi] || ''; }
      else if (e.key === 'ArrowDown'){ e.preventDefault(); if (hi < hist.length) hi++; inp.value = hist[hi] || ''; }
    });
    body.addEventListener('click', () => inp.focus());

    refresh();
    print('<span class="c-ac">ЗАРЯ-16</span> · терминал · сборка 16.3 «космос»');
    print('введите <span class="c-a2">помощь</span>, чтобы получить список команд.<span class="blink">▍</span>');
    setTimeout(() => inp.focus(), 60);
  }
};