(function () {
  "use strict";

  const STORAGE_KEY = "filebin.workspace.v1";
  const WORKSPACE_MARKER = "<!-- filebin-workspace:v1 -->";
  const DEFAULT_FILES = [
    {
      name: "index.html",
      content: '<!doctype html>\n<html lang="zh-CN">\n  <head>\n    <meta charset="UTF-8" />\n    <title>Hello, Filebin</title>\n  </head>\n  <body>\n    <h1>Hello, world!</h1>\n  </body>\n</html>\n',
    },
    {
      name: "style.css",
      content: "body {\n  margin: 0;\n  font-family: sans-serif;\n  color: #243047;\n}\n",
    },
    {
      name: "app.js",
      content: 'const greeting = "Hello, Filebin!";\nconsole.log(greeting);\n',
    },
  ];
  const LANGUAGE_BY_EXTENSION = {
    html: "html",
    htm: "html",
    css: "css",
    scss: "scss",
    less: "less",
    js: "javascript",
    mjs: "javascript",
    cjs: "javascript",
    jsx: "jsx",
    ts: "typescript",
    mts: "typescript",
    cts: "typescript",
    tsx: "tsx",
    json: "json",
    md: "markdown",
    markdown: "markdown",
    mdx: "markdown",
    py: "python",
    pyw: "python",
    pyi: "python",
    java: "java",
    c: "c",
    h: "c",
    cpp: "cpp",
    cc: "cpp",
    cxx: "cpp",
    hpp: "cpp",
    hh: "cpp",
    hxx: "cpp",
    cs: "csharp",
    m: "objectivec",
    mm: "objectivec",
    go: "go",
    rs: "rust",
    sh: "bash",
    bash: "bash",
    zsh: "bash",
    fish: "shell",
    xml: "xml",
    xhtml: "xml",
    xsd: "xml",
    xsl: "xml",
    svg: "xml",
    yml: "yaml",
    yaml: "yaml",
    sql: "sql",
    psql: "sql",
    php: "php",
    phtml: "php",
    rb: "ruby",
    rake: "ruby",
    gemspec: "ruby",
    pl: "perl",
    pm: "perl",
    lua: "lua",
    r: "r",
    kt: "kotlin",
    kts: "kotlin",
    swift: "swift",
    gql: "graphql",
    graphql: "graphql",
    ini: "ini",
    cfg: "ini",
    conf: "ini",
    properties: "ini",
    toml: "toml",
    diff: "diff",
    patch: "diff",
    txt: "plaintext",
    text: "plaintext",
  };
  const LANGUAGE_LABELS = {
    html: "HTML",
    css: "CSS",
    scss: "SCSS",
    less: "Less",
    javascript: "JavaScript",
    jsx: "JSX",
    typescript: "TypeScript",
    tsx: "TSX",
    json: "JSON",
    markdown: "Markdown",
    python: "Python",
    java: "Java",
    c: "C",
    cpp: "C++",
    csharp: "C#",
    objectivec: "Objective-C",
    go: "Go",
    rust: "Rust",
    bash: "Shell",
    shell: "Shell",
    xml: "XML",
    yaml: "YAML",
    sql: "SQL",
    php: "PHP",
    ruby: "Ruby",
    perl: "Perl",
    lua: "Lua",
    r: "R",
    kotlin: "Kotlin",
    swift: "Swift",
    graphql: "GraphQL",
    ini: "INI",
    toml: "TOML",
    diff: "Diff",
    makefile: "Makefile",
    plaintext: "Plain Text",
  };
  const LANGUAGE_SHORT_NAMES = {
    html: "HTML",
    css: "CSS",
    scss: "SCSS",
    less: "LESS",
    javascript: "JS",
    jsx: "JSX",
    typescript: "TS",
    tsx: "TSX",
    json: "JSON",
    markdown: "MD",
    python: "PY",
    java: "JAVA",
    c: "C",
    cpp: "C++",
    csharp: "C#",
    objectivec: "OBJC",
    go: "GO",
    rust: "RS",
    bash: "SH",
    shell: "SH",
    xml: "XML",
    yaml: "YML",
    sql: "SQL",
    php: "PHP",
    ruby: "RB",
    perl: "PL",
    lua: "LUA",
    r: "R",
    kotlin: "KT",
    swift: "SW",
    graphql: "GQL",
    ini: "INI",
    toml: "TOML",
    diff: "DIFF",
    makefile: "MAKE",
    plaintext: "TXT",
  };

  const elements = {
    fileList: document.getElementById("file-list"),
    fileIcon: document.getElementById("file-icon"),
    currentFilename: document.getElementById("current-filename"),
    tabFilename: document.getElementById("tab-filename"),
    languageBadge: document.getElementById("language-badge"),
    languageFooter: document.getElementById("language-footer"),
    editor: document.getElementById("code-editor"),
    highlightedCode: document.getElementById("highlighted-code"),
    lineNumbers: document.getElementById("line-numbers"),
    lineCount: document.getElementById("line-count"),
    charCount: document.getElementById("char-count"),
    emptyState: document.getElementById("editor-empty"),
    saveState: document.getElementById("save-state"),
    saveLabel: document.getElementById("save-label"),
    fileInput: document.getElementById("file-input"),
    toast: document.getElementById("toast"),
  };

  let state = loadWorkspace();
  let activeId = state.activeId;
  let saveTimer;
  let toastTimer;
  let renderFrame = 0;

  function createId() {
    return globalThis.crypto && typeof globalThis.crypto.randomUUID === "function"
      ? globalThis.crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  }

  function loadWorkspace() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (
          parsed &&
          Array.isArray(parsed.files) &&
          parsed.files.every(
            (file) =>
              file &&
              typeof file.id === "string" &&
              typeof file.name === "string" &&
              typeof file.content === "string",
          )
        ) {
          const files = parsed.files;
          if (files.length > 0) {
            const active = files.find((file) => file.id === parsed.activeId);
            return { files, activeId: active ? active.id : files[0].id };
          }
          return { files: [], activeId: null };
        }
      }
    } catch (error) {
      console.error("无法读取 Filebin 本地工作区：", error);
    }

    const files = DEFAULT_FILES.map((file) => ({ ...file, id: createId() }));
    return { files, activeId: files[0].id };
  }

  function persistWorkspace() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ files: state.files, activeId }));
      elements.saveState.classList.remove("is-saving");
      elements.saveLabel.textContent = "已保存";
    } catch (error) {
      elements.saveState.classList.remove("is-saving");
      elements.saveLabel.textContent = "保存失败";
      showToast("无法保存到浏览器本地存储，请检查存储空间或浏览器设置。", true);
      console.error("无法保存 Filebin 本地工作区：", error);
    }
  }

  function schedulePersist() {
    clearTimeout(saveTimer);
    elements.saveState.classList.add("is-saving");
    elements.saveLabel.textContent = "保存中";
    saveTimer = setTimeout(persistWorkspace, 250);
  }

  function getActiveFile() {
    return state.files.find((file) => file.id === activeId) || null;
  }

  function getLanguage(filename) {
    const basename = filename.split(/[\\/]/).pop().toLowerCase();
    if (basename === "makefile" || basename === "gnumakefile") return "makefile";
    if (basename === ".env" || basename.startsWith(".env.")) return "ini";
    const extension = filename.includes(".") ? filename.split(".").pop().toLowerCase() : "";
    return LANGUAGE_BY_EXTENSION[extension] || "plaintext";
  }

  function encodeFilename(filename) {
    const bytes = new TextEncoder().encode(filename);
    let binary = "";
    for (let offset = 0; offset < bytes.length; offset += 0x8000) {
      binary += String.fromCharCode(...bytes.subarray(offset, offset + 0x8000));
    }
    return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
  }

  function decodeFilename(encoded) {
    const base64 = encoded.replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
    const binary = atob(padded);
    const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0));
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  }

  function getCodeFence(content) {
    const backtickRuns = content.match(/`+/g) || [];
    const tildeRuns = content.match(/~+/g) || [];
    const longestBackticks = backtickRuns.reduce((longest, run) => Math.max(longest, run.length), 0);
    const longestTildes = tildeRuns.reduce((longest, run) => Math.max(longest, run.length), 0);
    const character = longestBackticks <= longestTildes ? "`" : "~";
    const longestRun = character === "`" ? longestBackticks : longestTildes;
    return character.repeat(Math.max(3, longestRun + 1));
  }

  function escapeMarkdownHeading(filename) {
    return filename.replace(/([\\`*_{}\[\]()#+.!|>])/g, "\\$1");
  }

  function serializeWorkspace() {
    const files = state.files.map((file) => {
      const fence = getCodeFence(file.content);
      const language = getLanguage(file.name);
      const content = `${file.content}\n`;
      return [
        `## ${escapeMarkdownHeading(file.name)}`,
        `<!-- filebin:file:${encodeFilename(file.name)} -->`,
        `${fence}${language === "plaintext" ? "text" : language}`,
        content + fence,
      ].join("\n");
    });

    const header = `# Filebin Workspace\n\n${WORKSPACE_MARKER}`;
    return files.length ? `${header}\n\n${files.join("\n\n")}` : `${header}\n`;
  }

  function parseWorkspace(markdown) {
    const header = /^# Filebin Workspace\r?\n\r?\n<!-- filebin-workspace:v1 -->(?:\r?\n|$)/;
    const headerMatch = markdown.match(header);
    if (!headerMatch) {
      throw new Error("这不是有效的 Filebin 工作区 Markdown 文件。");
    }

    const blockPattern = /^<!-- filebin:file:([A-Za-z0-9_-]+) -->\r?\n(`{3,}|~{3,})[^\r\n]*\r?\n([\s\S]*?)\r?\n\2(?=[ \t]*(?:\r?\n|$))/gm;
    const files = [];
    const matchedBlocks = [];
    const names = new Set();
    let match;

    while ((match = blockPattern.exec(markdown)) !== null) {
      matchedBlocks.push({ start: match.index, end: blockPattern.lastIndex });
      let filename;
      try {
        filename = decodeFilename(match[1]);
      } catch (error) {
        throw new Error("工作区文件名编码无效。", { cause: error });
      }

      const normalizedName = normalizeFilename(filename);
      if (!normalizedName) {
        throw new Error("工作区中包含无效的文件名。");
      }
      const nameKey = normalizedName.toLowerCase();
      if (names.has(nameKey)) {
        throw new Error(`工作区中包含重复文件名：${normalizedName}`);
      }
      names.add(nameKey);
      files.push({ name: normalizedName, content: match[3] });
    }

    const unmatchedMarkers = Array.from(markdown.matchAll(/^<!-- filebin:file:/gm)).filter(
      (marker) =>
        !matchedBlocks.some((block) => marker.index >= block.start && marker.index < block.end),
    );
    if (unmatchedMarkers.length > 0) {
      throw new Error("Markdown 中存在无法识别或不完整的文件块。");
    }
    if (files.length === 0 && markdown.slice(headerMatch[0].length).trim()) {
      throw new Error("工作区 Markdown 文件中没有可识别的文件内容。");
    }
    return files;
  }

  function getFileKind(language) {
    if (language === "html" || language === "xml") return "html";
    if (["css", "scss", "less"].includes(language)) return "css";
    if (["javascript", "jsx", "typescript", "tsx"].includes(language)) return "js";
    return language;
  }

  function renderFileList() {
    elements.fileList.replaceChildren();
    for (const file of state.files) {
      const language = getLanguage(file.name);
      const row = document.createElement("button");
      row.type = "button";
      row.className = `file-row${file.id === activeId ? " active" : ""}`;
      row.setAttribute("aria-current", file.id === activeId ? "true" : "false");

      const icon = document.createElement("span");
      icon.className = "file-type";
      icon.dataset.kind = getFileKind(language);
      icon.textContent = LANGUAGE_SHORT_NAMES[language] || "TXT";

      const name = document.createElement("span");
      name.className = "file-row-name";
      name.textContent = file.name;
      row.append(icon, name);
      row.addEventListener("click", () => selectFile(file.id));
      elements.fileList.append(row);
    }
  }

  function renderEditor() {
    const file = getActiveFile();
    const hasFile = Boolean(file);
    const language = file ? getLanguage(file.name) : "plaintext";
    const label = LANGUAGE_LABELS[language] || "Plain Text";
    const kind = getFileKind(language);

    elements.editor.disabled = !hasFile;
    elements.editor.value = file ? file.content : "";
    elements.emptyState.hidden = hasFile && file.content.length > 0;
    elements.emptyState.style.display = hasFile ? "" : "flex";
    elements.currentFilename.textContent = file ? file.name : "尚无文件";
    elements.tabFilename.textContent = file ? file.name : "未打开文件";
    elements.fileIcon.textContent = file ? LANGUAGE_SHORT_NAMES[language] || "TXT" : "—";
    elements.fileIcon.dataset.kind = kind;
    elements.languageBadge.textContent = label;
    elements.languageFooter.textContent = label;
    elements.emptyState.querySelector("p").textContent = hasFile ? "开始编写代码" : "工作区为空";
    elements.emptyState.querySelector("span:last-child").textContent = hasFile
      ? "更改会自动保存在浏览器中"
      : "点击「新建文件」或导入文件以开始";
    renderHighlight();
    renderFileList();
  }

  function escapeHtml(text) {
    return text.replace(/[&<>"']/g, (character) => {
      const entities = {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#x27;",
      };
      return entities[character];
    });
  }

  function renderHighlight() {
    const file = getActiveFile();
    const code = elements.editor.value;
    const language = file ? getLanguage(file.name) : "plaintext";

    if (code.length === 0) {
      elements.highlightedCode.textContent = "";
    } else if (language === "plaintext" || !window.hljs) {
      elements.highlightedCode.innerHTML = escapeHtml(code);
    } else {
      try {
        elements.highlightedCode.innerHTML = window.hljs.highlight(code, { language }).value;
      } catch (error) {
        elements.highlightedCode.innerHTML = escapeHtml(code);
        console.error(`Highlight.js 无法高亮 ${language}：`, error);
      }
    }

    const lineTotal = Math.max(1, code.split("\n").length);
    elements.lineNumbers.textContent = Array.from({ length: lineTotal }, (_, index) => index + 1).join("\n");
    elements.lineCount.textContent = `${lineTotal} 行`;
    elements.charCount.textContent = `${code.length} 个字符`;
  }

  function selectFile(id) {
    if (id === activeId) return;
    activeId = id;
    renderEditor();
    schedulePersist();
  }

  function showToast(message, isError) {
    clearTimeout(toastTimer);
    elements.toast.textContent = message;
    elements.toast.classList.toggle("is-error", Boolean(isError));
    toastTimer = setTimeout(() => {
      elements.toast.textContent = "";
      elements.toast.classList.remove("is-error");
    }, 3500);
  }

  function uniqueFilename(inputName) {
    const name = normalizeFilename(inputName);
    if (!name) return null;
    if (!state.files.some((file) => file.name.toLowerCase() === name.toLowerCase())) return name;

    const dot = name.lastIndexOf(".");
    const stem = dot > 0 ? name.slice(0, dot) : name;
    const extension = dot > 0 ? name.slice(dot) : "";
    let suffix = 2;
    let candidate = `${stem}-${suffix}${extension}`;
    while (state.files.some((file) => file.name.toLowerCase() === candidate.toLowerCase())) {
      suffix += 1;
      candidate = `${stem}-${suffix}${extension}`;
    }
    return candidate;
  }

  function normalizeFilename(inputName) {
    const name = inputName.trim().replace(/[\\/\r\n\u0000-\u001f]/g, "-");
    if (!name || name === "." || name === "..") return null;
    return name;
  }

  function createFile() {
    const requestedName = window.prompt("输入文件名（例如 app.js、index.html、main.py）：", "untitled.js");
    if (requestedName === null) return;
    const name = uniqueFilename(requestedName);
    if (!name) {
      showToast("请输入有效的文件名。", true);
      return;
    }
    const file = { id: createId(), name, content: "" };
    state.files.push(file);
    activeId = file.id;
    renderEditor();
    schedulePersist();
    elements.editor.focus();
  }

  function renameFile() {
    const file = getActiveFile();
    if (!file) return;
    const requestedName = window.prompt("输入新的文件名：", file.name);
    if (requestedName === null) return;
    const trimmed = normalizeFilename(requestedName);
    if (!trimmed) {
      showToast("请输入有效的文件名。", true);
      return;
    }
    if (
      state.files.some(
        (other) => other.id !== file.id && other.name.toLowerCase() === trimmed.toLowerCase(),
      )
    ) {
      showToast("已有同名文件，请选择其他名称。", true);
      return;
    }
    file.name = trimmed;
    renderEditor();
    schedulePersist();
    showToast(`已重命名为 ${trimmed}`);
  }

  function deleteFile() {
    const file = getActiveFile();
    if (!file) return;
    if (!window.confirm(`确定删除 ${file.name} 吗？此操作无法撤销。`)) return;
    const index = state.files.findIndex((entry) => entry.id === file.id);
    state.files.splice(index, 1);
    activeId = state.files[index]?.id || state.files[index - 1]?.id || null;
    renderEditor();
    schedulePersist();
    showToast(`已删除 ${file.name}`);
  }

  function downloadWorkspace() {
    const blob = new Blob([serializeWorkspace()], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "filebin-workspace.md";
    document.body.append(anchor);
    anchor.click();
    anchor.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast(`已将 ${state.files.length} 个文件导出为 Markdown`);
  }

  async function importWorkspace(source) {
    if (!source) return;
    try {
      const markdown = await source.text();
      const imported = parseWorkspace(markdown);
      if (state.files.length > 0 && !window.confirm("导入工作区会替换当前所有文件，是否继续？")) {
        return;
      }

      state.files = imported.map((file) => ({ ...file, id: createId() }));
      activeId = state.files[0]?.id || null;
      renderEditor();
      schedulePersist();
      showToast(`已从 Markdown 还原 ${imported.length} 个文件`);
    } catch (error) {
      console.error(`无法导入工作区 ${source.name}：`, error);
      showToast(error.message || "读取工作区 Markdown 文件失败。", true);
    } finally {
      elements.fileInput.value = "";
    }
  }

  function handleEditorInput() {
    const file = getActiveFile();
    if (!file) return;
    file.content = elements.editor.value;
    renderHighlight();
    schedulePersist();
  }

  function syncScroll() {
    if (renderFrame) cancelAnimationFrame(renderFrame);
    renderFrame = requestAnimationFrame(() => {
      const highlight = elements.highlightedCode.parentElement;
      highlight.scrollTop = elements.editor.scrollTop;
      highlight.scrollLeft = elements.editor.scrollLeft;
      elements.lineNumbers.scrollTop = elements.editor.scrollTop;
      renderFrame = 0;
    });
  }

  function handleEditorKeydown(event) {
    if (event.key === "Tab") {
      event.preventDefault();
      const { selectionStart, selectionEnd, value } = elements.editor;
      elements.editor.value = `${value.slice(0, selectionStart)}  ${value.slice(selectionEnd)}`;
      elements.editor.selectionStart = elements.editor.selectionEnd = selectionStart + 2;
      handleEditorInput();
    }
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "s") {
      event.preventDefault();
      downloadWorkspace();
    }
  }

  document.getElementById("new-file-button").addEventListener("click", createFile);
  document.getElementById("sidebar-new-button").addEventListener("click", createFile);
  document.getElementById("rename-button").addEventListener("click", renameFile);
  document.getElementById("delete-button").addEventListener("click", deleteFile);
  document.getElementById("export-button").addEventListener("click", downloadWorkspace);
  document.getElementById("save-button").addEventListener("click", downloadWorkspace);
  document.getElementById("import-button").addEventListener("click", () => elements.fileInput.click());
  elements.fileInput.addEventListener("change", (event) => importWorkspace(event.target.files[0]));
  elements.editor.addEventListener("input", handleEditorInput);
  elements.editor.addEventListener("scroll", syncScroll, { passive: true });
  elements.editor.addEventListener("keydown", handleEditorKeydown);

  renderEditor();
  persistWorkspace();
})();
