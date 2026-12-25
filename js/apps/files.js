/* ═══ ФАЙЛЫ · проводник по псевдо-ФС ═══ */
'use strict';

APPS.files = {
  title: 'Файлы',
  desc: 'проводник',
  size: [660, 430],
  single: true,
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7v11a1 1 0 0 0 1 1h16a1 1 0 0 0 1-1V9a1 1 0 0 0-1-1h-8l-2-2H4a1 1 0 0 0-1 1z"/></svg>',

  launch(body){
    const DIR_I = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7v11a1 1 0 0 0 1 1h16a1 1 0 0 0 1-1V9a1 1 0 0 0-1-1h-8l-2-2H4a1 1 0 0 0-1 1z"/></svg>';
    const FIL_I = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h9l4 4v14H6z"/><path d="M15 3v4h4"/></svg>';

    body.classList.add('app-files');
    body.innerHTML = `
      <div class="f-crumbs"></div>
      <div class="f-main">
        <div class="f-list"></div>
        <div class="f-prev"><div class="f-empty">выберите файл для просмотра</div></div>
      </div>
      <div class="f-status"></div>`;
    const crumbs = body.querySelector('.f-crumbs');
    const list = body.querySelector('.f-list');
    const prev = body.querySelector('.f-prev');
    const status = body.querySelector('.f-status');

    let path = [];

    function render(){
      const node = fsGet(path);
      crumbs.innerHTML = `<span class="crumb" data-i="-1">◈ корень</span>` +
        path.map((seg, i) => `<span class="cr-sep">/</span><span class="crumb" data-i="${i}">${esc(seg)}</span>`).join('');
      crumbs.querySelectorAll('.crumb').forEach(el =>
        el.onclick = () => { path = path.slice(0, +el.dataset.i + 1); render(); });

      const entries = Object.entries(node.c)
        .sort((a, b) => (b[1].d ? 1 : 0) - (a[1].d ? 1 : 0) || a[0].localeCompare(b[0], 'ru'));

      list.innerHTML = entries.length ? entries.map(([n, v]) => `
        <div class="f-row ${v.d ? 'dir' : ''}" data-n="${esc(n)}">
          <span class="f-ic">${v.d ? DIR_I : FIL_I}</span>
          <span class="f-name">${esc(n)}</span>
          <span class="f-meta">${v.d ? 'каталог' : v.c.length + ' Б'}</span>
        </div>`).join('')
        : '<div class="f-empty">каталог пуст</div>';

      list.querySelectorAll('.f-row').forEach(row => {
        row.onclick = () => {
          const n = row.dataset.n, v = node.c[n];
          list.querySelectorAll('.f-row').forEach(r => r.classList.remove('sel'));
          row.classList.add('sel');
          if (v.d){ path.push(n); render(); }
          else {
            prev.innerHTML = `<b>${esc(n)}</b><pre>${esc(v.c)}</pre>` +
              (n.endsWith('.текст') ? '<button class="f-openbtn">открыть в заметках ▸</button>' : '');
            const b = prev.querySelector('.f-openbtn');
            if (b) b.onclick = () => {
              localStorage.setItem('zarya.notes.inject', v.c);
              WM.open('notes');
              notify('Файлы', '«' + n + '» открыт в заметках');
            };
          }
          Sound.click();
        };
      });

      status.textContent = `${entries.length} объектов · /${path.join('/')}`;
    }
    render();
  }
};
