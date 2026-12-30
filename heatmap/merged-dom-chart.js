(function (global) {
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const WKDAYS = ['', 'Mon', '', 'Wed', '', 'Fri', ''];

  // 创建普通 DOM 节点辅助函数
  function el(tag, cls, text) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  }

  function levelForCount(count) {
    return count <= 2 ? 1 : count <= 5 ? 2 : count <= 9 ? 3 : 4;
  }

  /**
   * 使用原生 DOM 绘制单年合并贡献图（支持单日 1/2/3 个平台横向均分拼接）
   */
  function createMergedYearNode(yr, platforms, maps, opts, tip) {
    const board = el('div', 'hboard');
    const jan1 = new Date(yr, 0, 1);
    const offset = jan1.getDay();
    const days = yr % 4 === 0 ? 366 : 365;
    const cols = Math.ceil((offset + days) / 7);

    // 1. 绘制顶部月份标签
    if (opts.showMonths) {
      const mRow = el('div', 'months');
      if (opts.showWeekdays) mRow.style.paddingLeft = '30px';
      let lastMonth = -1;
      for (let c = 0; c < cols; c++) {
        const sp = el('span');
        const d = new Date(yr, 0, 1 + Math.max(0, c * 7 - offset));
        if (d.getFullYear() === yr && d.getMonth() !== lastMonth) {
          sp.textContent = MONTHS[d.getMonth()];
          lastMonth = d.getMonth();
        }
        mRow.appendChild(sp);
      }
      board.appendChild(mRow);
    }

    const body = el('div', 'hbody');

    // 2. 绘制左侧星期标签
    if (opts.showWeekdays) {
      const wCol = el('div', 'wkdays');
      wCol.style.width = '22px';
      WKDAYS.forEach(w => wCol.appendChild(el('span', '', w)));
      body.appendChild(wCol);
    }

    // 3. 绘制热力图网格
    const grid = el('div', 'grid');
    for (let p = 0; p < offset; p++) grid.appendChild(el('div', 'cell pad'));

    let yrTotal = 0, overlapDays = 0;

    for (let i = 0; i < days; i++) {
      const d = new Date(yr, 0, 1 + i);
      const ds = yr + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');

      // 收集当天有提交的平台列表
      const active = [];
      let daySum = 0;
      platforms.forEach(p => {
        const rec = maps[p.id] && maps[p.id][ds];
        const c = typeof rec === 'number' ? rec : (rec ? (rec.count || 0) : 0);
        if (c > 0) {
          const l = typeof rec === 'number' || rec.level == null ? levelForCount(c) : rec.level;
          active.push({ id: p.id, name: p.name, count: c, level: l });
          daySum += c;
        }
      });

      yrTotal += daySum;
      if (active.length >= 2) overlapDays++;

      const cell = el('div', 'cell');
      // 启用 flex 布局并隐藏溢出，实现圆角方块内部自动均分
      cell.style.display = 'flex';
      cell.style.overflow = 'hidden';

      if (active.length === 0) {
        cell.style.background = 'var(--gh-0)';
      } else if (active.length === 1) {
        cell.style.background = 'var(--' + active[0].id + '-' + active[0].level + ')';
      } else {
        const clipPaths = active.length === 2
          ? [
              'polygon(0 0, 100% 0, 0 100%)',
              'polygon(100% 0, 100% 100%, 0 100%)'
            ]
          : [
              'polygon(0 0, 55% 0, 55% 100%, 0 100%)',
              'polygon(55% 0, 100% 0, 100% 50%, 55% 50%)',
              'polygon(55% 50%, 100% 50%, 100% 100%, 55% 100%)'
            ];
        cell.style.position = 'relative';
        cell.style.overflow = 'hidden';
        active.forEach((a, index) => {
          const seg = el('span');
          seg.style.position = 'absolute';
          seg.style.inset = '0';
          seg.style.clipPath = clipPaths[index];
          seg.style.background = 'var(--' + a.id + '-' + a.level + ')';
          cell.appendChild(seg);
        });
      }

      // 悬浮提示
      const tipText = active.length
        ? ds + ' · 共 ' + daySum + ' commits (' + active.map(a => a.name + ':' + a.count).join(', ') + ')'
        : '0 commits on ' + ds;

      cell.onmouseenter = () => {
        const r = cell.getBoundingClientRect();
        tip.textContent = tipText;
        tip.style.left = (r.left + r.width / 2) + 'px';
        tip.style.top = r.top + 'px';
        tip.style.opacity = 1;
      };
      cell.onmouseleave = () => { tip.style.opacity = 0; };
      grid.appendChild(cell);
    }

    body.appendChild(grid);
    board.appendChild(body);
    return { node: board, yrTotal, overlapDays };
  }

  global.createMergedYearNode = createMergedYearNode;
  global.MERGED_ENGINE_NAME = 'MERGED DOM';
})(window);
