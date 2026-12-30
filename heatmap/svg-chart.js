(function (global) {
  const NS = 'http://www.w3.org/2000/svg';
  const MONTHS = new Array('Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec');
  const WKDAYS = new Array('', 'Mon', '', 'Wed', '', 'Fri', '');

  function levelForCount(count) {
    return count === 0 ? 0 : count <= 2 ? 1 : count <= 5 ? 2 : count <= 9 ? 3 : 4;
  }

  function svgEl(tag, attrs) {
    const node = document.createElementNS(NS, tag);
    for (const k in attrs) node.setAttribute(k, attrs[k]);
    return node;
  }

  function createYearHeatmapNode(yr, pid, dataMap, opts, tip) {
    const size = 12, gap = 4, step = size + gap;
    const padLeft = opts.showWeekdays ? 30 : 2;
    const padTop = opts.showMonths ? 18 : 2;
    const jan1 = new Date(yr, 0, 1);
    const offset = jan1.getDay();
    const days = yr % 4 === 0 ? 366 : 365;
    const cols = Math.ceil((offset + days) / 7);

    const width = padLeft + cols * step;
    const height = padTop + 7 * step;
    const svg = svgEl('svg', { width, height, viewBox: '0 0 ' + width + ' ' + height });

    if (opts.showMonths) {
      let lastMonth = -1;
      for (let c = 0; c < cols; c++) {
        const dayIdx = c * 7 - offset;
        const d = new Date(yr, 0, 1 + Math.max(0, dayIdx));
        if (d.getFullYear() === yr && d.getMonth() !== lastMonth) {
          const txt = svgEl('text', { x: padLeft + c * step, y: 11, class: 'svg-lbl' });
          txt.textContent = MONTHS[d.getMonth()];
          svg.appendChild(txt);
          lastMonth = d.getMonth();
        }
      }
    }

    if (opts.showWeekdays) {
      WKDAYS.forEach((w, r) => {
        if (!w) return;
        const txt = svgEl('text', { x: 0, y: padTop + r * step + 10, class: 'svg-lbl' });
        txt.textContent = w;
        svg.appendChild(txt);
      });
    }

    let yrTotal = 0;
    for (let i = 0; i < days; i++) {
      const idx = offset + i;
      const col = Math.floor(idx / 7);
      const row = idx % 7;
      const d = new Date(yr, 0, 1 + i);
      const ds = yr + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');

      let c = 0, l = 0;
      const record = dataMap && dataMap[ds];
      if (typeof record === 'number') {
        c = record;
        l = levelForCount(c);
      } else if (record) {
        c = record.count || 0;
        l = record.level != null ? record.level : levelForCount(c);
      }
      yrTotal += c;

      const rect = svgEl('rect', {
        x: padLeft + col * step,
        y: padTop + row * step,
        width: size,
        height: size,
        rx: 3,
        ry: 3,
        fill: 'var(--' + pid + '-' + l + ')',
        class: 'svg-cell'
      });

      rect.onmouseenter = () => {
        const r = rect.getBoundingClientRect();
        tip.textContent = c + ' commits on ' + ds;
        tip.style.left = (r.left + r.width / 2) + 'px';
        tip.style.top = r.top + 'px';
        tip.style.opacity = 1;
      };
      rect.onmouseleave = () => { tip.style.opacity = 0; };
      svg.appendChild(rect);
    }

    return { node: svg, yrTotal };
  }

  global.createYearHeatmapNode = createYearHeatmapNode;
  global.HEATMAP_ENGINE_NAME = 'SVG ENGINE';
})(window);
