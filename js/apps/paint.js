/* ═══ КРАСКА · графический планшет ═══ */
'use strict';

APPS.paint = {
  title: 'Краска',
  desc: 'графический планшет',
  size: [620, 440],
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20c4.5 0 4.5-3 6.5-5l6-6L20 12.5l-6 6c-2 2-5 1.5-10 1.5z"/><path d="M14.5 7 17 9.5"/><circle cx="18.5" cy="5.5" r="1.5"/></svg>',

  launch(body){
    const PAPER = '#eef2f0';
    const COLORS = ['#12212b','#ff6b5e','#ffb454','#45d6c0','#6fb7ff','#ffd166','#eef2f0'];
    body.classList.add('app-paint');
    body.innerHTML = `
      <div class="p-bar">
        ${COLORS.map((c, i) => `<button class="sw ${i ? '' : 'on'}" data-c="${c}" style="background:${c}"></button>`).join('')}
        <label class="p-size">кисть <input type="range" min="1" max="30" value="4"><b class="pv">4</b></label>
        <button class="p-btn p-clear">очистить</button>
      </div>
      <div class="p-wrap"><canvas></canvas></div>`;

    const wrap = body.querySelector('.p-wrap');
    const cv = body.querySelector('canvas');
    const ctx = cv.getContext('2d');
    let color = COLORS[0], size = 4, drawing = false;

    function fit(){
      const old = document.createElement('canvas');
      old.width = cv.width || 1; old.height = cv.height || 1;
      old.getContext('2d').drawImage(cv, 0, 0);
      cv.width = wrap.clientWidth; cv.height = wrap.clientHeight;
      ctx.fillStyle = PAPER; ctx.fillRect(0, 0, cv.width, cv.height);
      ctx.drawImage(old, 0, 0);
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    }
    new ResizeObserver(fit).observe(wrap);
    fit();

    const pos = e => {
      const r = cv.getBoundingClientRect();
      return [e.clientX - r.left, e.clientY - r.top];
    };
    cv.addEventListener('pointerdown', e => {
      drawing = true; cv.setPointerCapture(e.pointerId);
      const [x, y] = pos(e);
      ctx.beginPath(); ctx.moveTo(x, y);
      ctx.strokeStyle = color; ctx.lineWidth = size;
      ctx.lineTo(x + .01, y + .01); ctx.stroke();
    });
    cv.addEventListener('pointermove', e => {
      if (!drawing) return;
      const [x, y] = pos(e);
      ctx.lineTo(x, y); ctx.stroke();
    });
    ['pointerup','pointerleave'].forEach(ev =>
      cv.addEventListener(ev, () => drawing = false));

    body.querySelectorAll('.sw').forEach(b => b.onclick = () => {
      body.querySelectorAll('.sw').forEach(x => x.classList.remove('on'));
      b.classList.add('on'); color = b.dataset.c; Sound.click();
    });
    const rng = body.querySelector('input[type=range]');
    const pv = body.querySelector('.pv');
    rng.oninput = () => { size = +rng.value; pv.textContent = size; };
    body.querySelector('.p-clear').onclick = () => {
      ctx.fillStyle = PAPER; ctx.fillRect(0, 0, cv.width, cv.height); Sound.click();
    };
  }
};