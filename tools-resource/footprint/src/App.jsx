import { useEffect, useMemo, useRef, useState } from "react";
import { geoEquirectangular, geoPath } from "d3-geo";
import { feature, neighbors } from "topojson-client";
import worldAtlas from "world-atlas/countries-110m.json";

const STORAGE_KEY = "footprint-map-locations-v1";

const SAMPLE_LOCATIONS = [
  {
    id: "sample-shanghai",
    city: "上海",
    country: "中国",
    date: "2025-10-12",
    note: "从熟悉的街角开始，去看更大的世界。",
    category: "visited",
    lat: 31.2304,
    lng: 121.4737,
  },
  {
    id: "sample-tokyo",
    city: "东京",
    country: "日本",
    date: "2025-08-21",
    note: "在巷子里找到一家很安静的咖啡店。",
    category: "visited",
    lat: 35.6762,
    lng: 139.6503,
  },
  {
    id: "sample-paris",
    city: "巴黎",
    country: "法国",
    date: "2025-05-04",
    note: "傍晚沿着塞纳河散步，风刚刚好。",
    category: "visited",
    lat: 48.8566,
    lng: 2.3522,
  },
  {
    id: "sample-new-york",
    city: "纽约",
    country: "美国",
    date: "2024-12-19",
    note: "下一站：布鲁克林的日落。",
    category: "visited",
    lat: 40.7128,
    lng: -74.006,
  },
  {
    id: "sample-reykjavik",
    city: "雷克雅未克",
    country: "冰岛",
    date: "2026-02-01",
    note: "想在这里等一场极光。",
    category: "wishlist",
    lat: 64.1466,
    lng: -21.9426,
  },
  {
    id: "sample-bangkok",
    city: "曼谷",
    country: "泰国",
    date: "2024-06-11",
    note: "夜市的香气和热带的雨都让人想念。",
    category: "visited",
    lat: 13.7563,
    lng: 100.5018,
  },
];

const CITY_SUGGESTIONS = [
  { city: "上海", country: "中国", lat: 31.2304, lng: 121.4737 },
  { city: "北京", country: "中国", lat: 39.9042, lng: 116.4074 },
  { city: "成都", country: "中国", lat: 30.5728, lng: 104.0668 },
  { city: "东京", country: "日本", lat: 35.6762, lng: 139.6503 },
  { city: "京都", country: "日本", lat: 35.0116, lng: 135.7681 },
  { city: "首尔", country: "韩国", lat: 37.5665, lng: 126.978 },
  { city: "曼谷", country: "泰国", lat: 13.7563, lng: 100.5018 },
  { city: "新加坡", country: "新加坡", lat: 1.3521, lng: 103.8198 },
  { city: "巴黎", country: "法国", lat: 48.8566, lng: 2.3522 },
  { city: "伦敦", country: "英国", lat: 51.5072, lng: -0.1276 },
  { city: "罗马", country: "意大利", lat: 41.9028, lng: 12.4964 },
  { city: "雷克雅未克", country: "冰岛", lat: 64.1466, lng: -21.9426 },
  { city: "纽约", country: "美国", lat: 40.7128, lng: -74.006 },
  { city: "洛杉矶", country: "美国", lat: 34.0522, lng: -118.2437 },
  { city: "温哥华", country: "加拿大", lat: 49.2827, lng: -123.1207 },
  { city: "悉尼", country: "澳大利亚", lat: -33.8688, lng: 151.2093 },
  { city: "开普敦", country: "南非", lat: -33.9249, lng: 18.4241 },
  { city: "伊斯坦布尔", country: "土耳其", lat: 41.0082, lng: 28.9784 },
];

const COUNTRY_PALETTE = [
  "#e89b8c",
  "#87bfb1",
  "#e5c96f",
  "#8eaed1",
  "#d79bb8",
  "#aa98cb",
  "#e3ab7d",
  "#83bac8",
  "#a6bb78",
  "#d8879d",
  "#78ad91",
  "#d0a96f",
];

const countryTopology = worldAtlas.objects.countries;
const countryFeatures = feature(worldAtlas, countryTopology).features;
const countryNeighbors = neighbors(countryTopology.geometries);
const countryColorIndices = Array(countryFeatures.length).fill(-1);
const countryOrder = countryFeatures
  .map((_, index) => index)
  .sort((a, b) => countryNeighbors[b].length - countryNeighbors[a].length);

