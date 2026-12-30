(function (global) {
  const DEFAULT_OPTS = {
    containerId: 'stack',
    tooltipId: 'tip',
    totalId: 'tot',
    activeId: 'active-cnt',
    engineBadgeId: 'engine-badge',
    pageTitle: 'Commit Pulse',
    pageDesc: '跨平台 4 年期代码提交与开源贡献档案',
    years: new Array(2026, 2025, 2024, 2023),

    showGithub: true,
    ghUser: '',
    ghDomain: 'github.com',
    ghTitle: 'GitHub Public',
    ghIcon: './heatmap/github.svg',
    ghDesc: '数据源：github-contributions-api',
    ghApiHost: 'github-contributions-api' + '.jogruber.de',

    showGitea: true,
    giteaUser: '',
    giteaDomain: 'git.internal.dev',
    giteaTitle: 'Gitea Self-Hosted',
    giteaIcon: './heatmap/gitea.svg',
    giteaDesc: '数据源：./gitea.json',
    giteaJson: './heatmap/gitea.json',

    // GitLab 平台配置（默认空数据）
    showGitlab: true,
    gitlabUser: '',
    gitlabDomain: 'gitlab.com',
    gitlabTitle: 'GitLab / Archive',
    gitlabIcon: './heatmap/gitlab.svg',
    gitlabDesc: '默认空数据',
    gitlabJson: '',

    // 图表坐标系开关
    showMonths: true,
    showWeekdays: true
  };

  const LEVELS = new Array(0, 1, 2, 3, 4);

  function el(tag, cls, text) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  }

  async function renderCommitPulse(userOpts) {
    const opts = Object.assign({}, DEFAULT_OPTS, userOpts);
    const years = Array.isArray(opts.years) && opts.years.length ? opts.years : DEFAULT_OPTS.years;

    const titleEl = document.getElementById('page-title');
    const descEl = document.getElementById('page-desc');
    if (titleEl && opts.pageTitle) titleEl.textContent = opts.pageTitle;
    if (descEl && opts.pageDesc) descEl.textContent = opts.pageDesc;

    const stk = document.getElementById(opts.containerId);
    const tip = document.getElementById(opts.tooltipId);
    if (!stk) return;
    stk.innerHTML = '';

    const platforms = new Array();
    if (opts.showGithub) {
      platforms.push({
        id: 'gh', ic: opts.ghIcon, t: opts.ghTitle,
        h: (opts.ghUser ? '@' + opts.ghUser : '@username') + ' · ' + opts.ghDomain,
        f: opts.ghDesc, mode: 'Live API'
      });
    }
    if (opts.showGitea) {
      platforms.push({
        id: 'gt', ic: opts.giteaIcon, t: opts.giteaTitle,
        h: (opts.giteaUser ? '@' + opts.giteaUser : '@username') + ' · ' + opts.giteaDomain,
        f: opts.giteaDesc, mode: 'JSON'
      });
    }
    if (opts.showGitlab) {
      platforms.push({
        id: 'gl', ic: opts.gitlabIcon, t: opts.gitlabTitle,
        h: (opts.gitlabUser ? '@' + opts.gitlabUser : '@username') + ' · ' + opts.gitlabDomain,
        f: opts.gitlabDesc, mode: 'JSON'
      });
    }

    const yearOptions = { gh: 'githubYears', gt: 'giteaYears', gl: 'gitlabYears' };
    const yearsByPlatform = {};
    const displayedYears = new Array();
    platforms.forEach(p => {
      const configuredYears = opts[yearOptions[p.id]];
      yearsByPlatform[p.id] = Array.isArray(configuredYears) && configuredYears.length
        ? configuredYears
        : years;
      yearsByPlatform[p.id].forEach(y => {
        if (!displayedYears.includes(y)) displayedYears.push(y);
      });
    });

    if (opts.engineBadgeId && global.HEATMAP_ENGINE_NAME) {
      const badgeEl = document.getElementById(opts.engineBadgeId);
      if (badgeEl && displayedYears.length) {
        const spanLabel = Math.min(...displayedYears) + ' — ' + Math.max(...displayedYears);
        badgeEl.textContent = spanLabel + ' · ' + global.HEATMAP_ENGINE_NAME;
      }
    }

    const maps = {}, tots = {};
    if (opts.showGithub && opts.ghUser && opts.ghApiHost) {
      try {
        const query = yearsByPlatform.gh.map(y => 'y=' + y).join('&');
        const res = await fetch('https://' + opts.ghApiHost + '/v4/' + opts.ghUser + '?' + query);
        if (res.ok) {
          const d = await res.json();
          maps.gh = {};
          d.contributions.forEach(x => maps.gh[x.date] = x);
          tots.gh = d.total;
        }
      } catch (e) { }
    }
    if (opts.showGitea && opts.giteaJson) {
      try {
        const gres = await fetch(opts.giteaJson + '?t=' + Date.now());
        if (gres.ok) maps.gt = await gres.json();
      } catch (e) { }
    }
    if (opts.showGitlab && opts.gitlabJson) {
      try {
        const lres = await fetch(opts.gitlabJson + '?t=' + Date.now());
        if (lres.ok) maps.gl = await lres.json();
      } catch (e) { }
    }

    let grand = 0, loaded = 0;
    platforms.forEach(p => {
      const m = maps[p.id];
      if (m) loaded++;
      const art = el('article', 'card'), hd = el('div', 'chead'), ri = el('div', 'rinfo');
      const ic = el('div', 'icon');
      if (p.ic) {
        const img = el('img');
        img.src = p.ic;
        img.alt = p.t;
        img.width = 18;
        img.height = 18;
        img.style.display = 'block';
        ic.appendChild(img);
      }
      const mt = el('div'), rt = el('div', 'rtitle', p.t + ' ');
      rt.appendChild(el('span', 'badge', m ? p.mode : 'Empty'));
      mt.append(rt, el('div', 'handle', p.h)); ri.append(ic, mt);
      const st = el('div', 'cstats'), ps = el('strong', '', '0');
      const period = el('span', '', '');
      st.append(ps, period);
      hd.append(ri, st); art.appendChild(hd);

      const platformYears = yearsByPlatform[p.id];
      period.textContent = 'commits across ' + platformYears.length + ' years';
      const yl = el('div', 'ylist');
      let ptot = 0;
      platformYears.forEach(y => {
        const yb = el('div', 'yblk'), ytp = el('div', 'ytop'), yc = el('span', 'ycnt');
        ytp.append(el('span', 'ytag', y), yc); yb.appendChild(ytp);
        const hw = el('div', 'hwrap');
        const res = global.createYearHeatmapNode(y, p.id, m, opts, tip);
        let ytot = res.yrTotal;
        if (tots[p.id] && tots[p.id][y] != null) ytot = tots[p.id][y];
        hw.appendChild(res.node); yb.appendChild(hw); yl.appendChild(yb);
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

    if (opts.totalId) {
      const totEl = document.getElementById(opts.totalId);
      if (totEl) totEl.textContent = grand.toLocaleString();
    }
    if (opts.activeId) {
      const actEl = document.getElementById(opts.activeId);
      if (actEl) actEl.textContent = loaded + ' / ' + platforms.length;
    }
  }

  global.renderCommitPulse = renderCommitPulse;
})(window);
