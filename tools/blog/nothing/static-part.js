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

  async render() {
    const src = this.getAttribute('src');
    const cssUrl = this.getAttribute('css') || '/assets/shared.css';
    if (!src) return;

    this.style.visibility = 'hidden';

    try {
      const res = await fetch(src);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const fragmentHtml = await res.text();

      // 挂载共享样式表
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = cssUrl;

      const cssLoaded = new Promise((resolve) => {
        link.onload = resolve;
        link.onerror = resolve;
      });

      // 使用 createContextualFragment 将 HTML 字符串转为标准文档片段并注入
      const fragment = document.createRange().createContextualFragment(fragmentHtml);

      this.shadowRoot.innerHTML = '';
      this.shadowRoot.appendChild(link);
      this.shadowRoot.appendChild(fragment);

      // 若片段中包含 <script>，重新创建以激活执行
      this.shadowRoot.querySelectorAll('script').forEach((oldScript) => {
        const newScript = document.createElement('script');
        Array.from(oldScript.attributes).forEach((attr) =>
          newScript.setAttribute(attr.name, attr.value)
        );
        newScript.textContent = oldScript.textContent;
        oldScript.replaceWith(newScript);
      });

      await cssLoaded;
    } catch (err) {
      this.shadowRoot.innerHTML = `<p style="color:#dc2626;">加载失败: ${err.message}</p>`;
    } finally {
      this.style.visibility = 'visible';
    }
  }
}

customElements.define('static-part', StaticPart);
