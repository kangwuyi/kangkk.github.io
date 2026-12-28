(function (global) {
  const YEARS = new Array(2026, 2025, 2024, 2023);
  const LEVELS = new Array(0, 1, 2, 3, 4);
  const MONTHS = new Array('Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec');
  const WKDAYS = new Array('', 'Mon', '', 'Wed', '', 'Fri', '');

  function el(tag, cls, text) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  }

  function buildYearGrid(yr, pid, dataMap, opts, tip) {
    const board = el('div', 'hboard');
    const jan1 = new Date(yr, 0, 1);
    const offset = jan1.getDay();
    const days = yr % 4 === 0 ? 366 : 365;
    const totalCols = Math.ceil((offset + days) / 7);

    if (opts.showMonths) {
      const mRow = el('div', 'months');
      if (opts.showWeekdays) mRow.style.paddingLeft = '30px';
      let lastMonth = -1;
      for (let c = 0; c < totalCols; c++) {
        const sp = el('span');
        const dayIdx = c * 7 - offset;
        const d = new Date(yr, 0, 1 + Math.max(0, dayIdx));
        if (d.getFullYear() === yr && d.getMonth() !== lastMonth) {
          sp.textContent = MONTHS[d.getMonth()];
          lastMonth = d.getMonth();
        }
        mRow.appendChild(sp);
      }
      board.appendChild(mRow);
    }

    const body = el('div', 'hbody');
    if (opts.showWeekdays) {
      const wCol = el('div', 'wkdays');
      wCol.style.width = '22px';
      WKDAYS.forEach(w => wCol.appendChild(el('span', '', w)));
      body.appendChild(wCol);
    }

    const grid = el('div', 'grid');
    for (let p = 0; p < offset; p++) grid.appendChild(el('div', 'cell pad'));

    let yrTotal = 0;
    for (let i = 0; i < days; i++) {
      const d = new Date(yr, 0, 1 + i);
      const ds = yr + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
      let c = 0, l = 0;
      if (dataMap && dataMap[ds]) {
        c = dataMap[ds].count || 0;
        l = dataMap[ds].level != null ? dataMap[ds].level : (c === 0 ? 0 : c <= 2 ? 1 : c <= 5 ? 2 : c <= 9 ? 3 : 4);
      }
      yrTotal += c;

      const cell = el('div', 'cell');
      cell.style.background = 'var(--' + pid + '-' + l + ')';
      cell.onmouseenter = () => {
        const r = cell.getBoundingClientRect();
        tip.textContent = c + ' commits on ' + ds;
        tip.style.left = (r.left + 6) + 'px';
        tip.style.top = r.top + 'px';
        tip.style.opacity = 1;
      };
      cell.onmouseleave = () => { tip.style.opacity = 0; };
      grid.appendChild(cell);
    }

    body.appendChild(grid);
    board.appendChild(body);
    return { board, yrTotal };
  }

  async function renderCommitPulse(userOpts) {
    const opts = Object.assign({ showMonths: true, showWeekdays: true, ghUser: '', giteaJson: './gitea.json' }, userOpts);
    const stk = document.getElementById(opts.containerId);
    const tip = document.getElementById(opts.tooltipId);
    const platforms = new Array(
      { id: 'gh', ab: 'GH', cl: '#39d353', t: 'GitHub Public', h: (opts.ghUser ? '@' + opts.ghUser : '@username') + ' · github.com', f: '数据源：github-contributions-api' },
      { id: 'gt', ab: 'GT', cl: '#fbbf24', t: 'Gitea Self-Hosted', h: '@username · git.internal.dev', f: '数据源：' + opts.giteaJson },
      { id: 'gl', ab: 'GL', cl: '#c4b5fd', t: 'GitLab / Archive', h: '@username · gitlab.com', f: '默认空数据' }
    );

    const maps = {}, tots = {};
    if (opts.ghUser) {
      try {
        const host = 'github-contributions-api' + '.jogruber.de';
        const res = await fetch('https://' + host + '/v4/' + opts.ghUser + '?y=2023&y=2024&y=2025&y=2026');
        if (res.ok) { const d = await res.json(); maps.gh = {}; d.contributions.forEach(x => maps.gh[x.date] = x); tots.gh = d.total; }
      } catch (e) { }
    }
    if (opts.giteaJson) {
      try {
        const gres = await fetch(opts.giteaJson + '?t=' + Date.now());
        if (gres.ok) maps.gt = await gres.json();
      } catch (e) { }
    }

    let grand = 0, loaded = 0;
    platforms.forEach(p => {
      const m = maps[p.id];
      if (m) loaded++;
      const art = el('article', 'card'), hd = el('div', 'chead'), ri = el('div', 'rinfo');
      const ic = el('div', 'icon', p.ab); ic.style.color = p.cl;
      const mt = el('div'), rt = el('div', 'rtitle', p.t + ' ');
      rt.appendChild(el('span', 'badge', m ? (p.id === 'gt' ? 'JSON' : 'Live API') : 'Empty'));
      mt.append(rt, el('div', 'handle', p.h)); ri.append(ic, mt);
      const st = el('div', 'cstats'), ps = el('strong', '', '0');
      st.append(ps, el('span', '', 'commits across 4 years'));
      hd.append(ri, st); art.appendChild(hd);

      const yl = el('div', 'ylist');
      let ptot = 0;
      YEARS.forEach(y => {
        const yb = el('div', 'yblk'), ytp = el('div', 'ytop'), yc = el('span', 'ycnt');
        ytp.append(el('span', 'ytag', y), yc); yb.appendChild(ytp);
        const hw = el('div', 'hwrap');
        const res = buildYearGrid(y, p.id, m, opts, tip);
        let ytot = res.yrTotal;
        if (tots[p.id] && tots[p.id][y] != null) ytot = tots[p.id][y];
        hw.appendChild(res.board); yb.appendChild(hw); yl.appendChild(yb);
        yc.textContent = ytot.toLocaleString() + ' commits';
        ptot += ytot;
      });
      art.appendChild(yl);

      const ft = el('div', 'cfoot'), lg = el('div', 'leg');
      lg.appendChild(el('span', '', 'Less'));
      LEVELS.forEach(i => { const b = el('span', 'lbox'); b.style.background = 'var(--' + p.id + '-' + i + ')'; lg.appendChild(b); });
      lg.appendChild(el('span', '', 'More'));
      ft.append(el('span', '', p.f), lg); art.appendChild(ft);

      stk.appendChild(art);
      ps.textContent = ptot.toLocaleString();
      grand += ptot;
    });

    if (opts.totalId) document.getElementById(opts.totalId).textContent = grand.toLocaleString();
    if (opts.activeId) document.getElementById(opts.activeId).textContent = loaded + ' / ' + platforms.length;
  }

  global.renderCommitPulse = renderCommitPulse;
})(window);
