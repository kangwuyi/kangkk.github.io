(function () {
  "use strict";

  const STORAGE_KEY = "jsbin.markdown-playground.v1";
  const templateLanguageLabels = {
    html: "HTML",
    haml: "Haml",
    slim: "Slim",
    pug: "Pug",
    svelte: "Svelte",
  };
  const javascriptLanguageLabels = {
    javascript: "JavaScript",
    vue: "Vue",
    "vue-sfc": "Vue SFC",
    react: "React",
    "react-sfc": "React SFC",
  };
  const templateHighlightLanguages = {
    html: "html",
    haml: "ruby",
    slim: "ruby",
    pug: "javascript",
    svelte: "xml",
  };
  const javascriptHighlightLanguages = {
    javascript: "javascript",
    vue: "javascript",
    "vue-sfc": "xml",
    react: "javascript",
    "react-sfc": "javascript",
  };
  const javascriptMarkdownLanguages = {
    javascript: "javascript",
    vue: "javascript",
    "vue-sfc": "vue",
    react: "jsx",
    "react-sfc": "jsx",
  };
  const legacyTemplateLanguages = {
    vue: "vue",
    "vue-sfc": "vue-sfc",
    react: "react",
  };
  const cssLanguageLabels = { css: "CSS", less: "Less", sass: "Sass", scss: "SCSS" };
  const cssHighlightLanguages = { css: "css", less: "less", sass: "scss", scss: "scss" };
  const previousJavaScriptSample = `document.querySelector("#hello-button").addEventListener("click", () => {
  document.querySelector("h1").innerHTML = 'Hello,<br><span>you.</span>';
});`;
  const samples = {
    html: {
      html: `<main class="card">
  <span class="eyebrow">A LITTLE EXPERIMENT</span>
  <h1>Make something<br><span>wonderful.</span></h1>
  <p>A tiny idea, brought to life with HTML, CSS and JavaScript.</p>
  <button id="hello-button">Say hello <span aria-hidden="true">↗</span></button>
</main>`,
      haml: `%main.card
  %span.eyebrow A LITTLE EXPERIMENT
  %h1
    Make something
    %span wonderful.
  %p A tiny idea, brought to life with Haml.
  %button#hello-button Say hello`,
      slim: `main.card
  span.eyebrow A LITTLE EXPERIMENT
  h1
    | Make something
    span wonderful.
  p A tiny idea, brought to life with Slim.
  button#hello-button Say hello`,
      pug: `main.card
  span.eyebrow A LITTLE EXPERIMENT
  h1
    | Make something
    span wonderful.
  p A tiny idea, brought to life with Pug.
  button#hello-button Say hello`,
      svelte: `<script>
  let count = 0;
</script>

<main class="card">
  <span class="eyebrow">SVELTE EXPERIMENT</span>
  <h1>Make something<br /><span>wonderful.</span></h1>
  <p>A tiny idea, brought to life with Svelte.</p>
  <button on:click={() => count += 1}>Clicked {count} times</button>
</main>`,
      vue: `<main class="card">
  <span class="eyebrow">VUE EXPERIMENT</span>
  <h1>{{ greeting }}</h1>
  <p>A tiny idea, brought to life with Vue.</p>
  <button @click="count += 1">Clicked {{ count }} times</button>
</main>`,
      "vue-sfc": "",
      react: '<div id="root"></div>',
      "react-sfc": '<div id="root"></div>',
    },
    css: {
      css: `* { box-sizing: border-box; }
body {
  display: grid;
  min-height: 100vh;
  margin: 0;
  place-items: center;
  background: #f4f1eb;
  color: #222b26;
  font-family: Inter, ui-sans-serif, system-ui, sans-serif;
}
.card { width: min(440px, 90vw); padding: 52px 48px; }
.eyebrow { color: #718176; font-size: 10px; letter-spacing: .18em; }
h1 { margin: 24px 0 14px; font-size: clamp(42px, 9vw, 64px); letter-spacing: -.07em; line-height: .98; }
h1 span { color: #55866b; }
p { max-width: 300px; color: #7a8079; font-size: 14px; line-height: 1.8; }
button { margin-top: 22px; padding: 13px 17px; border: 0; border-radius: 7px; background: #253e31; color: white; font: inherit; cursor: pointer; }
button span { margin-left: 16px; }`,
      less: `@surface: #f4f1eb;
@ink: #222b26;
@accent: #55866b;

* { box-sizing: border-box; }
body {
  display: grid;
  min-height: 100vh;
  margin: 0;
  place-items: center;
  background: @surface;
  color: @ink;
  font-family: Inter, ui-sans-serif, system-ui, sans-serif;
}
.card {
  width: 90vw;
  max-width: 440px;
  padding: 52px 48px;
  h1 {
    margin: 24px 0 14px;
    font-size: clamp(42px, 9vw, 64px);
    letter-spacing: -.07em;
    line-height: .98;
    span { color: @accent; }
  }
}
.eyebrow { color: #718176; font-size: 10px; letter-spacing: .18em; }
p { max-width: 300px; color: #7a8079; font-size: 14px; line-height: 1.8; }
button {
  margin-top: 22px;
  padding: 13px 17px;
  border: 0;
  border-radius: 7px;
  background: #253e31;
  color: white;
  font: inherit;
  cursor: pointer;
  &:hover { background: lighten(#253e31, 8%); }
}`,
      scss: `$surface: #f4f1eb;
$ink: #222b26;
$accent: #55866b;

* { box-sizing: border-box; }
body {
  display: grid;
  min-height: 100vh;
  margin: 0;
  place-items: center;
  background: $surface;
  color: $ink;
  font-family: Inter, ui-sans-serif, system-ui, sans-serif;
}
.card {
  width: 90vw;
  max-width: 440px;
  padding: 52px 48px;
  h1 {
    margin: 24px 0 14px;
    font-size: clamp(42px, 9vw, 64px);
    letter-spacing: -.07em;
    line-height: .98;
    span { color: $accent; }
  }
}
.eyebrow { color: #718176; font-size: 10px; letter-spacing: .18em; }
p { max-width: 300px; color: #7a8079; font-size: 14px; line-height: 1.8; }
button {
  margin-top: 22px;
  padding: 13px 17px;
  border: 0;
  border-radius: 7px;
  background: #253e31;
  color: white;
  font: inherit;
  cursor: pointer;
  &:hover { background: lighten(#253e31, 8%); }
}`,
    },
    js: {
      javascript: `document.querySelector("#hello-button")?.addEventListener("click", () => {
  document.querySelector("h1").innerHTML = 'Hello,<br><span>you.</span>';
});`,
      vue: `import { ref } from "vue";

const greeting = ref("Make something wonderful.");
const count = ref(0);`,
      "vue-sfc": `<script setup>
import { ref } from "vue";

const count = ref(0);
</script>

<template>
  <main class="card">
    <span class="eyebrow">VUE SFC EXPERIMENT</span>
    <h1>Make something<br /><span>wonderful.</span></h1>
    <p>A tiny idea, brought to life with Vue SFC.</p>
    <button @click="count += 1">Clicked {{ count }} times</button>
  </main>
</template>`,
      react: `function App() {
  const [count, setCount] = React.useState(0);

  return (
    <main className="card">
      <span className="eyebrow">REACT EXPERIMENT</span>
      <h1>Make something<br /><span>wonderful.</span></h1>
      <p>A tiny idea, brought to life with React.</p>
      <button onClick={() => setCount((value) => value + 1)}>
        Clicked {count} times
      </button>
    </main>
  );
}`,
      "react-sfc": `export default function App() {
  const [count, setCount] = React.useState(0);

  return (
    <main className="card">
      <span className="eyebrow">REACT SFC EXPERIMENT</span>
      <h1>Make something<br /><span>wonderful.</span></h1>
      <p>A tiny idea, brought to life with React.</p>
      <button onClick={() => setCount((value) => value + 1)}>
        Clicked {count} times
      </button>
    </main>
  );
}`,
    },
  };

  const editor = document.querySelector("#editor");
  const highlightedCode = document.querySelector("#highlighted-code");
  const codeHighlight = document.querySelector("#code-highlight");
  const titleInput = document.querySelector("#title-input");
  const lineNumbers = document.querySelector("#line-numbers");
  const lineCount = document.querySelector("#line-count");
  const saveState = document.querySelector("#save-state");
  const toast = document.querySelector("#toast");
  const previewFrame = document.querySelector("#preview-frame");
  const previewError = document.querySelector("#preview-error");
  const fileInput = document.querySelector("#file-input");
  const fields = {
    html: samples.html.html,
    css: samples.css.css,
    js: samples.js.javascript,
  };
  const standaloneHighlightTheme = `pre code.hljs{display:block;overflow-x:auto;padding:1em}code.hljs{padding:3px 5px}.hljs{color:#c9d1d9;background:#0d1117}.hljs-doctag,.hljs-keyword,.hljs-meta .hljs-keyword,.hljs-template-tag,.hljs-template-variable,.hljs-type,.hljs-variable.language_{color:#ff7b72}.hljs-title,.hljs-title.class_,.hljs-title.class_.inherited__,.hljs-title.function_{color:#d2a8ff}.hljs-attr,.hljs-attribute,.hljs-literal,.hljs-meta,.hljs-number,.hljs-operator,.hljs-selector-attr,.hljs-selector-class,.hljs-selector-id,.hljs-variable{color:#79c0ff}.hljs-meta .hljs-string,.hljs-regexp,.hljs-string{color:#a5d6ff}.hljs-built_in,.hljs-symbol{color:#ffa657}.hljs-code,.hljs-comment,.hljs-formula{color:#8b949e}.hljs-name,.hljs-quote,.hljs-selector-pseudo,.hljs-selector-tag{color:#7ee787}.hljs-subst{color:#c9d1d9}.hljs-section{color:#1f6feb;font-weight:700}.hljs-bullet{color:#f2cc60}.hljs-emphasis{color:#c9d1d9;font-style:italic}.hljs-strong{color:#c9d1d9;font-weight:700}.hljs-addition{color:#aff5b4;background-color:#033a16}.hljs-deletion{color:#ffdcd7;background-color:#67060c}`;
  let activeLanguage = "html";
  let templateLanguage = "html";
  let javascriptLanguage = "javascript";
  let cssLanguage = "css";
  let legacyJavaScript = "";
  let saveTimer;
  let previewTimer;
  let previewRequest = 0;
  let toastTimer;
  let currentFileHandle = null;

  function getDocument() {
    return {
      title: titleInput.value.trim() || "未命名实验",
      html: fields.html,
      css: fields.css,
      js: fields.js,
      templateLanguage,
      javascriptLanguage,
      cssLanguage,
      legacyJavaScript,
    };
  }

  function safeFilename(title, extension) {
    const slug = title.trim().replace(/[\\/:*?"<>|]+/g, "-").replace(/\s+/g, "-");
    return `${slug || "jsbin"}${extension}`;
  }

  function createMarkdown(data) {
    const sections = [
      ["模板", data.templateLanguage, data.html],
      ["样式", data.cssLanguage, data.css],
      ["脚本", javascriptMarkdownLanguages[data.javascriptLanguage], data.js],
    ];
    if (data.legacyJavaScript) sections.push(["Legacy JavaScript", "javascript", data.legacyJavaScript]);
    const fence = sections.reduce((longest, [, , content]) => {
      const runs = content.match(/`+/g) || [];
      return Math.max(longest, ...runs.map((run) => run.length + 1));
    }, 3);
    const marker = "`".repeat(fence);
    const body = sections.map(([heading, language, content]) => `## ${heading}\n${marker}${language}\n${content}\n${marker}`).join("\n\n");
    return `---\ntitle: ${JSON.stringify(data.title)}\ntemplate: ${data.templateLanguage}\nscript: ${data.javascriptLanguage}\nstyle: ${data.cssLanguage}\nupdated: ${new Date().toISOString()}\n---\n\n${body}\n`;
  }

  function parseMarkdown(markdown) {
    const metadata = markdown.match(/^---\s*\r?\n([\s\S]*?)\r?\n---\s*(?:\r?\n|$)/);
    const templateLine = metadata && metadata[1].match(/^template:\s*(\S+)\s*$/m);
    const scriptLine = metadata && metadata[1].match(/^script:\s*(\S+)\s*$/m);
    const styleLine = metadata && metadata[1].match(/^style:\s*(\S+)\s*$/m);
    const parsedTemplateLanguage = templateLine ? templateLine[1] : "html";
    const parsedJavascriptLanguage = scriptLine ? scriptLine[1] : "javascript";
    const parsedCssLanguage = styleLine ? styleLine[1] : "css";
    if ((!Object.prototype.hasOwnProperty.call(templateLanguageLabels, parsedTemplateLanguage)
      && !(!scriptLine && Object.prototype.hasOwnProperty.call(legacyTemplateLanguages, parsedTemplateLanguage)))
      || (scriptLine && !Object.prototype.hasOwnProperty.call(javascriptLanguageLabels, parsedJavascriptLanguage))
      || !Object.prototype.hasOwnProperty.call(cssLanguageLabels, parsedCssLanguage)) {
      throw new Error("Markdown 文件中包含不支持的模板语言或 CSS 预处理器。");
    }
    let title = "未命名实验";
    if (metadata) {
      const titleLine = metadata[1].match(/^title:\s*(.*)$/m);
      if (titleLine) {
        const value = titleLine[1].trim();
        try {
          title = value.startsWith('"') ? JSON.parse(value) : value.replace(/^['"]|['"]$/g, "");
        } catch (error) {
          throw new Error("Markdown 文件中的 title 格式无效。");
        }
      }
    }

    const sections = {};
    const sectionPattern = /^##\s+(Legacy JavaScript|HTML|CSS|JavaScript|JS|模板|样式|脚本)\s*\r?\n(`{3,})(?:[a-z0-9_+-]+)?\s*\r?\n([\s\S]*?)^\2\s*$/gim;
    for (const match of markdown.matchAll(sectionPattern)) {
      const name = match[1].toLowerCase();
      const key = name === "html" || name === "模板"
        ? "html"
        : name === "css" || name === "样式"
          ? "css"
          : name === "legacy javascript"
            ? "legacyJavaScript"
            : "js";
      sections[key] = match[3].replace(/\r\n/g, "\n").replace(/\n$/, "");
    }
    if (Object.keys(sections).length === 0) {
      throw new Error("未找到代码区块。请使用 ## 模板、## 样式、## 脚本标题和对应的 fenced code block。");
    }
    return {
      title,
      html: sections.html || "",
      css: sections.css || "",
      js: sections.js || "",
      ...(scriptLine ? { javascriptLanguage: parsedJavascriptLanguage } : {}),
      ...(sections.legacyJavaScript ? { legacyJavaScript: sections.legacyJavaScript } : {}),
      templateLanguage: parsedTemplateLanguage,
      cssLanguage: parsedCssLanguage,
    };
  }

  function updateLineNumbers() {
    const lines = Math.max(1, editor.value.split("\n").length);
    lineNumbers.textContent = Array.from({ length: lines }, (_, index) => index + 1).join("\n");
    lineCount.textContent = `${lines} 行`;
    lineNumbers.scrollTop = editor.scrollTop;
  }

  function showToast(message, isError) {
    window.clearTimeout(toastTimer);
    toast.textContent = message;
    toast.classList.toggle("is-error", Boolean(isError));
    toastTimer = window.setTimeout(() => {
      toast.textContent = "";
      toast.classList.remove("is-error");
    }, 3500);
  }

  function setSaveState(state) {
    saveState.classList.toggle("is-saving", state === "saving");
    saveState.lastChild.textContent = state === "saving" ? "保存中" : state === "error" ? "保存失败" : "已保存";
  }

  function getHighlightLanguage(category, data) {
    if (category === "html") return templateHighlightLanguages[data?.templateLanguage || templateLanguage];
    if (category === "css") return cssHighlightLanguages[data?.cssLanguage || cssLanguage];
    return javascriptHighlightLanguages[data?.javascriptLanguage || javascriptLanguage];
  }

  function highlightTemplateSource(source, language) {
    const escape = (value) => value.replace(/[&<>"']/g, (character) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    })[character]);
    return source.split("\n").map((line) => {
      if (/^\s*(?:-#|\/|\/\/)/.test(line)) return `<span class="hljs-comment">${escape(line)}</span>`;
      const indent = line.match(/^\s*/)[0];
      let rest = line.slice(indent.length);
      rest = escape(rest)
        .replace(language === "haml"
          ? /(%[\w-]+)|([.#][\w-]+)|(\([^)]*\)|\{[^}]*\})/g
          : /([A-Za-z][\w-]*(?=[.#(\s]|$))|([.#][\w-]+)|(\([^)]*\))/g,
        (match, tag, selector, attribute) => {
          if (attribute) return `<span class="hljs-attr">${attribute}</span>`;
          if (selector) return `<span class="hljs-selector-class">${selector}</span>`;
          if (tag) return `<span class="hljs-name">${tag}</span>`;
          return match;
        });
      return `${escape(indent)}${rest}`;
    }).join("\n");
  }

  function highlightCode(source, category, data) {
    if (category === "html") {
      const template = data?.templateLanguage || templateLanguage;
      if (template === "haml" || template === "slim" || template === "pug") {
        return highlightTemplateSource(source, template);
      }
    }
    return window.hljs.highlight(source, { language: getHighlightLanguage(category, data) }).value;
  }

  const vendorScripts = new Map();
  function loadVendorScript(filename, globalName) {
    if (window[globalName]) return Promise.resolve();
    if (vendorScripts.has(filename)) return vendorScripts.get(filename);
    const promise = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = new URL(`./vendor/${filename}`, document.baseURI).href;
      script.onload = () => window[globalName] ? resolve() : reject(new Error(`${filename} 未能初始化。`));
      script.onerror = () => reject(new Error(`无法加载本地编译器资源：${filename}`));
      document.head.append(script);
    });
    vendorScripts.set(filename, promise);
    return promise;
  }

  async function compileLess(source) {
    await loadVendorScript("less.min.js", "less");
    const result = await window.less.render(source, { javascriptEnabled: false, math: "always" });
    return result.css;
  }

  async function compileScss(source, syntax = "scss") {
    await loadVendorScript("sass.sync.js", "Sass");
    return new Promise((resolve, reject) => {
      window.Sass.compile(source, {
        style: window.Sass.style.expanded,
        indentedSyntax: syntax === "indented" ? 1 : 0,
      }, (result) => {
        if (result.status !== 0) reject(new Error(result.formatted || result.message || "SCSS 编译失败。"));
        else resolve(result.text);
      });
    });
  }

  async function compileStyles(data) {
    if (data.cssLanguage === "css" || !data.css.trim()) return data.css;
    if (data.cssLanguage === "less") return compileLess(data.css);
    if (data.cssLanguage === "scss" || data.cssLanguage === "sass") {
      return compileScss(data.css, data.cssLanguage === "sass" ? "indented" : "scss");
    }
    throw new Error(`${cssLanguageLabels[data.cssLanguage] || data.cssLanguage} 预处理器暂不支持。`);
  }

  async function compileVueComponent(source, legacyCode = "") {
    await Promise.all([
      loadVendorScript("vue.global.prod.js", "Vue"),
      loadVendorScript("compiler-bundle.js", "JSBIN_COMPILERS"),
      loadVendorScript("framework-runtime-sources.js", "JSBIN_RUNTIME_SOURCES"),
    ]);
    let componentSource = source.replace(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/i, (block, attributes, content) => (
      content.trim() ? block : `<script${attributes}>void 0;</script>`
    ));
    if (!/<script(?:\s|>)/i.test(componentSource)) componentSource = `<script setup>void 0;</script>\n${componentSource}`;
    const { descriptor, errors } = window.JSBIN_COMPILERS.VueSfcCompiler.parse(componentSource, { filename: "Jsbin.vue" });
    if (errors.length) throw new Error(errors.map((error) => error.message || String(error)).join("\n"));
    let hasScopedStyle = false;
    const styles = await Promise.all(descriptor.styles.map(async (style) => {
      let styleSource = style.content;
      if (style.lang === "less") styleSource = await compileLess(styleSource);
      else if (style.lang === "scss" || style.lang === "sass") {
        styleSource = await compileScss(styleSource, style.lang === "sass" ? "indented" : "scss");
      }
      else if (style.lang && style.lang !== "css") throw new Error(`Vue SFC 暂不支持 ${style.lang} 样式预处理器。`);
      const compiledStyle = window.JSBIN_COMPILERS.VueSfcCompiler.compileStyle({
        source: styleSource,
        filename: "Jsbin.vue",
        id: "data-v-jsbin",
        scoped: style.scoped,
      });
      if (compiledStyle.errors.length) throw new Error(compiledStyle.errors.map((error) => error.message || String(error)).join("\n"));
      hasScopedStyle ||= style.scoped;
      return compiledStyle.code;
    }));
    const compiled = window.JSBIN_COMPILERS.VueSfcCompiler.compileScript(descriptor, {
      id: "jsbin-vue-sfc",
      inlineTemplate: true,
    }).content;
    const componentCode = compiled.replace(/import\s*\{([^}]+)\}\s*from\s*["']vue["'];?/g, (_, bindings) => {
      const properties = bindings.replace(/\bas\b/g, ":");
      return `const {${properties}} = Vue;`;
    });
    if (/\bimport\s/.test(componentCode)) {
      throw new Error("Vue SFC 暂不支持从外部模块导入；请使用 Vue 内置 API。");
    }
    if (!/\bexport\s+default\b/.test(componentCode)) throw new Error("Vue SFC 中未找到默认组件。");
    return {
      html: '<div id="jsbin-app"></div>',
      js: `const __jsbinComponent = (new Function("Vue", ${JSON.stringify(componentCode.replace(/\bexport\s+default\b/, "return"))}))(Vue);
${hasScopedStyle ? '__jsbinComponent.__scopeId = "data-v-jsbin";' : ""}
Vue.createApp(__jsbinComponent).mount("#jsbin-app");
${legacyCode}`,
      runtimeScripts: [window.JSBIN_RUNTIME_SOURCES.vue],
      styles,
    };
  }

  function escapeTemplateText(value) {
    return value.replace(/[&<>"']/g, (character) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    })[character]);
  }

  function parseTemplateAttributes(source) {
    const attributes = [];
    if (!source) return attributes;
    const wrapper = source.match(/^(?:\(|\[)([\s\S]*)(?:\)|\])$/);
    const body = wrapper ? wrapper[1] : source;
    const paired = /([:#\w-]+)\s*(?:=|:)\s*(?:"([^"]*)"|'([^']*)'|([^\s,]+))/g;
    for (const match of body.matchAll(paired)) {
      attributes.push([match[1].replace(/^:/, ""), match[2] ?? match[3] ?? match[4] ?? ""]);
    }
    const flags = body.match(/(?:^|[\s,])([:#\w-]+)(?=[\s,]|$)/g) || [];
    for (const match of flags) {
      const name = match.trim().replace(/,$/, "").replace(/^:/, "");
      if (name && !/^(?:true|false|null)$/i.test(name)
        && !attributes.some(([attributeName]) => attributeName === name)) {
        attributes.push([name, null]);
      }
    }
    return attributes;
  }

  function compileSlimTemplate(source) {
    const voidTags = new Set([
      "area", "base", "br", "col", "embed", "hr", "img", "input",
      "link", "meta", "param", "source", "track", "wbr",
    ]);
    const output = [];
    const stack = [];

    const closeTo = (indent) => {
      while (stack.length && stack[stack.length - 1].indent >= indent) {
        const open = stack.pop();
        if (!voidTags.has(open.tag)) output.push(`</${open.tag}>`);
      }
    };

    const extractAttributes = (text) => {
      const attributes = [];
      const paired = /([:#\w-]+)\s*(?:=|:)\s*(?:"([^"]*)"|'([^']*)'|([^\s,\}]+))/g;
      for (const match of text.matchAll(paired)) {
        attributes.push([match[1].replace(/^:/, ""), match[2] ?? match[3] ?? match[4] ?? ""]);
      }
      for (const match of text.matchAll(/(?:^|[\s,])([.#]?[\w-]+)\s*([=!])\s*(?:"([^"]*)"|'([^']*)'|([^\s,\}]+))/g)) {
        const name = match[1];
        if (name && !attributes.some(([existing]) => existing === name)) {
          attributes.push([name, match[3] ?? match[4] ?? match[5] ?? ""]);
        }
      }
      return attributes;
    };

    const parseLine = (line) => {
      if (/^doctype\b/i.test(line)) {
        const version = line.replace(/^doctype\b\s*/i, "").trim();
        if (!version || /^html5?$/i.test(version)) return "<!DOCTYPE html>";
        if (/xml/i.test(version)) return '<?xml version="1.0" encoding="utf-8" ?>';
      }
      if (line.startsWith("| ")) return escapeTemplateText(line.slice(2));
      if (line.startsWith("' ")) return escapeTemplateText(line.slice(2));
      if (line.startsWith("/")) return "";
      if (/^[-=]/.test(line)) return "";

      let rest = line;
      let attributeSource = "";
      const wrapper = rest.match(/^(.+?)(?:\s+)(\([^)]*\)|\[[^\]]*\]|\{[^}]*\})(?:\s+(.*))?$/)
        || rest.match(/^(.+?)(\([^)]*\)|\[[^\]]*\]|\{[^}]*\})(?:\s+(.*))?$/);
      if (wrapper) {
        rest = wrapper[1];
        attributeSource = wrapper[2];
        if (wrapper[3]) rest += ` ${wrapper[3]}`;
      }

      const segment = rest.match(/^([A-Za-z][\w:-]*|[.#][^\s]+)(.*)$/);
      if (!segment) return escapeTemplateText(rest);

      const first = segment[1];
      let trailing = segment[2].trim();
      let tag;
      let shorthand;
      if (/^[.#]/.test(first)) {
        tag = "div";
        shorthand = first;
      } else {
        tag = first;
        shorthand = "";
      }
      const classAndId = trailing.match(/^([.#][^\s]+)(?:\s+(.*))?$/);
      if (classAndId) {
        shorthand += classAndId[1];
        trailing = classAndId[2] || "";
      }

      let text = trailing;
      if (!attributeSource) {
        const oldAttributes = text.match(/^((?:[\w:-]+\s*=\s*(?:\"[^\"]*\"|'[^']*'|[^\s]+)\s*)+)(.*)$/);
        if (oldAttributes) {
          attributeSource = oldAttributes[1];
          text = oldAttributes[2].trim();
        }
      }

      const attributes = extractAttributes(attributeSource);
      const ids = [...shorthand.matchAll(/#([\w-]+)/g)].map((match) => match[1]);
      const classes = [...shorthand.matchAll(/\.[\w-]+/g)].map((match) => match[0].slice(1));
      if (ids.length) attributes.push(["id", ids.join(" ")]);
      if (classes.length) attributes.push(["class", classes.join(" ")]);

      const attributeText = attributes.map(([name, value]) => (
        ` ${escapeTemplateText(name)}="${escapeTemplateText(String(value))}"`
      )).join("");
      const opening = `<${tag}${attributeText}>`;
      if (voidTags.has(tag)) return { inline: opening };
      return {
        inline: opening,
        text,
        tag,
      };
    };

    for (const rawLine of source.replace(/\r\n/g, "\n").split("\n")) {
      if (!rawLine.trim()) continue;
      const indent = rawLine.match(/^ */)[0].length;
      closeTo(indent);
      const line = rawLine.trim();
      const parsed = parseLine(line);
      if (!parsed) continue;
      if (typeof parsed === "string") {
        output.push(parsed);
        continue;
      }
      output.push(parsed.inline);
      if (parsed.text) output.push(escapeTemplateText(parsed.text));
      if (parsed.tag) stack.push({ indent, tag: parsed.tag });
    }
    closeTo(-1);
    return output.join("\n");
  }

  function compileIndentedTemplate(source, language) {
    const output = [];
    const stack = [];
    const voidTags = new Set([
      "area", "base", "br", "col", "embed", "hr", "img", "input",
      "link", "meta", "param", "source", "track", "wbr",
    ]);

    const closeTo = (indent) => {
      while (stack.length && stack[stack.length - 1].indent >= indent) {
        const open = stack.pop();
        if (!voidTags.has(open.tag)) output.push(`</${open.tag}>`);
      }
    };

    const lines = source.replace(/\r\n/g, "\n").split("\n");
    for (const rawLine of lines) {
      if (!rawLine.trim()) continue;
      const indent = rawLine.match(/^(?: {2})*/)[0].length;
      const line = rawLine.trim();
      closeTo(indent);
      if (line === "/") continue;
      if (language === "haml" && (line.startsWith("/") || line.startsWith("-#"))) continue;
      if (language === "slim" && (line.startsWith("/!") || line.startsWith("/") || line.startsWith("-#"))) continue;
      if (language === "pug" && (line.startsWith("//") || line.startsWith("-#"))) continue;
      if (/^doctype(?:\s+|$)/i.test(line)) {
        output.push("<!doctype html>");
        continue;
      }

      let tag = "";
      let shorthand = "";
      let text = "";
      let attributeSource = "";

      if (language === "haml") {
        const hamlMatch = line.match(/^%([A-Za-z][\w-]*)([.#][^\s(/{]*)?(?:\s*\(([^)]*)\)|\s*(\{[^}]*\}))?(?:\s+(.*))?$|^([.#][^\s]+)(?:\s+(.*))?$|^([|=])(.*)$/);
        if (hamlMatch) {
          if (hamlMatch[7]) {
            text = hamlMatch[8] ? `${hamlMatch[7]} ${hamlMatch[8]}` : hamlMatch[7];
          } else if (hamlMatch[5]) {
            tag = "div";
            shorthand = hamlMatch[5];
            text = hamlMatch[6] || "";
          } else if (hamlMatch[1]) {
            tag = hamlMatch[1];
            shorthand = hamlMatch[2] || "";
            attributeSource = hamlMatch[3] || hamlMatch[4] || "";
            text = hamlMatch[6] || "";
          }
        } else if (line.startsWith("=") || line.startsWith("&=")) {
          text = line.replace(/^&?=\s*/, "");
        } else {
          text = line;
        }
      } else if (language === "pug") {
        if (line.startsWith("| ")) {
          text = line.slice(2);
        } else if (line.startsWith("=")) {
          text = line.replace(/^=\s*/, "");
        } else if (/^-(?:\s|$)/.test(line)) {
          continue;
        } else {
          const pugMatch = line.match(/^([A-Za-z][\w-]*|[.#][^\s]+)([.#][^\s(]*)?(?:\(([^)]*)\))?(?:\s+(.+))?$|^([.#][^\s]+)(?:\s+(.+))?$/);
          if (pugMatch) {
            if (pugMatch[5]) {
              tag = "div";
              shorthand = pugMatch[5];
              text = pugMatch[6] || "";
            } else {
              const selector = pugMatch[1] || "";
              if (/^[.#]/.test(selector)) {
                tag = "div";
                shorthand = selector;
              } else {
                tag = selector || "div";
                shorthand = pugMatch[2] || "";
              }
              attributeSource = pugMatch[3] || "";
              text = pugMatch[4] || "";
            }
          } else {
            text = line;
          }
        }
      } else {
        if (line.startsWith("| ")) {
          text = line.slice(2);
        } else if (line.startsWith("'")) {
          text = line.slice(1).trim();
        } else if (line.startsWith("=")) {
          text = line.replace(/^=\s*/, "");
        } else if (/^-/.test(line)) {
          continue;
        } else {
          const slimMatch = line.match(/^([A-Za-z][\w-]*|[.#][^\s]+)([^\s]*)(?:\s+(.+))?$|^([.#][^\s]+)(?:\s+(.+))?$/);
          if (slimMatch) {
            const selector = slimMatch[1] || slimMatch[4] || "";
            if (/^[.#]/.test(selector)) {
              tag = "div";
              shorthand = selector;
              text = slimMatch[5] || "";
            } else {
              tag = selector;
              shorthand = slimMatch[2] || "";
              text = slimMatch[3] || "";
            }
          } else {
            text = line;
          }
        }
      }

      if (!tag && text) {
        output.push(escapeTemplateText(text));
        continue;
      }
      if (!tag) continue;

      const ids = [...shorthand.matchAll(/#([\w-]+)/g)].map((match) => match[1]);
      const classes = [...shorthand.matchAll(/\.[\w-]+/g)].map((match) => match[0].slice(1));
      const attributes = parseTemplateAttributes(attributeSource);
      if (ids.length) attributes.push(["id", ids.join(" ")]);
      if (classes.length) attributes.push(["class", classes.join(" ")]);

      const attributeText = attributes.map(([name, value]) => {
        if (value === null) return ` ${name}`;
        return ` ${name}="${escapeTemplateText(String(value))}"`;
      }).join("");
      output.push(`<${tag}${attributeText}${voidTags.has(tag) ? ">" : ">"}`);
      if (text) output.push(escapeTemplateText(text));
      if (!voidTags.has(tag)) stack.push({ indent, tag });
    }

    closeTo(-1);
    return output.join("\n");
  }

  async function compileTemplate(data) {
    if (data.templateLanguage === "html") return { html: data.html, js: "", runtimeScripts: [], styles: [] };
    await Promise.all([
      loadVendorScript("compiler-bundle.js", "JSBIN_COMPILERS"),
      loadVendorScript("svelte-runtime.js", "JSBIN_SVELTE_RUNTIME"),
      loadVendorScript("framework-runtime-sources.js", "JSBIN_RUNTIME_SOURCES"),
    ]);
    if (data.templateLanguage === "pug") {
      if (!window.JSBIN_COMPILERS.PugCompiler) throw new Error("Pug 编译器未能初始化。");
      return {
        html: window.JSBIN_COMPILERS.PugCompiler.render(data.html, {
          filename: "Jsbin.pug",
          pretty: true,
          doctype: "html",
        }),
        js: "",
        runtimeScripts: [],
        styles: [],
      };
    }
    if (data.templateLanguage === "haml") {
      if (!window.JSBIN_COMPILERS.HamlCompiler) throw new Error("Haml 编译器未能初始化。");
      return {
        html: window.JSBIN_COMPILERS.HamlCompiler.render(data.html, { locals: {} }),
        js: "",
        runtimeScripts: [],
        styles: [],
      };
    }
    if (data.templateLanguage === "slim") {
      return {
        html: compileSlimTemplate(data.html),
        js: "",
        runtimeScripts: [],
        styles: [],
      };
    }
    const compiled = window.JSBIN_COMPILERS.compileSvelte(data.html, {
      filename: "Jsbin.svelte",
      generate: "client",
      css: "injected",
    }).js.code;
    let componentCode = compiled
      .replace(/^import\s+["']svelte\/internal\/[^"']+["'];?\s*$/gm, "")
      .replace(/^import\s+\*\s+as\s+\$\s+from\s+["']svelte\/internal\/client["'];?\s*$/m, "const $ = JSBIN_SVELTE_RUNTIME;");
    if (/\bimport\s/.test(componentCode)) {
      throw new Error("Svelte 组件暂不支持从外部模块导入。");
    }
    componentCode = componentCode.replace(/export\s+default\s+function\s+[\w$]+/, (declaration) => `const __jsbinComponent = ${declaration.replace("export default ", "")}`);
    if (!componentCode.includes("const __jsbinComponent")) throw new Error("Svelte 编译器未生成可运行的组件。");
    return {
      html: '<div id="jsbin-app"></div>',
      js: `const __jsbinSvelteComponent = (new Function("JSBIN_SVELTE_RUNTIME", ${JSON.stringify(`${componentCode}\nreturn __jsbinComponent;`)}))(JSBIN_SVELTE_RUNTIME);
JSBIN_SVELTE_RUNTIME.mount(__jsbinSvelteComponent, { target: document.querySelector("#jsbin-app") });`,
      runtimeScripts: [window.JSBIN_RUNTIME_SOURCES.svelteRuntime],
      styles: [],
    };
  }

  async function compileReact(data, requireComponent) {
    await loadVendorScript("react.production.min.js", "React");
    await Promise.all([
      loadVendorScript("react-dom.production.min.js", "ReactDOM"),
      loadVendorScript("babel.min.js", "Babel"),
      loadVendorScript("framework-runtime-sources.js", "JSBIN_RUNTIME_SOURCES"),
    ]);
    let source = data.js.trim();
    if (!source && requireComponent) throw new Error("React SFC JavaScript 面板中需要一个 React 函数组件。");
    if (!source && !requireComponent) {
      return {
        html: data.html || '<div id="root"></div>',
        js: data.legacyJavaScript || "",
        runtimeScripts: [window.JSBIN_RUNTIME_SOURCES.react, window.JSBIN_RUNTIME_SOURCES.reactDOM],
        styles: [],
      };
    }
    if (!requireComponent && source.startsWith("<")) {
      source = `function App() { return (${source.replace(/;\s*$/, "")}); }`;
    }
    source = source
      .replace(/^import\s+React\s*,\s*\{([^}]+)\}\s*from\s*["']react["'];?\s*$/gm, (_, bindings) => `const {${bindings.replace(/\bas\b/g, ":")}} = React;`)
      .replace(/^import\s*\{([^}]+)\}\s*from\s*["']react["'];?\s*$/gm, (_, bindings) => `const {${bindings.replace(/\bas\b/g, ":")}} = React;`)
      .replace(/^import\s+React\s+from\s*["']react["'];?\s*$/gm, "")
      .replace(/^\s*export\s+default\s+function\s+([\w$]*)/m, (_, name) => `function ${name || "App"}`)
      .replace(/^\s*export\s+default\s+(?=\()/m, "const App = ")
      .replace(/^\s*export\s+default\s+/m, "const App = ")
      .replace(/^\s*export\s+(?=(?:const|let|var|function|class)\b)/gm, "");
    if (/\bimport\s/.test(source)) throw new Error("React JSX 暂不支持从外部模块导入；React 本身可直接使用。");
    const componentMatch = source.match(/\bfunction\s+([\w$]+)\s*\(/)
      || source.match(/\bclass\s+([\w$]+)\s+extends\b/)
      || source.match(/\b(?:const|let|var)\s+([\w$]+)\s*=\s*(?:async\s*)?(?:\([^)]*\)|[\w$]+)\s*=>/);
    if (!componentMatch) throw new Error(requireComponent
      ? "React SFC 中未找到函数组件，请定义 App 组件。"
      : "React 模式需要 JSX 表达式或函数组件。");
    const componentName = componentMatch[1];
    const transformed = window.Babel.transform(source, { presets: ["react"], sourceType: "script" }).code;
    return {
      html: data.html || '<div id="root"></div>',
      js: `${transformed}
const __jsbinRoot = document.querySelector("#root, #jsbin-root") || document.body.appendChild(document.createElement("div"));
ReactDOM.createRoot(__jsbinRoot).render(React.createElement(${componentName}));
${data.legacyJavaScript || ""}`,
      runtimeScripts: [window.JSBIN_RUNTIME_SOURCES.react, window.JSBIN_RUNTIME_SOURCES.reactDOM],
      styles: [],
    };
  }

  async function compileDocument(data) {
    if (data.javascriptLanguage !== "javascript" && data.templateLanguage !== "html") {
      throw new Error("Vue/React JavaScript 模式不能与 Svelte HTML 模板同时使用。");
    }
    let compiled;
    if (data.javascriptLanguage === "vue") {
      const source = `<script setup>\n${data.js.trim() || "void 0;"}\n</script>\n<template>\n${data.html}\n</template>`;
      compiled = await compileVueComponent(source, data.legacyJavaScript);
    } else if (data.javascriptLanguage === "vue-sfc") {
      compiled = await compileVueComponent(data.js, data.legacyJavaScript);
    } else if (data.javascriptLanguage === "react" || data.javascriptLanguage === "react-sfc") {
      compiled = await compileReact(data, data.javascriptLanguage === "react-sfc");
    } else {
      compiled = data.templateLanguage !== "html"
        ? await compileTemplate(data)
        : { html: data.html, js: "", runtimeScripts: [], styles: [] };
      compiled.js = [compiled.js, data.js, data.legacyJavaScript].filter(Boolean).join("\n");
    }
    const cssInput = [data.css, ...compiled.styles].filter(Boolean).join("\n");
    const css = await compileStyles({ ...data, css: cssInput });
    return { ...data, ...compiled, css };
  }

  function renderHighlightedCode(source, language) {
    const highlightLanguage = getHighlightLanguage(language);
    highlightedCode.className = `hljs language-${highlightLanguage}`;
    highlightedCode.innerHTML = highlightCode(source, language);
  }

  function renderEditor() {
    editor.value = fields[activeLanguage];
    const activeEditorLabel = activeLanguage === "html"
      ? `${templateLanguageLabels[templateLanguage]} 模板代码编辑器`
      : activeLanguage === "css"
        ? `${cssLanguageLabels[cssLanguage]} 代码编辑器`
        : `${javascriptLanguageLabels[javascriptLanguage]} 代码编辑器`;
    editor.setAttribute("aria-label", activeEditorLabel);
    editor.setAttribute("aria-labelledby", `tab-${activeLanguage}`);
    document.querySelector("#editor-mode").textContent = activeLanguage === "html"
      ? templateLanguageLabels[templateLanguage]
      : activeLanguage === "css"
        ? cssLanguageLabels[cssLanguage]
        : javascriptLanguageLabels[javascriptLanguage];
    document.querySelectorAll(".editor-tab").forEach((tab) => {
      const selected = tab.dataset.language === activeLanguage;
      tab.classList.toggle("active", selected);
      tab.setAttribute("aria-selected", String(selected));
      tab.tabIndex = selected ? 0 : -1;
    });
    updateLineNumbers();
    renderHighlightedCode(editor.value, activeLanguage);
  }

  function createPreviewDocument(data, safariScrollbars = false) {
    const css = data.css.replace(/<\/style/gi, "<\\/style");
    const js = data.js.replace(/<\/script/gi, "<\\/script");
    const runtimeScripts = (data.runtimeScripts || []).map((source) => `<script>${source.replace(/<\/script/gi, "<\\/script")}<\/script>`).join("\n");
    const scrollbarStyles = safariScrollbars
      ? `
*{scrollbar-width:thin;scrollbar-color:rgba(100,116,139,.4) transparent}
*::-webkit-scrollbar{width:8px;height:8px}
*::-webkit-scrollbar-track{background:transparent}
*::-webkit-scrollbar-thumb{border:2px solid transparent;border-radius:999px;background:rgba(100,116,139,.38);background-clip:padding-box}
*::-webkit-scrollbar-thumb:hover{background:rgba(71,85,105,.62);background-clip:padding-box}
*::-webkit-scrollbar-corner{background:transparent}`
      : "";
    return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(data.title)}</title>
<style>${css}${scrollbarStyles}</style>
</head>
<body>
${data.html}
${runtimeScripts}
<script>${js}<\/script>
</body>
</html>`;
  }

  function createShowcaseDocument(data, compiledData) {
    const sections = [
      [templateLanguageLabels[data.templateLanguage], "html", compiledData.html],
      [cssLanguageLabels[data.cssLanguage], "css", compiledData.css],
      [javascriptLanguageLabels[data.javascriptLanguage], "js", compiledData.js],
    ];
    const sourceTabs = sections.map(([label, category], index) => `
      <button class="source-tab${index === 0 ? " active" : ""}" id="source-tab-${category}" role="tab" aria-selected="${index === 0}" aria-controls="source-${category}" data-source-tab="${category}" type="button">
        ${label}
      </button>`).join("");
    const sourcePanels = sections.map(([label, category, code], index) => `
      <section class="source-panel" id="source-${category}" role="tabpanel" aria-labelledby="source-tab-${category}"${index === 0 ? "" : " hidden"}>
        <pre><code class="hljs language-${getHighlightLanguage(category, data)}">${highlightCode(code || "", category, data)}</code></pre>
      </section>`).join("");
    const previewDocument = JSON.stringify(createPreviewDocument(compiledData, true)).replace(/[<>&\u2028\u2029]/g, (character) => ({
      "<": "\\u003c",
      ">": "\\u003e",
      "&": "\\u0026",
      "\u2028": "\\u2028",
      "\u2029": "\\u2029",
    })[character]);

    return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(data.title)} · 源码与预览</title>
<style>
*{box-sizing:border-box}body{margin:0;min-width:320px;height:100vh;overflow:hidden;background:#11151e;color:#e5eaf2;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}
*{scrollbar-width:thin;scrollbar-color:rgba(160,172,190,.4) transparent}*::-webkit-scrollbar{width:8px;height:8px}*::-webkit-scrollbar-track{background:transparent}*::-webkit-scrollbar-thumb{border:2px solid transparent;border-radius:999px;background:rgba(160,172,190,.38);background-clip:padding-box}*::-webkit-scrollbar-thumb:hover{background:rgba(180,193,211,.62);background-clip:padding-box}*::-webkit-scrollbar-corner{background:transparent}
header{height:30px;display:flex;align-items:center;justify-content:space-between;padding:0 16px;border-bottom:1px solid #29303d;background:#191f2a}
.brand{font-size:14px;font-weight:750;letter-spacing:-.03em}.brand span{margin-right:6px;color:#8ce5b5;font-family:monospace}.title{max-width:60vw;overflow:hidden;color:#aab4c3;font-size:12px;text-overflow:ellipsis;white-space:nowrap}
main{display:grid;height:calc(100vh - 30px);grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:10px;padding-top:10px}
.source,.preview{min-width:0;min-height:0;overflow:hidden;border:1px solid #2b3240;border-radius:0;background:#151a24}
.source{display:flex;flex-direction:column}.source-tabs{display:flex;flex:0 0 30px;align-items:stretch;gap:3px;padding:0 8px;border-bottom:1px solid #2a3140;background:#191f2a}
.source-tab{position:relative;display:flex;align-items:center;padding:0 9px;border:0;background:transparent;color:#8995a8;cursor:pointer;font-family:inherit;font-size:10px}
.source-tab:hover{color:#d7dce5}.source-tab.active{color:#e5eaf2}.source-tab.active:after{position:absolute;right:9px;bottom:-1px;left:9px;height:2px;border-radius:2px 2px 0 0;background:#77dda9;content:""}
.source-panel{flex:1;min-width:0;min-height:0;overflow:auto}.source-panel[hidden]{display:none}
pre{margin:0;padding:14px 16px;overflow:auto;color:#d4dce8;font:12px/1.65 "SFMono-Regular",Consolas,"Liberation Mono",monospace;white-space:pre}
${standaloneHighlightTheme}
.source-panel pre code.hljs{display:block;overflow:visible;padding:0;background:transparent}
.preview{display:flex;flex-direction:column}.preview h2{display:flex;flex:0 0 30px;align-items:center;gap:6px;margin:0;padding:0 12px;border-bottom:1px solid #2a3140;color:#d7dce5;font-size:11px}.live{color:#8ddbb1;font:9px monospace;letter-spacing:.05em}
iframe{display:block;width:100%;height:100%;min-height:0;flex:1;border:0;background:#fff}
@media(max-width:700px){body{height:auto;min-height:100vh;overflow:auto}header{position:sticky;top:0;z-index:1}.title{max-width:55%}main{height:auto;min-height:calc(100vh - 30px);grid-template-columns:minmax(0,1fr);grid-template-rows:minmax(280px,48vh) minmax(360px,1fr)}.source{max-height:48vh}}
</style>
</head>
<body>
<header><div class="brand"><span>&lt;/&gt;</span>jsbin</div><div class="title">${escapeHtml(data.title)}</div></header>
<main>
  <div class="source" aria-label="只读源代码"><div class="source-tabs" role="tablist" aria-label="源码语言">${sourceTabs}</div>${sourcePanels}</div>
  <section class="preview" aria-label="代码运行预览"><h2>运行预览 <span class="live">LIVE</span></h2><iframe title="代码运行预览" sandbox="allow-scripts" referrerpolicy="no-referrer"></iframe></section>
</main>
<script>
const previewFrame = document.querySelector("iframe");
requestAnimationFrame(() => {
  previewFrame.srcdoc = ${previewDocument};
});
document.querySelectorAll("[data-source-tab]").forEach((tab) => tab.addEventListener("click", () => {
  document.querySelectorAll("[data-source-tab]").forEach((item) => {
    const selected = item === tab;
    item.classList.toggle("active", selected);
    item.setAttribute("aria-selected", String(selected));
  });
  document.querySelectorAll(".source-panel").forEach((panel) => {
    panel.hidden = panel.id !== tab.getAttribute("aria-controls");
  });
}));
<\/script>
</body>
</html>`;
  }

  function escapeHtml(value) {
    return value.replace(/[&<>"']/g, (character) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
    })[character]);
  }

  async function runPreview() {
    const request = ++previewRequest;
    const data = getDocument();
    try {
      const compiled = await compileDocument(data);
      if (request !== previewRequest) return;
      previewFrame.srcdoc = createPreviewDocument(compiled);
      previewError.hidden = true;
      previewError.textContent = "";
      document.querySelector("#preview-url").textContent = `${safeFilename(data.title, ".html")} / preview`;
      previewFrame.dataset.updatedAt = String(Date.now());
    } catch (error) {
      if (request !== previewRequest) return;
      previewFrame.srcdoc = "";
      previewError.textContent = `编译失败：${error.message}`;
      previewError.hidden = false;
      showToast(`编译失败：${error.message}`, true);
    }
  }

  function schedulePreview() {
    window.clearTimeout(previewTimer);
    previewTimer = window.setTimeout(runPreview, 450);
  }

  function persistDraft() {
    setSaveState("saving");
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(getDocument()));
      setSaveState("saved");
    } catch (error) {
      setSaveState("error");
      showToast(`无法保存本地草稿：${error.message}`, true);
    }
  }

  function scheduleSave() {
    setSaveState("saving");
    window.clearTimeout(saveTimer);
    saveTimer = window.setTimeout(persistDraft, 250);
  }

  function applyDocument(data) {
    let nextTemplateLanguage = data.templateLanguage || "html";
    let nextJavascriptLanguage = data.javascriptLanguage || "javascript";
    const nextCssLanguage = data.cssLanguage || "css";
    let html = data.html || "";
    let js = data.js || "";
    let nextLegacyJavaScript = data.legacyJavaScript || "";
    if (!data.javascriptLanguage && Object.prototype.hasOwnProperty.call(legacyTemplateLanguages, nextTemplateLanguage)) {
      nextJavascriptLanguage = legacyTemplateLanguages[nextTemplateLanguage];
      nextLegacyJavaScript = js;
      if (nextTemplateLanguage === "vue") {
        js = "";
      } else if (nextTemplateLanguage === "vue-sfc") {
        js = html;
        html = "";
      } else {
        js = html;
        html = '<div id="root"></div>';
      }
      nextTemplateLanguage = "html";
    }
    if (!Object.prototype.hasOwnProperty.call(templateLanguageLabels, nextTemplateLanguage)
      || !Object.prototype.hasOwnProperty.call(javascriptLanguageLabels, nextJavascriptLanguage)
      || !Object.prototype.hasOwnProperty.call(cssLanguageLabels, nextCssLanguage)) {
      throw new Error("实验中包含不支持的模板语言或 CSS 预处理器。");
    }
    titleInput.value = data.title || "未命名实验";
    fields.html = html;
    fields.css = data.css || "";
    fields.js = js;
    templateLanguage = nextTemplateLanguage;
    javascriptLanguage = nextJavascriptLanguage;
    cssLanguage = nextCssLanguage;
    legacyJavaScript = nextLegacyJavaScript;
    document.querySelector("#template-language").value = templateLanguage;
    document.querySelector("#javascript-language").value = javascriptLanguage;
    document.querySelector("#css-language").value = cssLanguage;
    renderEditor();
    schedulePreview();
    scheduleSave();
  }

  function downloadFile(filename, content, type) {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async function saveMarkdown() {
    const data = getDocument();
    const markdown = createMarkdown(data);
    try {
      if (currentFileHandle && typeof currentFileHandle.createWritable === "function") {
        const writable = await currentFileHandle.createWritable();
        await writable.write(markdown);
        await writable.close();
        showToast("Markdown 文件已保存");
      } else if (typeof window.showSaveFilePicker === "function") {
        currentFileHandle = await window.showSaveFilePicker({
          suggestedName: safeFilename(data.title, ".md"),
          types: [{ description: "Markdown 文件", accept: { "text/markdown": [".md"] } }],
        });
        const writable = await currentFileHandle.createWritable();
        await writable.write(markdown);
        await writable.close();
        showToast("Markdown 文件已保存");
      } else {
        downloadFile(safeFilename(data.title, ".md"), markdown, "text/markdown;charset=utf-8");
        showToast("Markdown 文件已下载");
      }
    } catch (error) {
      if (error.name !== "AbortError") showToast(`保存失败：${error.message}`, true);
    }
  }

  async function saveAll() {
    const data = getDocument();
    try {
      await loadVendorScript("jszip.min.js", "JSZip");
      const compiled = await compileDocument(data);
      const folderName = safeFilename(data.title, "");
      const archive = new window.JSZip();
      const folder = archive.folder(folderName);
      if (!folder) throw new Error("无法创建实验文件夹。");
      folder.file(safeFilename(data.title, ".md"), createMarkdown(data));
      folder.file(safeFilename(data.title, ".html"), createPreviewDocument(compiled));
      folder.file(safeFilename(data.title, "-展示页.html"), createShowcaseDocument(data, compiled));
      const blob = await archive.generateAsync({
        type: "blob",
        compression: "DEFLATE",
        compressionOptions: { level: 6 },
      });
      downloadFile(safeFilename(data.title, ".zip"), blob, "application/zip");
      showToast("全部文件已打包下载");
    } catch (error) {
      showToast(`保存全部失败：${error.message}`, true);
    }
  }

  async function openMarkdownFile(file) {
    if (!file) return;
    try {
      const data = parseMarkdown(await file.text());
      currentFileHandle = null;
      applyDocument(data);
      showToast(`已打开 ${file.name}`);
    } catch (error) {
      showToast(`无法打开文件：${error.message}`, true);
    } finally {
      fileInput.value = "";
    }
  }

  document.querySelectorAll(".editor-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      fields[activeLanguage] = editor.value;
      activeLanguage = tab.dataset.language;
      renderEditor();
    });
  });

  editor.addEventListener("input", () => {
    fields[activeLanguage] = editor.value;
    updateLineNumbers();
    renderHighlightedCode(editor.value, activeLanguage);
    scheduleSave();
    schedulePreview();
  });

  function getHtmlSample(template, script) {
    if (script === "vue" || script === "vue-sfc" || script === "react" || script === "react-sfc") {
      return samples.html[script];
    }
    return samples.html[template];
  }

  function replaceSampleIfDefault(field, previousSample, nextSample, previousSamples = []) {
    const current = fields[field];
    if (!current.trim() || current === previousSample || previousSamples.includes(current)) {
      fields[field] = nextSample;
    }
  }

  document.querySelector("#template-language").addEventListener("change", (event) => {
    fields[activeLanguage] = editor.value;
    const previousTemplate = templateLanguage;
    const previousScript = javascriptLanguage;
    const nextTemplate = event.currentTarget.value;
    let nextScript = previousScript;
    if (nextTemplate !== "html" && nextScript !== "javascript") {
      nextScript = "javascript";
    }
    replaceSampleIfDefault(
      "html",
      getHtmlSample(previousTemplate, previousScript),
      getHtmlSample(nextTemplate, nextScript),
    );
    if (nextScript !== previousScript) {
      replaceSampleIfDefault(
        "js",
        samples.js[previousScript],
        samples.js[nextScript],
        previousScript === "javascript" ? [previousJavaScriptSample] : [],
      );
    }
    templateLanguage = nextTemplate;
    javascriptLanguage = nextScript;
    document.querySelector("#javascript-language").value = javascriptLanguage;
    activeLanguage = "html";
    renderEditor();
    scheduleSave();
    schedulePreview();
  });
  document.querySelector("#javascript-language").addEventListener("change", (event) => {
    fields[activeLanguage] = editor.value;
    const previousTemplate = templateLanguage;
    const previousScript = javascriptLanguage;
    const nextScript = event.currentTarget.value;
    const nextTemplate = nextScript === "javascript" ? previousTemplate : "html";
    replaceSampleIfDefault(
      "html",
      getHtmlSample(previousTemplate, previousScript),
      getHtmlSample(nextTemplate, nextScript),
    );
    replaceSampleIfDefault(
      "js",
      samples.js[previousScript],
      samples.js[nextScript],
      previousScript === "javascript" ? [previousJavaScriptSample] : [],
    );
    javascriptLanguage = nextScript;
    templateLanguage = nextTemplate;
    document.querySelector("#template-language").value = templateLanguage;
    activeLanguage = "js";
    renderEditor();
    scheduleSave();
    schedulePreview();
  });
  document.querySelector("#css-language").addEventListener("change", (event) => {
    fields[activeLanguage] = editor.value;
    const previousStyle = cssLanguage;
    const nextStyle = event.currentTarget.value;
    replaceSampleIfDefault("css", samples.css[previousStyle], samples.css[nextStyle]);
    cssLanguage = nextStyle;
    activeLanguage = "css";
    renderEditor();
    scheduleSave();
    schedulePreview();
  });
  editor.addEventListener("scroll", () => {
    lineNumbers.scrollTop = editor.scrollTop;
    codeHighlight.scrollTop = editor.scrollTop;
    codeHighlight.scrollLeft = editor.scrollLeft;
  });
  editor.addEventListener("keydown", (event) => {
    if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
      event.preventDefault();
      runPreview();
    } else if (event.key === "Tab") {
      event.preventDefault();
      const start = editor.selectionStart;
      const end = editor.selectionEnd;
      editor.setRangeText("  ", start, end, "end");
      fields[activeLanguage] = editor.value;
      updateLineNumbers();
      renderHighlightedCode(editor.value, activeLanguage);
      scheduleSave();
      schedulePreview();
    }
  });

  titleInput.addEventListener("input", () => {
    scheduleSave();
    schedulePreview();
  });
  document.querySelector("#run-button").addEventListener("click", runPreview);
  document.querySelector("#refresh-button").addEventListener("click", runPreview);
  document.querySelector("#save-button").addEventListener("click", saveMarkdown);
  document.querySelector("#save-all-button").addEventListener("click", saveAll);
  document.querySelector("#open-button").addEventListener("click", () => fileInput.click());
  fileInput.addEventListener("change", () => openMarkdownFile(fileInput.files[0]));
  document.querySelector("#download-button").addEventListener("click", async () => {
    const data = getDocument();
    try {
      const compiled = await compileDocument(data);
      downloadFile(safeFilename(data.title, ".html"), createPreviewDocument(compiled), "text/html;charset=utf-8");
      showToast("独立预览页面已下载");
    } catch (error) {
      showToast(`导出失败：${error.message}`, true);
    }
  });
  document.querySelector("#showcase-download-button").addEventListener("click", async () => {
    const data = getDocument();
    try {
      const compiled = await compileDocument(data);
      downloadFile(safeFilename(data.title, "-展示页.html"), createShowcaseDocument(data, compiled), "text/html;charset=utf-8");
      showToast("源码与预览展示页已下载");
    } catch (error) {
      showToast(`导出失败：${error.message}`, true);
    }
  });
  document.querySelector("#new-button").addEventListener("click", () => {
    if (!window.confirm("新建实验？未保存的代码会被替换。")) return;
    currentFileHandle = null;
    applyDocument({ title: "未命名实验", html: "", css: "", js: "" });
    activeLanguage = "html";
    renderEditor();
    showToast("已新建空白实验");
  });
  document.querySelector("#fullscreen-button").addEventListener("click", async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.querySelector("#preview-canvas").requestFullscreen();
    } catch (error) {
      showToast(`无法切换全屏：${error.message}`, true);
    }
  });
  document.querySelector("#popout-button").addEventListener("click", async () => {
    const preview = window.open("", "_blank");
    if (!preview) {
      showToast("新窗口被浏览器拦截，请允许弹出窗口。", true);
      return;
    }
    preview.opener = null;
    try {
      const compiled = await compileDocument(getDocument());
      preview.document.open();
      preview.document.write(createPreviewDocument(compiled));
      preview.document.close();
    } catch (error) {
      preview.close();
      showToast(`无法打开预览：${error.message}`, true);
    }
  });

  let restored = false;
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      applyDocument(JSON.parse(saved));
      restored = true;
    }
  } catch (error) {
    showToast(`读取本地草稿失败：${error.message}`, true);
  }
  if (!restored) applyDocument({ title: "我的第一个实验", ...fields });
  runPreview();
})();
