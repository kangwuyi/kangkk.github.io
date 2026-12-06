const movieList = document.querySelector("#ticket-list");

let movies = [];

function escapeHtml(value = "") {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[character]);
}

function posterMarkup(movie) {
  const cover = movie.cover || "./cover/poster-placeholder.svg";
  return `<img class="ticket-poster" src="${escapeHtml(cover)}" alt="${escapeHtml(movie.title)}海报占位图" loading="lazy">`;
}

function orderQrMarkup(movie) {
  if (!movie.orderQrCode) return "";
  const alt = movie.orderNumber
    ? `订单号码 ${movie.orderNumber} 的二维码`
    : "订单二维码";
  return `<img class="ticket-order-qr" src="${escapeHtml(movie.orderQrCode)}" alt="${escapeHtml(alt)}" loading="lazy">`;
}

function imdbBackgroundColor(imdbId) {
  let hash = 2166136261;
  for (const character of String(imdbId)) {
    hash = Math.imul(hash ^ character.charCodeAt(0), 16777619);
  }
  const hue = (hash >>> 0) % 360;
  return `hsla(${hue}, 65%, 42%, 0.1)`;
}

function weatherText(weather) {
  if (!weather || typeof weather !== "object") return "天气未记录";
  const temperatures = [weather.highC, weather.lowC]
    .filter((temperature) => Number.isFinite(temperature))
    .map((temperature) => `${Math.round(temperature)}°C`)
    .join(" / ");
  const wind = typeof weather.windLevel === "string" && weather.windLevel.trim()
    ? `${weather.windLevel.trim()}`
    : Number.isInteger(weather.windLevel) ? `${weather.windLevel}` : "";
  const details = [weather.condition, temperatures, wind].filter(Boolean).join(" · ");
  return [weather.city, details].filter(Boolean).join(" · ") || "天气未记录";
}

function ticketMarkup(movie) {
  const weather = weatherText(movie.weather);
  const watchTime = movie.watchTime || "时间待补充";
  const watchDateTime = movie.watchTime ? `${movie.date}T${movie.watchTime}` : movie.date;
  const imdbBackground = movie.imdbId ? ` style="background-color: ${imdbBackgroundColor(movie.imdbId)}"` : "";
  return `
    <article class="ticket">
      <div class="ticket-face">
        <div class="ticket-heading">
          <div class="ticket-film">
            <h3 class="ticket-title" title="${escapeHtml(movie.title)}">${escapeHtml(movie.title)}</h3>
            <div class="ticket-original" title="${escapeHtml(movie.originalTitle || "")}">${escapeHtml(movie.originalTitle || "—")}</div>
          </div>
          <a class="ticket-imdb"${imdbBackground} href="${escapeHtml(movie.doubanUrl)}" target="_blank" rel="noopener noreferrer" title="在豆瓣查看电影信息">${escapeHtml(String(movie.imdbId || "未收录").toUpperCase())}</a>
          ${orderQrMarkup(movie)}
        </div>
        <div class="ticket-theater">
          <span class="ticket-hall">观影厅： ${escapeHtml(movie.hall || "暂未记录")}</span>
        </div>
        <div class="ticket-content">
          <div class="ticket-left">
            <div class="ticket-top">
              <p class="ticket-watch">观影时间： <time datetime="${escapeHtml(watchDateTime)}">${escapeHtml(movie.date)} · ${escapeHtml(watchTime)}</time></p>
              <p class="ticket-seat-line">座位号码： ${escapeHtml(movie.seats || "暂未记录")}</p>
            </div>
            <div class="ticket-bottom">
              <div class="ticket-meta">
                <div class="ticket-release">上映时间： ${escapeHtml(movie.releaseDate || "暂未记录")}${Number.isFinite(movie.duration) ? ` · ${movie.duration}分钟` : ""}</div>
                <div class="ticket-weather" title="${escapeHtml(weather)}"><span>${escapeHtml(weather)}</span></div>
              </div>
            </div>
          </div>
          <div class="ticket-right">
            ${posterMarkup(movie)}
          </div>
        </div>
      </div>
      <div class="ticket-tail">
        <span>${escapeHtml(movie.venue)}</span>
        <span class="ticket-branch">${escapeHtml(movie.branch || "")}</span>
      </div>
    </article>`;
}

function render() {
  movieList.innerHTML = movies.map(ticketMarkup).join("");
  document.querySelector("#empty-state").hidden = movies.length > 0;
}

async function start() {
  try {
    const response = await fetch("./data/movies.json", { cache: "no-store" });
    if (!response.ok) throw new Error(`读取观影数据失败（HTTP ${response.status}）`);
    const data = await response.json();
    if (!Array.isArray(data)) throw new Error("观影数据格式无效：预期为 JSON 数组");
    movies = data;
    render();
  } catch (error) {
    movieList.innerHTML = `<p class="load-error">${escapeHtml(error.message)}。请检查 data/movies.json 并通过静态网站服务器访问页面。</p>`;
    document.querySelector("#empty-state").hidden = true;
  }
}

start();
