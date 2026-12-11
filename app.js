"use strict";

const $ = (id) => document.getElementById(id);

const STORAGE_KEYS = {
  favorites: "iw-favs",
  unit: "iw-unit",
  lastPlace: "iw-last-place",
  customPlaces: "iw-custom-places",
};

const WEATHER_TTL_MS = 5 * 60 * 1000;
const COMPARE_TTL_MS = 10 * 60 * 1000;
const DEFAULT_PLACE = "Colombo";
const ISLAND_CENTER = [7.8731, 80.7718];
const ISLAND_ZOOM = 7;

const locations = {
  "Colombo": { lat: 6.9271, lon: 79.8612, province: "Western", zone: "coastal", zoneLabel: "Coastal" },
  "Gampaha": { lat: 7.0873, lon: 80.0144, province: "Western", zone: "coastal", zoneLabel: "Lowland" },
  "Kalutara": { lat: 6.5854, lon: 79.9607, province: "Western", zone: "coastal", zoneLabel: "Coastal" },
  "Kandy": { lat: 7.2906, lon: 80.6337, province: "Central", zone: "highland", zoneLabel: "Hill country" },
  "Matale": { lat: 7.4675, lon: 80.6234, province: "Central", zone: "highland", zoneLabel: "Hill country" },
  "Nuwara Eliya": { lat: 6.9497, lon: 80.7891, province: "Central", zone: "highland", zoneLabel: "Hill country" },
  "Galle": { lat: 6.0535, lon: 80.2210, province: "Southern", zone: "coastal", zoneLabel: "Coastal" },
  "Matara": { lat: 5.9549, lon: 80.5550, province: "Southern", zone: "coastal", zoneLabel: "Coastal" },
  "Hambantota": { lat: 6.1241, lon: 81.1185, province: "Southern", zone: "dry", zoneLabel: "Dry coast" },
  "Jaffna": { lat: 9.6615, lon: 80.0255, province: "Northern", zone: "dry", zoneLabel: "Northern peninsula" },
  "Kilinochchi": { lat: 9.3803, lon: 80.3770, province: "Northern", zone: "dry", zoneLabel: "Dry zone" },
  "Mannar": { lat: 8.9810, lon: 79.9044, province: "Northern", zone: "dry", zoneLabel: "Dry coast" },
  "Vavuniya": { lat: 8.7514, lon: 80.4971, province: "Northern", zone: "dry", zoneLabel: "Dry zone" },
  "Mullaitivu": { lat: 9.2671, lon: 80.8142, province: "Northern", zone: "coastal", zoneLabel: "East coast" },
  "Batticaloa": { lat: 7.7102, lon: 81.6924, province: "Eastern", zone: "coastal", zoneLabel: "East coast" },
  "Ampara": { lat: 7.2975, lon: 81.6820, province: "Eastern", zone: "dry", zoneLabel: "Dry zone" },
  "Trincomalee": { lat: 8.5874, lon: 81.2152, province: "Eastern", zone: "coastal", zoneLabel: "East coast" },
  "Kurunegala": { lat: 7.4863, lon: 80.3623, province: "North Western", zone: "dry", zoneLabel: "Intermediate zone" },
  "Puttalam": { lat: 8.0362, lon: 79.8283, province: "North Western", zone: "dry", zoneLabel: "Dry coast" },
  "Anuradhapura": { lat: 8.3114, lon: 80.4037, province: "North Central", zone: "dry", zoneLabel: "Dry zone" },
  "Polonnaruwa": { lat: 7.9403, lon: 81.0188, province: "North Central", zone: "dry", zoneLabel: "Dry zone" },
  "Badulla": { lat: 6.9934, lon: 81.0550, province: "Uva", zone: "highland", zoneLabel: "Hill country" },
  "Monaragala": { lat: 6.8728, lon: 81.3507, province: "Uva", zone: "dry", zoneLabel: "Intermediate zone" },
  "Ratnapura": { lat: 6.6828, lon: 80.3992, province: "Sabaragamuwa", zone: "highland", zoneLabel: "Wet valley" },
  "Kegalle": { lat: 7.2513, lon: 80.3464, province: "Sabaragamuwa", zone: "highland", zoneLabel: "Foothills" },
  "Negombo": { lat: 7.2083, lon: 79.8358, province: "Western", zone: "coastal", zoneLabel: "West coast" },
  "Dehiwala-Mount Lavinia": { lat: 6.8400, lon: 79.8800, province: "Western", zone: "coastal", zoneLabel: "Coastal" },
  "Moratuwa": { lat: 6.7730, lon: 79.8825, province: "Western", zone: "coastal", zoneLabel: "Coastal" },
  "Chilaw": { lat: 7.5758, lon: 79.7953, province: "North Western", zone: "coastal", zoneLabel: "West coast" },
  "Ella": { lat: 6.8667, lon: 81.0466, province: "Uva", zone: "highland", zoneLabel: "Hill country" },
};

const POPULAR_CITIES = [
  "Colombo",
  "Kandy",
  "Galle",
  "Jaffna",
  "Nuwara Eliya",
  "Ella",
  "Trincomalee",
  "Anuradhapura",
  "Batticaloa",
  "Ratnapura",
  "Negombo",
  "Hambantota",
];

const MAP_CITIES = [
  "Colombo",
  "Kandy",
  "Galle",
  "Jaffna",
  "Negombo",
  "Kalutara",
  "Kurunegala",
  "Anuradhapura",
  "Trincomalee",
  "Batticaloa",
  "Badulla",
  "Nuwara Eliya",
  "Ratnapura",
  "Matara",
  "Hambantota",
  "Puttalam",
  "Polonnaruwa",
  "Monaragala",
  "Ampara",
];

const OPENFREEMAP_STYLE_URL = "https://tiles.openfreemap.org/styles/fiord";

const WEATHER_CODES = {
  0: { label: "Clear sky", kind: "clear", scene: "clear" },
  1: { label: "Mainly clear", kind: "mainly-clear", scene: "clear" },
  2: { label: "Partly cloudy", kind: "partly-cloudy", scene: "cloudy" },
  3: { label: "Overcast", kind: "cloudy", scene: "cloudy" },
  45: { label: "Fog", kind: "fog", scene: "cloudy" },
  48: { label: "Depositing rime fog", kind: "fog", scene: "cloudy" },
  51: { label: "Light drizzle", kind: "drizzle", scene: "rain" },
  53: { label: "Moderate drizzle", kind: "drizzle", scene: "rain" },
  55: { label: "Dense drizzle", kind: "rain", scene: "rain" },
  56: { label: "Freezing drizzle", kind: "drizzle", scene: "rain" },
  57: { label: "Dense freezing drizzle", kind: "rain", scene: "rain" },
  61: { label: "Light rain", kind: "rain", scene: "rain" },
  63: { label: "Moderate rain", kind: "rain", scene: "rain" },
  65: { label: "Heavy rain", kind: "heavy-rain", scene: "rain" },
  66: { label: "Freezing rain", kind: "rain", scene: "rain" },
  67: { label: "Heavy freezing rain", kind: "heavy-rain", scene: "rain" },
  71: { label: "Light snow", kind: "snow", scene: "cloudy" },
  73: { label: "Snow", kind: "snow", scene: "cloudy" },
  75: { label: "Heavy snow", kind: "snow", scene: "cloudy" },
  77: { label: "Snow grains", kind: "snow", scene: "cloudy" },
  80: { label: "Light rain showers", kind: "drizzle", scene: "rain" },
  81: { label: "Rain showers", kind: "rain", scene: "rain" },
  82: { label: "Heavy rain showers", kind: "heavy-rain", scene: "rain" },
  85: { label: "Snow showers", kind: "snow", scene: "cloudy" },
  86: { label: "Heavy snow showers", kind: "snow", scene: "cloudy" },
  95: { label: "Thunderstorm", kind: "thunder", scene: "rain" },
  96: { label: "Thunderstorm with hail", kind: "thunder", scene: "rain" },
  99: { label: "Severe thunderstorm", kind: "thunder", scene: "rain" },
};

const RAIN_CODES = new Set([51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82, 95, 96, 99]);

const state = {
  currentPlace: DEFAULT_PLACE,
  weather: null,
  air: null,
  unit: "C",
  hourlyMode: "temp",
  forecastDays: 7,
  cityFilter: "all",
  expandedDays: new Set(),
  favorites: [],
  weatherCache: new Map(),
  compareCache: new Map(),
  activeController: null,
  map: null,
  mapMode: "standard",
  mapMarkers: new Map(),
  mapOverlays: new Map(),
  mapOpenCity: null,
  mapDataLoaded: false,
  mapDataError: false,
  mapInFlight: null,
  mapBasemapMode: null,
  osmFallbackApplied: false,
  toastTimer: null,
  searchHighlight: -1,
  searchResults: [],
  rainAnimId: null,
  rainDrops: [],
  rainActive: false,
};

function readStorage(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function writeStorage(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage write failures in private or restricted browsing contexts.
  }
}

function hydratePreferences() {
  const custom = readStorage(STORAGE_KEYS.customPlaces, {});
  if (custom && typeof custom === "object" && !Array.isArray(custom)) {
    Object.entries(custom).forEach(([name, info]) => {
      if (
        info &&
        typeof info.lat === "number" &&
        typeof info.lon === "number" &&
        Number.isFinite(info.lat) &&
        Number.isFinite(info.lon) &&
        !locations[name]
      ) {
        locations[name] = {
          lat: info.lat,
          lon: info.lon,
          province: typeof info.province === "string" ? info.province : "Sri Lanka",
          zone: "coastal",
          zoneLabel: typeof info.zoneLabel === "string" ? info.zoneLabel : "Custom location",
          custom: true,
        };
      }
    });
  }

  const savedFavs = readStorage(STORAGE_KEYS.favorites, []);
  if (Array.isArray(savedFavs)) {
    state.favorites = savedFavs.filter((name) => typeof name === "string" && Boolean(locations[name]));
  }

  try {
    const savedUnit = window.localStorage.getItem(STORAGE_KEYS.unit);
    if (savedUnit === "F" || savedUnit === '"F"') state.unit = "F";
  } catch {
    // Default remains Celsius.
  }

  try {
    const savedPlace = window.localStorage.getItem(STORAGE_KEYS.lastPlace);
    if (savedPlace && locations[savedPlace]) state.currentPlace = savedPlace;
  } catch {
    // Default remains Colombo.
  }
}

function persistCustomPlaces() {
  const toSave = {};
  Object.entries(locations).forEach(([name, info]) => {
    if (info.custom && (state.favorites.includes(name) || name === state.currentPlace)) {
      toSave[name] = {
        lat: info.lat,
        lon: info.lon,
        province: info.province,
        zoneLabel: info.zoneLabel,
      };
    }
  });
  writeStorage(STORAGE_KEYS.customPlaces, toSave);
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function weatherInfo(code) {
  return WEATHER_CODES[code] || { label: "Variable conditions", kind: "partly-cloudy", scene: "cloudy" };
}

function convertTemp(celsius) {
  if (celsius == null || !Number.isFinite(Number(celsius))) return null;
  const n = Number(celsius);
  return state.unit === "C" ? Math.round(n) : Math.round((n * 9) / 5 + 32);
}

function formatTemp(celsius) {
  const v = convertTemp(celsius);
  return v == null ? "—" : `${v}°`;
}

function parseColomboTime(isoString) {
  if (!isoString) return new Date(NaN);
  const hasOffset = /(Z|[+-]\d{2}:\d{2})$/i.test(isoString);
  return new Date(hasOffset ? isoString : `${isoString}+05:30`);
}

function parseColomboDate(dateString) {
  if (!dateString) return new Date(NaN);
  return new Date(`${dateString}T12:00:00+05:30`);
}

function formatHour(isoString) {
  const d = parseColomboTime(isoString);
  if (Number.isNaN(d.getTime())) return "--";
  return d.toLocaleTimeString("en-US", {
    timeZone: "Asia/Colombo",
    hour: "numeric",
    hour12: true,
  });
}

function formatClock(isoString) {
  const d = parseColomboTime(isoString);
  if (Number.isNaN(d.getTime())) return "--:--";
  return d.toLocaleTimeString("en-US", {
    timeZone: "Asia/Colombo",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

function formatShortDate(dateString) {
  const d = parseColomboDate(dateString);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-US", {
    timeZone: "Asia/Colombo",
    month: "short",
    day: "numeric",
  });
}

function formatWeekday(dateString, index) {
  if (index === 0) return "Today";
  if (index === 1) return "Tomorrow";
  const d = parseColomboDate(dateString);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-US", {
    timeZone: "Asia/Colombo",
    weekday: "long",
  });
}

function formatAxisDay(dateString, index, total) {
  if (index === 0) return "Today";
  const d = parseColomboDate(dateString);
  if (Number.isNaN(d.getTime())) return "";
  if (total > 10) {
    return d.toLocaleDateString("en-US", {
      timeZone: "Asia/Colombo",
      month: "short",
      day: "numeric",
    });
  }
  return d.toLocaleDateString("en-US", {
    timeZone: "Asia/Colombo",
    weekday: "short",
  });
}

function formatColomboNow(dateObj = new Date()) {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Colombo",
    weekday: "long",
    month: "long",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(dateObj);
}

function formatDuration(seconds) {
  if (!Number.isFinite(seconds) || seconds <= 0) return "--";
  const totalMins = Math.round(seconds / 60);
  const hrs = Math.floor(totalMins / 60);
  const mins = totalMins % 60;
  return `${hrs}h ${mins}m`;
}

function formatCoords(lat, lon) {
  const ns = lat >= 0 ? "N" : "S";
  const ew = lon >= 0 ? "E" : "W";
  return `${Math.abs(lat).toFixed(2)}° ${ns}, ${Math.abs(lon).toFixed(2)}° ${ew}`;
}

function windCardinal(deg) {
  if (deg == null || !Number.isFinite(deg)) return "--";
  const dirs = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
  return dirs[Math.round(deg / 45) % 8];
}

function uvCategory(uv) {
  if (uv == null || !Number.isFinite(uv)) return { label: "", note: "Daily forecast maximum" };
  if (uv < 3) return { label: "Low", note: "Minimal midday protection needed" };
  if (uv < 6) return { label: "Moderate", note: "Shade recommended around midday" };
  if (uv < 8) return { label: "High", note: "Sunscreen and shade advised" };
  if (uv < 11) return { label: "Very high", note: "Limit direct midday exposure" };
  return { label: "Extreme", note: "Avoid midday sun where possible" };
}

