/* ════════════════════════════════════════════════════════
   ЗАРЯ-16 · ЯДРО: состояние · звук · темы · псевдо-ФС
   ════════════════════════════════════════════════════════ */
'use strict';

const $  = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const p2 = n => String(n).padStart(2, '0');
const rnd = (a, b) => a + Math.random() * (b - a);
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const rgba = (hex, a) => {
  let h = hex.replace('#',''); if (h.length === 3) h = h.split('').map(c=>c+c).join('');
  const n = parseInt(h, 16);
  return `rgba(${n>>16&255},${n>>8&255},${n&255},${a})`;
};

const DAYS  = ['ВС','ПН','ВТ','СР','ЧТ','ПТ','СБ'];
const WEEK  = ['воскресенье','понедельник','вторник','среда','четверг','пятница','суббота'];
const MONTHS= ['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'];

/* ── состояние (переживает перезагрузку страницы) ─────── */
const Z = (() => {
  const DEF = { user:'Оператор', avatar:0, theme:'amber', wall:'orbit', sound:true };
  let state = { ...DEF };
  try { state = { ...DEF, ...JSON.parse(localStorage.getItem('zarya.state') || '{}') }; } catch(e){}
  const save = () => { try { localStorage.setItem('zarya.state', JSON.stringify(state)); } catch(e){} };
  return { get state(){ return state; }, save, bootAt: Date.now() };
})();

/* ── темы и обои ──────────────────────────────────────── */
const THEMES = ['amber','cobalt','garnet'];
const WALLS  = ['orbit','grid','wave','noise'];
const THEME_RU = { amber:'янтарь', cobalt:'кобальт', garnet:'гранат' };
const WALL_RU  = { orbit:'орбита', grid:'сетка', wave:'волна', noise:'шум' };

function setTheme(t){
  if (!THEMES.includes(t)) return false;
  Z.state.theme = t;
  document.documentElement.dataset.theme = t;
  Z.save();
  if (window.Wall) Wall.palette();
  document.dispatchEvent(new Event('z:changed'));
  return true;
}
function cycleTheme(){ return setTheme(THEMES[(THEMES.indexOf(Z.state.theme)+1) % THEMES.length]); }

function setWall(w){
  if (!WALLS.includes(w)) return false;
  Z.state.wall = w; Z.save();
  document.dispatchEvent(new Event('z:changed'));
  return true;
}
function cycleWall(){ return setWall(WALLS[(WALLS.indexOf(Z.state.wall)+1) % WALLS.length]); }

/* ── звуковой демон «ПУЛЬС» ───────────────────────────── */
const Sound = (() => {
  let ctx = null;
  const ac = () => {
    if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch(e){} }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  };
  function tone(f=440, d=.08, type='square', g=.04, when=0){
    if (!Z.state.sound) return;
    const c = ac(); if (!c) return;
    const t = c.currentTime + when;
    const o = c.createOscillator(), v = c.createGain();
    o.type = type; o.frequency.value = f;
    v.gain.setValueAtTime(0.0001, t);
    v.gain.linearRampToValueAtTime(g, t + .012);
    v.gain.exponentialRampToValueAtTime(.0001, t + d);
    o.connect(v); v.connect(c.destination);
    o.start(t); o.stop(t + d + .06);
  }
  return {
    tone, ac,
    click(){ tone(560, .045, 'square', .025); },
    open(){ tone(392, .07, 'triangle', .05); tone(587, .1, 'triangle', .05, .06); },
    close(){ tone(587, .06, 'triangle', .04); tone(392, .1, 'triangle', .04, .05); },
    notify(){ tone(784, .09, 'sine', .06); tone(1046, .13, 'sine', .05, .09); },
    error(){ tone(150, .2, 'sawtooth', .05); },
    boot(){ [262, 330, 392, 523].forEach((f,i) => tone(f, .24, 'triangle', .06, i*.13)); }
  };
})();

/* ── реестр приложений ────────────────────────────────── */
const APPS = {};
const APP_ORDER = ['terminal','files','notes','monitor','synth','paint','settings'];

/* ── псевдо-файловая система ──────────────────────────── */
const FS = {
  'дом': { d:1, c: {
    'заметки': { d:1, c: {
      'приветствие.текст': { c:
        'Добро пожаловать, оператор!\n\n' +
        'Вы вошли в ЗАРЯ-16 — концептуальную операционную систему,\n' +
        'целиком построенную на HTML, CSS и JavaScript.\n\n' +
        'Каждое окно здесь настоящее: перетаскивайте, сворачивайте,\n' +
        'разворачивайте двойным кликом по заголовку.' },
      'план.текст': { c:
        '1. запустить «Синт» и сыграть мелодию;\n' +
        '2. сменить обои на «сетку»;\n' +
        '3. написать что-нибудь в «Заметках»;\n' +
        '4. изучить команды терминала (введите «помощь»).' }
    }},
    'архив': { d:1, c: {
      'полёт-01.журнал': { c: '[журнал полёта · зашифровано · 14.03.1986]' },
      'сигнал.волна':    { c: '[бинарные данные · 2.4 МБ · спектр чист]' }
    }}
  }},
  'система': { d:1, c: {
    'ядро.заря':           { c: '[исполняемый модуль ядра · не редактировать]' },
    'конф.системы':        { c: 'тема:    янтарь\nобои:    орбита\nзвук:    вкл\nпамять:  64 МБ' },
    'журнал.безопасности': { c: 'покушений на повышение привилегий: 0' }
  }},
  'программы': { d:1, c: {
    'иллюминатор.ом': { c: '[оконный менеджер · активен]' },
    'пульс.аудио':    { c: '[звуковой демон · активен]' }
  }}
};
/* вернуть узел по массиву пути, начиная с корня */
function fsGet(path){
  return path.reduce((node, key) => (node && node.d && node.c[key]) || null, { d:1, c: FS });
}

function notify(title, body){ UI.toast(title, body); }