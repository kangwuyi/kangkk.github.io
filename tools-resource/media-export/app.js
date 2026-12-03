const media = [
  {
    src: "./share/2026/tudou.jpg",
    name: "tudou.jpg",
    folder: "2026",
    type: "image",
    year: "2026",
  },
];

const grid = document.querySelector("#media-grid");
const searchInput = document.querySelector("#search-input");
const yearFilter = document.querySelector("#year-filter");
const resultCount = document.querySelector("#result-count");
const emptyState = document.querySelector("#empty-state");
const dialog = document.querySelector("#media-dialog");
const dialogContent = document.querySelector("#dialog-content");
const dialogCaption = document.querySelector("#dialog-caption");
const closeButton = dialog.querySelector(".dialog-close");
const previousButton = dialog.querySelector(".dialog-prev");
const nextButton = dialog.querySelector(".dialog-next");
const toast = document.querySelector("#toast");
const MEDIA_BASE_URL = "https://365.kangwuyi.com/tools-resource/media-export/";

let visibleMedia = media;
let activeIndex = 0;
let toastTimer;

function formatType(type) {
  return type === "video" ? "VIDEO" : "IMAGE";
}

function renderCard(item, index) {
  const card = document.createElement("article");
  card.className = "media-card";

  const copyButton = document.createElement("button");
  copyButton.className = "card-copy";
  copyButton.type = "button";
  copyButton.setAttribute("aria-label", `复制 ${item.name} 的地址`);

  const preview = document.createElement("span");
  preview.className = "card-preview";

  const image = document.createElement(item.type === "video" ? "video" : "img");
  image.src = item.src;
  image.alt = item.type === "image" ? item.name : "";
  image.loading = "lazy";
  if (item.type === "video") {
    image.preload = "metadata";
    image.muted = true;
    image.playsInline = true;
  }
  preview.append(image);

  const type = document.createElement("span");
  type.className = "type-badge";
  type.textContent = formatType(item.type);
  preview.append(type);

  const viewIcon = document.createElement("button");
  viewIcon.className = "view-icon";
  viewIcon.type = "button";
  viewIcon.setAttribute("aria-label", `预览 ${item.name}`);
  viewIcon.innerHTML =
    '<svg viewBox="0 0 24 24" fill="none"><path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Z"/><circle cx="12" cy="12" r="2.5"/></svg>';

  const details = document.createElement("span");
  details.className = "card-details";
  const name = document.createElement("span");
  name.className = "card-name";
  name.textContent = item.name;
  const metadata = document.createElement("span");
  metadata.className = "card-meta";
  metadata.textContent = `${item.folder}  ·  ${formatType(item.type)}`;
  details.append(name, metadata);
  copyButton.append(preview, details);
  card.append(copyButton, viewIcon);

  copyButton.addEventListener("click", () => copyMediaAddress(item));
  viewIcon.addEventListener("click", () => openPreview(index));
  return card;
}

async function copyMediaAddress(item) {
  const address = new URL(item.src.replace(/^\.\//, ""), MEDIA_BASE_URL).href;
  try {
    await navigator.clipboard.writeText(address);
    showToast(`已复制资源地址：${address}`);
  } catch (error) {
    console.error("无法复制媒体资源地址。", error);
    showToast("复制失败，请检查浏览器剪贴板权限。", true);
  }
}

function showToast(message, isError = false) {
  clearTimeout(toastTimer);
  toast.textContent = message;
  toast.classList.toggle("toast-error", isError);
  toast.hidden = false;
  toastTimer = setTimeout(() => {
    toast.hidden = true;
  }, 3200);
}

function render() {
  const query = searchInput.value.trim().toLocaleLowerCase();
  const selectedYear = yearFilter.value;

  visibleMedia = media.filter((item) => {
    const matchesQuery = `${item.name} ${item.folder}`
      .toLocaleLowerCase()
      .includes(query);
    const matchesYear = selectedYear === "all" || item.year === selectedYear;
    return matchesQuery && matchesYear;
  });

  grid.replaceChildren(...visibleMedia.map(renderCard));
  emptyState.hidden = visibleMedia.length !== 0;
  resultCount.textContent = `${visibleMedia.length} 个资源`;
}

function openPreview(index) {
  activeIndex = index;
  const item = visibleMedia[activeIndex];
  dialogContent.replaceChildren();

  const preview =
    item.type === "video"
      ? document.createElement("video")
      : document.createElement("img");
  preview.src = item.src;
  preview.alt = item.type === "image" ? item.name : "";
  if (item.type === "video") {
    preview.controls = true;
    preview.autoplay = true;
    preview.playsInline = true;
  }
  dialogContent.append(preview);

  dialogCaption.replaceChildren();
  const info = document.createElement("div");
  info.className = "dialog-info";
  const title = document.createElement("strong");
  title.textContent = item.name;
  const path = document.createElement("span");
  path.textContent = `share/${item.folder}/${item.name}`;
  info.append(title, path);

  const download = document.createElement("a");
  download.className = "download-link";
  download.href = item.src;
  download.download = item.name;
  download.setAttribute("aria-label", `下载 ${item.name}`);
  download.innerHTML =
    '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 3v12m0 0 4-4m-4 4-4-4M4 17v3h16v-3"/></svg>';
  dialogCaption.append(info, download);

  const hasMultiple = visibleMedia.length > 1;
  previousButton.hidden = !hasMultiple;
  nextButton.hidden = !hasMultiple;
  dialog.showModal();
}

function movePreview(direction) {
  if (visibleMedia.length < 2) return;
  activeIndex = (activeIndex + direction + visibleMedia.length) % visibleMedia.length;
  openPreview(activeIndex);
}

const years = [...new Set(media.map((item) => item.year))].sort().reverse();
for (const year of years) {
  const option = document.createElement("option");
  option.value = year;
  option.textContent = year;
  yearFilter.append(option);
}

searchInput.addEventListener("input", render);
yearFilter.addEventListener("change", render);
closeButton.addEventListener("click", () => dialog.close());
previousButton.addEventListener("click", () => movePreview(-1));
nextButton.addEventListener("click", () => movePreview(1));

dialog.addEventListener("click", (event) => {
  if (event.target === dialog) dialog.close();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "/" && !dialog.open && document.activeElement !== searchInput) {
    event.preventDefault();
    searchInput.focus();
  }
  if (!dialog.open) return;
  if (event.key === "ArrowLeft") movePreview(-1);
  if (event.key === "ArrowRight") movePreview(1);
});

render();
