/* ════════════════════════════════════════════════════════
   Оконный менеджер «ИЛЛЮМИНАТОР»
   перетаскивание · ресайз · фокус · свернуть/развернуть
   ════════════════════════════════════════════════════════ */
'use strict';

const WM = (() => {
  const wins = new Map();
  let zTop = 100, seq = 0, activeId = null;

  const area = () => $('#windows');
  const changed = () => document.dispatchEvent(new Event('wm:changed'));

  function create(appId){
    const app = APPS[appId];
    const id = ++seq;
    const el = document.createElement('section');
    el.className = 'window';

    const a = area();
    const aw = a.clientWidth || innerWidth, ah = a.clientHeight || (innerHeight - 52);
    const [RW, RH] = app.size || [560, 380];
    const w = Math.min(RW, aw - 20), h = Math.min(RH, ah - 20);
    const off = ((seq - 1) % 5) * 28;
    el.style.cssText =
      `width:${w}px;height:${h}px;` +
      `left:${Math.max(8, (aw - w) / 2 + off)}px;` +
      `top:${Math.max(8, (ah - h) / 2.4 + off)}px;` +
      `z-index:${++zTop}`;

    el.innerHTML = `
      <header class="win-head">
        <div class="win-title"><span class="win-ic">${app.icon}</span>${app.title}</div>
        <div class="win-btns">
          <button class="wb wb-min" title="свернуть"></button>
          <button class="wb wb-max" title="развернуть"></button>
          <button class="wb wb-x"   title="закрыть"></button>
        </div>
      </header>
      <div class="win-body"></div>
      <div class="win-grip"></div>`;
    a.appendChild(el);

    const win = { id, appId, el, min:false, hooks:{} };
    wins.set(id, win);

    el.querySelector('.wb-x').onclick   = () => close(id);
    el.querySelector('.wb-min').onclick = () => minimize(id);
    el.querySelector('.wb-max').onclick = () => toggleMax(id);
    el.querySelector('.win-head').addEventListener('dblclick', e => {
      if (!e.target.closest('.wb')) toggleMax(id);
    });

    drag(el, win);
    grip(el, win);
    el.addEventListener('pointerdown', () => focus(id), true);

    try { app.launch(el.querySelector('.win-body'), win); }
    catch(err){ console.error('[приложение ' + appId + ']', err); }

    focus(id); Sound.open(); changed();
    return win;
  }

  function open(appId){
    const app = APPS[appId];
    if (!app) return null;
    if (app.single){
      for (const w of wins.values()) if (w.appId === appId){
        if (w.min) restore(w);
        focus(w.id);
        return w;
      }
    }
    return create(appId);
  }

  function drag(el, win){
    const head = el.querySelector('.win-head');
    head.addEventListener('pointerdown', e => {
      if (e.target.closest('.wb') || win.el.classList.contains('max')) return;
      e.preventDefault();
      const sx = e.clientX, sy = e.clientY, ol = el.offsetLeft, ot = el.offsetTop;
      const move = ev => {
        const a = area();
        const x = Math.min(Math.max(ol + ev.clientX - sx, -el.offsetWidth + 90), a.clientWidth - 60);
        const y = Math.min(Math.max(ot + ev.clientY - sy, 0), a.clientHeight - 44);
        el.style.left = x + 'px'; el.style.top = y + 'px';
      };
      const up = () => {
        removeEventListener('pointermove', move); removeEventListener('pointerup', up);
        document.body.classList.remove('dragging');
      };
      addEventListener('pointermove', move); addEventListener('pointerup', up);
      document.body.classList.add('dragging');
    });
  }

  function grip(el, win){
    const g = el.querySelector('.win-grip');
    g.addEventListener('pointerdown', e => {
      if (win.el.classList.contains('max')) return;
      e.preventDefault(); e.stopPropagation();
      const sx = e.clientX, sy = e.clientY, ow = el.offsetWidth, oh = el.offsetHeight;
      const move = ev => {
        el.style.width  = Math.max(320, ow + ev.clientX - sx) + 'px';
        el.style.height = Math.max(220, oh + ev.clientY - sy) + 'px';
      };
      const up = () => { removeEventListener('pointermove', move); removeEventListener('pointerup', up); };
      addEventListener('pointermove', move); addEventListener('pointerup', up);
    });
  }

  function focus(id){
    const w = wins.get(id); if (!w) return;
    activeId = id;
    w.el.style.zIndex = ++zTop;
    wins.forEach(x => x.el.classList.remove('active'));
    w.el.classList.add('active');
    changed();
  }

  function minimize(id){
    const w = wins.get(id); if (!w) return;
    w.min = true; w.el.classList.add('wmin');
    if (activeId === id){ activeId = null; focusTop(); }
    changed();
  }
  function restore(w){ w.min = false; w.el.classList.remove('wmin'); }

  function toggleMax(id){
    const w = wins.get(id); if (!w) return;
    w.el.classList.toggle('max'); Sound.click();
  }

  function close(id){
    const w = wins.get(id); if (!w) return;
    if (w.hooks.onClose) { try { w.hooks.onClose(); } catch(e){} }
    wins.delete(id);
    w.el.classList.add('closing');
    setTimeout(() => w.el.remove(), 170);
    if (activeId === id){ activeId = null; focusTop(); }
    Sound.close(); changed();
  }

  function focusTop(){
    let top = null, zz = -1;
    wins.forEach(w => { const z = +w.el.style.zIndex || 0; if (z > zz){ zz = z; top = w; } });
    if (top) focus(top.id); else changed();
  }

  return {
    open, close, focus, minimize, restore,
    list: () => [...wins.values()],
    get activeId(){ return activeId; },
    activeApp: () => activeId && wins.get(activeId) ? wins.get(activeId).appId : null
  };
})();