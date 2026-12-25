/* ═══ МОНИТОР · графики ЦП/памяти + процессы ═══ */
'use strict';

APPS.monitor = {
  title: 'Монитор',
  desc: 'системный монитор',
  size: [560, 440],
  single: true,
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="13" rx="1"/><path d="M6 11h2.5l1.5-3.5 2.5 6 1.5-2.5H18"/><path d="M9 21h6"/></svg>',

  launch(body, win){
    body.classList.add('app-mon');
    body.innerHTML = `
      <canvas></canvas>
      <div class="m-legend">
        <span class="cpu">ЦП <b>0%</b></span>
        <span class="ram">ПАМЯТЬ <b>0%</b></span>
      </div>
      <div class="m-proc"><table>
        <thead><tr><th>процесс</th><th>цп</th><th>нагрузка</th></tr></thead>
        <tbody></tbody>
      </table></div>`;

    const cv = body.querySelector('canvas');
    const g = cv.getContext('2d');
    const cpuEl = body.querySelector('.cpu b');
    const ramEl = body.querySelector('.ram b');
    const tb = body.querySelector('tbody');

    const PROCS = [
      { n:'ядро.заря',      m:12 }, { n:'иллюминатор', m:9 },
      { n:'обои.демон',     m:6  }, { n:'пульс.аудио', m:4 },
      { n:'сеть.марс',      m:2  }, { n:'хроно.служба', m:1 }
    ];
    tb.innerHTML = PROCS.map(p => `
      <tr><td>${p.n}</td><td class="pc">0%</td>
      <td><span class="track"><i class="bar" style="width:0%"></i></span></td></tr>`).join('');

    const N = 64;
    let cpu = Array(N).fill(20), ram = Array(N).fill(55);
    let cV = 24, rV = 55;

    function tick(){
      cV = Math.min(96, Math.max(3, cV + rnd(-13, 13)));
      rV = Math.min(88, Math.max(38, rV + rnd(-4, 4)));
      cpu.push(cV); cpu.shift();
      ram.push(rV); ram.shift();
      cpuEl.textContent = Math.round(cV) + '%';
      ramEl.textContent = Math.round(rV) + '%';
      tb.querySelectorAll('tr').forEach((tr, i) => {
        const v = Math.max(1, Math.round(cV * (PROCS[i].m / 34) + rnd(-3, 3)));
        tr.querySelector('.pc').textContent = v + '%';
        tr.querySelector('.bar').style.width = Math.min(100, v * 2.4) + '%';
      });
      draw();
    }

    function draw(){
      const s = getComputedStyle(document.documentElement);
      const acc = s.getPropertyValue('--acc').trim();
      const acc2 = s.getPropertyValue('--acc2').trim();
      const w = cv.width = cv.clientWidth;
      const h = cv.height = cv.clientHeight;
      g.clearRect(0, 0, w, h);
      g.strokeStyle = 'rgba(255,255,255,.06)';
      g.lineWidth = 1;
      for (let x = 0; x <= w; x += 26){ g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
      for (let y = 0; y <= h; y += h / 4){ g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }

      const line = (arr, color, fill) => {
        g.beginPath();
        arr.forEach((v, i) => {
          const x = i / (N - 1) * w, y = h - v / 100 * h;
          i ? g.lineTo(x, y) : g.moveTo(x, y);
        });
        g.strokeStyle = color; g.lineWidth = 1.6; g.stroke();
        if (fill){
          g.lineTo(w, h); g.lineTo(0, h); g.closePath();
          g.fillStyle = fill; g.fill();
        }
      };
      line(ram, acc2, null);
      line(cpu, acc, rgba(acc.startsWith('#') ? acc : '#ffb454', .08));
    }

    tick();
    const iv = setInterval(tick, 500);
    win.hooks.onClose = () => clearInterval(iv);
  }
};