function dewPointNote(dewC) {
  if (dewC == null || !Number.isFinite(dewC)) return "Surface moisture level";
  if (dewC < 16) return "Crisp and dry air";
  if (dewC < 20) return "Comfortable moisture";
  if (dewC < 23) return "Noticeably humid";
  if (dewC < 25) return "Warm and muggy";
  return "Very oppressive humidity";
}

function pressureNote(hpa) {
  if (hpa == null || !Number.isFinite(hpa)) return "Mean sea level";
  if (hpa < 1007) return "Below typical tropical baseline";
  if (hpa > 1015) return "Slightly elevated surface pressure";
  return "Steady tropical baseline";
}

function visibilityNote(km) {
  if (km == null || !Number.isFinite(km)) return "Horizontal sightline";
  if (km >= 10) return "Clear sightlines";
  if (km >= 5) return "Moderate haze or mist";
  return "Reduced visibility";
}

function aqiMeta(aqi) {
  if (aqi == null || !Number.isFinite(aqi)) {
    return {
      status: "Unavailable",
      advice: "Air-quality estimates are not currently available for this location.",
      color: "#849bb0",
      glyph: "○",
    };
  }
  if (aqi <= 50) {
    return {
      status: "Good",
      advice: "Air quality is generally satisfactory and well suited for usual outdoor activities.",
      color: "#4fd1a5",
      glyph: "●",
    };
  }
  if (aqi <= 100) {
    return {
      status: "Moderate",
      advice: "Air quality is acceptable overall. Unusually sensitive individuals may prefer lighter prolonged exertion.",
      color: "#e7c967",
      glyph: "●",
    };
  }
  if (aqi <= 150) {
    return {
      status: "Unhealthy for sensitive groups",
      advice: "Children, older adults, and people with respiratory conditions should limit heavy outdoor exertion.",
      color: "#eb9f5b",
      glyph: "▲",
    };
  }
  if (aqi <= 200) {
    return {
      status: "Unhealthy",
      advice: "Everyone may begin to experience effects. Consider scaling back prolonged outdoor activity.",
      color: "#e87770",
      glyph: "▲",
    };
  }
  return {
    status: "Very unhealthy",
    advice: "Avoid prolonged outdoor exertion and follow local public-health guidance.",
    color: "#c08be2",
    glyph: "◆",
  };
}

function weatherIconSvg(kind, isDay = 1) {
  const sun = `<circle cx="12" cy="12" r="4.2" fill="#eab96b" fill-opacity="0.24" stroke="#f0c77c" stroke-width="1.6"/>
    <path d="M12 2.8v2.1M12 19.1v2.1M2.8 12h2.1M19.1 12h2.1M5.5 5.5l1.5 1.5M17 17l1.5 1.5M18.5 5.5 17 7M7 17l-1.5 1.5" stroke="#f0c77c" stroke-width="1.5" stroke-linecap="round"/>`;
  const moon = `<path d="M18.8 14.7A6.9 6.9 0 0 1 9.3 5.2a7.1 7.1 0 1 0 9.5 9.5Z" fill="#b8d9f0" fill-opacity="0.2" stroke="#d5e8f7" stroke-width="1.6" stroke-linejoin="round"/>`;
  const cloudShape = `<path d="M7.2 18.2h9.9a3.6 3.6 0 0 0 .5-7.16A5.2 5.2 0 0 0 7.65 9.4 4.1 4.1 0 0 0 7.2 18.2Z" fill="#cde3f4" fill-opacity="0.16" stroke="#dbeaf6" stroke-width="1.55" stroke-linejoin="round"/>`;
  const highCloud = `<path d="M7.2 15.2h9.9a3.4 3.4 0 0 0 .45-6.77A4.9 4.9 0 0 0 8.1 6.95 3.85 3.85 0 0 0 7.2 15.2Z" fill="#cde3f4" fill-opacity="0.16" stroke="#dbeaf6" stroke-width="1.55" stroke-linejoin="round"/>`;

  let body = "";
  switch (kind) {
    case "clear":
      body = isDay ? sun : moon;
      break;
    case "mainly-clear":
    case "partly-cloudy":
      body = isDay
        ? `<circle cx="15.2" cy="8.4" r="3.1" fill="#eab96b" fill-opacity="0.24" stroke="#f0c77c" stroke-width="1.45"/>
           <path d="M15.2 3.1v1.4M20.5 8.4h-1.4M18.95 4.65l-1 1M11.45 4.65l1 1" stroke="#f0c77c" stroke-width="1.35" stroke-linecap="round"/>
           <path d="M6.4 18.6h9.6a3.4 3.4 0 0 0 .45-6.76A4.75 4.75 0 0 0 7.3 10.4a3.8 3.8 0 0 0-.9 8.2Z" fill="#0c1929" stroke="#dbeaf6" stroke-width="1.55" stroke-linejoin="round"/>`
        : `<path d="M19.8 11.4a4.4 4.4 0 0 1-5.8-5.7 4.6 4.6 0 1 0 5.8 5.7Z" fill="#b8d9f0" fill-opacity="0.18" stroke="#c8e1f5" stroke-width="1.4" stroke-linejoin="round"/>
           <path d="M6.4 18.6h9.6a3.4 3.4 0 0 0 .45-6.76A4.75 4.75 0 0 0 7.3 10.4a3.8 3.8 0 0 0-.9 8.2Z" fill="#0c1929" stroke="#dbeaf6" stroke-width="1.55" stroke-linejoin="round"/>`;
      break;
    case "cloudy":
      body = cloudShape;
      break;
    case "fog":
      body = `${highCloud}
        <path d="M5 18h14M7 20.8h10" stroke="#9ab8cf" stroke-width="1.5" stroke-linecap="round"/>`;
      break;
    case "drizzle":
      body = `${highCloud}
        <path d="M8.8 18.1 8 20.2M12.6 18.1l-.8 2.1M16.4 18.1l-.8 2.1" stroke="#5cccf6" stroke-width="1.6" stroke-linecap="round"/>`;
      break;
    case "rain":
      body = `${highCloud}
        <path d="M8.6 17.6 7.3 21.1M12.4 17.6l-1.3 3.5M16.2 17.6l-1.3 3.5" stroke="#5cccf6" stroke-width="1.65" stroke-linecap="round"/>`;
      break;
    case "heavy-rain":
      body = `${highCloud}
        <path d="M7.6 17.4 6.2 21.4M10.9 17.4l-1.4 4M14.2 17.4l-1.4 4M17.5 17.4l-1.4 4" stroke="#38bdf8" stroke-width="1.65" stroke-linecap="round"/>`;
      break;
    case "thunder":
      body = `${highCloud}
        <path d="M12.6 14.8 10 18.7h2.4l-.8 3.1 3.4-4.3h-2.3l.9-2.7Z" fill="#eab96b" stroke="#f2ce85" stroke-width="0.9" stroke-linejoin="round"/>
        <path d="M7.6 17.8 6.8 20.4M17.2 17.8l-.8 2.6" stroke="#5cccf6" stroke-width="1.5" stroke-linecap="round"/>`;
      break;
    case "snow":
      body = `${highCloud}
        <circle cx="8.5" cy="19" r="1.1" fill="#dbeaf6"/>
        <circle cx="12.2" cy="20.1" r="1.1" fill="#dbeaf6"/>
        <circle cx="15.8" cy="19" r="1.1" fill="#dbeaf6"/>`;
      break;
    default:
      body = cloudShape;
  }

  return `<svg viewBox="0 0 24 24" fill="none" width="100%" height="100%" aria-hidden="true">${body}</svg>`;
}

function dropletIconSvg() {
  return `<svg viewBox="0 0 16 16" fill="none" width="12" height="12" aria-hidden="true"><path d="M8 2.1c2.4 3.2 4.1 5.3 4.1 7.4a4.1 4.1 0 1 1-8.2 0c0-2.1 1.7-4.2 4.1-7.4Z" stroke="currentColor" stroke-width="1.4" fill="currentColor" fill-opacity="0.18"/></svg>`;
}

function chevronDownSvg() {
  return `<svg viewBox="0 0 16 16" fill="none" width="16" height="16" aria-hidden="true"><path d="m4 6 4 4 4-4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}

function showToast(message) {
  const el = $("toast");
  if (!el) return;
  el.textContent = message;
  el.classList.add("is-visible");
  window.clearTimeout(state.toastTimer);
  state.toastTimer = window.setTimeout(() => {
    el.classList.remove("is-visible");
  }, 2800);
}

function setError(message) {
  const banner = $("errorBanner");
  if (!message) {
    banner.hidden = true;
    return;
  }
  $("errorText").textContent = message;
  banner.hidden = false;
}

function setRefreshing(active) {
  const btn = $("refreshBtn");
  if (!btn) return;
  btn.classList.toggle("is-loading", active);
  btn.disabled = active;
}

async function fetchJson(url, signal) {
  const response = await fetch(url, { signal });
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }
  return response.json();
}

function forecastUrl(lat, lon) {
  const params = new URLSearchParams({
    latitude: String(lat),
    longitude: String(lon),
    timezone: "Asia/Colombo",
    forecast_days: "16",
    current: [
      "temperature_2m",
      "relative_humidity_2m",
      "apparent_temperature",
      "is_day",
      "precipitation",
      "weather_code",
      "wind_speed_10m",
      "wind_direction_10m",
      "wind_gusts_10m",
      "pressure_msl",
      "cloud_cover",
      "visibility",
      "dew_point_2m",
    ].join(","),
    hourly: [
      "temperature_2m",
      "precipitation_probability",
      "weather_code",
      "relative_humidity_2m",
      "wind_speed_10m",
      "is_day",
    ].join(","),
    daily: [
      "weather_code",
      "temperature_2m_max",
      "temperature_2m_min",
      "precipitation_probability_max",
      "uv_index_max",
      "sunrise",
      "sunset",
      "daylight_duration",
      "precipitation_sum",
      "wind_speed_10m_max",
      "wind_gusts_10m_max",
    ].join(","),
  });
  return `https://api.open-meteo.com/v1/forecast?${params.toString()}`;
}

function airQualityUrl(lat, lon) {
  const params = new URLSearchParams({
    latitude: String(lat),
    longitude: String(lon),
    timezone: "Asia/Colombo",
    current: "us_aqi,pm2_5,pm10,ozone,nitrogen_dioxide",
    hourly: "us_aqi",
    forecast_hours: "24",
  });
  return `https://air-quality-api.open-meteo.com/v1/air-quality?${params.toString()}`;
}

function renderLoadingSkeletons() {
  $("hourly").innerHTML = Array.from({ length: 10 }, () => '<div class="skeleton-hour"></div>').join("");
  $("daily").innerHTML = Array.from({ length: state.forecastDays }, () => '<div class="skeleton-row"></div>').join("");
}

function updateBackdrop(sceneName, isRainy) {
  document.querySelectorAll(".hero-backdrop").forEach((img) => {
    img.classList.toggle("is-active", img.dataset.scene === sceneName);
  });
  setRainCanvas(isRainy);
}

function setRainCanvas(enabled) {
  const canvas = $("heroFx");
  if (!canvas) return;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const shouldRun = Boolean(enabled) && !reduced;

  if (!shouldRun) {
    state.rainActive = false;
    if (state.rainAnimId) {
      window.cancelAnimationFrame(state.rainAnimId);
      state.rainAnimId = null;
    }
    const ctx = canvas.getContext("2d");
    if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
    return;
  }

  if (state.rainActive) return;
  state.rainActive = true;

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.floor(rect.width * dpr));
    canvas.height = Math.max(1, Math.floor(rect.height * dpr));
    state.rainDrops = Array.from({ length: 42 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      len: (18 + Math.random() * 26) * dpr,
      speed: (5 + Math.random() * 4.5) * dpr,
      drift: -1.1 * dpr,
      alpha: 0.12 + Math.random() * 0.22,
    }));
  };

  resize();
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const tick = () => {
    if (!state.rainActive) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.lineWidth = 1;
    for (const drop of state.rainDrops) {
      ctx.strokeStyle = `rgba(182, 224, 245, ${drop.alpha})`;
      ctx.beginPath();
      ctx.moveTo(drop.x, drop.y);
      ctx.lineTo(drop.x + drop.drift * 2.2, drop.y + drop.len);
      ctx.stroke();
      drop.x += drop.drift;
      drop.y += drop.speed;
      if (drop.y > canvas.height) {
        drop.y = -drop.len;
        drop.x = Math.random() * (canvas.width + 80);
      }
    }
    state.rainAnimId = window.requestAnimationFrame(tick);
  };

  state.rainAnimId = window.requestAnimationFrame(tick);
}

function updatePlaceHeader(place) {
  const meta = locations[place];
  const saved = state.favorites.includes(place);
  $("placeName").textContent = place;
  $("airPlace").textContent = place;
  $("detailsPlace").textContent = place;
  $("placeRegion").textContent = meta
    ? meta.province === "Sri Lanka"
      ? meta.zoneLabel
      : `${meta.province} Province · ${meta.zoneLabel}`
    : "Sri Lanka";
  $("placeCoords").textContent = meta ? formatCoords(meta.lat, meta.lon) : "";
  $("localDate").textContent = formatColomboNow();

  const favBtn = $("favoriteBtn");
  favBtn.classList.toggle("is-saved", saved);
  favBtn.setAttribute("aria-pressed", String(saved));
  favBtn.setAttribute("aria-label", saved ? `Remove ${place} from favourites` : `Save ${place} to favourites`);
  favBtn.title = saved ? "Remove from favourites" : "Save to favourites";

  renderFavoritesStrip();
}

function renderFavoritesStrip() {
  const strip = $("favoritesStrip");
  const list = $("favoritesList");
  if (!state.favorites.length) {
    strip.hidden = true;
    list.innerHTML = "";
    return;
  }

  strip.hidden = false;
  list.innerHTML = state.favorites
    .map((name) => {
      const cached = state.compareCache.get(name);
      const tempSuffix = cached && cached.temp != null ? ` · ${formatTemp(cached.temp)}` : "";
      const activeClass = name === state.currentPlace ? " is-active" : "";
      return `<button class="fav-chip${activeClass}" type="button" data-place="${escapeHtml(name)}">${escapeHtml(name)}${escapeHtml(tempSuffix)}</button>`;
    })
    .join("");
}

