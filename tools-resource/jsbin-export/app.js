const FILES_PER_PAGE = 100;
const SHARE_PATH = "tools-resource/jsbin-export/share/";
const ADDRESS_BASE = "https://365.kangwuyi.com/tools-resource/jsbin-export/";
const TREE_API =
  "https://api.github.com/repos/kangwuyi/kangkk.github.io/git/trees/master?recursive=1";

const elements = {
  search: document.querySelector("#search-input"),
  resultCount: document.querySelector("#result-count"),
  status: document.querySelector("#status"),
  tree: document.querySelector("#tree-container"),
  pagination: document.querySelector("#pagination"),
  previous: document.querySelector("#previous-page"),
  next: document.querySelector("#next-page"),
  pageIndicator: document.querySelector("#page-indicator"),
  toast: document.querySelector("#toast"),
};

let files = [];
let currentPage = 1;
let toastTimeout;

function showStatus(message, isError = false, retry = false) {
  elements.status.replaceChildren(document.createTextNode(message));
  elements.status.classList.toggle("error", isError);
  if (retry) {
    const button = document.createElement("button");
    button.className = "retry-button";
    button.type = "button";
    button.textContent = "重试";
    button.addEventListener("click", loadFiles);
    elements.status.append(" ", button);
  }
  elements.status.hidden = false;
  elements.tree.hidden = true;
  elements.pagination.hidden = true;
  elements.resultCount.textContent = "暂不可用";
}

function buildUrl(path) {
  const encodedPath = path.split("/").map(encodeURIComponent).join("/");
  return `${ADDRESS_BASE}share/${encodedPath}`;
}

function showToast(message, isError = false) {
  window.clearTimeout(toastTimeout);
  elements.toast.textContent = message;
  elements.toast.classList.toggle("error", isError);
  elements.toast.classList.add("visible");
  toastTimeout = window.setTimeout(() => {
    elements.toast.classList.remove("visible");
  }, 2600);
}

async function copyFileAddress(path, button) {
  const address = buildUrl(path);
  try {
    await navigator.clipboard.writeText(address);
    showToast(`已复制：${address}`);
  } catch (error) {
    console.error("复制文件地址失败", error);
    showToast("复制失败，请检查浏览器剪贴板权限后重试。", true);
    return;
  }

  const label = button.textContent;
  button.dataset.copied = "true";
  button.setAttribute("aria-label", `已复制 ${address}`);
  window.setTimeout(() => {
    delete button.dataset.copied;
    button.setAttribute("aria-label", `复制 ${address}`);
    button.textContent = label;
  }, 1500);
}

function makeFolder(name, parent, isRoot = false) {
  const item = document.createElement("li");
  const row = document.createElement("div");
  row.className = "tree-row";

  const toggle = document.createElement("button");
  toggle.className = "folder-toggle";
  toggle.type = "button";
  toggle.setAttribute("aria-expanded", "true");
  toggle.textContent = name;

  const icon = document.createElement("span");
  icon.className = "folder-icon";
  icon.setAttribute("aria-hidden", "true");
  icon.textContent = isRoot ? "⌂" : "▰";
  toggle.prepend(icon);

  const children = document.createElement("ul");
  toggle.addEventListener("click", () => {
    const expanded = toggle.getAttribute("aria-expanded") === "true";
    toggle.setAttribute("aria-expanded", String(!expanded));
    children.hidden = expanded;
  });

  row.append(toggle);
  item.append(row, children);
  parent.append(item);
  return children;
}

function makeFile(path, parent) {
  const item = document.createElement("li");
  const row = document.createElement("div");
  row.className = "tree-row";

  const button = document.createElement("button");
  button.className = "file-button";
  button.type = "button";
  button.textContent = path.split("/").at(-1);
  const address = buildUrl(path);
  button.title = `点击复制：${address}`;
  button.setAttribute("aria-label", `复制 ${address}`);
  button.addEventListener("click", () => copyFileAddress(path, button));

  const icon = document.createElement("span");
  icon.className = "file-icon";
  icon.setAttribute("aria-hidden", "true");
  icon.textContent = "▤";
  button.prepend(icon);

  const hint = document.createElement("span");
  hint.className = "copy-hint";
  hint.textContent = "复制地址";

  row.append(button, hint);
  item.append(row);
  parent.append(item);
}

