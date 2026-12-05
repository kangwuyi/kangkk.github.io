const movieList = document.querySelector("#ticket-list");
const yearFilters = document.querySelector("#year-filters");
const searchInput = document.querySelector("#search-input");

let movies = [];
let selectedYear = "全部";

function escapeHtml(value = "") {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[character]);
}

function formatDate(value) {
  if (!value) return "—";
  const date = new Date(`${value}T00:00:00`);
  return new Intl.DateTimeFormat("zh-CN", { year: "numeric", month: "2-digit", day: "2-digit" }).format(date);
}

function sortedMovies(items = movies) {
  return [...items].sort((a, b) => b.date.localeCompare(a.date));
}

function ticketCodeMarkup(id) {
  const size = 25;
  const finders = [[0, 0], [size - 7, 0], [0, size - 7]];
  let seed = [...String(id)].reduce((value, character) => value + character.charCodeAt(0), 0);
  const cells = [];

  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const finder = finders.find(([left, top]) => x >= left && x < left + 7 && y >= top && y < top + 7);
      if (finder) {
        const localX = x - finder[0];
        const localY = y - finder[1];
        if (localX === 0 || localX === 6 || localY === 0 || localY === 6 ||
          (localX >= 2 && localX <= 4 && localY >= 2 && localY <= 4)) {
          cells.push(`M${x} ${y}h1v1h-1z`);
        }
      } else {
        seed = (seed * 1664525 + 1013904223) >>> 0;
        if (seed % 3 === 0) cells.push(`M${x} ${y}h1v1h-1z`);
      }
    }
  }

  return `<svg class="ticket-code" viewBox="0 0 ${size} ${size}" aria-hidden="true"><path d="${cells.join("")}"></path></svg>`;
}

function updateSummary() {
  document.querySelector("#total-count").textContent = movies.length;
  const venueCounts = new Map();
  for (const movie of movies) venueCounts.set(movie.venue, (venueCounts.get(movie.venue) || 0) + 1);
  const favorite = [...venueCounts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0];
  document.querySelector("#favorite-venue").textContent = favorite?.[0] || "还没有记录";
  const latest = sortedMovies()[0];
  document.querySelector("#last-watched").textContent = latest ? formatDate(latest.date) : "—";
  document.querySelector("#last-movie").textContent = latest?.title || "等下一场好电影";
}

function updateYearFilters() {
  const years = [...new Set(movies.map((movie) => movie.date.slice(0, 4)))].sort((a, b) => b.localeCompare(a));
  if (selectedYear !== "全部" && !years.includes(selectedYear)) selectedYear = "全部";
  const options = ["全部", ...years];
  yearFilters.innerHTML = options.map((year) => `
    <button type="button" class="year-filter${selectedYear === year ? " active" : ""}" data-year="${escapeHtml(year)}" aria-pressed="${selectedYear === year}">
      ${escapeHtml(year)}
    </button>`).join("");
}

function ticketMarkup(movie) {
  const genres = (movie.genres || []).map((genre) => escapeHtml(genre)).join(" / ") || "暂未记录";
  const rating = "★".repeat(Math.max(0, Math.min(5, Number(movie.rating) || 0)));
  return `
    <article class="ticket">
      <div class="ticket-face">
        <div class="ticket-heading">
          <div class="ticket-film">
            <h3 class="ticket-title" title="${escapeHtml(movie.title)}">${escapeHtml(movie.title)}</h3>
            <div class="ticket-original" title="${escapeHtml(movie.originalTitle || "")}">${escapeHtml(movie.originalTitle || "—")}</div>
          </div>
          <div class="ticket-cinema" title="${escapeHtml(movie.venue)}">${escapeHtml(movie.venue)}</div>
        </div>
        <div class="ticket-theater">
          <span class="ticket-hall">观影厅： ${escapeHtml(movie.hall || "暂未记录")}</span>
          <span class="ticket-seats">${escapeHtml(movie.seats || "座位暂未记录")}</span>
        </div>
        <p class="ticket-watch">观影时间： <time datetime="${escapeHtml(movie.date)}">${escapeHtml(movie.date)}</time></p>
        ${movie.note ? `<p class="ticket-note">观影手记：${escapeHtml(movie.note)}</p>` : ""}
        <div class="ticket-bottom">
          <div class="ticket-meta">
            <div class="ticket-release">上映时间： ${escapeHtml(movie.releaseDate || "暂未记录")}</div>
            <div class="ticket-genres">
              <span>类型： ${genres}</span>
              ${rating ? `<span class="ticket-rating" aria-label="${rating.length} 星">${rating}</span>` : ""}
            </div>
          </div>
          ${ticketCodeMarkup(movie.id)}
        </div>
      </div>
      <div class="ticket-tail">本电影票仅供个人电子收藏，无实际有效凭证</div>
    </article>`;
}

function render() {
  updateYearFilters();
  updateSummary();
  const query = searchInput.value.trim().toLocaleLowerCase();
  const visible = sortedMovies().filter((movie) => {
    const yearMatches = selectedYear === "全部" || movie.date.startsWith(selectedYear);
    const haystack = [movie.title, movie.originalTitle, movie.venue, movie.hall, movie.seats, ...(movie.genres || [])].join(" ").toLocaleLowerCase();
    return yearMatches && haystack.includes(query);
  });
  movieList.innerHTML = visible.map(ticketMarkup).join("");
  document.querySelector("#visible-count").textContent = `(${visible.length})`;
  document.querySelector("#empty-state").hidden = visible.length > 0;
}

searchInput.addEventListener("input", render);

yearFilters.addEventListener("click", (event) => {
  const button = event.target.closest("[data-year]");
  if (!button) return;
  selectedYear = button.dataset.year;
  render();
});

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