countryOrder.forEach((index) => {
  const takenColors = new Set(
    countryNeighbors[index]
      .map((neighborIndex) => countryColorIndices[neighborIndex])
      .filter((colorIndex) => colorIndex >= 0),
  );
  const stableOffset = Number(countryFeatures[index].id) % COUNTRY_PALETTE.length;
  const colorIndex =
    Array.from({ length: COUNTRY_PALETTE.length }, (_, offset) => (stableOffset + offset) % COUNTRY_PALETTE.length)
      .find((candidate) => !takenColors.has(candidate)) ?? stableOffset;
  countryColorIndices[index] = colorIndex;
});

const COUNTRIES = countryFeatures.map((country, index) => ({
  ...country,
  fill: COUNTRY_PALETTE[countryColorIndices[index]],
}));
const countryProjection = geoEquirectangular()
  .scale(1000 / (2 * Math.PI))
  .translate([500, 250])
  .rotate([-105, -35]);
const countryPath = geoPath(countryProjection);
const CONTINENT_LABELS = [
  { text: "NORTH AMERICA", lng: -105, lat: 42 },
  { text: "SOUTH AMERICA", lng: -61, lat: -20 },
  { text: "EUROPE", lng: 18, lat: 52 },
  { text: "AFRICA", lng: 20, lat: -5 },
  { text: "ASIA", lng: 100, lat: 50 },
  { text: "OCEANIA", lng: 145, lat: -27 },
];

const MAP_TILE_STEP_X = 48;
const MAP_TILE_STEP_Y = 42;
const MAP_TILE_COLUMNS = Math.ceil(1000 / MAP_TILE_STEP_X) + 1;
const MAP_TILE_ROWS = Math.ceil(500 / MAP_TILE_STEP_Y) + 1;
const MAP_TILES = Array.from({ length: MAP_TILE_COLUMNS * MAP_TILE_ROWS }, (_, index) => {
  const column = index % MAP_TILE_COLUMNS;
  const row = Math.floor(index / MAP_TILE_COLUMNS);
  const variation = (column * 37 + row * 61 + column * row * 13) % 100;
  if (variation < 24) return null;

  return {
    id: index,
    x: column * MAP_TILE_STEP_X + (row % 2) * (MAP_TILE_STEP_X / 2) + ((column * 17 + row * 29) % 17) - 8,
    y: row * MAP_TILE_STEP_Y + ((column * 31 + row * 13) % 13) - 6,
    size: 25 + ((column * 11 + row * 19) % 14),
    rotation: ((column * 13 + row * 17) % 17) - 8,
    tone: (column * 7 + row * 11) % 4,
    delay: (column + row) * 38 + ((column * 11 + row * 7) % 7) * 12,
  };
}).filter(Boolean);

const DEFAULT_FORM = {
  city: "",
  country: "",
  date: new Date().toLocaleDateString("sv-SE"),
  note: "",
  category: "visited",
  lat: "",
  lng: "",
};

function readLocations() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    return Array.isArray(saved) ? saved : SAMPLE_LOCATIONS;
  } catch (error) {
    console.error("读取足迹数据失败", error);
    return SAMPLE_LOCATIONS;
  }
}

function formatCoordinates(lat, lng) {
  const latitude = `${Math.abs(lat).toFixed(1)}°${lat >= 0 ? "N" : "S"}`;
  const longitude = `${Math.abs(lng).toFixed(1)}°${lng >= 0 ? "E" : "W"}`;
  return `${latitude} · ${longitude}`;
}

function mapPoint(lat, lng) {
  const [x, y] = countryProjection([lng, lat]);
  return { x, y };
}

