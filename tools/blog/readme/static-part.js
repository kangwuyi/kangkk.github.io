class StaticPart extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
  }

  static get observedAttributes() {
    return ['src', 'css'];
  }

  connectedCallback() {
    this.render();
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal !== newVal) this.render();
  }

  // 安全等待单个 <link rel="stylesheet"> 加载完成（防缓存竞态 + 超时兜底）
  waitForLink(linkEl, timeoutMs = 3000) {
    return new Promise((resolve) => {
      // 1. 如果已命中内存缓存，link.sheet 会立刻存在，直接放行避免死锁
      if (linkEl.sheet) {
        resolve();
        return;
      }

      let settled = false;
      const done = () => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        resolve();
      };

      // 2. 正常监听加载成功或失败
      linkEl.addEventListener('load', done, { once: true });
      linkEl.addEventListener('error', done, { once: true });

      // 3. 超时兜底（防止弱网或 CDN 挂起导致组件永久隐藏）
      const timer = setTimeout(done, timeoutMs);
    });
  }

  async render() {
    const src = this.getAttribute('src');
    const sharedCssUrl = this.getAttribute('css');
    if (!src) return;

    // 渲染完成前隐藏内容，彻底消除无样式闪烁 (FOUC)
    this.style.visibility = 'hidden';

    try {
      const res = await fetch(src);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const fragmentHtml = await res.text();

      // 解析 HTML 片段
      const fragment = document.createRange().createContextualFragment(fragmentHtml);

      // 将相对路径的 <link href="./xx.css"> 自动基于子网页 src 转换为绝对路径，防止子目录 404
      const baseUrl = new URL(src, window.location.href);
      fragment.querySelectorAll('link[rel="stylesheet"]').forEach((link) => {
        const rawHref = link.getAttribute('href');
        if (rawHref && !rawHref.startsWith('/') && !rawHref.startsWith('http')) {
          link.href = new URL(rawHref, baseUrl).href;
        }
      });

      this.shadowRoot.innerHTML = '';
      const stylePromises = [];

      // 1. 若主网页指定了公共 shared.css，优先挂载在最顶部
      if (sharedCssUrl) {
        const sharedLink = document.createElement('link');
        sharedLink.rel = 'stylesheet';
        sharedLink.href = sharedCssUrl;
        this.shadowRoot.appendChild(sharedLink);
        stylePromises.push(this.waitForLink(sharedLink));
      }

      // 2. 挂载子网页片段（包含其内部的 <link> 和 <style>）
      this.shadowRoot.appendChild(fragment);

      // 3. 收集并等待子网页内部所有的 <link rel="stylesheet"> 加载就绪
      this.shadowRoot.querySelectorAll('link[rel="stylesheet"]').forEach((innerLink) => {
        stylePromises.push(this.waitForLink(innerLink));
      });

      // 4. 激活子网页内的 <script> 标签（如果有）
      this.shadowRoot.querySelectorAll('script').forEach((oldScript) => {
        const newScript = document.createElement('script');
        Array.from(oldScript.attributes).forEach((attr) =>
          newScript.setAttribute(attr.name, attr.value)
        );
        newScript.textContent = oldScript.textContent;
        oldScript.replaceWith(newScript);
      });

      // 等待所有外部 CSS 全部就绪后，再统一显示画面
      await Promise.all(stylePromises);
    } catch (err) {
      this.shadowRoot.innerHTML = `<p style="color:#dc2626;">加载失败: ${err.message}</p>`;
    } finally {
      this.style.visibility = 'visible';
    }
  }
}

customElements.define('static-part', StaticPart);
