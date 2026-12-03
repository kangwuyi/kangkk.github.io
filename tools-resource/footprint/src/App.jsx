import { memo, useRef, useState } from "react";
import { geoEquirectangular, geoPath } from "d3-geo";
import { feature, neighbors } from "topojson-client";
import worldAtlas from "world-atlas/countries-110m.json";
import locations from "./data/locations.json";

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
  .translate([500, 265])
  .rotate([-105, -35]);
const countryPath = geoPath(countryProjection);
const COUNTRY_PATHS = COUNTRIES.map((country) => countryPath(country));
const CONTINENT_LABELS = [
  { text: "NORTH AMERICA", lng: -105, lat: 42 },
  { text: "SOUTH AMERICA", lng: -61, lat: -20 },
  { text: "EUROPE", lng: 18, lat: 52 },
  { text: "AFRICA", lng: 20, lat: -5 },
  { text: "ASIA", lng: 100, lat: 50 },
  { text: "OCEANIA", lng: 145, lat: -27 },
];

function mapPoint(lat, lng) {
  const [x, y] = countryProjection([lng, lat]);
  return { x, y };
}

const MAP_LABELS = CONTINENT_LABELS.map((label) => ({
  ...label,
  ...mapPoint(label.lat, label.lng),
}));
const MAP_LOCATIONS = locations.map((location, index) => ({
  ...location,
  ...mapPoint(location.lat, location.lng),
  order: index,
}));

const MapArtwork = memo(function MapArtwork() {
  return (
    <>
      <defs>
        <pattern id="comic-halftone" width="9" height="9" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r=".75" fill="#394644" fillOpacity=".22" />
        </pattern>
        <linearGradient id="ocean-gradient" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#e9efeb" />
          <stop offset=".52" stopColor="#e4ece8" />
          <stop offset="1" stopColor="#edf1ed" />
        </linearGradient>
        <clipPath id="country-mask">
          {COUNTRY_PATHS.map((path, index) => (
            <path key={COUNTRIES[index].id ?? index} d={path} />
          ))}
        </clipPath>
      </defs>
      <rect x="0" y="0" width="1000" height="500" fill="url(#ocean-gradient)" />
      <g className="country-shapes">
        {COUNTRIES.map((country, index) => (
          <path
            key={country.id ?? index}
            d={COUNTRY_PATHS[index]}
            fill={country.fill}
            style={{ "--country-order": index }}
          >
            <title>{country.properties?.name ?? "Country"}</title>
          </path>
        ))}
      </g>
      <rect
        className="comic-halftone-overlay"
        x="0"
        y="0"
        width="1000"
        height="500"
        fill="url(#comic-halftone)"
        clipPath="url(#country-mask)"
        aria-hidden="true"
      />
      <g className="map-labels" aria-hidden="true">
        {MAP_LABELS.map((label) => (
          <text key={label.text} x={label.x} y={label.y}>{label.text}</text>
        ))}
      </g>
      {MAP_LOCATIONS.map((location) => (
        <g
          key={location.id}
          className="map-marker"
          transform={`translate(${location.x} ${location.y})`}
          role="img"
          tabIndex="0"
          style={{ "--marker-order": location.order }}
          aria-label={location.city}
        >
          <circle className="marker-core" r="2" />
          <text className="marker-label" x="9" y="-8">{location.city}</text>
        </g>
      ))}
    </>
  );
});

function FootprintMap({ zoom, center, isDragging }) {
  const viewWidth = 1000 / zoom;
  const viewHeight = 500 / zoom;
  const viewX = center.x - viewWidth / 2;
  const viewY = center.y - viewHeight / 2;

  return (
    <svg
      className={`world-map ${isDragging ? "is-dragging" : ""}`}
      viewBox={`${viewX} ${viewY} ${viewWidth} ${viewHeight}`}
      preserveAspectRatio="xMidYMid meet"
      role="img"
      aria-label="世界足迹地图"
    >
      <MapArtwork />
    </svg>
  );
}

function App() {
  const [zoom, setZoom] = useState(1);
  const [center, setCenter] = useState({ x: 500, y: 250 });
  const [dragEnabled, setDragEnabled] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const dragRef = useRef(null);

  function handlePointerDown(event) {
    if (!dragEnabled || event.button !== 0 || event.target.closest(".map-controls")) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    const svg = event.currentTarget.querySelector(".world-map");
    const { width, height } = svg.getBoundingClientRect();
    const viewWidth = 1000 / zoom;
    const viewHeight = 500 / zoom;
    dragRef.current = {
      pointerId: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      scale: Math.min(width / viewWidth, height / viewHeight),
    };
    setIsDragging(true);
  }

  function handlePointerMove(event) {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;

    const deltaX = (event.clientX - drag.x) / drag.scale;
    const deltaY = (event.clientY - drag.y) / drag.scale;

    setCenter((current) => ({
      x: current.x - deltaX,
      y: current.y - deltaY,
    }));
    drag.x = event.clientX;
    drag.y = event.clientY;
  }

  function handlePointerEnd(event) {
    if (dragRef.current?.pointerId !== event.pointerId) return;
    dragRef.current = null;
    setIsDragging(false);
  }

  function handleWheel(event) {
    event.preventDefault();
    const direction = event.deltaY < 0 ? 0.2 : -0.2;
    setZoom((current) => Math.min(2.2, Math.max(0.8, current + direction)));
  }

  return (
    <main className="app-shell">
      <section className="workspace">
        <section className="map-panel" aria-label="世界足迹地图">
          <div
            className={`map-canvas ${dragEnabled ? "is-draggable" : ""} ${isDragging ? "is-dragging" : ""}`}
            onWheel={handleWheel}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerEnd}
            onPointerCancel={handlePointerEnd}
          >
            <FootprintMap
              zoom={zoom}
              center={center}
              isDragging={isDragging}
            />
            <div className="map-controls">
              <button
                type="button"
                className={`map-drag-toggle ${dragEnabled ? "is-enabled" : ""}`}
                aria-label={dragEnabled ? "关闭地图拖拽" : "开启地图拖拽"}
                aria-pressed={dragEnabled}
                title={dragEnabled ? "关闭地图拖拽" : "开启地图拖拽"}
                onClick={() => setDragEnabled((current) => !current)}
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M12 3v18M3 12h18" />
                  <path d="m8 7 4-4 4 4m-8 10 4 4 4-4m3-9 4 4-4 4M7 8l-4 4 4 4" />
                </svg>
              </button>
              <div className="map-zoom">
                <button aria-label="放大地图" onClick={() => setZoom((current) => Math.min(2.2, current + 0.2))}>+</button>
                <span>{Math.round(zoom * 100)}%</span>
                <button aria-label="缩小地图" onClick={() => setZoom((current) => Math.max(0.8, current - 0.2))}>−</button>
              </div>
            </div>
            <div className="map-scale"><span /> EQUATORIAL SCALE</div>
          </div>
        </section>
      </section>

    </main>
  );
}

export default App;
