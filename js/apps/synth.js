/* ═══ СИНТ · полифонический синтезатор «ПУЛЬС» ═══ */
'use strict';

APPS.synth = {
  title: 'Синт',
  desc: 'аудиостанция',
  size: [620, 420],
  single: true,
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M2 12c2-6 4-6 6 0s4 6 6 0 4-6 6 0"/></svg>',

  launch(body, win){
    body.classList.add('app-synth');
    body.innerHTML = `
      <div class="sy-top">
        <button class="seg on" data-w="sine">синус</button>
        <button class="seg" data-w="square">квадрат</button>
        <button class="seg" data-w="sawtooth">пила</button>
        <div class="oct">октава
          <button data-o="-1">−</button><b class="octv">4</b><button data-o="1">+</button>
        </div>
      </div>
      <canvas></canvas>
      <div class="sy-keys"></div>`;

    const cv = body.querySelector('canvas');
    const g = cv.getContext('2d');
    const keysBox = body.querySelector('.sy-keys');
    let wave = 'sine', oct = 0;
    const voices = new Map();

    /* аудиограф */
    const master = Sound.ac().createGain();
    master.gain.value = .9;
    const analyser = Sound.ac().createAnalyser();
    analyser.fftSize = 1024;
    master.connect(analyser); analyser.connect(Sound.ac().destination);
    const data = new Uint8Array(analyser.fftSize);
    const f = m => 440 * Math.pow(2, (m - 69) / 12);

    function noteOn(m){
      if (voices.has(m)) return;
      Sound.ac();
      const o = Sound.ac().createOscillator();
      const v = Sound.ac().createGain();
      o.type = wave; o.frequency.value = f(m);
      v.gain.setValueAtTime(0.0001, Sound.ac().currentTime);
      v.gain.linearRampToValueAtTime(.14, Sound.ac().currentTime + .015);
      o.connect(v); v.connect(master); o.start();
      voices.set(m, { o, v });
    }
    function noteOff(m){
      const vd = voices.get(m); if (!vd) return;
      voices.delete(m);
      const t = Sound.ac().currentTime;
      vd.v.gain.cancelScheduledValues(t);
      vd.v.gain.setValueAtTime(vd.v.gain.value, t);
      vd.v.gain.exponentialRampToValueAtTime(.0001, t + .22);
      vd.o.stop(t + .3);
    }
    const stopAll = () => [...voices.keys()].forEach(noteOff);

    /* клавиатура: 8 белых + 5 чёрных */
    const WHITES = [0, 2, 4, 5, 7, 9, 11, 12];
    const LABELS = ['C','D','E','F','G','A','B','C'];
    const BLACKS = [{ s:1, p:1 }, { s:3, p:2 }, { s:6, p:4 }, { s:8, p:5 }, { s:10, p:6 }];
    const keyEls = new Map();

    WHITES.forEach((semi, i) => {
      const k = document.createElement('button');
      k.className = 'k-w';
      k.innerHTML = `<span class="k-lab">${LABELS[i]}</span>`;
      keysBox.appendChild(k);
      bindKey(k, semi);
      keyEls.set(semi, k);
    });
    BLACKS.forEach(b => {
      const k = document.createElement('button');
      k.className = 'k-b';
      k.style.left = `calc(${b.p * (100 / 8)}% - 3.5%)`;
      keysBox.appendChild(k);
      bindKey(k, b.s);
      keyEls.set(b.s, k);
    });

    function bindKey(el, semi){
      const midi = () => 60 + oct * 12 + semi;
      el.addEventListener('pointerdown', e => { e.preventDefault(); noteOn(midi()); el.classList.add('down'); });
      ['pointerup','pointerleave'].forEach(ev =>
        el.addEventListener(ev, () => { noteOff(midi()); el.classList.remove('down'); }));
    }

    /* физическая клавиатура */
    const MAP = { a:0, w:1, s:2, e:3, d:4, f:5, t:6, g:7, y:8, h:9, u:10, j:11, k:12 };
    const held = new Set();
    const kd = e => {
      if (WM.activeApp() !== 'synth' || e.repeat) return;
      if (e.target.matches('input,textarea')) return;
      const semi = MAP[e.key.toLowerCase()];
      if (semi == null) return;
      e.preventDefault();
      const m = 60 + oct * 12 + semi;
      held.add(semi); noteOn(m);
      keyEls.get(semi)?.classList.add('down');
    };
    const ku = e => {
      const semi = MAP[e.key.toLowerCase()];
      if (semi == null || !held.has(semi)) return;
      held.delete(semi);
      noteOff(60 + oct * 12 + semi);
      keyEls.get(semi)?.classList.remove('down');
    };
    document.addEventListener('keydown', kd);
    document.addEventListener('keyup', ku);

    /* панель */
    body.querySelectorAll('.seg').forEach(b => b.onclick = () => {
      body.querySelectorAll('.seg').forEach(x => x.classList.remove('on'));
      b.classList.add('on'); wave = b.dataset.w; Sound.click();
    });
    const octv = body.querySelector('.octv');
    body.querySelectorAll('[data-o]').forEach(b => b.onclick = () => {
      oct = Math.min(2, Math.max(-2, oct + +b.dataset.o));
      octv.textContent = 4 + oct; stopAll(); Sound.click();
    });

    /* осциллограф */
    let raf = 0;
    function draw(){
      raf = requestAnimationFrame(draw);
      const w = cv.width = cv.clientWidth, h = cv.height = cv.clientHeight;
      g.clearRect(0, 0, w, h);
      analyser.getByteTimeDomainData(data);
      const s = getComputedStyle(document.documentElement);
      g.strokeStyle = s.getPropertyValue('--acc').trim();
      g.lineWidth = 1.6; g.beginPath();
      for (let i = 0; i < data.length; i += 2){
        const x = i / data.length * w, y = data[i] / 255 * h;
        i ? g.lineTo(x, y) : g.moveTo(x, y);
      }
      g.stroke();
    }
    draw();

    win.hooks.onClose = () => {
      stopAll();
      cancelAnimationFrame(raf);
      document.removeEventListener('keydown', kd);
      document.removeEventListener('keyup', ku);
      try { master.disconnect(); analyser.disconnect(); } catch(e){}
    };
  }
};