function distanceBetween(a, b) {
  const radians = (value) => (value * Math.PI) / 180;
  const lat1 = radians(a.lat);
  const lat2 = radians(b.lat);
  const deltaLat = radians(b.lat - a.lat);
  const deltaLng = radians(b.lng - a.lng);
  const haversine =
    Math.sin(deltaLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(deltaLng / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(haversine), Math.sqrt(1 - haversine));
}

function Icon({ name, size = 18, ...props }) {
  const shared = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.7,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": true,
    ...props,
  };
  const paths = {
    pin: <><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></>,
    search: <><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 4 4" /></>,
    plus: <><path d="M12 5v14M5 12h14" /></>,
    arrow: <><path d="M7 17 17 7M7 7h10v10" /></>,
    download: <><path d="M12 3v12m0 0 4-4m-4 4-4-4" /><path d="M5 17v3h14v-3" /></>,
    close: <><path d="m18 6-12 12M6 6l12 12" /></>,
    trash: <><path d="M4 7h16M10 11v6m4-6v6M5 7l1 14h12l1-14M9 7V4h6v3" /></>,
    compass: <><circle cx="12" cy="12" r="9" /><path d="m15.7 8.3-2.2 5.2-5.2 2.2 2.2-5.2 5.2-2.2Z" /></>,
    globe: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" /></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18" /></>,
    edit: <><path d="m14 5 5 5M4 20l4.5-1 10-10a2.1 2.1 0 0 0-3-3l-10 10L4 20Z" /></>,
    check: <><path d="m5 12 4 4L19 6" /></>,
  };
  return <svg {...shared}>{paths[name]}</svg>;
}

function FootprintMap({ locations, selectedId, zoom, onSelect, onMapClick }) {
  const svgRef = useRef(null);
  const viewWidth = 1000 / zoom;
  const viewHeight = 500 / zoom;
  const viewX = (1000 - viewWidth) / 2;
  const viewY = (500 - viewHeight) / 2;

  function handleMapClick(event) {
    if (event.target.closest("[data-map-marker]")) return;
    const svg = svgRef.current;
    const point = svg.createSVGPoint();
    point.x = event.clientX;
    point.y = event.clientY;
    const localPoint = point.matrixTransform(svg.getScreenCTM().inverse());
    const x = localPoint.x + viewX;
    const y = localPoint.y + viewY;
    const [lng, projectedLat] = countryProjection.invert([x, y]);
    const lat = Math.max(-85, Math.min(85, projectedLat));
    onMapClick({ lat: Number(lat.toFixed(4)), lng: Number(lng.toFixed(4)) });
  }

  return (
    <svg
      ref={svgRef}
      className="world-map"
      viewBox={`${viewX} ${viewY} ${viewWidth} ${viewHeight}`}
      role="img"
      aria-label="可点击添加足迹的世界地图"
      onClick={handleMapClick}
    >
      <defs>
        <pattern id="comic-halftone" width="9" height="9" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r=".75" fill="#394644" fillOpacity=".22" />
        </pattern>
        <linearGradient id="ocean-gradient" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#e9efeb" />
          <stop offset=".52" stopColor="#e4ece8" />
          <stop offset="1" stopColor="#edf1ed" />
        </linearGradient>
        <clipPath id="country-tile-mask">
          {COUNTRIES.map((country, index) => (
            <path key={country.id ?? index} d={countryPath(country)} />
          ))}
        </clipPath>
        <filter id="pin-shadow" x="-80%" y="-80%" width="260%" height="260%">
          <feDropShadow dx="0" dy="4" stdDeviation="5" floodColor="#25382f" floodOpacity=".18" />
        </filter>
      </defs>
      <rect x="0" y="0" width="1000" height="500" fill="url(#ocean-gradient)" />
      <g className="country-shapes">
        {COUNTRIES.map((country, index) => (
          <path
            key={country.id ?? index}
            d={countryPath(country)}
            fill={country.fill}
            style={{ "--country-order": index }}
          >
            <title>{country.properties?.name ?? "Country"}</title>
          </path>
        ))}
      </g>
      <g className="animated-map-tiles" clipPath="url(#country-tile-mask)" aria-hidden="true">
        {MAP_TILES.map((tile) => (
          <g
            key={tile.id}
            className="comic-tile"
            style={{ "--tile-delay": `${tile.delay}ms` }}
          >
            <g transform={`rotate(${tile.rotation} ${tile.x + tile.size / 2} ${tile.y + tile.size / 2})`}>
              <rect
                className="comic-tile-shadow"
                x={tile.x + 1.5}
                y={tile.y + 2}
                width={tile.size}
                height={tile.size}
                rx="6"
              />
              <rect
                className={`comic-tile-face tile-tone-${tile.tone}`}
                x={tile.x}
                y={tile.y}
                width={tile.size}
                height={tile.size}
                rx="6"
              />
            </g>
          </g>
        ))}
      </g>
      <rect
        className="comic-halftone-overlay"
        x="0"
        y="0"
        width="1000"
        height="500"
        fill="url(#comic-halftone)"
        clipPath="url(#country-tile-mask)"
        aria-hidden="true"
      />
      <g className="map-labels" aria-hidden="true">
        {CONTINENT_LABELS.map((label) => {
          const { x, y } = mapPoint(label.lat, label.lng);
          return <text key={label.text} x={x} y={y}>{label.text}</text>;
        })}
      </g>
      {locations.map((location, index) => {
        const { x, y } = mapPoint(location.lat, location.lng);
        const active = selectedId === location.id;
        return (
          <g
            key={location.id}
            className={`map-marker ${active ? "is-selected" : ""} ${location.category}`}
            transform={`translate(${x} ${y})`}
            onClick={(event) => {
              event.stopPropagation();
              onSelect(location.id);
            }}
            data-map-marker="true"
            role="button"
            tabIndex="0"
            style={{ "--marker-order": index }}
            aria-label={`查看${location.city}足迹`}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") onSelect(location.id);
            }}
            filter="url(#pin-shadow)"
          >
            <circle className="marker-ripple" r="20" />
            <circle className="marker-halo" r={active ? 23 : 19} />
            <circle className="marker-core" r={active ? 15 : 12} />
            <text className="marker-number" y="1">{index + 1}</text>
          </g>
        );
      })}
    </svg>
  );
}

