(() => {
      const wrapper = document.getElementById("grid-wrapper");
      const layoutStyle = document.getElementById("dynamic-layout");
      const abortController = new AbortController();
      const DESKTOP_MQ = "(min-width: 1024px), (min-width: 740px) and (min-height: 500px)";

      // 精确解析求解 Motion One spring(stiffness: 300, damping: 20, mass: 1)
      const springAt = (tMs, from, to) => {
        const stiffness = 300, damping = 20, mass = 1;
        const w0 = Math.sqrt(stiffness / mass) / 1000;
        const zeta = damping / (2 * Math.sqrt(stiffness * mass));
        const wd = w0 * Math.sqrt(1 - zeta * zeta);
        const delta = to - from;
        const env = Math.exp(-zeta * w0 * tMs);
        return to - env * ((zeta * w0 * delta / wd) * Math.sin(wd * tMs) + delta * Math.cos(wd * tMs));
      };

      let animations = [];

      const buildScene = () => {
        animations.forEach((a) => a.cancel());
        animations = [];

        const isDesktop = window.matchMedia(DESKTOP_MQ).matches;
        const rootFontSize = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
        const vh = window.innerHeight;

        // 统一使用整数物理像素网格步长，彻底杜绝亚像素舍入误差导致的轻微变形与边界错位
        let cellW, cellH, pad, rowGap;
        if (isDesktop) {
          cellH = Math.round(Math.min(16.5 * rootFontSize, 0.21 * vh));
          cellW = Math.round(cellH * 364 / 450);
          pad = Math.round(Math.min(0.625 * rootFontSize, 0.008 * vh));
          rowGap = Math.round(Math.min(1.75 * rootFontSize, 0.022 * vh));
        } else {
          cellH = Math.round(7 * rootFontSize * 1.15);
          cellW = Math.round(cellH * 364 / 450);
          pad = Math.round(0.25 * rootFontSize);
          rowGap = Math.round(1.5 * rootFontSize);
        }

        const stepX = cellW + pad * 2;
        const stepY = cellH + pad * 2 + rowGap;

        layoutStyle.textContent = `
          .row { margin-bottom: ${rowGap}px; }
          .row:last-child { margin-bottom: 0px; }
          .cell {
            width: ${stepX}px;
            height: ${cellH + pad * 2}px;
            padding: ${pad}px;
          }
          .cell img {
            width: ${cellW}px;
            height: ${cellH}px;
          }
        `;

        // 严格复刻原版 ap.main.js 时间轴与拓扑闭环：
        // 0ms ~ 400ms:    横向静止在初始偏移 (dirX * stepX, 0)
        // 400ms ~ 1250ms: 横向弹簧移入到 (0, 0)
        // 1250ms ~ 1650ms: 居中静止展示标准 04 阵列 (0, 0)
        // 1650ms ~ 2500ms: 纵向弹簧错位到 (0, dirY * stepY)
        // 2500ms ~ 2800ms: 保持结束位置停顿，因为棋盘格横向偏移 1 格与纵向偏移 1 格完全同构，
        //                  下一循环 0ms 从 (dirX * stepX, 0) 开始时画面像素 100% 重合，零跳变、零形变！
        const TOTAL_MS = 2800;
        const STEPS = 32;

        const layers = [
          { el: wrapper.querySelector(".layer-odd-odd"),   dirX: -1, dirY: -1 },
          { el: wrapper.querySelector(".layer-odd-even"),  dirX: -1, dirY:  1 },
          { el: wrapper.querySelector(".layer-even-odd"),  dirX:  1, dirY: -1 },
          { el: wrapper.querySelector(".layer-even-even"), dirX:  1, dirY:  1 }
        ];

        layers.forEach(({ el, dirX, dirY }) => {
          if (!el) return;
          const startX = dirX * stepX;
          const endY = dirY * stepY;

          const keyframes = [
            { transform: `translate3d(${startX}px, 0px, 0px)`, offset: 0 },
            { transform: `translate3d(${startX}px, 0px, 0px)`, offset: 400 / TOTAL_MS }
          ];

          for (let i = 1; i <= STEPS; i++) {
            const p = i / STEPS;
            const x = i === STEPS ? 0 : Math.round(springAt(p * 850, startX, 0) * 10) / 10;
            keyframes.push({
              transform: `translate3d(${x}px, 0px, 0px)`,
              offset: (400 + p * 850) / TOTAL_MS
            });
          }

          keyframes.push({
            transform: `translate3d(0px, 0px, 0px)`,
            offset: 1650 / TOTAL_MS
          });

          for (let i = 1; i <= STEPS; i++) {
            const p = i / STEPS;
            const y = i === STEPS ? endY : Math.round(springAt(p * 850, 0, endY) * 10) / 10;
            keyframes.push({
              transform: `translate3d(0px, ${y}px, 0px)`,
              offset: (1650 + p * 850) / TOTAL_MS
            });
          }

          keyframes.push({
            transform: `translate3d(0px, ${endY}px, 0px)`,
            offset: 1
          });

          const anim = el.animate(keyframes, {
            duration: TOTAL_MS,
            iterations: Infinity,
            easing: "linear"
          });
          // 统一锁定起始时间轴，确保 4 个图层每一帧绝对同步
          anim.startTime = 0;
          animations.push(anim);
        });
      };

      Promise.resolve(["./404-0.svg", "./404-4.svg"]).then(([url0, url4]) => {
        const ROWS = 8;
        const COLS = 17;
        const GROUPS = [
          { rowEven: false, colEven: false, cls: "layer-odd-odd base-flow" },
          { rowEven: false, colEven: true,  cls: "layer-odd-even" },
          { rowEven: true,  colEven: false, cls: "layer-even-odd" },
          { rowEven: true,  colEven: true,  cls: "layer-even-even" }
        ];

        const frag = document.createDocumentFragment();

        GROUPS.forEach((group) => {
          const layer = document.createElement("div");
          layer.className = `layer ${group.cls}`;
          let layerHtml = "";

          for (let r = 0; r < ROWS; r++) {
            const isRowEven = r % 2 === 1;
            layerHtml += `<div class="row">`;

            for (let c = 0; c < COLS; c++) {
              const isColEven = c % 2 === 1;
              if (isRowEven === group.rowEven && isColEven === group.colEven) {
                const src = (r + c) % 2 === 0 ? url0 : url4;
                layerHtml += `<div class="cell"><img src="${src}" decoding="async" alt="" /></div>`;
              } else {
                layerHtml += `<div class="cell empty"></div>`;
              }
            }
            layerHtml += `</div>`;
          }

          layer.innerHTML = layerHtml;
          frag.appendChild(layer);
        });

        wrapper.appendChild(frag);
        buildScene();

        let resizeTimer = null;
        window.addEventListener("resize", () => {
          clearTimeout(resizeTimer);
          resizeTimer = setTimeout(buildScene, 150);
        }, { passive: true, signal: abortController.signal });

        document.addEventListener("visibilitychange", () => {
          animations.forEach((a) => {
            if (document.hidden) a.pause();
            else a.play();
          });
        }, { signal: abortController.signal });

        window.addEventListener("pagehide", () => {
          abortController.abort();
          clearTimeout(resizeTimer);
          animations.forEach((a) => a.cancel());
          animations.length = 0;
        }, { once: true });
      });
    })();
