(function (global) {
  const NS = 'http://www.w3.org/2000/svg';
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const WKDAYS = ['', 'Mon', '', 'Wed', '', 'Fri', ''];

  function svgEl(tag, attrs) {
    const node = document.createElementNS(NS, tag);
    for (const k in attrs) node.setAttribute(k, attrs[k]);
    return node;
  }

  function createMergedYearNode(yr, platforms, maps, opts, tip) {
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
    const defs = svgEl('defs', {});
    svg.appendChild(defs);

    if (opts.showMonths) {
      let lastMonth = -1;
      for (let c = 0; c < cols; c++) {
        const d = new Date(yr, 0, 1 + Math.max(0, c * 7 - offset));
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

    let yrTotal = 0, overlapDays = 0;

    for (let i = 0; i < days; i++) {
      const idx = offset + i;
      const x = padLeft + Math.floor(idx / 7) * step;
      const y = padTop + (idx % 7) * step;
      const d = new Date(yr, 0, 1 + i);
      const ds = yr + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');

      const active = [];
      let daySum = 0;
      platforms.forEach(p => {
        const rec = maps[p.id] && maps[p.id][ds];
        const c = rec ? (rec.count || 0) : 0;
        if (c > 0) {
          const l = rec.level != null ? rec.level : (c <= 2 ? 1 : c <= 5 ? 2 : c <= 9 ? 3 : 4);
          active.push({ id: p.id, name: p.name, count: c, level: l });
          daySum += c;
        }
      });

      yrTotal += daySum;
      if (active.length >= 2) overlapDays++;

      const g = svgEl('g', { class: 'svg-cell' });

      if (active.length === 0) {
        g.appendChild(svgEl('rect', { x, y, width: size, height: size, rx: 3, ry: 3, fill: 'var(--gh-0)' }));
      } else if (active.length === 1) {
        const a = active[0];
        g.appendChild(svgEl('rect', { x, y, width: size, height: size, rx: 3, ry: 3, fill: 'var(--' + a.id + '-' + a.level + ')' }));
      } else {
        const clipId = 'cp-' + ds;
        const cp = svgEl('clipPath', { id: clipId });
        cp.appendChild(svgEl('rect', { x, y, width: size, height: size, rx: 3, ry: 3 }));
        defs.appendChild(cp);

        const inner = svgEl('g', { 'clip-path': 'url(#' + clipId + ')' });
        const segW = size / active.length;
        active.forEach((a, k) => {
          inner.appendChild(svgEl('rect', {
            x: x + k * segW,
            y: y,
            width: segW + 0.2,
            height: size,
            fill: 'var(--' + a.id + '-' + a.level + ')'
          }));
        });
        g.appendChild(inner);
      }

      const tipText = active.length
        ? ds + ' · 共 ' + daySum + ' commits (' + active.map(a => a.name + ':' + a.count).join(', ') + ')'
        : '0 commits on ' + ds;

      g.onmouseenter = () => {
        const r = g.getBoundingClientRect();
        tip.textContent = tipText;
        tip.style.left = (r.left + r.width / 2) + 'px';
        tip.style.top = r.top + 'px';
        tip.style.opacity = 1;
      };
      g.onmouseleave = () => { tip.style.opacity = 0; };
      svg.appendChild(g);
    }

    return { node: svg, yrTotal, overlapDays };
  }

  global.createMergedYearNode = createMergedYearNode;
  global.MERGED_ENGINE_NAME = 'MERGED SVG';
})(window);