function syncUnitButtons() {
  const isC = state.unit === "C";
  $("unitC").classList.toggle("is-active", isC);
  $("unitC").setAttribute("aria-pressed", String(isC));
  $("unitF").classList.toggle("is-active", !isC);
  $("unitF").setAttribute("aria-pressed", String(!isC));
  $("tempUnitLabel").textContent = isC ? "Celsius" : "Fahrenheit";
}

function getCurrentHourIndex(hourly, currentIso) {
  if (!hourly?.time?.length) return 0;
  const nowMs = parseColomboTime(currentIso).getTime();
  const idx = hourly.time.findIndex((iso) => parseColomboTime(iso).getTime() >= nowMs);
  return idx >= 0 ? idx : 0;
}

function buildHeroSummary(current, daily, hourly, startIdx, label) {
  const hi = formatTemp(daily.temperature_2m_max?.[0]);
  const lo = formatTemp(daily.temperature_2m_min?.[0]);
  const rainMax = Math.round(daily.precipitation_probability_max?.[0] ?? 0);
  const wind = Math.round(current.wind_speed_10m ?? 0);

  let rainPhrase = "Mostly dry conditions are expected across the day";
  if (rainMax >= 70) {
    rainPhrase = `Likely rain ahead with up to a ${rainMax}% chance today`;
  } else if (rainMax >= 40) {
    const slice = hourly.precipitation_probability?.slice(startIdx, startIdx + 24) || [];
    const peakOffset = slice.findIndex((v) => (v ?? 0) === Math.max(...slice.map((n) => n ?? 0)));
    const peakIso = peakOffset >= 0 ? hourly.time[startIdx + peakOffset] : null;
    rainPhrase = peakIso
      ? `Passing showers possible (${rainMax}% peak chance around ${formatHour(peakIso)})`
      : `Passing showers are possible with a ${rainMax}% chance today`;
  } else if (rainMax >= 20) {
    rainPhrase = `A slight ${rainMax}% chance of brief showers later`;
  }

  return `${label} now with highs near ${hi}, lows around ${lo}, and ${wind} km/h ${windCardinal(current.wind_direction_10m)} winds. ${rainPhrase}.`;
}

function renderHero() {
  const c = state.weather.current;
  const d = state.weather.daily;
  const h = state.weather.hourly;
  const info = weatherInfo(c.weather_code);
  const startIdx = getCurrentHourIndex(h, c.time);
  const rainMax = Math.round(d.precipitation_probability_max?.[0] ?? 0);
  const precipSum = Number(d.precipitation_sum?.[0] ?? 0);
  const uv = d.uv_index_max?.[0];
  const uvInfo = uvCategory(uv);

  updateBackdrop(info.scene, RAIN_CODES.has(c.weather_code));

  $("tempNow").textContent = convertTemp(c.temperature_2m) ?? "--";
  $("heroWeatherIcon").innerHTML = weatherIconSvg(info.kind, c.is_day ?? 1);
  $("condition").textContent = info.label;
  $("hi").textContent = `High ${formatTemp(d.temperature_2m_max?.[0])}`;
  $("lo").textContent = `Low ${formatTemp(d.temperature_2m_min?.[0])}`;
  $("feels").textContent = formatTemp(c.apparent_temperature);
  $("localDate").textContent = formatColomboNow();
  $("heroSummary").textContent = buildHeroSummary(c, d, h, startIdx, info.label);

  $("humidity").textContent = c.relative_humidity_2m != null ? Math.round(c.relative_humidity_2m) : "--";
  $("humidityNote").textContent = `Dew point ${formatTemp(c.dew_point_2m)}`;

  $("wind").textContent = c.wind_speed_10m != null ? Math.round(c.wind_speed_10m) : "--";
  const gusts = c.wind_gusts_10m != null ? `${Math.round(c.wind_gusts_10m)} km/h` : "--";
  $("windNote").textContent = `${windCardinal(c.wind_direction_10m)} · Gusts ${gusts}`;

  $("rain").textContent = rainMax;
  $("rainNote").textContent = precipSum > 0 ? `${precipSum.toFixed(1)} mm expected today` : "Minimal accumulation expected";

  $("uv").textContent = uv != null ? uv.toFixed(1) : "—";
  $("uvLevel").textContent = uvInfo.label;
  $("uvNote").textContent = uvInfo.note;

  // At-a-glance right panel: next rain window
  const next24Probs = (h.precipitation_probability || []).slice(startIdx, startIdx + 24);
  const peakProb = next24Probs.length ? Math.max(...next24Probs.map((v) => v ?? 0)) : 0;
  const firstWetOffset = next24Probs.findIndex((v) => (v ?? 0) >= 35);
  if (firstWetOffset === 0) {
    $("glanceRain").textContent = `Active · ${Math.round(next24Probs[0])}%`;
    $("glanceRainNote").textContent = `Peak ${Math.round(peakProb)}% within 24 hours`;
  } else if (firstWetOffset > 0) {
    $("glanceRain").textContent = `Around ${formatHour(h.time[startIdx + firstWetOffset])}`;
    $("glanceRainNote").textContent = `${Math.round(next24Probs[firstWetOffset])}% chance · Peak ${Math.round(peakProb)}%`;
  } else {
    $("glanceRain").textContent = "Low risk";
    $("glanceRainNote").textContent = `Up to ${Math.round(peakProb)}% over the next 24h`;
  }

  // Details card metrics
  const feelsDiff =
    c.apparent_temperature != null && c.temperature_2m != null
      ? convertTemp(c.apparent_temperature) - convertTemp(c.temperature_2m)
      : 0;
  $("detailFeels").textContent = convertTemp(c.apparent_temperature) ?? "--";
  if (feelsDiff >= 2) {
    $("detailFeelsNote").textContent = `Feels ${feelsDiff}° warmer with humidity`;
  } else if (feelsDiff <= -2) {
    $("detailFeelsNote").textContent = `Feels ${Math.abs(feelsDiff)}° cooler with breeze`;
  } else {
    $("detailFeelsNote").textContent = "Close to actual air temperature";
  }

  $("dew").textContent = convertTemp(c.dew_point_2m) ?? "--";
  $("dewNote").textContent = dewPointNote(c.dew_point_2m);

  $("windDir").textContent = windCardinal(c.wind_direction_10m);
  $("windDeg").textContent = c.wind_direction_10m != null ? `${Math.round(c.wind_direction_10m)}°` : "";
  $("windNeedle").style.transform = `rotate(${Math.round(c.wind_direction_10m ?? 0)}deg)`;
  $("gustNote").textContent = `${Math.round(c.wind_speed_10m ?? 0)} km/h · Gusts ${gusts}`;

  $("pressure").textContent = c.pressure_msl != null ? Math.round(c.pressure_msl) : "--";
  $("pressureNote").textContent = pressureNote(c.pressure_msl);

  const visKm = c.visibility != null ? c.visibility / 1000 : null;
  $("visibility").textContent = visKm != null ? visKm.toFixed(1) : "--";
  $("visibilityNote").textContent = visibilityNote(visKm);

  const cloudPct = c.cloud_cover != null ? Math.min(100, Math.max(0, Math.round(c.cloud_cover))) : 0;
  $("cloud").textContent = c.cloud_cover != null ? cloudPct : "--";
  $("cloudBar").style.width = `${cloudPct}%`;

  $("precip").textContent = `${precipSum.toFixed(1)} mm`;
  $("gust").textContent = gusts;

  renderSolarArc(d.sunrise?.[0], d.sunset?.[0], d.daylight_duration?.[0]);
}

function renderSolarArc(sunriseIso, sunsetIso, daylightSec) {
  const sunriseText = formatClock(sunriseIso);
  const sunsetText = formatClock(sunsetIso);
  const durationText = formatDuration(daylightSec);

  $("sunrise").textContent = sunriseText;
  $("sunset").textContent = sunsetText;
  $("daylightDuration").textContent = durationText;
  $("glanceDaylightNote").textContent = `Sunrise ${sunriseText} · Sunset ${sunsetText}`;

  const riseMs = parseColomboTime(sunriseIso).getTime();
  const setMs = parseColomboTime(sunsetIso).getTime();
  const nowMs = Date.now();

  const areaPath = $("solarAreaPath");
  const progressPath = $("solarProgressPath");
  const dot = $("solarDot");
  const halo = $("solarDotHalo");

  if (!Number.isFinite(riseMs) || !Number.isFinite(setMs) || setMs <= riseMs) {
    $("daylightState").textContent = "Solar path today";
    $("glanceDaylight").textContent = durationText;
    areaPath.setAttribute("d", "");
    progressPath.setAttribute("d", "");
    dot.setAttribute("opacity", "0");
    halo.setAttribute("opacity", "0");
    return;
  }

  const rawProgress = (nowMs - riseMs) / (setMs - riseMs);
  const clamped = Math.min(1, Math.max(0, rawProgress));

  if (rawProgress < 0) {
    const until = formatDuration((riseMs - nowMs) / 1000);
    $("daylightState").textContent = `Sunrise in ${until}`;
    $("glanceDaylight").textContent = `${until} to rise`;
  } else if (rawProgress > 1) {
    $("daylightState").textContent = `Sunset passed · ${durationText} total`;
    $("glanceDaylight").textContent = "After sunset";
  } else {
    const left = formatDuration((setMs - nowMs) / 1000);
    $("daylightState").textContent = `${left} of daylight remaining`;
    $("glanceDaylight").textContent = `${left} left`;
  }

  const cx = 150;
  const cy = 122;
  const rx = 118;
  const ry = 102;
  const theta = Math.PI * (1 - clamped);
  const x = clamped === 1 ? 268 : +(cx + rx * Math.cos(theta)).toFixed(2);
  const y = clamped === 1 || clamped === 0 ? 122 : +(cy - ry * Math.sin(theta)).toFixed(2);

  if (clamped <= 0.004) {
    progressPath.setAttribute("d", "");
    areaPath.setAttribute("d", "");
    dot.setAttribute("opacity", "0");
    halo.setAttribute("opacity", "0");
    return;
  }

  const arcD = `M 32 122 A ${rx} ${ry} 0 0 1 ${x} ${y}`;
  progressPath.setAttribute("d", arcD);
  areaPath.setAttribute("d", `${arcD} L ${x} 122 Z`);
  dot.setAttribute("cx", String(x));
  dot.setAttribute("cy", String(y));
  dot.setAttribute("opacity", rawProgress >= 0 && rawProgress <= 1 ? "1" : "0.45");
  halo.setAttribute("cx", String(x));
  halo.setAttribute("cy", String(y));
  halo.setAttribute("opacity", rawProgress >= 0 && rawProgress <= 1 ? "1" : "0");
}

function renderHourly() {
  if (!state.weather?.hourly?.time?.length) return;
  const h = state.weather.hourly;
  const start = getCurrentHourIndex(h, state.weather.current.time);
  const count = Math.min(24, h.time.length - start);
  const slice = Array.from({ length: count }, (_, i) => {
    const idx = start + i;
    return {
      iso: h.time[idx],
      isNow: i === 0,
      code: h.weather_code[idx],
      isDay: h.is_day ? h.is_day[idx] : 1,
      temp: h.temperature_2m[idx],
      rain: Math.round(h.precipitation_probability?.[idx] ?? 0),
      wind: Math.round(h.wind_speed_10m?.[idx] ?? 0),
    };
  });

  const temps = slice.map((s) => s.temp).filter(Number.isFinite);
  const minT = Math.min(...temps);
  const maxT = Math.max(...temps);
  const maxW = Math.max(20, ...slice.map((s) => s.wind));

  $("hourly").innerHTML = slice
    .map((item) => {
      const info = weatherInfo(item.code);
      let pct = 20;
      let val = formatTemp(item.temp);
      let sub = item.rain > 0 ? `${item.rain}% rain` : "Dry";
      let barClass = "hour-bar is-warm";

      if (state.hourlyMode === "temp") {
        pct = maxT === minT ? 62 : Math.round(18 + ((item.temp - minT) / (maxT - minT)) * 82);
      } else if (state.hourlyMode === "rain") {
        pct = Math.max(8, item.rain);
        val = `${item.rain}%`;
        sub = formatTemp(item.temp);
        barClass = "hour-bar";
      } else {
        pct = Math.max(12, Math.round((item.wind / maxW) * 100));
        val = `${item.wind}`;
        sub = "km/h";
        barClass = "hour-bar";
      }

      return `<div class="hour-item${item.isNow ? " is-now" : ""}" role="listitem">
        <span class="hour-time">${item.isNow ? "Now" : escapeHtml(formatHour(item.iso))}</span>
        <span class="hour-icon" title="${escapeHtml(info.label)}">${weatherIconSvg(info.kind, item.isDay)}</span>
        <div class="hour-bar-wrap" aria-hidden="true"><span class="${barClass}" style="height:${pct}%"></span></div>
        <strong class="hour-val">${escapeHtml(val)}</strong>
        <span class="hour-sub">${escapeHtml(sub)}</span>
      </div>`;
    })
    .join("");
}

