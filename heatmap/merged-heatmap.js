(function (global) {
  const DEFAULT_OPTS = {
    containerId: 'stack',
    tooltipId: 'tip',
    totalId: 'tot',
    overlapId: 'overlap-cnt',
    activeId: 'active-cnt',
    engineBadgeId: 'engine-badge',
    years: [],
    ghUser: '', ghTitle: 'GitHub', ghIcon: './icons/github.svg',
    ghApiHost: 'github-contributions-api' + '.jogruber.de',
    giteaTitle: 'Gitea', giteaIcon: './icons/gitea.svg', giteaJson: './gitea.json',
    gitlabTitle: 'GitLab', gitlabIcon: './icons/gitlab.svg', gitlabJson: '',
    showMonths: true,
    showWeekdays: true
  };

  function el(tag, cls, text) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  }

  async function fetchJson(url) {
    if (!url) return null;
    try {
      const r = await fetch(url + '?t=' + Date.now());
      return r.ok ? await r.json() : null;
    } catch (e) { return null; }
  }

  async function renderMergedPulse(userOpts) {
    const opts = Object.assign({}, DEFAULT_OPTS, userOpts);
    const stk = document.getElementById(opts.containerId);
    const tip = document.getElementById(opts.tooltipId);
    if (!stk) return;
    stk.innerHTML = '';

    const platforms = [
      { id: 'gh', name: opts.ghTitle, icon: opts.ghIcon },
      { id: 'gt', name: opts.giteaTitle, icon: opts.giteaIcon },
      { id: 'gl', name: opts.gitlabTitle, icon: opts.gitlabIcon }
    ];

    const yearOptions = { gh: 'githubYears', gt: 'giteaYears', gl: 'gitlabYears' };
    const yearsByPlatform = {};
    const years = new Array();
    platforms.forEach(p => {
      const configuredYears = opts[yearOptions[p.id]];
      yearsByPlatform[p.id] = Array.isArray(configuredYears) && configuredYears.length
        ? configuredYears
        : opts.years;
      yearsByPlatform[p.id].forEach(y => {
        if (!years.includes(y)) years.push(y);
      });
    });

    if (opts.engineBadgeId && global.MERGED_ENGINE_NAME) {
      const badgeEl = document.getElementById(opts.engineBadgeId);
      if (badgeEl && years.length) {
        const span = Math.min(...years) + ' — ' + Math.max(...years);
        badgeEl.textContent = span + ' · ' + global.MERGED_ENGINE_NAME;
      }
    }

    const maps = {};
    if (opts.ghUser && opts.ghApiHost) {
      try {
        const q = yearsByPlatform.gh.map(y => 'y=' + y).join('&');
        const res = await fetch('https://' + opts.ghApiHost + '/v4/' + opts.ghUser + '?' + q);
        if (res.ok) {
          const d = await res.json();
          maps.gh = {};
          d.contributions.forEach(x => maps.gh[x.date] = x);
        }
      } catch (e) { }
    }
    maps.gt = await fetchJson(opts.giteaJson);
    maps.gl = await fetchJson(opts.gitlabJson);

    const loadedCount = platforms.filter(p => maps[p.id]).length;

    const card = el('article', 'card');
    const head = el('div', 'chead');
    const rinfo = el('div', 'rinfo');

    platforms.forEach(p => {
      const ic = el('div', 'icon');
      if (p.icon) {
        const img = el('img');
        img.src = p.icon; img.alt = p.name; img.width = 18; img.height = 18;
        ic.appendChild(img);
      }
      rinfo.appendChild(ic);
    });

    const meta = el('div');
    const title = el('div', 'rtitle', 'All Platforms Merged ');
    title.appendChild(el('span', 'badge', loadedCount ? loadedCount + ' Active' : 'Empty'));
    meta.append(title, el('div', 'handle', '单日多平台提交自动按左/中/右分色拼合'));
    rinfo.appendChild(meta);

    const cstats = el('div', 'cstats');
    const totStrong = el('strong', '', '0');
    cstats.append(totStrong, el('span', '', 'combined commits'));
    head.append(rinfo, cstats);
    card.appendChild(head);

    const ylist = el('div', 'ylist');
    let grandTotal = 0, totalOverlap = 0;

    years.forEach(y => {
      const yblk = el('div', 'yblk');
      const ytop = el('div', 'ytop');
      const ycnt = el('span', 'ycnt');
      ytop.append(el('span', 'ytag', y), ycnt);
      yblk.appendChild(ytop);

      const hwrap = el('div', 'hwrap');
      const yearMaps = {};
      platforms.forEach(p => {
        if (yearsByPlatform[p.id].includes(y)) yearMaps[p.id] = maps[p.id];
      });
      const res = global.createMergedYearNode(y, platforms, yearMaps, opts, tip);
      hwrap.appendChild(res.node);
      yblk.appendChild(hwrap);
      ylist.appendChild(yblk);

      ycnt.textContent = res.yrTotal.toLocaleString() + ' commits';
      grandTotal += res.yrTotal;
      totalOverlap += res.overlapDays;
    });
    card.appendChild(ylist);

    const foot = el('div', 'cfoot');
    const leg = el('div', 'm-leg');
    platforms.forEach(p => {
      const item = el('span', 'm-item');
      const scale = el('span', 'm-scale');
      scale.title = '提交次数由少到多';
      for (let level = 0; level <= 4; level++) {
        const swatch = el('i', 'm-dot');
        swatch.style.background = 'var(--' + p.id + '-' + level + ')';
        scale.appendChild(swatch);
      }
      item.append(document.createTextNode(p.name + ':'), scale);
      leg.appendChild(item);
    });
    foot.append(el('span', '', '色阶深度随当日各平台提交次数自动变化'), leg);
    card.appendChild(foot);

    stk.appendChild(card);

    totStrong.textContent = grandTotal.toLocaleString();
    if (opts.totalId) document.getElementById(opts.totalId).textContent = grandTotal.toLocaleString();
    if (opts.overlapId) document.getElementById(opts.overlapId).textContent = totalOverlap + ' Days';
    if (opts.activeId) document.getElementById(opts.activeId).textContent = loadedCount + ' / ' + platforms.length;
  }

  global.renderMergedPulse = renderMergedPulse;
})(window);
