const movieList = document.querySelector("#ticket-list");

let movies = [];
const weatherResults = new Map();
const coordinatesByCity = new Map();

function escapeHtml(value = "") {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[character]);
}

function sortedMovies(items = movies) {
  return [...items].sort((a, b) => b.date.localeCompare(a.date));
}

function posterMarkup(movie) {
  const cover = movie.cover || "./cover/poster-placeholder.svg";
  return `<img class="ticket-poster" src="${escapeHtml(cover)}" alt="${escapeHtml(movie.title)}海报占位图" loading="lazy">`;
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
      element.querySelector("span").textContent = result.text;
      element.title = result.title || result.text;
    }
  }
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
          <a class="ticket-imdb" href="${escapeHtml(movie.doubanUrl)}" target="_blank" rel="noopener noreferrer" title="在豆瓣查看电影信息">${escapeHtml(String(movie.imdbId || "未收录").toUpperCase())}</a>
        </div>
        <div class="ticket-theater">
          <span class="ticket-hall">观影厅： ${escapeHtml(movie.hall || "暂未记录")}</span>
        </div>
        <div class="ticket-content">
          <div class="ticket-left">
            <div class="ticket-top">
              <p class="ticket-watch">观影时间： <time datetime="${escapeHtml(movie.date)}">${escapeHtml(movie.date)}</time></p>
              <p class="ticket-seat-line">座位号码： ${escapeHtml(movie.seats || "暂未记录")}</p>
            </div>
            <div class="ticket-bottom">
              <div class="ticket-meta">
                <div class="ticket-release">上映时间： ${escapeHtml(movie.releaseDate || "暂未记录")}</div>
                <div class="ticket-weather" data-weather-for="${escapeHtml(movie.id)}" title="${escapeHtml(weather.title || weather.text)}"><span>${escapeHtml(weather.text)}</span></div>
              </div>
            </div>
          </div>
          <div class="ticket-right">
            ${posterMarkup(movie)}
          </div>
        </div>
      </div>
      <div class="ticket-tail">${escapeHtml(movie.venue)}</div>
    </article>`;
}

function render() {
  const visible = sortedMovies();
  movieList.innerHTML = visible.map(ticketMarkup).join("");
  document.querySelector("#empty-state").hidden = visible.length > 0;
}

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