function renderDaily() {
  if (!state.weather?.daily?.time?.length) return;
  const d = state.weather.daily;
  const total = Math.min(state.forecastDays, d.time.length);
  $("dailyHeading").textContent = `${total}-day forecast`;

  const mins = d.temperature_2m_min.slice(0, total).filter(Number.isFinite);
  const maxs = d.temperature_2m_max.slice(0, total).filter(Number.isFinite);
  const globalMin = Math.min(...mins);
  const globalMax = Math.max(...maxs);
  const span = Math.max(1, globalMax - globalMin);

  $("daily").innerHTML = d.time
    .slice(0, total)
    .map((dateStr, i) => {
      const info = weatherInfo(d.weather_code[i]);
      const rain = Math.round(d.precipitation_probability_max?.[i] ?? 0);
      const lo = d.temperature_2m_min[i];
      const hi = d.temperature_2m_max[i];
      const leftPct = Math.max(0, Math.min(92, ((lo - globalMin) / span) * 100));
      const widthPct = Math.max(8, Math.min(100 - leftPct, ((hi - lo) / span) * 100));
      const isOpen = state.expandedDays.has(i);
      const precip = Number(d.precipitation_sum?.[i] ?? 0).toFixed(1);
      const uvVal = d.uv_index_max?.[i] != null ? d.uv_index_max[i].toFixed(1) : "—";
      const windMax = d.wind_speed_10m_max?.[i] != null ? Math.round(d.wind_speed_10m_max[i]) : "—";
      const gustMax = d.wind_gusts_10m_max?.[i] != null ? Math.round(d.wind_gusts_10m_max[i]) : "—";
      const sunTimes = `${formatClock(d.sunrise?.[i])} / ${formatClock(d.sunset?.[i])}`;
      const detailId = `day-detail-${i}`;

      return `<div class="day-entry${isOpen ? " is-open" : ""}">
        <button class="day-trigger" type="button" data-day-index="${i}" aria-expanded="${isOpen}" aria-controls="${detailId}">
          <span class="day-when">
            <span class="day-name">${escapeHtml(formatWeekday(dateStr, i))}</span>
            <span class="day-date">${escapeHtml(formatShortDate(dateStr))}</span>
          </span>
          <span class="day-cond" title="${escapeHtml(info.label)}">
            <span class="day-icon">${weatherIconSvg(info.kind, 1)}</span>
            <span class="day-cond-label">${escapeHtml(info.label)}</span>
          </span>
          <span class="day-rain${rain < 20 ? " is-low" : ""}">${dropletIconSvg()}<span>${rain}%</span></span>
          <span class="temp-range" aria-label="Low ${escapeHtml(formatTemp(lo))}, high ${escapeHtml(formatTemp(hi))}">
            <span class="temp-low">${escapeHtml(formatTemp(lo))}</span>
            <span class="range-track" aria-hidden="true"><span class="range-fill" style="left:${leftPct.toFixed(1)}%;width:${widthPct.toFixed(1)}%"></span></span>
            <span class="temp-high">${escapeHtml(formatTemp(hi))}</span>
          </span>
          <span class="day-chevron" aria-hidden="true">${chevronDownSvg()}</span>
        </button>
        <div class="day-details" id="${detailId}"${isOpen ? "" : " hidden"}>
          <div class="day-detail-item"><span>Precipitation</span><strong>${escapeHtml(precip)} mm</strong></div>
          <div class="day-detail-item"><span>Peak UV index</span><strong>${escapeHtml(uvVal)}</strong></div>
          <div class="day-detail-item"><span>Wind / gusts</span><strong>${escapeHtml(windMax)} / ${escapeHtml(gustMax)} km/h</strong></div>
          <div class="day-detail-item"><span>Sunrise / sunset</span><strong>${escapeHtml(sunTimes)}</strong></div>
        </div>
      </div>`;
    })
    .join("");
}

function buildSmoothPath(points) {
  if (!points.length) return "";
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
  let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[Math.max(0, i - 1)];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[Math.min(points.length - 1, i + 2)];
    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  return d;
}

function renderCharts() {
  if (!state.weather?.daily?.time?.length) return;
  const d = state.weather.daily;
  const count = Math.min(state.forecastDays, d.time.length);
  const dates = d.time.slice(0, count);
  const highs = d.temperature_2m_max.slice(0, count).map(convertTemp);
  const lows = d.temperature_2m_min.slice(0, count).map(convertTemp);
  const rains = d.precipitation_probability_max.slice(0, count).map((v) => Math.round(v ?? 0));
  const precips = d.precipitation_sum.slice(0, count).map((v) => Number(v ?? 0));

  $("tempChartSub").textContent = `${count}-day forecast high and low (°${state.unit})`;
  $("rainChartSub").textContent = `${count}-day likelihood and expected total`;

  renderTempChart(dates, highs, lows);
  renderRainChart(dates, rains, precips);
}

function renderTempChart(dates, highs, lows) {
  const wrap = $("tempChartWrap");
  const tooltip = $("tempTooltip");
  const w = Math.max(280, Math.round(wrap.clientWidth || 520));
  const h = 224;
  const pad = { top: 20, right: 16, bottom: 32, left: 36 };
  const plotW = w - pad.left - pad.right;
  const plotH = h - pad.top - pad.bottom;

  const allVals = [...highs, ...lows].filter(Number.isFinite);
  const minVal = Math.floor(Math.min(...allVals) - 1);
  const maxVal = Math.ceil(Math.max(...allVals) + 1);
  const range = Math.max(2, maxVal - minVal);
  const count = dates.length;
  const stepX = count > 1 ? plotW / (count - 1) : 0;

  const toY = (v) => pad.top + plotH - ((v - minVal) / range) * plotH;
  const hiPts = highs.map((v, i) => ({ x: pad.left + i * stepX, y: toY(v) }));
  const loPts = lows.map((v, i) => ({ x: pad.left + i * stepX, y: toY(v) }));

  const hiPath = buildSmoothPath(hiPts);
  const loPath = buildSmoothPath(loPts);
  const areaD = `${hiPath} L ${loPts[loPts.length - 1].x.toFixed(1)} ${loPts[loPts.length - 1].y.toFixed(1)} ${buildSmoothPath([...loPts].reverse()).replace(/^M/, "L")} Z`;

  const gridLines = [0, 1, 2, 3].map((step) => {
    const ratio = step / 3;
    const y = pad.top + ratio * plotH;
    const labelVal = Math.round(maxVal - ratio * range);
    return `<line x1="${pad.left}" y1="${y.toFixed(1)}" x2="${w - pad.right}" y2="${y.toFixed(1)}" stroke="rgba(186,218,240,0.09)" stroke-width="1"/>
      <text x="${pad.left - 8}" y="${(y + 3.5).toFixed(1)}" text-anchor="end" fill="#849bb0" font-size="10.5" font-family="IBM Plex Mono, monospace">${labelVal}°</text>`;
  }).join("");

  const labelStep = count > 10 ? (w < 380 ? 5 : 3) : (w < 340 ? 2 : 1);
  const xLabels = dates
    .map((dateStr, i) => {
      if (i % labelStep !== 0 && i !== count - 1) return "";
      const x = pad.left + i * stepX;
      return `<text x="${x.toFixed(1)}" y="${h - 8}" text-anchor="middle" fill="#849bb0" font-size="10.5" font-family="DM Sans, sans-serif">${escapeHtml(formatAxisDay(dateStr, i, count))}</text>`;
    })
    .join("");

  const slotW = count > 1 ? plotW / count : plotW;
  const hitZones = dates
    .map((_, i) => {
      const cx = hiPts[i].x;
      const rx = i === 0 ? pad.left : cx - slotW / 2;
      const rw = i === 0 || i === count - 1 ? slotW / 2 : slotW;
      return `<rect x="${rx.toFixed(1)}" y="${pad.top}" width="${Math.max(12, rw).toFixed(1)}" height="${plotH}" fill="transparent" data-idx="${i}"/>`;
    })
    .join("");

  const existingSvg = wrap.querySelector("svg");
  if (existingSvg) existingSvg.remove();

  wrap.insertAdjacentHTML(
    "afterbegin",
    `<svg class="chart-svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="Temperature forecast chart">
      <defs>
        <linearGradient id="tempBandGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#eab96b" stop-opacity="0.18"/>
          <stop offset="100%" stop-color="#5cccf6" stop-opacity="0.03"/>
        </linearGradient>
      </defs>
      ${gridLines}
      <path d="${areaD}" fill="url(#tempBandGrad)"/>
      <path d="${loPath}" fill="none" stroke="#5cccf6" stroke-width="2" stroke-linecap="round"/>
      <path d="${hiPath}" fill="none" stroke="#eab96b" stroke-width="2.2" stroke-linecap="round"/>
      <line class="chart-guide" x1="0" y1="${pad.top}" x2="0" y2="${pad.top + plotH}" stroke="rgba(241,246,250,0.28)" stroke-width="1" stroke-dasharray="3 3" opacity="0"/>
      <circle class="pt-hi" cx="0" cy="0" r="4" fill="#eab96b" stroke="#0c1929" stroke-width="2" opacity="0"/>
      <circle class="pt-lo" cx="0" cy="0" r="4" fill="#5cccf6" stroke="#0c1929" stroke-width="2" opacity="0"/>
      ${xLabels}
      <g class="chart-hits">${hitZones}</g>
    </svg>`
  );

  const svg = wrap.querySelector("svg");
  const guide = svg.querySelector(".chart-guide");
  const ptHi = svg.querySelector(".pt-hi");
  const ptLo = svg.querySelector(".pt-lo");

  const showAt = (idx) => {
    const hp = hiPts[idx];
    const lp = loPts[idx];
    if (!hp || !lp) return;
    guide.setAttribute("x1", hp.x.toFixed(1));
    guide.setAttribute("x2", hp.x.toFixed(1));
    guide.setAttribute("opacity", "1");
    ptHi.setAttribute("cx", hp.x.toFixed(1));
    ptHi.setAttribute("cy", hp.y.toFixed(1));
    ptHi.setAttribute("opacity", "1");
    ptLo.setAttribute("cx", lp.x.toFixed(1));
    ptLo.setAttribute("cy", lp.y.toFixed(1));
    ptLo.setAttribute("opacity", "1");

    tooltip.innerHTML = `<strong>${escapeHtml(formatWeekday(dates[idx], idx))} · ${escapeHtml(formatShortDate(dates[idx]))}</strong>
      <span>High ${highs[idx]}°${state.unit} · Low ${lows[idx]}°${state.unit}</span>`;
    tooltip.hidden = false;
    const pctX = (hp.x / w) * 100;
    if (pctX > 62) {
      tooltip.style.left = "auto";
      tooltip.style.right = `${Math.max(2, 100 - pctX + 2).toFixed(1)}%`;
    } else {
      tooltip.style.right = "auto";
      tooltip.style.left = `${Math.max(2, pctX + 2).toFixed(1)}%`;
    }
  };

  const hide = () => {
    guide.setAttribute("opacity", "0");
    ptHi.setAttribute("opacity", "0");
    ptLo.setAttribute("opacity", "0");
    tooltip.hidden = true;
  };

  const handlePointer = (e) => {
    const target = e.target;
    if (target && target.dataset && target.dataset.idx !== undefined) {
      showAt(Number(target.dataset.idx));
    }
  };
  svg.addEventListener("pointermove", handlePointer);
  svg.addEventListener("pointerdown", handlePointer);
  svg.addEventListener("pointerleave", hide);
}

function renderRainChart(dates, rains, precips) {
  const wrap = $("rainChartWrap");
  const tooltip = $("rainTooltip");
  const w = Math.max(280, Math.round(wrap.clientWidth || 520));
  const h = 224;
  const pad = { top: 20, right: 16, bottom: 32, left: 36 };
  const plotW = w - pad.left - pad.right;
  const plotH = h - pad.top - pad.bottom;
  const count = dates.length;
  const slotW = plotW / count;
  const barW = Math.min(28, Math.max(8, slotW * 0.52));

  const gridLines = [0, 25, 50, 75, 100].map((val) => {
    const y = pad.top + plotH - (val / 100) * plotH;
    return `<line x1="${pad.left}" y1="${y.toFixed(1)}" x2="${w - pad.right}" y2="${y.toFixed(1)}" stroke="rgba(186,218,240,0.09)" stroke-width="1"/>
      ${val % 50 === 0 ? `<text x="${pad.left - 8}" y="${(y + 3.5).toFixed(1)}" text-anchor="end" fill="#849bb0" font-size="10.5" font-family="IBM Plex Mono, monospace">${val}%</text>` : ""}`;
  }).join("");

  const labelStep = count > 10 ? (w < 380 ? 5 : 3) : (w < 340 ? 2 : 1);
  const bars = rains
    .map((pct, i) => {
      const cx = pad.left + i * slotW + slotW / 2;
      const bh = Math.max(2, (pct / 100) * plotH);
      const y = pad.top + plotH - bh;
      const opacity = pct >= 50 ? 0.85 : pct >= 20 ? 0.56 : 0.28;
      return `<rect class="rain-bar" data-bar="${i}" x="${(cx - barW / 2).toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${bh.toFixed(1)}" rx="3" fill="#5cccf6" fill-opacity="${opacity}"/>`;
    })
    .join("");

  const xLabels = dates
    .map((dateStr, i) => {
      if (i % labelStep !== 0 && i !== count - 1) return "";
      const cx = pad.left + i * slotW + slotW / 2;
      return `<text x="${cx.toFixed(1)}" y="${h - 8}" text-anchor="middle" fill="#849bb0" font-size="10.5" font-family="DM Sans, sans-serif">${escapeHtml(formatAxisDay(dateStr, i, count))}</text>`;
    })
    .join("");

  const hitZones = dates
    .map((_, i) => `<rect x="${(pad.left + i * slotW).toFixed(1)}" y="${pad.top}" width="${slotW.toFixed(1)}" height="${plotH}" fill="transparent" data-idx="${i}"/>`)
    .join("");

  const existingSvg = wrap.querySelector("svg");
  if (existingSvg) existingSvg.remove();

  wrap.insertAdjacentHTML(
    "afterbegin",
    `<svg class="chart-svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="Rain probability chart">
      ${gridLines}
      ${bars}
      ${xLabels}
      <g>${hitZones}</g>
    </svg>`
  );

  const svg = wrap.querySelector("svg");
  const barEls = svg.querySelectorAll(".rain-bar");
  let activeIdx = -1;

  const showAt = (idx) => {
    if (activeIdx !== -1 && barEls[activeIdx]) {
      barEls[activeIdx].setAttribute("fill", "#5cccf6");
    }
    activeIdx = idx;
    if (barEls[idx]) barEls[idx].setAttribute("fill", "#9ee3fc");

    tooltip.innerHTML = `<strong>${escapeHtml(formatWeekday(dates[idx], idx))} · ${escapeHtml(formatShortDate(dates[idx]))}</strong>
      <span>${rains[idx]}% chance · ${precips[idx].toFixed(1)} mm total</span>`;
    tooltip.hidden = false;
    const cx = pad.left + idx * slotW + slotW / 2;
    const pctX = (cx / w) * 100;
    if (pctX > 62) {
      tooltip.style.left = "auto";
      tooltip.style.right = `${Math.max(2, 100 - pctX + 2).toFixed(1)}%`;
    } else {
      tooltip.style.right = "auto";
      tooltip.style.left = `${Math.max(2, pctX + 2).toFixed(1)}%`;
    }
  };

  const hide = () => {
    if (activeIdx !== -1 && barEls[activeIdx]) {
      barEls[activeIdx].setAttribute("fill", "#5cccf6");
    }
    activeIdx = -1;
    tooltip.hidden = true;
  };

  const handlePointer = (e) => {
    const target = e.target;
    if (target && target.dataset && target.dataset.idx !== undefined) {
      showAt(Number(target.dataset.idx));
    }
  };
  svg.addEventListener("pointermove", handlePointer);
  svg.addEventListener("pointerdown", handlePointer);
  svg.addEventListener("pointerleave", hide);
}

