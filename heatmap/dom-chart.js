(function (global) {
  const MONTHS = new Array('Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec');
  const WKDAYS = new Array('', 'Mon', '', 'Wed', '', 'Fri', '');

  function el(tag, cls, text) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  }

  function createYearHeatmapNode(yr, pid, dataMap, opts, tip) {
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
    return { node: board, yrTotal };
  }

  global.createYearHeatmapNode = createYearHeatmapNode;
  global.HEATMAP_ENGINE_NAME = 'DOM ENGINE';
})(window);