function renderTree(pageFiles) {
  elements.tree.replaceChildren();
  const tree = document.createElement("ul");
  tree.className = "tree";
  const root = makeFolder("share", tree, true);
  const folders = new Map([["", root]]);

  for (const file of pageFiles) {
    const segments = file.split("/");
    let parentPath = "";
    let parent = root;

    for (const segment of segments.slice(0, -1)) {
      const path = parentPath ? `${parentPath}/${segment}` : segment;
      if (!folders.has(path)) {
        folders.set(path, makeFolder(segment, parent));
      }
      parent = folders.get(path);
      parentPath = path;
    }

    makeFile(file, parent);
  }

  elements.tree.append(tree);
  elements.tree.hidden = false;
}

function render() {
  const query = elements.search.value.trim().toLocaleLowerCase();
  const filteredFiles = files.filter((path) =>
    path.toLocaleLowerCase().includes(query),
  );
  const pageCount = Math.max(1, Math.ceil(filteredFiles.length / FILES_PER_PAGE));
  currentPage = Math.min(currentPage, pageCount);
  const start = (currentPage - 1) * FILES_PER_PAGE;
  const pageFiles = filteredFiles.slice(start, start + FILES_PER_PAGE);

  elements.status.hidden = true;
  elements.resultCount.textContent = `${filteredFiles.length} 个文件`;
  elements.pagination.hidden = filteredFiles.length <= FILES_PER_PAGE;
  elements.previous.disabled = currentPage <= 1;
  elements.next.disabled = currentPage >= pageCount;
  elements.pageIndicator.textContent = `第 ${currentPage} / ${pageCount} 页`;

  if (filteredFiles.length === 0) {
    showStatus(query ? "没有找到匹配的文件。" : "share 目录中暂无文件。");
    elements.resultCount.textContent = "0 个文件";
    return;
  }
  renderTree(pageFiles);
}

async function loadFiles() {
  showStatus("正在读取 share 目录…");
  try {
    const response = await fetch(TREE_API, {
      headers: { Accept: "application/vnd.github+json" },
    });
    if (!response.ok) {
      throw new Error(`GitHub API 返回 HTTP ${response.status}`);
    }

    const data = await response.json();
    if (data.truncated) {
      throw new Error("仓库文件树超出 API 返回上限，无法完整读取。");
    }

    files = data.tree
      .filter(
        (entry) =>
          entry.type === "blob" && entry.path.startsWith(SHARE_PATH),
      )
      .map((entry) => entry.path.slice(SHARE_PATH.length))
      .filter(Boolean)
      .sort((left, right) => left.localeCompare(right, "zh-CN"));
    currentPage = 1;
    render();
  } catch (error) {
    console.error("读取 share 文件列表失败", error);
    showStatus("读取 share 目录失败，请确认网络连接后重试。", true, true);
  }
}

elements.search.addEventListener("input", () => {
  currentPage = 1;
  if (files.length > 0) render();
});
elements.previous.addEventListener("click", () => {
  if (currentPage > 1) {
    currentPage -= 1;
    render();
  }
});
elements.next.addEventListener("click", () => {
  const query = elements.search.value.trim().toLocaleLowerCase();
  const count = files.filter((path) =>
    path.toLocaleLowerCase().includes(query),
  ).length;
  if (currentPage < Math.ceil(count / FILES_PER_PAGE)) {
    currentPage += 1;
    render();
  }
});
document.addEventListener("keydown", (event) => {
  if (
    event.key === "/" &&
    !["INPUT", "TEXTAREA"].includes(document.activeElement?.tagName)
  ) {
    event.preventDefault();
    elements.search.focus();
  }
});

loadFiles();