function renderInsightsAndNotices() {
  const c = state.weather.current;
  const d = state.weather.daily;
  const rain = Math.round(d.precipitation_probability_max?.[0] ?? 0);
  const uv = Number(d.uv_index_max?.[0] ?? 0);
  const wind = Number(c.wind_speed_10m ?? 0);
  const humid = Number(c.relative_humidity_2m ?? 0);
  const tempC = Number(c.temperature_2m ?? 0);

  const items = [];
  if (rain >= 60) {
    items.push({
      title: "Carry rain protection",
      body: `Rain probability reaches ${rain}% today. Pack an umbrella and allow extra travel time during wet spells.`,
    });
  } else if (rain < 25) {
    items.push({
      title: "Favourable window for outdoor plans",
      body: `Rain probability remains low at ${rain}% today, with mostly dry conditions across the main forecast period.`,
    });
  }

  if (uv >= 6) {
    items.push({
      title: "Strong midday UV exposure",
      body: `The peak UV index is forecast near ${uv.toFixed(1)}. Seek shade between late morning and mid-afternoon and wear sun protection.`,
    });
  }

  if (humid >= 80) {
    items.push({
      title: "Elevated coastal or tropical humidity",
      body: `Relative humidity is ${Math.round(humid)}%, making the air feel warmer than the measured ${formatTemp(tempC)}.`,
    });
  }

  if (wind >= 30) {
    items.push({
      title: "Breezy surface winds",
      body: `Sustained winds are near ${Math.round(wind)} km/h from the ${windCardinal(c.wind_direction_10m)}. Secure loose outdoor items.`,
    });
  }

  if (tempC >= 32) {
    items.push({
      title: "Warm daytime temperatures",
      body: `Current temperature sits at ${formatTemp(tempC)}. Stay hydrated and pace strenuous afternoon activity.`,
    });
  }

  if (!items.length) {
    items.push({
      title: "Calm everyday conditions",
      body: "No notable temperature, wind, or rainfall thresholds stand out right now. Local tropical conditions can still shift quickly.",
    });
  }

  $("insights").innerHTML = items
    .map(
      (item) => `<div class="briefing-item">
        <strong>${escapeHtml(item.title)}</strong>
        <p>${escapeHtml(item.body)}</p>
      </div>`
    )
    .join("");

  const notices = [];
  if (rain >= 70) {
    notices.push({
      title: "High likelihood of rain",
      level: "Advisory",
      tone: "is-advisory",
      body: `Daily rain probability reaches ${rain}% in ${state.currentPlace}, with around ${Number(d.precipitation_sum?.[0] ?? 0).toFixed(1)} mm forecast.`,
    });
  }
  if (wind >= 35) {
    notices.push({
      title: "Strong winds in forecast",
      level: "Advisory",
      tone: "is-advisory",
      body: `Modelled surface winds are around ${Math.round(wind)} km/h, gusting to ${Math.round(c.wind_gusts_10m ?? wind)} km/h.`,
    });
  }
  if (tempC >= 35) {
    notices.push({
      title: "High heat threshold reached",
      level: "Advisory",
      tone: "is-advisory",
      body: `Current modelled air temperature is ${formatTemp(tempC)} in ${state.currentPlace}.`,
    });
  }
  if (uv >= 8) {
    notices.push({
      title: "Very high UV index",
      level: "Notice",
      tone: "is-notice",
      body: `Forecast peak UV index reaches ${uv.toFixed(1)} today.`,
    });
  }
  if (!notices.length) {
    notices.push({
      title: "No threshold notices active",
      level: "All clear",
      tone: "is-clear",
      body: `No automated rainfall, heat, wind, or extreme UV thresholds are currently crossed for ${state.currentPlace}.`,
    });
  }

  $("alerts").innerHTML = notices
    .map(
      (n) => `<div class="notice-item">
        <div class="notice-head">
          <strong>${escapeHtml(n.title)}</strong>
          <span class="notice-level ${n.tone}">${escapeHtml(n.level)}</span>
        </div>
        <p>${escapeHtml(n.body)}</p>
      </div>`
    )
    .join("");
}

function setMeter(id, value, max, color) {
  const el = $(id);
  if (!el) return;
  const pct = value != null && Number.isFinite(value) ? Math.min(100, Math.max(4, (value / max) * 100)) : 0;
  el.style.width = `${pct.toFixed(1)}%`;
  if (color) el.style.background = color;
}

function renderAir() {
  const arc = $("aqiArc");
  const cur = state.air?.current;
  if (!cur) {
    const empty = aqiMeta(null);
    $("aqi").textContent = "—";
    $("airStatus").textContent = empty.status;
    $("airGlyph").textContent = empty.glyph;
    $("airGlyph").style.color = empty.color;
    $("airAdvice").textContent = empty.advice;
    $("glanceAqi").textContent = "Unavailable";
    $("glanceAqiNote").textContent = "Air-quality service offline";
    arc.setAttribute("stroke-dasharray", "0 364.4");
    ["pm25", "pm10", "ozone", "no2"].forEach((k) => {
      $(k).textContent = "—";
      setMeter(`${k}Bar`, 0, 100, empty.color);
    });
    $("aqiRangeMeta").textContent = "";
    $("aqiSparkWrap").innerHTML = '<p class="section-sub">24-hour trend is unavailable right now.</p>';
    return;
  }

  const aqi = cur.us_aqi != null ? Math.round(cur.us_aqi) : null;
  const meta = aqiMeta(aqi);

  $("aqi").textContent = aqi ?? "—";
  $("airStatus").textContent = meta.status;
  $("airGlyph").textContent = meta.glyph;
  $("airGlyph").style.color = meta.color;
  $("airAdvice").textContent = meta.advice;
  $("glanceAqi").textContent = aqi != null ? `${aqi} · ${meta.status}` : "Unavailable";
  $("glanceAqiNote").textContent = "US AQI · View breakdown";

  const maxArc = 273.3;
  const filled = aqi != null ? Math.min(1, Math.max(0.03, aqi / 200)) * maxArc : 0;
  arc.setAttribute("stroke", meta.color);
  arc.setAttribute("stroke-dasharray", `${filled.toFixed(1)} 364.4`);

  $("pm25").textContent = cur.pm2_5 != null ? cur.pm2_5.toFixed(1) : "—";
  $("pm10").textContent = cur.pm10 != null ? cur.pm10.toFixed(1) : "—";
  $("ozone").textContent = cur.ozone != null ? cur.ozone.toFixed(1) : "—";
  $("no2").textContent = cur.nitrogen_dioxide != null ? cur.nitrogen_dioxide.toFixed(1) : "—";

  setMeter("pm25Bar", cur.pm2_5, 75, meta.color);
  setMeter("pm10Bar", cur.pm10, 150, meta.color);
  setMeter("ozoneBar", cur.ozone, 180, meta.color);
  setMeter("no2Bar", cur.nitrogen_dioxide, 100, meta.color);

  const series = (state.air.hourly?.us_aqi || []).slice(0, 24);
  const times = (state.air.hourly?.time || []).slice(0, 24);
  const valid = series.filter((v) => v != null && Number.isFinite(v));
  if (valid.length < 2) {
    $("aqiRangeMeta").textContent = "";
    $("aqiSparkWrap").innerHTML = '<p class="section-sub">Hourly AQI breakdown unavailable.</p>';
    return;
  }

  const min = Math.round(Math.min(...valid));
  const max = Math.round(Math.max(...valid));
  const span = Math.max(10, max - min + 6);
  $("aqiRangeMeta").textContent = `Min ${min} · Max ${max} US AQI`;

  const sparkWrap = $("aqiSparkWrap");
  const w = Math.max(280, Math.round(sparkWrap.clientWidth || 960));
  const h = 76;
  const padX = 10;
  const padTop = 10;
  const padBottom = 22;
  const plotW = w - padX * 2;
  const plotH = h - padTop - padBottom;

  const pts = series.map((val, i) => {
    const safe = val != null && Number.isFinite(val) ? val : valid[0];
    return {
      x: padX + (i / (series.length - 1)) * plotW,
      y: padTop + plotH - ((safe - (min - 3)) / span) * plotH,
    };
  });

  const lineD = buildSmoothPath(pts);
  const areaD = `${lineD} L ${pts[pts.length - 1].x.toFixed(1)} ${(padTop + plotH).toFixed(1)} L ${pts[0].x.toFixed(1)} ${(padTop + plotH).toFixed(1)} Z`;
  const labels = [0, 6, 12, 18, series.length - 1]
    .filter((idx) => times[idx])
    .map((idx) => {
      const anchor = idx === 0 ? "start" : idx === series.length - 1 ? "end" : "middle";
      const text = idx === 0 ? "Now" : formatHour(times[idx]);
      return `<text x="${pts[idx].x.toFixed(1)}" y="${h - 4}" text-anchor="${anchor}" fill="#849bb0" font-size="11" font-family="DM Sans, sans-serif">${escapeHtml(text)}</text>`;
    })
    .join("");

  sparkWrap.innerHTML = `<svg class="aqi-spark-svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="Next 24 hours US Air Quality Index trend">
    <defs>
      <linearGradient id="aqiGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${meta.color}" stop-opacity="0.22"/>
        <stop offset="100%" stop-color="${meta.color}" stop-opacity="0"/>
      </linearGradient>
    </defs>
    <path d="${areaD}" fill="url(#aqiGrad)"/>
    <path d="${lineD}" fill="none" stroke="${meta.color}" stroke-width="2" stroke-linecap="round"/>
    ${labels}
  </svg>`;
}

function renderAllWeather() {
  if (!state.weather) return;
  renderHero();
  renderHourly();
  renderDaily();
  renderCharts();
  renderInsightsAndNotices();
}

