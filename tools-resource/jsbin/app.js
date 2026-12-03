(function () {
  "use strict";

  const STORAGE_KEY = "jsbin.markdown-playground.v1";
  const languages = ["html", "css", "js"];
  const languageLabels = { html: "HTML", css: "CSS", js: "JavaScript" };
  const samples = {
    html: `<main class="card">
  <span class="eyebrow">A LITTLE EXPERIMENT</span>
  <h1>Make something<br><span>wonderful.</span></h1>
  <p>A tiny idea, brought to life with HTML, CSS and JavaScript.</p>
  <button id="hello-button">Say hello <span aria-hidden="true">↗</span></button>
</main>`,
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
    js: `document.querySelector("#hello-button").addEventListener("click", () => {
  document.querySelector("h1").innerHTML = 'Hello,<br><span>you.</span>';
});`,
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
  const fileInput = document.querySelector("#file-input");
  const fields = { html: samples.html, css: samples.css, js: samples.js };
  const highlightLanguages = { html: "html", css: "css", js: "javascript" };
  const standaloneHighlightTheme = `pre code.hljs{display:block;overflow-x:auto;padding:1em}code.hljs{padding:3px 5px}.hljs{color:#c9d1d9;background:#0d1117}.hljs-doctag,.hljs-keyword,.hljs-meta .hljs-keyword,.hljs-template-tag,.hljs-template-variable,.hljs-type,.hljs-variable.language_{color:#ff7b72}.hljs-title,.hljs-title.class_,.hljs-title.class_.inherited__,.hljs-title.function_{color:#d2a8ff}.hljs-attr,.hljs-attribute,.hljs-literal,.hljs-meta,.hljs-number,.hljs-operator,.hljs-selector-attr,.hljs-selector-class,.hljs-selector-id,.hljs-variable{color:#79c0ff}.hljs-meta .hljs-string,.hljs-regexp,.hljs-string{color:#a5d6ff}.hljs-built_in,.hljs-symbol{color:#ffa657}.hljs-code,.hljs-comment,.hljs-formula{color:#8b949e}.hljs-name,.hljs-quote,.hljs-selector-pseudo,.hljs-selector-tag{color:#7ee787}.hljs-subst{color:#c9d1d9}.hljs-section{color:#1f6feb;font-weight:700}.hljs-bullet{color:#f2cc60}.hljs-emphasis{color:#c9d1d9;font-style:italic}.hljs-strong{color:#c9d1d9;font-weight:700}.hljs-addition{color:#aff5b4;background-color:#033a16}.hljs-deletion{color:#ffdcd7;background-color:#67060c}`;
  let activeLanguage = "html";
  let saveTimer;
  let previewTimer;
  let toastTimer;
  let currentFileHandle = null;

  function getDocument() {
    return {
      title: titleInput.value.trim() || "未命名实验",
      html: fields.html,
      css: fields.css,
      js: fields.js,
    };
  }

  function safeFilename(title, extension) {
    const slug = title.trim().replace(/[\\/:*?"<>|]+/g, "-").replace(/\s+/g, "-");
    return `${slug || "jsbin"}${extension}`;
  }

  function createMarkdown(data) {
    const sections = [
      ["HTML", "html", data.html],
      ["CSS", "css", data.css],
      ["JavaScript", "js", data.js],
    ];
    const fence = sections.reduce((longest, [, , content]) => {
      const runs = content.match(/`+/g) || [];
      return Math.max(longest, ...runs.map((run) => run.length + 1));
    }, 3);
    const marker = "`".repeat(fence);
    const body = sections.map(([heading, language, content]) => `## ${heading}\n${marker}${language}\n${content}\n${marker}`).join("\n\n");
    return `---\ntitle: ${JSON.stringify(data.title)}\nupdated: ${new Date().toISOString()}\n---\n\n${body}\n`;
  }

  function parseMarkdown(markdown) {
    const metadata = markdown.match(/^---\s*\r?\n([\s\S]*?)\r?\n---\s*(?:\r?\n|$)/);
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
    const sectionPattern = /^##\s+(HTML|CSS|JavaScript|JS)\s*\r?\n(`{3,})(?:html|css|javascript|js)?\s*\r?\n([\s\S]*?)^\2\s*$/gim;
    for (const match of markdown.matchAll(sectionPattern)) {
      const name = match[1].toLowerCase();
      const key = name === "html" ? "html" : name === "css" ? "css" : "js";
      sections[key] = match[3].replace(/\r\n/g, "\n").replace(/\n$/, "");
    }
    if (Object.keys(sections).length === 0) {
      throw new Error("未找到代码区块。请使用 ## HTML、## CSS、## JavaScript 标题和对应的 fenced code block。");
    }
    return { title, html: sections.html || "", css: sections.css || "", js: sections.js || "" };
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

  function encodeBase64Url(value) {
    const bytes = new TextEncoder().encode(value);
    let binary = "";
    bytes.forEach((byte) => { binary += String.fromCharCode(byte); });
    return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
  }

  function decodeBase64Url(value) {
    const base64 = value.replace(/-/g, "+").replace(/_/g, "/");
    const binary = atob(base64.padEnd(Math.ceil(base64.length / 4) * 4, "="));
    return new TextDecoder().decode(Uint8Array.from(binary, (character) => character.charCodeAt(0)));
  }

  function highlightCode(source, language) {
    return window.hljs.highlight(source, { language: highlightLanguages[language] }).value;
  }

  function renderHighlightedCode(source, language) {
    const highlightLanguage = highlightLanguages[language];
    highlightedCode.className = `hljs language-${highlightLanguage}`;
    highlightedCode.innerHTML = highlightCode(source, language);
  }

  function renderEditor() {
    editor.value = fields[activeLanguage];
    editor.setAttribute("aria-label", `${languageLabels[activeLanguage]} 代码编辑器`);
    editor.setAttribute("aria-labelledby", `tab-${activeLanguage}`);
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
<script>${js}<\/script>
</body>
</html>`;
  }

  function createShowcaseDocument(data) {
    const sections = [
      ["HTML", "html", data.html],
      ["CSS", "css", data.css],
      ["JavaScript", "js", data.js],
    ];
    const sourceTabs = sections.map(([label, language], index) => `
      <button class="source-tab${index === 0 ? " active" : ""}" id="source-tab-${language}" role="tab" aria-selected="${index === 0}" aria-controls="source-${language}" data-source-tab="${language}" type="button">
        <span class="language-mark ${language}">${label === "HTML" ? "&lt;/&gt;" : label === "CSS" ? "#" : "JS"}</span>${label}
      </button>`).join("");
    const sourcePanels = sections.map(([label, language, code], index) => `
      <section class="source-panel" id="source-${language}" role="tabpanel" aria-labelledby="source-tab-${language}"${index === 0 ? "" : " hidden"}>
        <pre><code class="hljs language-${highlightLanguages[language]}">${highlightCode(code || "", language)}</code></pre>
      </section>`).join("");
    const previewDocument = JSON.stringify(createPreviewDocument(data, true)).replace(/[<>&\u2028\u2029]/g, (character) => ({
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
header{height:58px;display:flex;align-items:center;justify-content:space-between;padding:0 22px;border-bottom:1px solid #29303d;background:#191f2a}
.brand{font-weight:750;letter-spacing:-.03em}.brand span{margin-right:9px;color:#8ce5b5;font-family:monospace}.title{overflow:hidden;color:#aab4c3;font-size:13px;text-overflow:ellipsis;white-space:nowrap}
main{display:grid;height:calc(100vh - 58px);grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:14px;padding:14px}
.source,.preview{min-width:0;min-height:0;overflow:hidden;border:1px solid #2b3240;border-radius:9px;background:#151a24}
.source{display:flex;flex-direction:column}.source-tabs{display:flex;flex:0 0 47px;align-items:stretch;gap:3px;padding:0 10px;border-bottom:1px solid #2a3140;background:#191f2a}
.source-tab{position:relative;display:flex;align-items:center;gap:7px;padding:0 11px;border:0;background:transparent;color:#8995a8;cursor:pointer;font-family:inherit;font-size:11px}
.source-tab:hover{color:#d7dce5}.source-tab.active{color:#e5eaf2}.source-tab.active:after{position:absolute;right:9px;bottom:-1px;left:9px;height:2px;border-radius:2px 2px 0 0;background:#77dda9;content:""}
.source-panel{flex:1;min-width:0;min-height:0;overflow:auto}.source-panel[hidden]{display:none}
.language-mark{display:grid;width:22px;height:22px;place-items:center;border-radius:5px;background:#293344;color:#9eb0ca;font:11px monospace}.language-mark.html{background:#512e29;color:#f09171}.language-mark.css{background:#283b5a;color:#8bb8ff}.language-mark.js{background:#514523;color:#f1d46b}
pre{margin:0;padding:14px 16px;overflow:auto;color:#d4dce8;font:12px/1.65 "SFMono-Regular",Consolas,"Liberation Mono",monospace;white-space:pre}
${standaloneHighlightTheme}
.source-panel pre code.hljs{display:block;overflow:visible;padding:0;background:transparent}
.preview{display:flex;flex-direction:column}.preview h2{display:flex;flex:0 0 43px;align-items:center;gap:8px;margin:0;padding:0 15px;border-bottom:1px solid #2a3140;color:#d7dce5;font-size:12px}.live{color:#8ddbb1;font:9px monospace;letter-spacing:.05em}
iframe{display:block;width:100%;height:100%;min-height:0;flex:1;border:0;background:#fff}
@media(max-width:700px){body{height:auto;min-height:100vh;overflow:auto}header{position:sticky;top:0;z-index:1}.title{max-width:55%}main{height:auto;min-height:calc(100vh - 58px);grid-template-columns:minmax(0,1fr);grid-template-rows:minmax(280px,48vh) minmax(360px,1fr)}.source{max-height:48vh}}
</style>
</head>
<body>
<header><div class="brand"><span>&lt;/&gt;</span>jsbin</div><div class="title">${escapeHtml(data.title)}</div></header>
<main>
  <div class="source" aria-label="只读源代码"><div class="source-tabs" role="tablist" aria-label="源码语言">${sourceTabs}</div>${sourcePanels}</div>
  <section class="preview" aria-label="代码运行预览"><h2>运行预览 <span class="live">LIVE</span></h2><iframe title="代码运行预览" sandbox="allow-scripts" referrerpolicy="no-referrer"></iframe></section>
</main>
<script>
document.querySelector("iframe").srcdoc = ${previewDocument};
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

  function runPreview() {
    previewFrame.srcdoc = createPreviewDocument(getDocument());
    document.querySelector("#preview-url").textContent = `${safeFilename(getDocument().title, ".html")} / preview`;
    previewFrame.dataset.updatedAt = String(Date.now());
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
    titleInput.value = data.title || "未命名实验";
    languages.forEach((language) => { fields[language] = data[language] || ""; });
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

  function loadShareFromHash() {
    const match = window.location.hash.match(/^#share=(.+)$/);
    if (!match) return false;
    try {
      applyDocument(JSON.parse(decodeBase64Url(match[1])));
      showToast("已载入分享的实验");
      return true;
    } catch (error) {
      showToast(`分享链接无效：${error.message}`, true);
      return false;
    }
  }

  function shareExperiment() {
    try {
      const url = new URL(window.location.href);
      url.hash = `share=${encodeBase64Url(JSON.stringify(getDocument()))}`;
      if (!navigator.clipboard || typeof navigator.clipboard.writeText !== "function") {
        showShareDialog(url.href);
        return;
      }
      navigator.clipboard.writeText(url.href).then(
        () => showToast("分享链接已复制"),
        () => showShareDialog(url.href),
      );
    } catch (error) {
      showToast(`无法生成分享链接：${error.message}`, true);
    }
  }

  function showShareDialog(url) {
    const shareUrl = window.prompt("复制此链接以分享实验：", url);
    if (shareUrl !== null) showToast("请复制对话框中的链接以分享");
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
  document.querySelector("#open-button").addEventListener("click", () => fileInput.click());
  fileInput.addEventListener("change", () => openMarkdownFile(fileInput.files[0]));
  document.querySelector("#share-button").addEventListener("click", shareExperiment);
  document.querySelector("#download-button").addEventListener("click", () => {
    const data = getDocument();
    downloadFile(safeFilename(data.title, ".html"), createPreviewDocument(data), "text/html;charset=utf-8");
    showToast("独立预览页面已下载");
  });
  document.querySelector("#showcase-download-button").addEventListener("click", () => {
    const data = getDocument();
    downloadFile(safeFilename(data.title, "-展示页.html"), createShowcaseDocument(data), "text/html;charset=utf-8");
    showToast("源码与预览展示页已下载");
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
  document.querySelector("#popout-button").addEventListener("click", () => {
    const preview = window.open("", "_blank");
    if (!preview) {
      showToast("新窗口被浏览器拦截，请允许弹出窗口。", true);
      return;
    }
    preview.opener = null;
    preview.document.open();
    preview.document.write(createPreviewDocument(getDocument()));
    preview.document.close();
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
  if (!loadShareFromHash() && !restored) applyDocument({ title: "我的第一个实验", ...fields });
  runPreview();
})();
