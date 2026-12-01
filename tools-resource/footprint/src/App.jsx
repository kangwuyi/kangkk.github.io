import { useState } from "react";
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

function formatCoordinates(lat, lng) {
  const latitude = `${Math.abs(lat).toFixed(1)}°${lat >= 0 ? "N" : "S"}`;
  const longitude = `${Math.abs(lng).toFixed(1)}°${lng >= 0 ? "E" : "W"}`;
  return `${latitude} · ${longitude}`;
}

function mapPoint(lat, lng) {
  const [x, y] = countryProjection([lng, lat]);
  return { x, y };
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
    close: <><path d="m18 6-12 12M6 6l12 12" /></>,
    globe: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" /></>,
  };
  return <svg {...shared}>{paths[name]}</svg>;
}

function FootprintMap({ locations, selectedId, zoom, onSelect }) {
  const viewWidth = 1000 / zoom;
  const viewHeight = 500 / zoom;
  const viewX = (1000 - viewWidth) / 2;
  const viewY = (500 - viewHeight) / 2;

  return (
    <svg
      className="world-map"
      viewBox={`${viewX} ${viewY} ${viewWidth} ${viewHeight}`}
      preserveAspectRatio="none"
      role="img"
      aria-label="世界足迹地图"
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
        <clipPath id="country-mask">
          {COUNTRIES.map((country, index) => (
            <path key={country.id ?? index} d={countryPath(country)} />
          ))}
        </clipPath>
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
            className={`map-marker ${active ? "is-selected" : ""}`}
            transform={`translate(${x} ${y})`}
            onClick={() => onSelect(location.id)}
            role="button"
            tabIndex="0"
            style={{ "--marker-order": index }}
            aria-label={`查看${location.city}足迹`}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") onSelect(location.id);
            }}
          >
            <circle className="marker-hit-area" r="13" />
            <circle className="marker-core" r="3" />
          </g>
        );
      })}
    </svg>
  );
}

function App() {
  const [selectedId, setSelectedId] = useState(null);
  const [zoom, setZoom] = useState(1);

  const selectedLocation = locations.find((location) => location.id === selectedId);
  let cardPosition = null;

  if (selectedLocation) {
    const { x, y } = mapPoint(selectedLocation.lat, selectedLocation.lng);
    const viewWidth = 1000 / zoom;
    const viewHeight = 500 / zoom;
    const viewX = (1000 - viewWidth) / 2;
    const viewY = (500 - viewHeight) / 2;
    const cardLeft = ((x - viewX) / viewWidth) * 100;
    const cardTop = ((y - viewY) / viewHeight) * 100;
    cardPosition = {
      left: `${Math.min(82, Math.max(2, cardLeft))}%`,
      top: `${Math.min(82, Math.max(12, cardTop))}%`,
      transform: cardLeft > 70 ? "translate(-268px, -50%)" : "translate(18px, -50%)",
    };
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
          <div className="map-canvas" onWheel={handleWheel}>
            <FootprintMap
              locations={locations}
              selectedId={selectedId}
              zoom={zoom}
              onSelect={setSelectedId}
            />
            <div className="map-zoom">
              <button aria-label="放大地图" onClick={() => setZoom((current) => Math.min(2.2, current + 0.2))}>+</button>
              <span>{Math.round(zoom * 100)}%</span>
              <button aria-label="缩小地图" onClick={() => setZoom((current) => Math.max(0.8, current - 0.2))}>−</button>
            </div>
            {selectedLocation && (
              <article className="map-card" style={cardPosition}>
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
                  </div>
                  {selectedLocation.note && <p className="map-card-note">“{selectedLocation.note}”</p>}
                  <div className="map-card-bottom">
                    <span>{formatCoordinates(selectedLocation.lat, selectedLocation.lng)}</span>
                  </div>
                </div>
              </article>
            )}
            <div className="map-scale"><span /> EQUATORIAL SCALE</div>
          </div>
        </section>
      </section>

    </main>
  );
}

export default App;