async function loadPlace(place, { force = false, scrollToTop = false } = {}) {
  const coords = locations[place];
  if (!coords) return;

  state.currentPlace = place;
  state.expandedDays.clear();
  try {
    window.localStorage.setItem(STORAGE_KEYS.lastPlace, place);
  } catch {
    // Ignore storage failure.
  }
  persistCustomPlaces();
  updatePlaceHeader(place);
  updateMapSelection();
  renderCompareGrid();

  if (scrollToTop) {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const cacheKey = `${coords.lat.toFixed(4)},${coords.lon.toFixed(4)}`;
  const cached = state.weatherCache.get(cacheKey);
  if (!force && cached && Date.now() - cached.at < WEATHER_TTL_MS) {
    state.weather = cached.weather;
    state.air = cached.air;
    setError(null);
    renderAllWeather();
    renderAir();
    $("updated").textContent = `Last updated ${formatColomboNow(new Date(cached.at))} (SLT)`;
    return;
  }

  if (state.activeController) {
    state.activeController.abort();
  }
  const controller = new AbortController();
  state.activeController = controller;

  setRefreshing(true);
  setError(null);
  if (!state.weather) {
    renderLoadingSkeletons();
  }

  try {
    const [weatherRes, airRes] = await Promise.allSettled([
      fetchJson(forecastUrl(coords.lat, coords.lon), controller.signal),
      fetchJson(airQualityUrl(coords.lat, coords.lon), controller.signal),
    ]);

    if (controller.signal.aborted) return;

    if (weatherRes.status !== "fulfilled" || !weatherRes.value?.current || !weatherRes.value?.daily) {
      throw new Error("Forecast request failed");
    }

    const weatherData = weatherRes.value;
    const airData = airRes.status === "fulfilled" ? airRes.value : null;
    const now = Date.now();

    state.weather = weatherData;
    state.air = airData;
    state.weatherCache.set(cacheKey, { at: now, weather: weatherData, air: airData });

    // Also update shared snapshot cache so map markers, popups, favourites & city grid stay synced.
    const currentHourIdx = getCurrentHourIndex(weatherData.hourly, weatherData.current.time);
    const hourlyRainProb = weatherData.hourly?.precipitation_probability?.[currentHourIdx];
    state.compareCache.set(place, {
      at: now,
      observedAt: weatherData.current.time || null,
      temp: weatherData.current.temperature_2m,
      feelsLike: weatherData.current.apparent_temperature,
      humidity: weatherData.current.relative_humidity_2m,
      windSpeed: weatherData.current.wind_speed_10m,
      windDir: weatherData.current.wind_direction_10m,
      code: weatherData.current.weather_code,
      isDay: weatherData.current.is_day ?? 1,
      rainProb: hourlyRainProb != null && Number.isFinite(hourlyRainProb) ? Math.round(hourlyRainProb) : null,
      hi: weatherData.daily.temperature_2m_max?.[0],
      lo: weatherData.daily.temperature_2m_min?.[0],
      rain: weatherData.daily.precipitation_probability_max?.[0] ?? null,
    });

    renderAllWeather();
    renderAir();
    renderFavoritesStrip();
    renderCompareGrid();
    refreshMapVisuals();
    $("updated").textContent = `Last updated ${formatColomboNow(new Date(now))} (SLT)`;
  } catch (err) {
    if (err && err.name === "AbortError") return;
    setError(`Could not retrieve weather data for ${place}. Please check your connection and try again.`);
    if (!state.weather) {
      $("condition").textContent = "Data unavailable";
      $("heroSummary").textContent = "Live observations from Open-Meteo could not be reached.";
      $("hourly").innerHTML = '<p class="section-sub" style="padding:18px 0">Hourly forecast unavailable.</p>';
      $("daily").innerHTML = '<p class="section-sub" style="padding:18px 0">Extended forecast unavailable.</p>';
    }
    showToast("Could not retrieve weather data");
  } finally {
    if (state.activeController === controller) {
      state.activeController = null;
      setRefreshing(false);
    }
  }
}

async function fetchBatchSnapshots(names, { force = false } = {}) {
  const now = Date.now();
  const needed = Array.from(new Set(names)).filter((name) => {
    if (!locations[name]) return false;
    if (force) return true;
    const entry = state.compareCache.get(name);
    return !entry || entry.feelsLike === undefined || now - entry.at > COMPARE_TTL_MS;
  });

  if (!needed.length) return true;

  const lats = needed.map((n) => locations[n].lat).join(",");
  const lons = needed.map((n) => locations[n].lon).join(",");
  const params = new URLSearchParams({
    latitude: lats,
    longitude: lons,
    timezone: "Asia/Colombo",
    forecast_days: "1",
    current: [
      "temperature_2m",
      "apparent_temperature",
      "relative_humidity_2m",
      "weather_code",
      "wind_speed_10m",
      "wind_direction_10m",
      "is_day",
    ].join(","),
    hourly: "precipitation_probability",
    daily: "temperature_2m_max,temperature_2m_min,precipitation_probability_max",
  });

  try {
    const raw = await fetchJson(`https://api.open-meteo.com/v1/forecast?${params.toString()}`);
    const list = Array.isArray(raw) ? raw : [raw];
    const stamp = Date.now();
    let populated = 0;
    needed.forEach((name, i) => {
      const item = list[i];
      if (item?.current) {
        const hourIdx = getCurrentHourIndex(item.hourly, item.current.time);
        const hourlyProb = item.hourly?.precipitation_probability?.[hourIdx];
        state.compareCache.set(name, {
          at: stamp,
          observedAt: item.current.time || null,
          temp: item.current.temperature_2m,
          feelsLike: item.current.apparent_temperature,
          humidity: item.current.relative_humidity_2m,
          windSpeed: item.current.wind_speed_10m,
          windDir: item.current.wind_direction_10m,
          code: item.current.weather_code,
          isDay: item.current.is_day ?? 1,
          rainProb: hourlyProb != null && Number.isFinite(hourlyProb) ? Math.round(hourlyProb) : null,
          hi: item.daily?.temperature_2m_max?.[0],
          lo: item.daily?.temperature_2m_min?.[0],
          rain: item.daily?.precipitation_probability_max?.[0] ?? null,
        });
        populated += 1;
      }
    });
    return populated > 0;
  } catch {
    return false;
  }
}

function getFilteredCityNames() {
  if (state.cityFilter === "saved") {
    return [...state.favorites];
  }
  if (state.cityFilter === "all") {
    return POPULAR_CITIES;
  }
  return POPULAR_CITIES.filter((name) => locations[name]?.zone === state.cityFilter);
}

function renderCompareGrid() {
  const grid = $("compareGrid");
  const names = getFilteredCityNames();

  if (!names.length && state.cityFilter === "saved") {
    grid.innerHTML = `<div class="empty-state">
      <p>No saved locations yet. Select the star next to any city name at the top of the page to keep it pinned here for quick comparisons.</p>
      <button class="btn-subtle" type="button" data-save-current="true">Save ${escapeHtml(state.currentPlace)}</button>
    </div>`;
    return;
  }

  grid.innerHTML = names
    .map((name) => {
      const meta = locations[name];
      const snap = state.compareCache.get(name);
      const isCurrent = name === state.currentPlace;
      const regionText = meta ? `${meta.province} · ${meta.zoneLabel}` : "Sri Lanka";

      if (!snap) {
        return `<button class="city-card${isCurrent ? " is-current" : ""}" type="button" data-city="${escapeHtml(name)}">
          <div class="city-card-top">
            <div>
              <span class="city-card-name">${escapeHtml(name)}</span>
              <span class="city-card-region">${escapeHtml(regionText)}</span>
            </div>
          </div>
          <div class="city-card-mid">
            <span class="city-card-temp">--°</span>
            <span class="city-card-cond">Snapshot unavailable</span>
          </div>
          <div class="city-card-foot">Select to load full forecast</div>
        </button>`;
      }

      const info = weatherInfo(snap.code);
      return `<button class="city-card${isCurrent ? " is-current" : ""}" type="button" data-city="${escapeHtml(name)}">
        <div class="city-card-top">
          <div>
            <span class="city-card-name">${escapeHtml(name)}</span>
            <span class="city-card-region">${escapeHtml(regionText)}</span>
          </div>
          <span class="city-card-icon">${weatherIconSvg(info.kind, snap.isDay)}</span>
        </div>
        <div class="city-card-mid">
          <span class="city-card-temp">${escapeHtml(formatTemp(snap.temp))}</span>
          <span class="city-card-cond">${escapeHtml(info.label)}</span>
        </div>
        <div class="city-card-foot">H ${escapeHtml(formatTemp(snap.hi))} · L ${escapeHtml(formatTemp(snap.lo))} · ${snap.rain != null ? `${Math.round(snap.rain)}% rain` : "Rain —"}</div>
      </button>`;
    })
    .join("");
}

async function loadCompareSnapshots({ force = false } = {}) {
  const uniqueNames = Array.from(new Set([...MAP_CITIES, ...POPULAR_CITIES, ...state.favorites, state.currentPlace]));
  if (force || state.compareCache.size === 0) {
    $("compareGrid").innerHTML = Array.from({ length: 6 }, () => '<div class="skeleton-card"></div>').join("");
  }
  await loadIslandWeatherLayer({ force, extraNames: uniqueNames });
}

function getAllMapCityNames() {
  const set = new Set(MAP_CITIES);
  if (locations[state.currentPlace]) set.add(state.currentPlace);
  return Array.from(set);
}

function getIslandInitialZoom(container) {
  const h = container ? container.clientHeight : 540;
  const w = container ? container.clientWidth : 900;
  if (w < 460 || h < 420) return 6.75;
  return 7.25;
}

function supportsWebGL() {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
      (canvas.getContext("webgl2") || canvas.getContext("webgl") || canvas.getContext("experimental-webgl"))
    );
  } catch {
    return false;
  }
}

function tempTone(celsius) {
  if (celsius == null || !Number.isFinite(celsius)) return null;
  if (celsius <= 18) return "#38bdf8";
  if (celsius <= 24) return "#4fd1a5";
  if (celsius <= 28) return "#a9d879";
  if (celsius <= 31) return "#eab96b";
  return "#eb855b";
}

function rainTone(prob) {
  if (prob == null || !Number.isFinite(prob)) return null;
  if (prob < 20) return "#7c94a8";
  if (prob < 45) return "#7dd3fc";
  if (prob < 70) return "#38bdf8";
  return "#0ea5e9";
}

function windTone(kmh) {
  if (kmh == null || !Number.isFinite(kmh)) return null;
  if (kmh < 12) return "#7c94a8";
  if (kmh < 22) return "#4fd1a5";
  if (kmh < 32) return "#eab96b";
  return "#eb855b";
}

function windArrowMiniSvg(deg) {
  const rot = Number.isFinite(deg) ? Math.round(deg) : 0;
  return `<span class="iw-marker-arrow" style="transform:rotate(${rot}deg)" aria-hidden="true"><svg viewBox="0 0 16 16" fill="none" width="13" height="13"><path d="M8 2.2 11.4 12.6 8 10.4 4.6 12.6 8 2.2Z" fill="currentColor"/></svg></span>`;
}

function buildMarkerHtml(name) {
  const snap = state.compareCache.get(name);
  const isSelected = name === state.currentPlace;
  const mode = state.mapMode;
  let inner = `<span class="iw-marker-label-only">•</span>`;
  let tone = "rgba(92, 204, 246, 0.5)";
  let tinted = false;

  if (snap) {
    const info = weatherInfo(snap.code);
    if (mode === "temp") {
      const cTone = tempTone(snap.temp);
      if (cTone) {
        tone = cTone;
        tinted = true;
      }
      inner = `<span class="iw-marker-ico">${weatherIconSvg(info.kind, snap.isDay)}</span><span>${escapeHtml(formatTemp(snap.temp))}</span>`;
    } else if (mode === "rain") {
      const rTone = rainTone(snap.rainProb);
      if (rTone) {
        tone = rTone;
        tinted = snap.rainProb >= 20;
      }
      const label = snap.rainProb != null ? `${snap.rainProb}%` : "—";
      inner = `${dropletIconSvg()}<span>${escapeHtml(label)}</span>`;
    } else if (mode === "wind") {
      const wTone = windTone(snap.windSpeed);
      if (wTone) {
        tone = wTone;
        tinted = snap.windSpeed >= 12;
      }
      const val = snap.windSpeed != null ? Math.round(snap.windSpeed) : "—";
      inner = `${windArrowMiniSvg(snap.windDir)}<span>${escapeHtml(val)}</span><span class="iw-marker-unit">km/h</span>`;
    } else {
      inner = `<span class="iw-marker-ico">${weatherIconSvg(info.kind, snap.isDay)}</span><span>${escapeHtml(formatTemp(snap.temp))}</span>`;
    }
  } else {
    inner = `<span>${escapeHtml(name.slice(0, 3))}</span>`;
  }

  return `<div class="iw-marker${isSelected ? " is-selected" : ""}" style="--marker-tone:${tone}">
    <span class="iw-marker-body${tinted ? " is-tinted" : ""}">${inner}</span>
    <span class="iw-marker-label">${escapeHtml(name)}</span>
  </div>`;
}

function buildMarkerIcon(name) {
  return window.L.divIcon({
    className: "iw-marker-wrap",
    html: buildMarkerHtml(name),
    iconSize: [0, 0],
    iconAnchor: [0, 0],
    tooltipAnchor: [0, -16],
    popupAnchor: [0, -16],
  });
}

function markerTooltipText(name) {
  const snap = state.compareCache.get(name);
  if (!snap) return `${name} · Select for details`;
  const info = weatherInfo(snap.code);
  const parts = [name, formatTemp(snap.temp), info.label];
  if (snap.rainProb != null) parts.push(`Rain ${snap.rainProb}%`);
  if (snap.windSpeed != null) parts.push(`Wind ${Math.round(snap.windSpeed)} km/h`);
  return parts.join(" · ");
}

function buildMapPopupHtml(name) {
  const meta = locations[name];
  const snap = state.compareCache.get(name);
  const region = meta
    ? meta.province === "Sri Lanka"
      ? meta.zoneLabel
      : `${meta.province} Province`
    : "Sri Lanka";

  if (!snap) {
    const isLoading = Boolean(state.mapInFlight || state.mapLoadingCity === name);
    const bodyText = isLoading
      ? "Loading modelled current weather and hourly rain probability from Open-Meteo…"
      : "Weather details could not be loaded for this location right now.";
    const actionBtn = isLoading
      ? `<button class="iw-pop-cta" type="button" data-map-load-city="${escapeHtml(name)}">View full forecast</button>`
      : `<button class="iw-pop-cta" type="button" data-map-retry="${escapeHtml(name)}">Retry weather data</button>`;
    return `<div class="iw-pop">
      <div class="iw-pop-head">
        <div class="iw-pop-title">${escapeHtml(name)}</div>
        <div class="iw-pop-sub">${escapeHtml(region)}</div>
      </div>
      <p class="iw-pop-empty">${escapeHtml(bodyText)}</p>
      ${actionBtn}
    </div>`;
  }

  const info = weatherInfo(snap.code);
  const timeStamp = snap.observedAt ? `Modelled · ${formatClock(snap.observedAt)} SLT` : "Modelled forecast";
  const feels = snap.feelsLike != null ? formatTemp(snap.feelsLike) : "—";
  const humidity = snap.humidity != null ? `${Math.round(snap.humidity)}%` : "—";
  const wind =
    snap.windSpeed != null
      ? `${Math.round(snap.windSpeed)} km/h ${windCardinal(snap.windDir)}`
      : "—";
  const rain = snap.rainProb != null ? `${snap.rainProb}%` : "Unavailable";

  return `<div class="iw-pop">
    <div class="iw-pop-head">
      <div class="iw-pop-title">${escapeHtml(name)}</div>
      <div class="iw-pop-sub">${escapeHtml(region)} · ${escapeHtml(timeStamp)}</div>
    </div>
    <div class="iw-pop-main">
      <div class="iw-pop-temp">${escapeHtml(formatTemp(snap.temp))}</div>
      <div class="iw-pop-cond-wrap">
        <span class="iw-pop-ico">${weatherIconSvg(info.kind, snap.isDay)}</span>
        <span class="iw-pop-cond">${escapeHtml(info.label)}</span>
      </div>
    </div>
    <div class="iw-pop-grid">
      <div class="iw-pop-stat"><span>Feels like</span><strong>${escapeHtml(feels)}</strong></div>
      <div class="iw-pop-stat"><span>Humidity</span><strong>${escapeHtml(humidity)}</strong></div>
      <div class="iw-pop-stat"><span>Wind speed</span><strong>${escapeHtml(wind)}</strong></div>
      <div class="iw-pop-stat"><span>Rain probability</span><strong>${escapeHtml(rain)}</strong></div>
    </div>
    <button class="iw-pop-cta" type="button" data-map-load-city="${escapeHtml(name)}">View full forecast</button>
  </div>`;
}

function getOverlaySpec(snap) {
  if (!snap || state.mapMode === "standard") return null;
  if (state.mapMode === "temp" && snap.temp != null) {
    const color = tempTone(snap.temp);
    return color ? { color, radius: 29000, fillOpacity: 0.2 } : null;
  }
  if (state.mapMode === "rain" && snap.rainProb != null) {
    const color = rainTone(snap.rainProb);
    if (!color || snap.rainProb < 15) return null;
    const radius = 18000 + Math.round((snap.rainProb / 100) * 20000);
    const fillOpacity = 0.14 + (snap.rainProb / 100) * 0.22;
    return { color, radius, fillOpacity };
  }
  if (state.mapMode === "wind" && snap.windSpeed != null) {
    const color = windTone(snap.windSpeed);
    if (!color) return null;
    const clamped = Math.min(45, Math.max(5, snap.windSpeed));
    const radius = 16000 + Math.round((clamped / 45) * 19000);
    return { color, radius, fillOpacity: 0.16 };
  }
  return null;
}

