(function () {
  "use strict";

  const STORAGE_KEY = "filebin.workspace.v1";
  const WORKSPACE_MARKER = "<!-- filebin-workspace:v1 -->";
  const WORKSPACE_NAME_MARKER = "<!-- filebin:name:";
  const DEFAULT_WORKSPACE_NAME = "我的工作区";
  const CRC32_TABLE = new Uint32Array(256);
  for (let index = 0; index < CRC32_TABLE.length; index += 1) {
    let value = index;
    for (let bit = 0; bit < 8; bit += 1) {
      value = value & 1 ? (value >>> 1) ^ 0xedb88320 : value >>> 1;
    }
    CRC32_TABLE[index] = value >>> 0;
  }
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
    workspaceName: document.getElementById("workspace-name"),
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
  elements.workspaceName.value = state.name;
  let selectedFolderPath = "";
  const collapsedFolders = new Set();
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
          const folders =
            Array.isArray(parsed.folders) && parsed.folders.every((folder) => typeof folder === "string")
              ? parsed.folders
              : [];
          const name =
            typeof parsed.name === "string" ? normalizeWorkspaceName(parsed.name) : DEFAULT_WORKSPACE_NAME;
          if (files.length > 0) {
            const active = files.find((file) => file.id === parsed.activeId);
            return { files, folders, name, activeId: active ? active.id : files[0].id };
          }
          return { files: [], folders, name, activeId: null };
        }
      }
    } catch (error) {
      console.error("无法读取 Filebin 本地工作区：", error);
    }

    const files = DEFAULT_FILES.map((file) => ({ ...file, id: createId() }));
    return { files, folders: [], name: DEFAULT_WORKSPACE_NAME, activeId: files[0].id };
  }

  function persistWorkspace() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ files: state.files, folders: state.folders, name: state.name, activeId }),
      );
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

  function getParentPath(path) {
    const separator = path.lastIndexOf("/");
    return separator === -1 ? "" : path.slice(0, separator);
  }

  function getBasename(path) {
    return path.slice(path.lastIndexOf("/") + 1);
  }

  function getParentFolders(path) {
    const segments = path.split("/");
    const parents = [];
    for (let index = 1; index < segments.length; index += 1) {
      parents.push(segments.slice(0, index).join("/"));
    }
    return parents;
  }

  function getWorkspaceFolders() {
    const folders = new Set(state.folders);
    for (const folder of state.folders) {
      for (const parent of getParentFolders(folder)) folders.add(parent);
    }
    for (const file of state.files) {
      for (const parent of getParentFolders(file.name)) folders.add(parent);
    }
    return Array.from(folders).sort((left, right) => left.localeCompare(right));
  }

  function normalizeEntryName(inputName) {
    const name = inputName.trim().replace(/[\\/\r\n\u0000-\u001f]/g, "-");
    if (!name || name === "." || name === "..") return null;
    return name;
  }

  function normalizeWorkspaceName(inputName) {
    const name = inputName.replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, 60).trim();
    return name || DEFAULT_WORKSPACE_NAME;
  }

  function normalizeWorkspacePath(inputPath) {
    const path = inputPath.trim().replace(/\\/g, "/");
    if (!path || path.startsWith("/") || /^[a-zA-Z]:/.test(path)) return null;
    const segments = path.split("/");
    if (segments.some((segment) => !segment || segment === "." || segment === "..")) return null;
    const normalized = segments
      .map((segment) => segment.replace(/[\r\n\u0000-\u001f]/g, "-"))
      .join("/");
    return normalized || null;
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
    const workspaceName = `${WORKSPACE_NAME_MARKER}${encodeFilename(state.name)} -->`;
    const directories = getWorkspaceFolders().map((folder) =>
      [`## Directory: ${escapeMarkdownHeading(folder)}`, `<!-- filebin:dir:${encodeFilename(folder)} -->`].join("\n"),
    );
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
    const entries = [workspaceName, ...directories, ...files];
    return entries.length ? `${header}\n\n${entries.join("\n\n")}` : `${header}\n`;
  }

  function parseWorkspace(markdown) {
    const header = /^# Filebin Workspace\r?\n\r?\n<!-- filebin-workspace:v1 -->(?:\r?\n|$)/;
    const headerMatch = markdown.match(header);
    if (!headerMatch) {
      throw new Error("这不是有效的 Filebin 工作区 Markdown 文件。");
    }

    const blockPattern = /^<!-- filebin:file:([A-Za-z0-9_-]+) -->\r?\n(`{3,}|~{3,})[^\r\n]*\r?\n([\s\S]*?)\r?\n\2(?=[ \t]*(?:\r?\n|$))/gm;
    const files = [];
    const folders = [];
    const matchedBlocks = [];
    const names = new Set();
    const folderNames = new Set();
    const workspaceNames = [];
    let match;

    while ((match = blockPattern.exec(markdown)) !== null) {
      matchedBlocks.push({ start: match.index, end: blockPattern.lastIndex });
      let filename;
      try {
        filename = decodeFilename(match[1]);
      } catch (error) {
        throw new Error("工作区文件名编码无效。", { cause: error });
      }

      const normalizedName = normalizeWorkspacePath(filename);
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

    const folderPattern = /^<!-- filebin:dir:([A-Za-z0-9_-]+) -->[ \t]*$/gm;
    const parsedFolderMarkers = [];
    while ((match = folderPattern.exec(markdown)) !== null) {
      if (matchedBlocks.some((block) => match.index >= block.start && match.index < block.end)) continue;
      parsedFolderMarkers.push({ start: match.index, end: folderPattern.lastIndex });
      let folderPath;
      try {
        folderPath = normalizeWorkspacePath(decodeFilename(match[1]));
      } catch (error) {
        throw new Error("工作区目录名编码无效。", { cause: error });
      }
      if (!folderPath) throw new Error("工作区中包含无效的目录名。");
      const folderKey = folderPath.toLowerCase();
      if (folderNames.has(folderKey)) throw new Error(`工作区中包含重复目录：${folderPath}`);
      folderNames.add(folderKey);
      folders.push(folderPath);
    }

    const unmatchedMarkers = Array.from(markdown.matchAll(/^<!-- filebin:file:/gm)).filter(
      (marker) =>
        !matchedBlocks.some((block) => marker.index >= block.start && marker.index < block.end),
    );
    if (unmatchedMarkers.length > 0) {
      throw new Error("Markdown 中存在无法识别或不完整的文件块。");
    }
    const unmatchedFolderMarkers = Array.from(markdown.matchAll(/^<!-- filebin:dir:/gm)).filter(
      (marker) =>
        !matchedBlocks.some((block) => marker.index >= block.start && marker.index < block.end) &&
        !parsedFolderMarkers.some((folder) => marker.index >= folder.start && marker.index < folder.end),
    );
    if (unmatchedFolderMarkers.length > 0) {
      throw new Error("Markdown 中存在无法识别或不完整的目录标记。");
    }

    const workspaceNamePattern = /^<!-- filebin:name:([A-Za-z0-9_-]+) -->[ \t]*$/gm;
    const parsedWorkspaceNameMarkers = [];
    while ((match = workspaceNamePattern.exec(markdown)) !== null) {
      if (matchedBlocks.some((block) => match.index >= block.start && match.index < block.end)) continue;
      parsedWorkspaceNameMarkers.push({ start: match.index, end: workspaceNamePattern.lastIndex });
      try {
        workspaceNames.push(normalizeWorkspaceName(decodeFilename(match[1])));
      } catch (error) {
        throw new Error("工作区名称编码无效。", { cause: error });
      }
    }
    const unmatchedWorkspaceNameMarkers = Array.from(markdown.matchAll(/^<!-- filebin:name:/gm)).filter(
      (marker) =>
        !matchedBlocks.some((block) => marker.index >= block.start && marker.index < block.end) &&
        !parsedWorkspaceNameMarkers.some((name) => marker.index >= name.start && marker.index < name.end),
    );
    if (unmatchedWorkspaceNameMarkers.length > 0 || workspaceNames.length > 1) {
      throw new Error("Markdown 中的工作区名称标记无效。");
    }

    for (const path of [...folders, ...files.map((file) => file.name)]) {
      for (const parent of getParentFolders(path)) {
        if (!folderNames.has(parent.toLowerCase())) {
          folderNames.add(parent.toLowerCase());
          folders.push(parent);
        }
      }
    }
    for (const folder of folders) {
      if (names.has(folder.toLowerCase())) {
        throw new Error(`文件和目录不能同名：${folder}`);
      }
    }

    if (
      files.length === 0 &&
      folders.length === 0 &&
      workspaceNames.length === 0 &&
      markdown.slice(headerMatch[0].length).trim()
    ) {
      throw new Error("工作区 Markdown 文件中没有可识别的文件内容。");
    }
    return { name: workspaceNames[0] || DEFAULT_WORKSPACE_NAME, files, folders };
  }

  function getFileKind(language) {
    if (language === "html" || language === "xml") return "html";
    if (["css", "scss", "less"].includes(language)) return "css";
    if (["javascript", "jsx", "typescript", "tsx"].includes(language)) return "js";
    return language;
  }

  function renderFileList() {
    elements.fileList.replaceChildren();
    const foldersByParent = new Map();
    const filesByParent = new Map();
    const addToMap = (map, parent, entry) => {
      if (!map.has(parent)) map.set(parent, []);
      map.get(parent).push(entry);
    };

    for (const folder of getWorkspaceFolders()) {
      addToMap(foldersByParent, getParentPath(folder), folder);
    }
    for (const file of state.files) {
      addToMap(filesByParent, getParentPath(file.name), file);
    }

    const rootRow = document.createElement("button");
    rootRow.type = "button";
    rootRow.className = `file-row folder-row root-folder${selectedFolderPath === "" ? " selected-folder" : ""}`;
    rootRow.setAttribute("aria-current", selectedFolderPath === "" ? "true" : "false");
    rootRow.style.paddingLeft = "9px";
    const rootIcon = document.createElement("span");
    rootIcon.className = "folder-symbol";
    const rootName = document.createElement("span");
    rootName.className = "file-row-name";
    rootName.textContent = "工作区";
    rootRow.append(rootIcon, rootName);
    rootRow.addEventListener("click", () => {
      selectedFolderPath = "";
      renderFileList();
    });
    elements.fileList.append(rootRow);

    function renderFolder(folder, depth) {
      const collapsed = collapsedFolders.has(folder);
      const row = document.createElement("button");
      row.type = "button";
      row.className = `file-row folder-row${selectedFolderPath === folder ? " selected-folder" : ""}`;
      row.setAttribute("aria-expanded", collapsed ? "false" : "true");
      row.setAttribute("aria-current", selectedFolderPath === folder ? "true" : "false");
      row.style.paddingLeft = `${9 + depth * 14}px`;

      const chevron = document.createElement("span");
      chevron.className = "folder-chevron";
      chevron.textContent = collapsed ? "›" : "⌄";
      const icon = document.createElement("span");
      icon.className = "folder-symbol";

      const name = document.createElement("span");
      name.className = "file-row-name";
      name.textContent = getBasename(folder);
      row.append(chevron, icon, name);
      row.addEventListener("click", () => {
        selectedFolderPath = folder;
        if (collapsedFolders.has(folder)) collapsedFolders.delete(folder);
        else collapsedFolders.add(folder);
        renderFileList();
      });
      elements.fileList.append(row);

      if (!collapsed) renderChildren(folder, depth + 1);
    }

    function renderFile(file, depth) {
      const language = getLanguage(file.name);
      const row = document.createElement("button");
      row.type = "button";
      row.className = `file-row${file.id === activeId ? " active" : ""}`;
      row.setAttribute("aria-current", file.id === activeId ? "true" : "false");
      row.style.paddingLeft = `${9 + depth * 14}px`;
      row.title = file.name;

      const icon = document.createElement("span");
      icon.className = "file-type";
      icon.dataset.kind = getFileKind(language);
      icon.textContent = LANGUAGE_SHORT_NAMES[language] || "TXT";

      const name = document.createElement("span");
      name.className = "file-row-name";
      name.textContent = getBasename(file.name);
      row.append(icon, name);
      row.addEventListener("click", () => selectFile(file.id));
      elements.fileList.append(row);
    }

    function renderChildren(parent, depth) {
      const folders = (foldersByParent.get(parent) || []).sort((left, right) =>
        getBasename(left).localeCompare(getBasename(right)),
      );
      const files = (filesByParent.get(parent) || []).sort((left, right) =>
        getBasename(left.name).localeCompare(getBasename(right.name)),
      );
      for (const folder of folders) renderFolder(folder, depth);
      for (const file of files) renderFile(file, depth);
    }

    renderChildren("", 0);
  }

  function renderEditor() {
    const file = getActiveFile();
    const hasFile = Boolean(file);
    const hasWorkspaceItems = state.files.length > 0 || state.folders.length > 0;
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
    elements.emptyState.querySelector("p").textContent = hasFile
      ? "开始编写代码"
      : hasWorkspaceItems
        ? "尚未打开文件"
        : "工作区为空";
    elements.emptyState.querySelector("span:last-child").textContent = hasFile
      ? "更改会自动保存在浏览器中"
      : hasWorkspaceItems
        ? "选择文件，或在所选目录中新建文件"
        : "点击「新建文件」或导入工作区以开始";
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
    const changed = id !== activeId;
    activeId = id;
    const file = getActiveFile();
    selectedFolderPath = getParentPath(file.name);
    for (const parent of getParentFolders(file.name)) collapsedFolders.delete(parent);
    if (changed) {
      renderEditor();
      schedulePersist();
    } else {
      renderFileList();
    }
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

  function uniqueWorkspacePath(inputName, parentPath) {
    const name = normalizeEntryName(inputName);
    if (!name) return null;
    const makePath = (basename) => (parentPath ? `${parentPath}/${basename}` : basename);
    const isOccupied = (path) =>
      state.files.some((file) => file.name.toLowerCase() === path.toLowerCase()) ||
      getWorkspaceFolders().some((folder) => folder.toLowerCase() === path.toLowerCase());
    const path = makePath(name);
    if (!isOccupied(path)) return path;

    const dot = name.lastIndexOf(".");
    const stem = dot > 0 ? name.slice(0, dot) : name;
    const extension = dot > 0 ? name.slice(dot) : "";
    let suffix = 2;
    let candidate = makePath(`${stem}-${suffix}${extension}`);
    while (isOccupied(candidate)) {
      suffix += 1;
      candidate = makePath(`${stem}-${suffix}${extension}`);
    }
    return candidate;
  }

  function createFile() {
    const requestedName = window.prompt("输入文件名（例如 app.js、index.html、main.py）：", "untitled.js");
    if (requestedName === null) return;
    const path = uniqueWorkspacePath(requestedName, selectedFolderPath);
    if (!path) {
      showToast("请输入有效的文件名。", true);
      return;
    }
    const file = { id: createId(), name: path, content: "" };
    state.files.push(file);
    activeId = file.id;
    selectedFolderPath = getParentPath(path);
    for (const parent of getParentFolders(path)) collapsedFolders.delete(parent);
    renderEditor();
    schedulePersist();
    elements.editor.focus();
  }

  function createFolder() {
    const requestedName = window.prompt("输入目录名称：", "新建文件夹");
    if (requestedName === null) return;
    const path = uniqueWorkspacePath(requestedName, selectedFolderPath);
    if (!path) {
      showToast("请输入有效的目录名称。", true);
      return;
    }
    state.folders.push(path);
    selectedFolderPath = path;
    collapsedFolders.delete(path);
    for (const parent of getParentFolders(path)) collapsedFolders.delete(parent);
    renderFileList();
    schedulePersist();
    showToast(`已创建目录 ${path}`);
  }

  function renameFile() {
    const file = getActiveFile();
    if (!file) return;
    const requestedName = window.prompt("输入新的文件名：", getBasename(file.name));
    if (requestedName === null) return;
    const basename = normalizeEntryName(requestedName);
    if (!basename) {
      showToast("请输入有效的文件名。", true);
      return;
    }
    const parentPath = getParentPath(file.name);
    const newPath = parentPath ? `${parentPath}/${basename}` : basename;
    if (
      state.files.some(
        (other) => other.id !== file.id && other.name.toLowerCase() === newPath.toLowerCase(),
      ) ||
      getWorkspaceFolders().some((folder) => folder.toLowerCase() === newPath.toLowerCase())
    ) {
      showToast("已有同名文件，请选择其他名称。", true);
      return;
    }
    file.name = newPath;
    renderEditor();
    schedulePersist();
    showToast(`已重命名为 ${basename}`);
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

  function clearWorkspace() {
    if (state.files.length === 0 && state.folders.length === 0) return;
    if (!window.confirm("确定清空工作区中的所有文件和目录吗？此操作无法撤销。")) return;

    state.files = [];
    state.folders = [];
    activeId = null;
    selectedFolderPath = "";
    collapsedFolders.clear();
    renderEditor();
    schedulePersist();
    showToast("工作区已清空");
  }

  function downloadWorkspace() {
    const blob = new Blob([serializeWorkspace()], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = getWorkspaceMarkdownFilename();
    document.body.append(anchor);
    anchor.click();
    anchor.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast(`已将 ${state.files.length} 个文件导出为 Markdown`);
  }

  function downloadCurrentFile() {
    const file = getActiveFile();
    if (!file) {
      showToast("请先选择一个文件。", true);
      return;
    }

    const blob = new Blob([file.content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = getBasename(file.name);
    document.body.append(anchor);
    anchor.click();
    anchor.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast(`已下载 ${file.name}`);
  }

  function getSafeWorkspaceFilenameBase() {
    const name = normalizeWorkspaceName(state.name)
      .replace(/[<>:"/\\|?*\u0000-\u001f]/g, "-")
      .replace(/[. ]+$/g, "");
    return name || DEFAULT_WORKSPACE_NAME;
  }

  function getWorkspaceMarkdownFilename() {
    const safeName = getSafeWorkspaceFilenameBase();
    return /\.md$/i.test(safeName) ? safeName : `${safeName}.md`;
  }

  function getShowcaseFilename() {
    const safeName = getSafeWorkspaceFilenameBase();
    return /\.html$/i.test(safeName) ? safeName : `${safeName}.html`;
  }

  function getWorkspaceBundleFilename() {
    const safeName = getSafeWorkspaceFilenameBase();
    return /\.zip$/i.test(safeName) ? safeName : `${safeName}.zip`;
  }

  function calculateCrc32(bytes) {
    let crc = 0xffffffff;
    for (const byte of bytes) {
      crc = CRC32_TABLE[(crc ^ byte) & 0xff] ^ (crc >>> 8);
    }
    return (crc ^ 0xffffffff) >>> 0;
  }

  function createZipBlob(entries) {
    if (entries.length > 0xffff) {
      throw new RangeError("ZIP 文件中的条目数量超出限制。");
    }

    const encoder = new TextEncoder();
    const currentTime = new Date();
    const year = Math.min(2107, Math.max(1980, currentTime.getFullYear()));
    const dosTime =
      (currentTime.getHours() << 11) |
      (currentTime.getMinutes() << 5) |
      Math.floor(currentTime.getSeconds() / 2);
    const dosDate = ((year - 1980) << 9) | ((currentTime.getMonth() + 1) << 5) | currentTime.getDate();
    const localRecords = [];
    const directoryRecords = [];
    let localOffset = 0;

    for (const entry of entries) {
      const filename = encoder.encode(entry.name);
      const contents = encoder.encode(entry.content);
      if (filename.length > 0xffff || contents.length > 0xffffffff) {
        throw new RangeError("ZIP 文件条目大小超出限制。");
      }

      const crc = calculateCrc32(contents);
      const localHeader = new Uint8Array(30 + filename.length);
      const localView = new DataView(localHeader.buffer);
      localView.setUint32(0, 0x04034b50, true);
      localView.setUint16(4, 20, true);
      localView.setUint16(6, 0x0800, true);
      localView.setUint16(8, 0, true);
      localView.setUint16(10, dosTime, true);
      localView.setUint16(12, dosDate, true);
      localView.setUint32(14, crc, true);
      localView.setUint32(18, contents.length, true);
      localView.setUint32(22, contents.length, true);
      localView.setUint16(26, filename.length, true);
      localView.setUint16(28, 0, true);
      localHeader.set(filename, 30);
      localRecords.push(localHeader, contents);

      const directoryHeader = new Uint8Array(46 + filename.length);
      const directoryView = new DataView(directoryHeader.buffer);
      directoryView.setUint32(0, 0x02014b50, true);
      directoryView.setUint16(4, 20, true);
      directoryView.setUint16(6, 20, true);
      directoryView.setUint16(8, 0x0800, true);
      directoryView.setUint16(10, 0, true);
      directoryView.setUint16(12, dosTime, true);
      directoryView.setUint16(14, dosDate, true);
      directoryView.setUint32(16, crc, true);
      directoryView.setUint32(20, contents.length, true);
      directoryView.setUint32(24, contents.length, true);
      directoryView.setUint16(28, filename.length, true);
      directoryView.setUint16(30, 0, true);
      directoryView.setUint16(32, 0, true);
      directoryView.setUint16(34, 0, true);
      directoryView.setUint16(36, 0, true);
      directoryView.setUint32(38, 0, true);
      directoryView.setUint32(42, localOffset, true);
      directoryHeader.set(filename, 46);
      directoryRecords.push(directoryHeader);

      localOffset += localHeader.length + contents.length;
      if (localOffset > 0xffffffff) {
        throw new RangeError("ZIP 文件总大小超出 ZIP32 格式限制。");
      }
    }

    const directoryOffset = localOffset;
    const directorySize = directoryRecords.reduce((size, record) => size + record.length, 0);
    if (directoryOffset + directorySize > 0xffffffff) {
      throw new RangeError("ZIP 文件总大小超出 ZIP32 格式限制。");
    }

    const endRecord = new Uint8Array(22);
    const endView = new DataView(endRecord.buffer);
    endView.setUint32(0, 0x06054b50, true);
    endView.setUint16(4, 0, true);
    endView.setUint16(6, 0, true);
    endView.setUint16(8, entries.length, true);
    endView.setUint16(10, entries.length, true);
    endView.setUint32(12, directorySize, true);
    endView.setUint32(16, directoryOffset, true);
    endView.setUint16(20, 0, true);

    return new Blob([...localRecords, ...directoryRecords, endRecord], { type: "application/zip" });
  }

  function createShowcaseHtml() {
    if (state.files.length === 0) {
      showToast("工作区没有文件，无法导出展示页。", true);
      return null;
    }

    const workspaceName = escapeHtml(normalizeWorkspaceName(state.name));
    const tabs = state.files
      .map((file, index) => {
        const selected = index === 0;
        return `<button class="source-tab${selected ? " active" : ""}" id="source-tab-${index}" role="tab" aria-selected="${selected}" aria-controls="source-panel-${index}" data-source-tab type="button" title="${escapeHtml(file.name)}">${escapeHtml(file.name)}</button>`;
      })
      .join("\n");
    const panels = state.files
      .map((file, index) => {
        const language = getLanguage(file.name);
        const hidden = index === 0 ? "" : " hidden";
        return `<section class="source-panel" id="source-panel-${index}" role="tabpanel" aria-labelledby="source-tab-${index}"${hidden}><pre><code class="language-${language}">${escapeHtml(file.content)}</code></pre></section>`;
      })
      .join("\n");

    return `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="dark">
  <title>${workspaceName} · 代码展示</title>
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/highlight.js/11.11.1/styles/github-dark.min.css">
  <style>
    * { box-sizing: border-box; }
    body { margin: 0; min-width: 320px; height: 100vh; overflow: hidden; background: #10141d; color: #e4e9f2; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; }
    header { display: flex; height: 30px; align-items: center; justify-content: space-between; padding: 0 22px; border-bottom: 1px solid #29303d; background: #191f2a; }
    .brand { display: flex; align-items: center; gap: 9px; font-size: 15px; font-weight: 750; letter-spacing: -.03em; }
    .brand-mark { color: #8ce5b5; font: 13px monospace; }
    .page-label { color: #8995a8; font-size: 11px; }
    main { display: flex; height: calc(100vh - 30px); min-height: 0; padding: 10px 0 0 0; }
    .source { display: flex; width: 100%; min-width: 0; min-height: 0; flex-direction: column; overflow: hidden; border: 1px solid #2b3240; border-radius: 0; background: #151a24; }
    .source-tabs { display: flex; flex: 0 0 30px; align-items: stretch; gap: 3px; overflow-x: auto; padding: 0 10px; border-bottom: 1px solid #2a3140; background: #191f2a; }
    .source-tab { position: relative; flex: 0 0 auto; max-width: 280px; overflow: hidden; padding: 0 11px; border: 0; background: transparent; color: #8995a8; cursor: pointer; font: 11px monospace; text-overflow: ellipsis; white-space: nowrap; }
    .source-tab:hover { color: #d7dce5; }
    .source-tab.active { color: #e5eaf2; }
    .source-tab.active::after { position: absolute; right: 9px; bottom: -1px; left: 9px; height: 2px; border-radius: 2px 2px 0 0; background: #77dda9; content: ""; }
    .source-panel { flex: 1; min-width: 0; min-height: 0; overflow: auto; }
    .source-panel[hidden] { display: none; }
    pre { min-height: 100%; margin: 0; padding: 18px 20px; color: #d4dce8; font: 12px/1.7 "SFMono-Regular", Consolas, "Liberation Mono", monospace; tab-size: 2; white-space: pre; }
    pre code.hljs { display: block; overflow: visible; padding: 0; background: transparent; }
    @media (max-width: 600px) {
      header { padding: 0 13px; }
      main { padding: 10px 0 0 0; }
      .source-tabs { flex-basis: 30px; }
      pre { padding: 14px; font-size: 11px; }
    }
  </style>
</head>
<body>
  <header><div class="brand"><span class="brand-mark">&lt;/&gt;</span><span>filebin</span></div><div class="page-label">${workspaceName}</div></header>
  <main>
    <section class="source" aria-label="工作区文件代码">
      <div class="source-tabs" role="tablist" aria-label="工作区文件">${tabs}</div>
      ${panels}
    </section>
  </main>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/highlight.js/11.11.1/highlight.min.js"><\/script>
  <script>
    const tabs = Array.from(document.querySelectorAll("[data-source-tab]"));
    const panels = Array.from(document.querySelectorAll(".source-panel"));
    function selectTab(tab) {
      tabs.forEach((item) => {
        const selected = item === tab;
        item.classList.toggle("active", selected);
        item.setAttribute("aria-selected", String(selected));
      });
      panels.forEach((panel) => {
        panel.hidden = panel.id !== tab.getAttribute("aria-controls");
      });
    }
    tabs.forEach((tab, index) => {
      tab.addEventListener("click", () => selectTab(tab));
      tab.addEventListener("keydown", (event) => {
        let nextIndex = index;
        if (event.key === "ArrowRight") nextIndex = (index + 1) % tabs.length;
        else if (event.key === "ArrowLeft") nextIndex = (index - 1 + tabs.length) % tabs.length;
        else if (event.key === "Home") nextIndex = 0;
        else if (event.key === "End") nextIndex = tabs.length - 1;
        else return;
        event.preventDefault();
        tabs[nextIndex].focus();
        selectTab(tabs[nextIndex]);
      });
    });
    if (window.hljs) window.hljs.highlightAll();
  <\/script>
</body>
</html>`;
  }

  function downloadShowcase() {
    const html = createShowcaseHtml();
    if (!html) return;

    const blob = new Blob([html], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = getShowcaseFilename();
    document.body.append(anchor);
    anchor.click();
    anchor.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast(`已导出包含 ${state.files.length} 个文件的展示页`);
  }

  function downloadWorkspaceBundle() {
    const showcase = createShowcaseHtml();
    if (!showcase) return;

    try {
      const archive = createZipBlob([
        { name: getWorkspaceMarkdownFilename(), content: serializeWorkspace() },
        { name: getShowcaseFilename(), content: showcase },
      ]);
      const url = URL.createObjectURL(archive);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = getWorkspaceBundleFilename();
      document.body.append(anchor);
      anchor.click();
      anchor.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      showToast("已下载包含 Markdown 和展示页的 ZIP 压缩包");
    } catch (error) {
      console.error("无法打包工作区：", error);
      showToast(error instanceof Error ? `无法生成 ZIP 压缩包：${error.message}` : "无法生成 ZIP 压缩包。", true);
    }
  }

  async function importWorkspace(source) {
    if (!source) return;
    try {
      const markdown = await source.text();
      const imported = parseWorkspace(markdown);
      if ((state.files.length > 0 || state.folders.length > 0) && !window.confirm("导入工作区会替换当前所有文件和目录，是否继续？")) {
        return;
      }

      state.files = imported.files.map((file) => ({ ...file, id: createId() }));
      state.folders = imported.folders;
      state.name = imported.name;
      elements.workspaceName.value = state.name;
      activeId = state.files[0]?.id || null;
      selectedFolderPath = activeId ? getParentPath(state.files[0].name) : "";
      collapsedFolders.clear();
      renderEditor();
      schedulePersist();
      showToast(`已从 Markdown 还原 ${imported.files.length} 个文件和 ${imported.folders.length} 个目录`);
    } catch (error) {
      console.error(`无法导入工作区 ${source.name}：`, error);
      showToast(error.message || "读取工作区 Markdown 文件失败。", true);
    } finally {
      elements.fileInput.value = "";
    }
  }

  function handleWorkspaceNameInput() {
    state.name = normalizeWorkspaceName(elements.workspaceName.value);
    schedulePersist();
  }

  function handleWorkspaceNameChange() {
    elements.workspaceName.value = state.name;
    schedulePersist();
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

  document.getElementById("clear-workspace-button").addEventListener("click", clearWorkspace);
  document.getElementById("showcase-button").addEventListener("click", downloadShowcase);
  document.getElementById("save-all-button").addEventListener("click", downloadWorkspaceBundle);
  document.getElementById("sidebar-new-button").addEventListener("click", createFile);
  document.getElementById("sidebar-new-folder-button").addEventListener("click", createFolder);
  document.getElementById("rename-button").addEventListener("click", renameFile);
  document.getElementById("delete-button").addEventListener("click", deleteFile);
  document.getElementById("export-button").addEventListener("click", downloadWorkspace);
  document.getElementById("save-button").addEventListener("click", downloadCurrentFile);
  document.getElementById("import-button").addEventListener("click", () => elements.fileInput.click());
  elements.fileInput.addEventListener("change", (event) => importWorkspace(event.target.files[0]));
  elements.workspaceName.addEventListener("input", handleWorkspaceNameInput);
  elements.workspaceName.addEventListener("change", handleWorkspaceNameChange);
  elements.editor.addEventListener("input", handleEditorInput);
  elements.editor.addEventListener("scroll", syncScroll, { passive: true });
  elements.editor.addEventListener("keydown", handleEditorKeydown);

  renderEditor();
  persistWorkspace();
})();