function App() {
  const searchInputRef = useRef(null);
  const [locations, setLocations] = useState(readLocations);
  const [selectedId, setSelectedId] = useState(null);
  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(DEFAULT_FORM);
  const [zoom, setZoom] = useState(1);
  const [toast, setToast] = useState("");

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(locations));
    } catch (error) {
      console.error("保存足迹数据失败", error);
      setToast("保存失败，请检查浏览器存储空间");
    }
  }, [locations]);

  useEffect(() => {
    if (!toast) return undefined;
    const timeout = window.setTimeout(() => setToast(""), 2600);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  useEffect(() => {
    function focusSearch(event) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        searchInputRef.current?.focus();
      }
    }
    window.addEventListener("keydown", focusSearch);
    return () => window.removeEventListener("keydown", focusSearch);
  }, []);

  const selectedLocation = locations.find((location) => location.id === selectedId);
  const visitedLocations = locations.filter((location) => location.category === "visited");
  const countriesCount = new Set(visitedLocations.map((location) => location.country).filter(Boolean)).size;
  const totalDistance = visitedLocations.slice(1).reduce(
    (total, location, index) => total + distanceBetween(visitedLocations[index], location),
    0,
  );

  const visibleLocations = useMemo(() => {
    return locations.filter((location) => filter === "all" || location.category === filter);
  }, [filter, locations]);

  const searchTerm = query.trim().toLowerCase();
  const cityMatches = searchTerm
    ? [
        ...locations
          .filter((location) => `${location.city} ${location.country}`.toLowerCase().includes(searchTerm))
          .map((location) => ({ ...location, saved: true })),
        ...CITY_SUGGESTIONS
          .filter((place) => `${place.city} ${place.country}`.toLowerCase().includes(searchTerm))
          .filter((place) => !locations.some((location) => location.city === place.city && location.country === place.country)),
      ].slice(0, 5)
    : [];

  function openForm(coordinates = {}) {
    setForm({ ...DEFAULT_FORM, ...coordinates });
    setModalOpen(true);
  }

  function chooseSuggestedCity(place) {
    if (place.saved) {
      setSelectedId(place.id);
      setFilter(place.category);
      setQuery("");
      return;
    }
    openForm({
      city: place.city,
      country: place.country,
      lat: place.lat,
      lng: place.lng,
    });
    setQuery("");
  }

  function addLocation(event) {
    event.preventDefault();
    const nextLocation = {
      ...form,
      id: `place-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      lat: Number(form.lat),
      lng: Number(form.lng),
      city: form.city.trim(),
      country: form.country.trim(),
      note: form.note.trim(),
    };
    if (!nextLocation.city || !nextLocation.country) {
      setToast("请填写城市和国家 / 地区");
      return;
    }
    if (
      !Number.isFinite(nextLocation.lat) ||
      !Number.isFinite(nextLocation.lng) ||
      nextLocation.lat < -90 ||
      nextLocation.lat > 90 ||
      nextLocation.lng < -180 ||
      nextLocation.lng > 180
    ) {
      setToast("请输入有效的经纬度");
      return;
    }
    setLocations((current) => [nextLocation, ...current]);
    setSelectedId(nextLocation.id);
    setModalOpen(false);
    setForm(DEFAULT_FORM);
    setToast("新足迹已加入地图");
  }

  function deleteSelected() {
    if (!selectedLocation) return;
    setLocations((current) => current.filter((location) => location.id !== selectedLocation.id));
    setSelectedId(locations.find((location) => location.id !== selectedLocation.id)?.id ?? null);
    setToast(`${selectedLocation.city}已从足迹中移除`);
  }

  function exportLocations() {
    const file = new Blob([JSON.stringify(locations, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(file);
    const link = document.createElement("a");
    link.href = url;
    link.download = "我的世界足迹.json";
    link.click();
    URL.revokeObjectURL(url);
    setToast("足迹已导出为 JSON");
  }

  function updateForm(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="#" aria-label="行迹首页">
          <span className="brand-mark"><Icon name="compass" size={21} /></span>
          <span className="brand-name">行迹<span>FIELD NOTES</span></span>
        </a>
        <div className="topbar-center">
          <span className="edition-dot" />
          <span>把路过的地方，变成故事</span>
        </div>
        <div className="topbar-actions">
          <button className="export-button" onClick={exportLocations}>
            <Icon name="download" size={16} />
            <span>导出足迹</span>
          </button>
          <button className="avatar" aria-label="个人空间">K</button>
        </div>
      </header>

      <section className="workspace">
        <section className="map-panel" aria-label="世界足迹地图">
          <div className="map-toolbar">
            <div className="map-caption">
              <span className="map-live-dot" />
              <span>我的世界地图</span>
              <span className="caption-divider">/</span>
              <span className="caption-muted">WORLD VIEW</span>
            </div>
            <div className="map-summary" aria-label="旅行统计">
              <span><strong>{visitedLocations.length}</strong><small>到访地点</small></span>
              <span><strong>{countriesCount}</strong><small>探索国家</small></span>
              <span><strong>{Math.round(totalDistance).toLocaleString()}</strong><small>旅途 km</small></span>
            </div>
            <div className="map-filter-tabs" role="group" aria-label="筛选地图足迹">
              {[
                ["all", "全部", locations.length],
                ["visited", "去过", visitedLocations.length],
                ["wishlist", "想去", locations.length - visitedLocations.length],
              ].map(([value, label, count]) => (
                <button
                  key={value}
                  className={filter === value ? "active" : ""}
                  onClick={() => setFilter(value)}
                >
                  {label}<span>{count}</span>
                </button>
              ))}
            </div>
            <div className="map-search-wrap">
              <label className="map-search">
                <Icon name="search" size={17} />
                <input
                  ref={searchInputRef}
                  type="search"
                  placeholder="搜索已记录地点或城市..."
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  aria-label="搜索足迹或城市"
                />
              </label>
              {cityMatches.length > 0 && (
                <div className="suggestions">
                  <span className="suggestion-label">记录足迹 · 搜索结果</span>
                  {cityMatches.map((place) => (
                    <button key={place.id ?? `${place.city}-${place.country}`} onClick={() => chooseSuggestedCity(place)}>
                      <span className="suggestion-pin"><Icon name="pin" size={15} /></span>
                      <span>{place.city}<small>{place.country} · {place.saved ? "已记录" : "添加足迹"}</small></span>
                      <Icon name={place.saved ? "arrow" : "plus"} size={15} />
                    </button>
                  ))}
                </div>
              )}
            </div>
            <button className="map-add-button" onClick={() => openForm()}>
              <Icon name="plus" size={16} /><span>标记地点</span>
            </button>
          </div>

          <div className="map-canvas">
            <FootprintMap
              locations={visibleLocations}
              selectedId={selectedId}
              zoom={zoom}
              onSelect={setSelectedId}
              onMapClick={openForm}
            />
            <div className="map-instruction">
              <span className="instruction-icon"><Icon name="pin" size={15} /></span>
              <span>点击地图任意位置，<strong>留下新的足迹</strong></span>
            </div>
            <div className="map-zoom">
              <button aria-label="放大地图" onClick={() => setZoom((current) => Math.min(2.2, current + 0.2))}>+</button>
              <span>{Math.round(zoom * 100)}%</span>
              <button aria-label="缩小地图" onClick={() => setZoom((current) => Math.max(0.8, current - 0.2))}>−</button>
            </div>
            {selectedLocation && (
              <article className="map-card">
                <button className="map-card-close" aria-label="关闭地点详情" onClick={() => setSelectedId(null)}>
                  <Icon name="close" size={15} />
                </button>
                <div className="map-card-image">
                  <span className="photo-sun" />
                  <span className="photo-ridge ridge-back" />
                  <span className="photo-ridge ridge-front" />
                  <span className="photo-label">POSTCARD NO. {String(locations.indexOf(selectedLocation) + 1).padStart(2, "0")}</span>
                </div>
                <div className="map-card-content">
                  <div className="map-card-title">
                    <div><h3>{selectedLocation.city}</h3><span>{selectedLocation.country}</span></div>
                    <span className={`status-pill ${selectedLocation.category}`}>
                      {selectedLocation.category === "visited" ? "已到访" : "想去"}
                    </span>
                  </div>
                  {selectedLocation.note && <p className="map-card-note">“{selectedLocation.note}”</p>}
                  <div className="map-card-bottom">
                    <span>{formatCoordinates(selectedLocation.lat, selectedLocation.lng)}</span>
                    <button onClick={deleteSelected} aria-label={`删除${selectedLocation.city}足迹`}>
                      <Icon name="trash" size={14} /> 删除
                    </button>
                  </div>
                </div>
              </article>
            )}
            <div className="map-legend">
              <span><i className="legend-visited" />已到访</span>
              <span><i className="legend-wishlist" />想去</span>
            </div>
            <div className="map-scale"><span /> EQUATORIAL SCALE</div>
          </div>

          <footer className="map-footer">
            <span>THE WORLD IS YOURS TO WANDER</span>
            <span><Icon name="globe" size={14} /> {new Date().getFullYear()} · 始于一次出发</span>
          </footer>
        </section>
      </section>

      {modalOpen && (
        <div className="modal-backdrop" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setModalOpen(false);
        }}>
          <section className="location-modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
            <div className="modal-heading">
              <span className="modal-icon"><Icon name="pin" size={20} /></span>
              <div><span className="eyebrow">A PLACE TO REMEMBER</span><h2 id="modal-title">标记一段旅程</h2></div>
              <button className="modal-close" onClick={() => setModalOpen(false)} aria-label="关闭">
                <Icon name="close" size={18} />
              </button>
            </div>
            <form onSubmit={addLocation}>
              <div className="form-grid">
                <label className="form-field">
                  <span>城市 <b>*</b></span>
                  <input autoFocus required value={form.city} onChange={(event) => updateForm("city", event.target.value)} placeholder="例如：京都" />
                </label>
                <label className="form-field">
                  <span>国家 / 地区 <b>*</b></span>
                  <input required value={form.country} onChange={(event) => updateForm("country", event.target.value)} placeholder="例如：日本" />
                </label>
                <label className="form-field">
                  <span>日期</span>
                  <input type="date" value={form.date} onChange={(event) => updateForm("date", event.target.value)} />
                </label>
                <label className="form-field">
                  <span>这趟旅程</span>
                  <select value={form.category} onChange={(event) => updateForm("category", event.target.value)}>
                    <option value="visited">已经去过</option>
                    <option value="wishlist">列入心愿清单</option>
                  </select>
                </label>
                <label className="form-field">
                  <span>纬度 <b>*</b></span>
                  <input required type="number" step="any" min="-90" max="90" value={form.lat} onChange={(event) => updateForm("lat", event.target.value)} placeholder="35.0116" />
                </label>
                <label className="form-field">
                  <span>经度 <b>*</b></span>
                  <input required type="number" step="any" min="-180" max="180" value={form.lng} onChange={(event) => updateForm("lng", event.target.value)} placeholder="135.7681" />
                </label>
              </div>
              <label className="form-field note-field">
                <span>留下一点回忆 <small>选填</small></span>
                <textarea rows="3" maxLength="160" value={form.note} onChange={(event) => updateForm("note", event.target.value)} placeholder="记下一个瞬间、一种味道，或是还想再来的理由..." />
              </label>
              <div className="modal-footer">
                <span><Icon name="globe" size={15} /> 仅保存在你的设备中</span>
                <button className="submit-button" type="submit"><Icon name="check" size={16} /> 保存足迹</button>
              </div>
            </form>
          </section>
        </div>
      )}

      {toast && <div className="toast"><span className="toast-check"><Icon name="check" size={14} /></span>{toast}</div>}
    </main>
  );
}

export default App;