function renderMapLegend() {
  const legend = $("mapLegend");
  if (!legend) return;
  const count = state.mapMarkers.size || MAP_CITIES.length;

  if (state.mapMode === "temp") {
    const t18 = formatTemp(18);
    const t24 = formatTemp(24);
    const t28 = formatTemp(28);
    const t31 = formatTemp(31);
    const t32 = formatTemp(32);
    legend.innerHTML = [
      `<span class="legend-item"><i class="marker-dot" style="background:#38bdf8"></i>≤ ${escapeHtml(t18)}</span>`,
      `<span class="legend-item"><i class="marker-dot" style="background:#4fd1a5"></i>– ${escapeHtml(t24)}</span>`,
      `<span class="legend-item"><i class="marker-dot" style="background:#a9d879"></i>– ${escapeHtml(t28)}</span>`,
      `<span class="legend-item"><i class="marker-dot" style="background:#eab96b"></i>– ${escapeHtml(t31)}</span>`,
      `<span class="legend-item"><i class="marker-dot" style="background:#eb855b"></i>≥ ${escapeHtml(t32)}</span>`,
    ].join("");
    return;
  }

  if (state.mapMode === "rain") {
    legend.innerHTML = [
      '<span class="legend-item"><i class="marker-dot" style="background:#7c94a8"></i>0–19%</span>',
      '<span class="legend-item"><i class="marker-dot" style="background:#7dd3fc"></i>20–44%</span>',
      '<span class="legend-item"><i class="marker-dot" style="background:#38bdf8"></i>45–69%</span>',
      '<span class="legend-item"><i class="marker-dot" style="background:#0ea5e9"></i>70%+ hourly forecast</span>',
    ].join("");
    return;
  }

  if (state.mapMode === "wind") {
    legend.innerHTML = [
      '<span class="legend-item"><i class="marker-dot" style="background:#7c94a8"></i>&lt; 12 km/h</span>',
      '<span class="legend-item"><i class="marker-dot" style="background:#4fd1a5"></i>12–21 km/h</span>',
      '<span class="legend-item"><i class="marker-dot" style="background:#eab96b"></i>22–31 km/h</span>',
      '<span class="legend-item"><i class="marker-dot" style="background:#eb855b"></i>32+ km/h</span>',
    ].join("");
    return;
  }

  legend.innerHTML = `
    <span class="legend-item"><i class="marker-dot marker-selected" aria-hidden="true"></i>Selected city</span>
    <span class="legend-item"><i class="marker-dot marker-default" aria-hidden="true"></i>Weather markers (${count})</span>
  `;
}

function setMapLoading(active) {
  const el = $("mapLoading");
  if (el) el.hidden = !active;
}

function setMapNotice(message, { showRetry = false } = {}) {
  const bar = $("mapNotice");
  if (!bar) return;
  if (!message) {
    bar.hidden = true;
    return;
  }
  $("mapNoticeText").textContent = message;
  $("mapRetryBtn").hidden = !showRetry;
  bar.hidden = false;
}

function syncMarkerAndOverlay(name) {
  if (!state.map || !window.L || !locations[name]) return;
  const { lat, lon } = locations[name];
  const isSelected = name === state.currentPlace;
  const snap = state.compareCache.get(name);
  let marker = state.mapMarkers.get(name);

  if (!marker) {
    marker = window.L.marker([lat, lon], {
      icon: buildMarkerIcon(name),
      zIndexOffset: isSelected ? 600 : 100,
      keyboard: true,
      title: name,
      alt: `${name} weather marker`,
    }).addTo(state.map);

    marker.bindTooltip(markerTooltipText(name), {
      className: "iw-map-tooltip",
      direction: "top",
      sticky: false,
    });

    marker.bindPopup(() => buildMapPopupHtml(name), {
      className: "iw-weather-popup",
      maxWidth: 280,
      minWidth: 256,
      autoPanPadding: [24, 24],
    });

    marker.on("popupopen", () => {
      state.mapOpenCity = name;
      marker.setPopupContent(buildMapPopupHtml(name));
      bindMapPopupActions(marker);
    });

    marker.on("popupclose", () => {
      if (state.mapOpenCity === name) state.mapOpenCity = null;
    });

    state.mapMarkers.set(name, marker);
  } else {
    marker.setIcon(buildMarkerIcon(name));
    marker.setZIndexOffset(isSelected ? 600 : 100);
    marker.setTooltipContent(markerTooltipText(name));
    if (marker.isPopupOpen()) {
      marker.setPopupContent(buildMapPopupHtml(name));
      bindMapPopupActions(marker);
    }
  }

  const existingOverlay = state.mapOverlays.get(name);
  const spec = getOverlaySpec(snap);
  if (!spec) {
    if (existingOverlay) {
      state.map.removeLayer(existingOverlay);
      state.mapOverlays.delete(name);
    }
    return;
  }

  if (!existingOverlay) {
    const circle = window.L.circle([lat, lon], {
      pane: "weatherOverlays",
      radius: spec.radius,
      color: spec.color,
      weight: 1,
      opacity: 0.42,
      fillColor: spec.color,
      fillOpacity: spec.fillOpacity,
      interactive: false,
    }).addTo(state.map);
    state.mapOverlays.set(name, circle);
  } else {
    existingOverlay.setRadius(spec.radius);
    existingOverlay.setStyle({
      color: spec.color,
      fillColor: spec.color,
      fillOpacity: spec.fillOpacity,
    });
  }
}

function bindMapPopupActions(marker) {
  const popupEl = marker?.getPopup()?.getElement();
  if (!popupEl) return;
  const loadBtn = popupEl.querySelector("[data-map-load-city]");
  if (loadBtn) {
    loadBtn.onclick = (e) => {
      e.preventDefault();
      e.stopPropagation();
      const city = loadBtn.dataset.mapLoadCity;
      state.map?.closePopup();
      loadPlace(city, { scrollToTop: true });
    };
  }
  const retryBtn = popupEl.querySelector("[data-map-retry]");
  if (retryBtn) {
    retryBtn.onclick = (e) => {
      e.preventDefault();
      e.stopPropagation();
      const city = retryBtn.dataset.mapRetry;
      loadIslandWeatherLayer({ force: true, extraNames: city ? [city] : [] });
    };
  }
}

function addOrUpdateMarker(name) {
  syncMarkerAndOverlay(name);
}

function refreshMapVisuals() {
  if (state.map) {
    getAllMapCityNames().forEach(syncMarkerAndOverlay);
    // Also refresh any extra searched/geolocated marker already pinned on the map.
    state.mapMarkers.forEach((_marker, name) => syncMarkerAndOverlay(name));
  }
  renderMapLegend();
}

function applyOsmBasemapFallback(container, glLayer, reason) {
  if (state.osmFallbackApplied || !state.map) return;
  state.osmFallbackApplied = true;
  state.mapBasemapMode = "osm";
  if (glLayer) {
    try {
      state.map.removeLayer(glLayer);
    } catch {
      // Ignore removal error if GL layer failed mid-init.
    }
  }
  container.classList.remove("is-openfreemap");
  container.classList.add("is-osm-fallback");
  window.L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 18,
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a> contributors',
  }).addTo(state.map);
  if (reason && !state.mapDataError) {
    setMapNotice(reason, { showRetry: false });
  }
}

function initMap() {
  if (state.map) return;
  const container = $("weatherMap");
  if (!container || !window.L) {
    setMapNotice("Interactive map library could not load. Check your connection and reload the page.", {
      showRetry: false,
    });
    return;
  }

  const startZoom = getIslandInitialZoom(container);
  state.map = window.L.map(container, {
    center: ISLAND_CENTER,
    zoom: startZoom,
    minZoom: 6,
    maxZoom: 15,
    zoomSnap: 0.25,
    zoomDelta: 0.5,
    scrollWheelZoom: false,
    zoomControl: true,
    maxBounds: [
      [3.8, 76.2],
      [12.4, 85.4],
    ],
    maxBoundsViscosity: 0.45,
  });

  state.map.attributionControl.setPrefix(false);
  state.map.attributionControl.addAttribution(
    'Weather: <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">Open-Meteo</a>'
  );

  const overlayPane = state.map.createPane("weatherOverlays");
  overlayPane.style.zIndex = "350";
  overlayPane.style.pointerEvents = "none";

  const canUseVector =
    typeof window.L.maplibreGL === "function" &&
    typeof window.maplibregl !== "undefined" &&
    supportsWebGL();

  if (canUseVector) {
    let styleLoaded = false;
    let glLayer = null;
    try {
      container.classList.add("is-openfreemap");
      state.mapBasemapMode = "openfreemap";
      glLayer = window.L.maplibreGL({
        style: OPENFREEMAP_STYLE_URL,
        interactive: false,
        attributionControl: false,
        attribution:
          '<a href="https://openfreemap.org/" target="_blank" rel="noreferrer">OpenFreeMap</a> &copy; <a href="https://openmaptiles.org/" target="_blank" rel="noreferrer">OpenMapTiles</a> &copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a>',
      }).addTo(state.map);

      const glMap = glLayer.getMaplibreMap();
      if (glMap) {
        glMap.on("load", () => {
          styleLoaded = true;
        });
        glMap.on("error", () => {
          if (!styleLoaded) {
            applyOsmBasemapFallback(
              container,
              glLayer,
              "OpenFreeMap vector tiles could not load — using OpenStreetMap basemap."
            );
          }
        });
        window.setTimeout(() => {
          if (!styleLoaded && !state.osmFallbackApplied) {
            applyOsmBasemapFallback(
              container,
              glLayer,
              "OpenFreeMap timed out — using OpenStreetMap basemap."
            );
          }
        }, 9000);
      }
    } catch {
      applyOsmBasemapFallback(
        container,
        glLayer,
        "WebGL vector basemap unavailable — using OpenStreetMap basemap."
      );
    }
  } else {
    applyOsmBasemapFallback(
      container,
      null,
      "Using OpenStreetMap basemap (WebGL not available in this browser)."
    );
  }

  const syncZoomClass = () => {
    container.classList.toggle("is-zoomed-in", state.map.getZoom() >= 8.75);
  };
  state.map.on("zoomend", syncZoomClass);
  syncZoomClass();

  getAllMapCityNames().forEach(syncMarkerAndOverlay);
  renderMapLegend();
  loadIslandWeatherLayer();
}

function updateMapSelection(animate = true) {
  if (!state.map) return;
  syncMarkerAndOverlay(state.currentPlace);
  refreshMapVisuals();
  const coords = locations[state.currentPlace];
  if (coords && animate) {
    state.map.setView([coords.lat, coords.lon], Math.max(state.map.getZoom(), 8.5), { animate: true });
  }
}

async function loadIslandWeatherLayer({ force = false, extraNames = [] } = {}) {
  const names = Array.from(
    new Set([...MAP_CITIES, ...POPULAR_CITIES, ...state.favorites, state.currentPlace, ...extraNames])
  );

  if (state.mapInFlight && !force) {
    return state.mapInFlight;
  }

  setMapLoading(true);
  const task = (async () => {
    const ok = await fetchBatchSnapshots(names, { force });
    state.mapDataLoaded = state.mapDataLoaded || ok;
    state.mapDataError = !ok;
    if (!ok) {
      setMapNotice("Could not retrieve island-wide weather from Open-Meteo.", { showRetry: true });
    } else if (!state.osmFallbackApplied) {
      setMapNotice(null);
    }
    refreshMapVisuals();
    renderCompareGrid();
    renderFavoritesStrip();
    return ok;
  })();

  state.mapInFlight = task;
  try {
    return await task;
  } finally {
    if (state.mapInFlight === task) {
      state.mapInFlight = null;
      setMapLoading(false);
    }
  }
}

