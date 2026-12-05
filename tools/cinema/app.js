const movieList = document.querySelector("#ticket-list");
const yearFilters = document.querySelector("#year-filters");

let movies = [];
let selectedYear = "全部";
const weatherResults = new Map();
const coordinatesByCity = new Map();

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

function posterPlaceholderMarkup(movie) {
  return `
    <div class="ticket-poster" role="img" aria-label="${escapeHtml(movie.title)}海报占位图">
      <span class="poster-label">CINEMA · MEMORY</span>
      <span class="poster-ornament" aria-hidden="true">✳</span>
      <strong>${escapeHtml(movie.title)}</strong>
      <span class="poster-caption">A FILM TO REMEMBER</span>
    </div>`;
}

function weatherDescription(code) {
  if ([0].includes(code)) return "晴";
  if ([1, 2].includes(code)) return "少云";
  if ([3].includes(code)) return "阴";
  if ([45, 48].includes(code)) return "有雾";
  if ([51, 53, 55, 56, 57].includes(code)) return "毛毛雨";
  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return "雨";
  if ([71, 73, 75, 77, 85, 86].includes(code)) return "雪";
  if ([95, 96, 99].includes(code)) return "雷暴";
  return "天气状况未知";
}

async function coordinatesForCity(city) {
  if (!coordinatesByCity.has(city)) {
    coordinatesByCity.set(city, (async () => {
      const url = new URL("https://geocoding-api.open-meteo.com/v1/search");
      url.search = new URLSearchParams({ name: city, count: "1", language: "zh", format: "json" });
      const response = await fetch(url);
      if (!response.ok) throw new Error(`城市查询失败（HTTP ${response.status}）`);
      const data = await response.json();
      const location = data.results?.[0];
      if (!location) throw new Error(`找不到城市“${city}”`);
      return location;
    })());
  }
  return coordinatesByCity.get(city);
}

async function loadMovieWeather(movie) {
  const cityValue = movie.weather?.city;
  const city = typeof cityValue === "string" ? cityValue.trim() : "";
  if (!city) {
    weatherResults.set(movie.id, { text: "缺少城市信息", title: "请在 movies.json 的 weather.city 中填写城市" });
    return;
  }

  try {
    const location = await coordinatesForCity(city);
    const url = new URL("https://archive-api.open-meteo.com/v1/archive");
    url.search = new URLSearchParams({
      latitude: String(location.latitude),
      longitude: String(location.longitude),
      start_date: movie.date,
      end_date: movie.date,
      daily: "weather_code,temperature_2m_max,temperature_2m_min",
      timezone: "auto",
    });
    const response = await fetch(url);
    if (!response.ok) throw new Error(`天气查询失败（HTTP ${response.status}）`);
    const data = await response.json();
    const dayIndex = data.daily?.time?.indexOf(movie.date) ?? -1;
    if (dayIndex < 0) throw new Error("该日期没有天气数据");

    const code = data.daily.weather_code[dayIndex];
    const high = data.daily.temperature_2m_max[dayIndex];
    const low = data.daily.temperature_2m_min[dayIndex];
    const temperatures = [high, low]
      .filter((temperature) => Number.isFinite(temperature))
      .map((temperature) => `${Math.round(temperature)}°C`)
      .join(" / ");
    const details = [weatherDescription(code), temperatures].filter(Boolean).join(" · ");
    const text = `${city} · ${details}`;
    weatherResults.set(movie.id, { text, title: text });
  } catch (error) {
    weatherResults.set(movie.id, { text: `${city} · 查询失败`, title: error.message });
  }
  updateWeatherDisplay(movie.id);
}

function updateWeatherDisplay(movieId) {
  const result = weatherResults.get(movieId);
  if (!result) return;
  for (const element of movieList.querySelectorAll("[data-weather-for]")) {
    if (element.dataset.weatherFor === movieId) {
      element.textContent = result.text;
      element.title = result.title || result.text;
    }
  }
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
  const weather = weatherResults.get(movie.id) || {
    text: movie.weather?.city ? `${movie.weather.city} · 正在查询…` : "缺少城市信息",
    title: "",
  };
  return `
    <article class="ticket">
      <div class="ticket-face">
        <div class="ticket-heading">
          <div class="ticket-film">
            <h3 class="ticket-title" title="${escapeHtml(movie.title)}">${escapeHtml(movie.title)}</h3>
            <div class="ticket-original" title="${escapeHtml(movie.originalTitle || "")}">${escapeHtml(movie.originalTitle || "—")}</div>
          </div>
        </div>
        <div class="ticket-theater">
          <span class="ticket-hall">观影厅： ${escapeHtml(movie.hall || "暂未记录")}</span>
        </div>
        <p class="ticket-watch">观影时间： <time datetime="${escapeHtml(movie.date)}">${escapeHtml(movie.date)}</time></p>
        <p class="ticket-seat-line">座位号： ${escapeHtml(movie.seats || "暂未记录")}</p>
        <div class="ticket-bottom">
          <div class="ticket-meta">
            <div class="ticket-release">上映时间： ${escapeHtml(movie.releaseDate || "暂未记录")}</div>
            <div class="ticket-weather" data-weather-for="${escapeHtml(movie.id)}" title="${escapeHtml(weather.title || weather.text)}">${escapeHtml(weather.text)}</div>
          </div>
          ${posterPlaceholderMarkup(movie)}
        </div>
      </div>
      <div class="ticket-tail">${escapeHtml(movie.venue)}</div>
    </article>`;
}

function render() {
  updateYearFilters();
  updateSummary();
  const visible = sortedMovies().filter((movie) => {
    return selectedYear === "全部" || movie.date.startsWith(selectedYear);
  });
  movieList.innerHTML = visible.map(ticketMarkup).join("");
  document.querySelector("#visible-count").textContent = `(${visible.length})`;
  document.querySelector("#empty-state").hidden = visible.length > 0;
}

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
    await Promise.all(movies.map(loadMovieWeather));
  } catch (error) {
    movieList.innerHTML = `<p class="load-error">${escapeHtml(error.message)}。请检查 data/movies.json 并通过静态网站服务器访问页面。</p>`;
    document.querySelector("#empty-state").hidden = true;
  }
}

start();