async function handleMapSearch(rawQuery) {
  const q = rawQuery.trim();
  if (!q) {
    showToast("Enter a Sri Lankan city or town to locate");
    return;
  }

  initMap();
  const btn = $("mapSearchBtn");
  btn.disabled = true;
  btn.textContent = "…";

  try {
    let targetName =
      Object.keys(locations).find((n) => n.toLowerCase() === q.toLowerCase()) ||
      Object.keys(locations).find((n) => n.toLowerCase().includes(q.toLowerCase()));

    if (!targetName) {
      const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=8&language=en&format=json`;
      const res = await fetchJson(url);
      const hit = res.results?.find((entry) => entry.country_code === "LK");
      if (!hit) {
        showToast(`No Sri Lankan place found for “${q}”`);
        return;
      }
      targetName = hit.name;
      if (!locations[targetName]) {
        locations[targetName] = {
          lat: hit.latitude,
          lon: hit.longitude,
          province: hit.admin1 || "Sri Lanka",
          zone: "coastal",
          zoneLabel: hit.admin2 || "Sri Lanka",
          custom: true,
        };
      }
    }

    const needsFetch =
      !state.compareCache.has(targetName) || state.compareCache.get(targetName).feelsLike === undefined;
    if (needsFetch) {
      state.mapLoadingCity = targetName;
    }

    syncMarkerAndOverlay(targetName);
    const coords = locations[targetName];
    state.map.setView([coords.lat, coords.lon], 10, { animate: true });
    const marker = state.mapMarkers.get(targetName);
    if (marker) marker.openPopup();

    if (needsFetch) {
      setMapLoading(true);
      await fetchBatchSnapshots([targetName]);
      state.mapLoadingCity = null;
      setMapLoading(false);
      syncMarkerAndOverlay(targetName);
    }
    renderMapLegend();
  } catch {
    showToast("Map location search is temporarily unavailable");
  } finally {
    btn.disabled = false;
    btn.textContent = "Locate";
  }
}

function setMapMode(mode) {
  if (!["standard", "temp", "rain", "wind"].includes(mode)) return;
  state.mapMode = mode;
  document.querySelectorAll("[data-map-mode]").forEach((btn) => {
    const active = btn.dataset.mapMode === mode;
    btn.classList.toggle("is-active", active);
    btn.setAttribute("aria-pressed", String(active));
  });
  initMap();
  refreshMapVisuals();
}

function setupLazyObservers() {
  const mapEl = $("map");
  if ("IntersectionObserver" in window && mapEl) {
    const mapObserver = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          initMap();
          window.setTimeout(() => state.map?.invalidateSize(), 140);
          mapObserver.disconnect();
        }
      },
      { rootMargin: "300px" }
    );
    mapObserver.observe(mapEl);
  } else {
    initMap();
  }

  const citiesEl = $("cities");
  if ("IntersectionObserver" in window && citiesEl) {
    const cityObserver = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          loadCompareSnapshots();
          cityObserver.disconnect();
        }
      },
      { rootMargin: "320px" }
    );
    cityObserver.observe(citiesEl);
  } else {
    loadCompareSnapshots();
  }
}

function openSearchDropdown(query) {
  const dropdown = $("searchDropdown");
  const input = $("placeSearch");
  const trimmed = query.trim();
  const q = trimmed.toLowerCase();

  const matches = Object.keys(locations)
    .filter((name) => {
      if (!q) return POPULAR_CITIES.includes(name);
      const meta = locations[name];
      return name.toLowerCase().includes(q) || meta.province.toLowerCase().includes(q);
    })
    .slice(0, 8);

  state.searchResults = matches;
  state.searchHighlight = matches.length ? 0 : -1;

  const rows = matches
    .map((name, i) => {
      const meta = locations[name];
      const savedMark = state.favorites.includes(name) ? " · Saved" : "";
      const region = meta.province === "Sri Lanka" ? meta.zoneLabel : `${meta.province}${savedMark}`;
      return `<li class="search-option${i === state.searchHighlight ? " is-highlighted" : ""}" role="option" aria-selected="${i === state.searchHighlight}" data-option-name="${escapeHtml(name)}">
        <span class="search-option-name">${escapeHtml(name)}</span>
        <span class="search-option-meta">${escapeHtml(region)}</span>
      </li>`;
    })
    .join("");

  const geocodeHint =
    trimmed.length >= 2 && !matches.some((n) => n.toLowerCase() === q)
      ? `<li class="search-option-hint" role="option" data-geocode-query="${escapeHtml(trimmed)}">Search all Sri Lanka for “${escapeHtml(trimmed)}”</li>`
      : "";

  if (!rows && !geocodeHint) {
    closeSearchDropdown();
    return;
  }

  dropdown.innerHTML = rows + geocodeHint;
  dropdown.hidden = false;
  input.setAttribute("aria-expanded", "true");
}

function closeSearchDropdown() {
  const dropdown = $("searchDropdown");
  const input = $("placeSearch");
  dropdown.hidden = true;
  input.setAttribute("aria-expanded", "false");
  state.searchHighlight = -1;
}

function updateSearchHighlight() {
  const options = $("searchDropdown").querySelectorAll(".search-option");
  options.forEach((el, i) => {
    const active = i === state.searchHighlight;
    el.classList.toggle("is-highlighted", active);
    el.setAttribute("aria-selected", String(active));
    if (active) el.scrollIntoView({ block: "nearest" });
  });
}

async function performSearch(rawQuery) {
  const q = (rawQuery ?? $("placeSearch").value).trim();
  closeSearchDropdown();
  if (!q) {
    showToast("Enter a Sri Lankan city or town");
    $("placeSearch").focus();
    return;
  }

  const exact = Object.keys(locations).find((name) => name.toLowerCase() === q.toLowerCase());
  if (exact) {
    $("placeSearch").value = exact;
    $("searchClear").hidden = false;
    loadPlace(exact);
    return;
  }

  const submitBtn = $("searchBtn");
  submitBtn.disabled = true;
  submitBtn.textContent = "Searching…";
  try {
    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=8&language=en&format=json`;
    const result = await fetchJson(url);
    const hit = result.results?.find((entry) => entry.country_code === "LK");
    if (!hit) {
      showToast(`No Sri Lankan location found for “${q}”`);
      return;
    }
    const name = hit.name;
    if (!locations[name]) {
      locations[name] = {
        lat: hit.latitude,
        lon: hit.longitude,
        province: hit.admin1 || "Sri Lanka",
        zone: "coastal",
        zoneLabel: hit.admin2 || "Sri Lanka",
        custom: true,
      };
    }
    $("placeSearch").value = name;
    $("searchClear").hidden = false;
    addOrUpdateMarker(name);
    loadPlace(name);
  } catch {
    showToast("Place search is temporarily unavailable");
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = "Search";
  }
}

function haversineKm(lat1, lon1, lat2, lon2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const r = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 2 * r * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function findNearestKnownPlace(lat, lon) {
  let closest = null;
  let bestDist = Infinity;
  Object.entries(locations).forEach(([name, info]) => {
    if (info.custom) return;
    const d = haversineKm(lat, lon, info.lat, info.lon);
    if (d < bestDist) {
      bestDist = d;
      closest = name;
    }
  });
  return { name: closest, distanceKm: bestDist };
}

function handleUseLocation() {
  closeMobileNav();
  if (!navigator.geolocation) {
    showToast("Location access is not supported by this browser");
    return;
  }
  showToast("Locating your position…");
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      const { latitude, longitude } = pos.coords;
      const nearest = findNearestKnownPlace(latitude, longitude);
      if (nearest.name && nearest.distanceKm <= 12) {
        loadPlace(nearest.name, { scrollToTop: true });
        showToast(`Updated to ${nearest.name}`);
        return;
      }
      const label = nearest.name && nearest.distanceKm <= 40 ? `Near ${nearest.name}` : "Current location";
      locations[label] = {
        lat: latitude,
        lon: longitude,
        province: nearest.name && nearest.distanceKm <= 40 ? locations[nearest.name].province : "Sri Lanka",
        zone: "coastal",
        zoneLabel: "GPS coordinates",
        custom: true,
      };
      addOrUpdateMarker(label);
      loadPlace(label, { force: true, scrollToTop: true });
      showToast(`Updated to ${label}`);
    },
    (err) => {
      if (err && err.code === 1) {
        showToast("Location permission was denied");
      } else {
        showToast("Could not determine your location");
      }
    },
    { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 }
  );
}

function toggleFavorite(place = state.currentPlace) {
  if (!locations[place]) return;
  const exists = state.favorites.includes(place);
  state.favorites = exists
    ? state.favorites.filter((item) => item !== place)
    : [...state.favorites, place];
  writeStorage(STORAGE_KEYS.favorites, state.favorites);
  persistCustomPlaces();
  updatePlaceHeader(state.currentPlace);
  renderCompareGrid();
  showToast(exists ? `Removed ${place} from favourites` : `Saved ${place} to favourites`);
}

function setUnit(nextUnit) {
  if (nextUnit !== "C" && nextUnit !== "F") return;
  if (state.unit === nextUnit) return;
  state.unit = nextUnit;
  try {
    window.localStorage.setItem(STORAGE_KEYS.unit, nextUnit);
  } catch {
    // Ignore storage error.
  }
  syncUnitButtons();
  renderAllWeather();
  renderFavoritesStrip();
  renderCompareGrid();
  refreshMapVisuals();
}

async function handleShare() {
  const temp = $("tempNow").textContent;
  const condition = $("condition").textContent;
  const hi = $("hi").textContent;
  const lo = $("lo").textContent;
  const text = `Island Weather — ${state.currentPlace}: ${temp}°${state.unit}, ${condition}. ${hi}, ${lo}.`;
  try {
    if (navigator.share) {
      await navigator.share({ title: `Island Weather — ${state.currentPlace}`, text });
    } else if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      showToast("Forecast copied to clipboard");
    } else {
      showToast(text);
    }
  } catch (err) {
    if (err && err.name !== "AbortError") {
      showToast("Could not share forecast");
    }
  }
}

function closeMobileNav() {
  const nav = $("mobileNav");
  const toggle = $("menuToggle");
  if (!nav || !toggle) return;
  nav.hidden = true;
  toggle.setAttribute("aria-expanded", "false");
}

function setupScrollBehavior() {
  const header = $("siteHeader");
  const navLinks = Array.from(document.querySelectorAll(".nav-link[data-section]"));
  const sections = ["forecast", "map", "air-quality", "cities"]
    .map((id) => $(id))
    .filter(Boolean);

  const onScroll = () => {
    header.classList.toggle("is-scrolled", window.scrollY > 12);
    const marker = window.scrollY + 140;
    let activeId = "forecast";
    for (const sec of sections) {
      if (sec.offsetTop <= marker) activeId = sec.id;
    }
    navLinks.forEach((link) => {
      link.classList.toggle("is-active", link.dataset.section === activeId);
    });
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
}

function bindEvents() {
  const searchInput = $("placeSearch");
  const searchClear = $("searchClear");
  const searchDropdown = $("searchDropdown");

  searchInput.addEventListener("focus", () => openSearchDropdown(searchInput.value));
  searchInput.addEventListener("input", () => {
    searchClear.hidden = searchInput.value.length === 0;
    openSearchDropdown(searchInput.value);
  });

  searchInput.addEventListener("keydown", (e) => {
    const isOpen = !searchDropdown.hidden;
    if (e.key === "ArrowDown" && isOpen && state.searchResults.length) {
      e.preventDefault();
      state.searchHighlight = (state.searchHighlight + 1) % state.searchResults.length;
      updateSearchHighlight();
    } else if (e.key === "ArrowUp" && isOpen && state.searchResults.length) {
      e.preventDefault();
      state.searchHighlight =
        (state.searchHighlight - 1 + state.searchResults.length) % state.searchResults.length;
      updateSearchHighlight();
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (isOpen && state.searchHighlight >= 0 && state.searchResults[state.searchHighlight]) {
        performSearch(state.searchResults[state.searchHighlight]);
      } else {
        performSearch(searchInput.value);
      }
    } else if (e.key === "Escape") {
      closeSearchDropdown();
    }
  });

  searchDropdown.addEventListener("mousedown", (e) => {
    e.preventDefault();
  });

  searchDropdown.addEventListener("click", (e) => {
    const opt = e.target.closest("[data-option-name]");
    if (opt) {
      performSearch(opt.dataset.optionName);
      return;
    }
    const geo = e.target.closest("[data-geocode-query]");
    if (geo) {
      performSearch(geo.dataset.geocodeQuery);
    }
  });

  searchClear.addEventListener("click", () => {
    searchInput.value = "";
    searchClear.hidden = true;
    searchInput.focus();
    openSearchDropdown("");
  });

  document.addEventListener("click", (e) => {
    if (!$("searchBox").contains(e.target)) {
      closeSearchDropdown();
    }
  });

  $("searchBtn").addEventListener("click", () => performSearch(searchInput.value));
  $("favoriteBtn").addEventListener("click", () => toggleFavorite());

  $("favoritesList").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-place]");
    if (btn) loadPlace(btn.dataset.place);
  });

  $("unitC").addEventListener("click", () => setUnit("C"));
  $("unitF").addEventListener("click", () => setUnit("F"));

  $("refreshBtn").addEventListener("click", () => {
    loadPlace(state.currentPlace, { force: true });
    showToast("Refreshing forecast…");
  });
  $("retryBtn").addEventListener("click", () => loadPlace(state.currentPlace, { force: true }));

  $("shareBtn").addEventListener("click", handleShare);
  $("footerShareBtn").addEventListener("click", handleShare);

  $("locBtn").addEventListener("click", handleUseLocation);
  $("mobileLocBtn").addEventListener("click", handleUseLocation);
  $("footerLocBtn").addEventListener("click", handleUseLocation);

  $("menuToggle").addEventListener("click", () => {
    const nav = $("mobileNav");
    const nextOpen = nav.hidden;
    nav.hidden = !nextOpen;
    $("menuToggle").setAttribute("aria-expanded", String(nextOpen));
  });

  document.querySelectorAll(".mobile-nav-link[href], .nav-link[href]").forEach((link) => {
    link.addEventListener("click", () => {
      closeMobileNav();
      if (link.getAttribute("href") === "#map") {
        window.setTimeout(() => {
          initMap();
          state.map?.invalidateSize();
        }, 120);
      }
    });
  });

  document.querySelectorAll("[data-hourly-mode]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.hourlyMode = btn.dataset.hourlyMode;
      document.querySelectorAll("[data-hourly-mode]").forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-pressed", String(active));
      });
      renderHourly();
    });
  });

  const scrollHourly = (delta) => {
    $("hourly").scrollBy({ left: delta, behavior: "smooth" });
  };
  $("hourlyPrev").addEventListener("click", () => scrollHourly(-360));
  $("hourlyNext").addEventListener("click", () => scrollHourly(360));

  document.querySelectorAll("[data-range]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const days = Number(btn.dataset.range);
      if (days !== 7 && days !== 16) return;
      state.forecastDays = days;
      document.querySelectorAll("[data-range]").forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-pressed", String(active));
      });
      renderDaily();
      renderCharts();
    });
  });

  $("daily").addEventListener("click", (e) => {
    const trigger = e.target.closest("[data-day-index]");
    if (!trigger) return;
    const idx = Number(trigger.dataset.dayIndex);
    if (state.expandedDays.has(idx)) {
      state.expandedDays.delete(idx);
    } else {
      state.expandedDays.add(idx);
    }
    renderDaily();
  });

  document.querySelectorAll("[data-map-mode]").forEach((btn) => {
    btn.addEventListener("click", () => setMapMode(btn.dataset.mapMode));
  });

  $("mapSearchForm").addEventListener("submit", (e) => {
    e.preventDefault();
    handleMapSearch($("mapSearchInput").value);
  });

  $("mapRefreshBtn").addEventListener("click", () => {
    initMap();
    loadIslandWeatherLayer({ force: true });
    showToast("Refreshing map weather data…");
  });

  $("mapRetryBtn").addEventListener("click", () => {
    loadIslandWeatherLayer({ force: true });
  });

  $("mapCenterBtn").addEventListener("click", () => {
    initMap();
    const z = getIslandInitialZoom($("weatherMap"));
    state.map?.setView(ISLAND_CENTER, z, { animate: true });
  });

  $("mapFocusBtn").addEventListener("click", () => {
    initMap();
    const coords = locations[state.currentPlace];
    if (coords) {
      state.map?.setView([coords.lat, coords.lon], 10, { animate: true });
      const marker = state.mapMarkers.get(state.currentPlace);
      if (marker) marker.openPopup();
    }
  });


  document.querySelectorAll("[data-city-filter]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      state.cityFilter = btn.dataset.cityFilter;
      document.querySelectorAll("[data-city-filter]").forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-pressed", String(active));
      });
      if (state.cityFilter === "saved" && state.favorites.length) {
        await fetchBatchSnapshots(state.favorites);
      }
      renderCompareGrid();
    });
  });

  $("compareRefresh").addEventListener("click", () => {
    loadCompareSnapshots({ force: true });
    showToast("Refreshing island snapshot…");
  });

  $("compareGrid").addEventListener("click", (e) => {
    const saveBtn = e.target.closest("[data-save-current]");
    if (saveBtn) {
      toggleFavorite(state.currentPlace);
      return;
    }
    const card = e.target.closest("[data-city]");
    if (card) {
      loadPlace(card.dataset.city, { scrollToTop: true });
    }
  });

  let resizeTimer = null;
  window.addEventListener("resize", () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      state.map?.invalidateSize();
      if (state.weather) renderCharts();
      if (state.air) renderAir();
      if (state.rainActive) {
        setRainCanvas(false);
        setRainCanvas(true);
      }
    }, 180);
  });
}

function init() {
  hydratePreferences();
  syncUnitButtons();
  updatePlaceHeader(state.currentPlace);
  bindEvents();
  setupScrollBehavior();
  setupLazyObservers();
  loadPlace(state.currentPlace);

  window.setInterval(() => {
    $("localDate").textContent = formatColomboNow();
    if (state.weather?.daily) {
      renderSolarArc(
        state.weather.daily.sunrise?.[0],
        state.weather.daily.sunset?.[0],
        state.weather.daily.daylight_duration?.[0]
      );
    }
  }, 30000);
}

init();
