import React, { useState, useEffect, useRef, useCallback } from "react";


const API_KEY = "b51986efb858e536dc063b8f673acc83";

/* ---------------------------------------------------------
   Design tokens
   ink    #1B1B2F  deep night indigo — primary text
   paper  #FBF7EE  warm cloud white — base surface
   gold   #F5B942  sun accent
   coral  #E8623F  heat / high-temp accent
   slate  #55677A  secondary text, storm tone
   mist   #C9D6DF  cool accent — rain / snow / low-temp
--------------------------------------------------------- */

const FONT_IMPORT = `@import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,500;9..144,600&family=Inter:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500&display=swap');`;

/* ---------- map OpenWeatherMap condition ids -> our icon/color categories ---------- */
function owmCategory(id) {
  if (id >= 200 && id < 300) return "storm";
  if (id >= 300 && id < 600) return "rain";
  if (id >= 600 && id < 700) return "snow";
  if (id >= 700 && id < 800) return "fog";
  if (id === 800) return "clear";
  return "cloudy"; // 801-804
}

const ID_LABELS = {
  800: "Clear sky", 801: "Few clouds", 802: "Scattered clouds", 803: "Broken clouds", 804: "Overcast",
  200: "Thunderstorm", 201: "Thunderstorm", 202: "Heavy thunderstorm", 210: "Light thunderstorm",
  211: "Thunderstorm", 212: "Heavy thunderstorm", 221: "Thunderstorm", 230: "Thunderstorm", 231: "Thunderstorm", 232: "Thunderstorm",
  300: "Light drizzle", 301: "Drizzle", 302: "Heavy drizzle", 310: "Light drizzle", 311: "Drizzle", 312: "Heavy drizzle",
  313: "Shower drizzle", 314: "Heavy shower drizzle", 321: "Shower drizzle",
  500: "Light rain", 501: "Moderate rain", 502: "Heavy rain", 503: "Very heavy rain", 504: "Extreme rain",
  511: "Freezing rain", 520: "Light showers", 521: "Showers", 522: "Heavy showers", 531: "Ragged showers",
  600: "Light snow", 601: "Snow", 602: "Heavy snow", 611: "Sleet", 612: "Light sleet", 613: "Sleet showers",
  615: "Rain and snow", 616: "Rain and snow", 620: "Light snow showers", 621: "Snow showers", 622: "Heavy snow showers",
  701: "Mist", 711: "Smoke", 721: "Haze", 731: "Dust", 741: "Fog", 751: "Sand", 761: "Dust", 762: "Ash", 771: "Squalls", 781: "Tornado",
};

function weatherInfo(id) {
  return { label: ID_LABELS[id] || "Unknown", cat: owmCategory(id) };
}

/* ---------- sky palette per category / time of day ---------- */
function skyColors(cat, isDay) {
  if (!isDay) {
    return { top: "#0C0C22", bottom: "#232449", sun: "#EDE7D8" };
  }
  switch (cat) {
    case "clear":
      return { top: "#2E6FB0", bottom: "#8FC4E8", sun: "#F5B942" };
    case "cloudy":
      return { top: "#5C6B73", bottom: "#B7C3CC", sun: "#E7D8AE" };
    case "fog":
      return { top: "#8A93A0", bottom: "#D4D7D9", sun: "#E9E4D6" };
    case "rain":
      return { top: "#3B4A5A", bottom: "#7C8C9A", sun: "#D9DEE2" };
    case "snow":
      return { top: "#7C8FA6", bottom: "#E4EBF0", sun: "#F2F3F0" };
    case "storm":
      return { top: "#20222E", bottom: "#4A4E63", sun: "#D8CDEA" };
    default:
      return { top: "#2E6FB0", bottom: "#8FC4E8", sun: "#F5B942" };
  }
}

/* ---------- tiny hand-drawn icon set, one path family ---------- */
function WeatherGlyph({ cat, isDay, size = 22 }) {
  const stroke = "currentColor";
  const common = { fill: "none", stroke, strokeWidth: 1.6, strokeLinecap: "round", strokeLinejoin: "round" };
  if (cat === "clear" && isDay)
    return (
      <svg width={size} height={size} viewBox="0 0 24 24">
        <circle cx="12" cy="12" r="4.2" {...common} />
        {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
          <line
            key={a}
            x1={12 + Math.cos((a * Math.PI) / 180) * 7.2}
            y1={12 + Math.sin((a * Math.PI) / 180) * 7.2}
            x2={12 + Math.cos((a * Math.PI) / 180) * 9.6}
            y2={12 + Math.sin((a * Math.PI) / 180) * 9.6}
            {...common}
          />
        ))}
      </svg>
    );
  if (cat === "clear" && !isDay)
    return (
      <svg width={size} height={size} viewBox="0 0 24 24">
        <path d="M15.5 4.5a8 8 0 1 0 4 12.8 6.2 6.2 0 0 1-4-12.8Z" {...common} />
      </svg>
    );
  if (cat === "fog")
    return (
      <svg width={size} height={size} viewBox="0 0 24 24">
        <path d="M6 9.5a4.5 4.5 0 0 1 8.6-1.8A3.6 3.6 0 0 1 19 11.2" {...common} />
        <line x1="4" y1="14" x2="20" y2="14" {...common} />
        <line x1="6" y1="17.5" x2="18" y2="17.5" {...common} />
      </svg>
    );
  if (cat === "rain")
    return (
      <svg width={size} height={size} viewBox="0 0 24 24">
        <path d="M6.5 10.2a4.3 4.3 0 0 1 8.3-1.7A3.6 3.6 0 0 1 18.5 12" {...common} />
        <line x1="8" y1="15" x2="6.5" y2="19" {...common} />
        <line x1="12.5" y1="15" x2="11" y2="19" {...common} />
        <line x1="17" y1="15" x2="15.5" y2="19" {...common} />
      </svg>
    );
  if (cat === "snow")
    return (
      <svg width={size} height={size} viewBox="0 0 24 24">
        <path d="M6.5 10.2a4.3 4.3 0 0 1 8.3-1.7A3.6 3.6 0 0 1 18.5 12" {...common} />
        <g {...common}>
          <line x1="8" y1="15" x2="8" y2="19.5" />
          <line x1="6" y1="17.2" x2="10" y2="17.2" />
          <line x1="16" y1="15" x2="16" y2="19.5" />
          <line x1="14" y1="17.2" x2="18" y2="17.2" />
        </g>
      </svg>
    );
  if (cat === "storm")
    return (
      <svg width={size} height={size} viewBox="0 0 24 24">
        <path d="M6.5 9.7a4.3 4.3 0 0 1 8.3-1.7A3.6 3.6 0 0 1 18.5 11.5" {...common} />
        <path d="M13 14.5 10 19h3l-1.5 3.5" {...common} />
      </svg>
    );
  return (
    <svg width={size} height={size} viewBox="0 0 24 24">
      <path d="M6.5 10.2a4.3 4.3 0 0 1 8.3-1.7A3.6 3.6 0 0 1 18.5 12" {...common} />
      <path d="M6 14.5h13" {...common} />
    </svg>
  );
}

/* ---------- the live sky hero: the signature element ---------- */
function SkyHero({ cat, isDay, cloudPct, sunProgress, place }) {
  const { top, bottom, sun } = skyColors(cat, isDay);
  const showParticles = cat === "rain" || cat === "storm" || cat === "snow";
  const particleCount = cat === "storm" ? 34 : cat === "snow" ? 26 : 30;
  const particles = useRef(
    Array.from({ length: 40 }, (_, i) => ({
      left: (i * 37) % 100,
      delay: (i * 0.37) % 3,
      dur: 1.6 + ((i * 13) % 10) / 10,
      drift: ((i * 7) % 20) - 10,
    }))
  ).current;

  const arcX = 10 + sunProgress * 80;
  const arcY = 62 - Math.sin(sunProgress * Math.PI) * 46;

  return (
    <div
      className="sky-hero"
      style={{ background: `linear-gradient(180deg, ${top} 0%, ${bottom} 100%)` }}
    >
      <div className="sky-hero-glow" style={{ background: `radial-gradient(circle at ${arcX}% ${arcY}%, ${sun}55, transparent 60%)` }} />
      <div
        className={isDay ? "celestial sun" : "celestial moon"}
        style={{ left: `${arcX}%`, top: `${arcY}%`, background: sun, boxShadow: `0 0 30px 6px ${sun}66` }}
      />
      <div className="cloud-layer" style={{ opacity: Math.max(0.12, cloudPct / 100) }}>
        <svg viewBox="0 0 400 100" preserveAspectRatio="none" width="100%" height="100%">
          <path
            d="M0 70 Q30 50 60 68 Q80 45 115 55 Q140 40 175 55 Q205 42 235 58 Q265 44 300 60 Q335 48 365 62 Q385 55 400 65 L400 100 L0 100 Z"
            fill="#FBF7EE"
          />
        </svg>
      </div>
      {showParticles && (
        <div className="particle-field">
          {particles.slice(0, particleCount).map((p, i) => (
            <span
              key={i}
              className={cat === "snow" ? "particle snow" : "particle rain"}
              style={{
                left: `${p.left}%`,
                animationDelay: `${p.delay}s`,
                animationDuration: `${p.dur}s`,
                "--drift": `${p.drift}px`,
              }}
            />
          ))}
        </div>
      )}
      <div className="sky-hero-label">
        <span className="eyebrow">{place}</span>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------
   OpenWeatherMap data layer
   - Geocoding API (free): resolves a typed city name to lat/lon
   - Current Weather API (free): right-now conditions
   - 5 day / 3 hour Forecast API (free): used to build the
     "next hours" strip and the 7-day-ish outlook (5 days of
     real data; note OWM's free tier only forecasts 5 days,
     not 7 — the list below will show up to 5 days).
--------------------------------------------------------- */

async function searchCities(query) {
  const q = query.trim();
  if (q.length < 2) return [];
  const url = `https://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(q)}&limit=5&appid=${API_KEY}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("geocoding failed");
  const results = await res.json();
  return results.map((r) => ({
    id: `${r.lat},${r.lon}`,
    name: r.name,
    admin1: r.state || "",
    country: r.country,
    latitude: r.lat,
    longitude: r.lon,
  }));
}

async function getWeather(place) {
  const { latitude: lat, longitude: lon } = place;
  const currentUrl = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${API_KEY}`;
  const forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&units=metric&appid=${API_KEY}`;

  const [curRes, fcRes] = await Promise.all([fetch(currentUrl), fetch(forecastUrl)]);
  if (curRes.status === 401 || fcRes.status === 401) {
    throw new Error("Invalid or inactive API key. Double-check the key you pasted in, and note new keys can take up to an hour to activate.");
  }
  if (!curRes.ok || !fcRes.ok) throw new Error("Weather lookup failed for this location.");

  const cw = await curRes.json();
  const fc = await fcRes.json();

  const sunriseISO = new Date(cw.sys.sunrise * 1000).toISOString();
  const sunsetISO = new Date(cw.sys.sunset * 1000).toISOString();

  const current = {
    time: new Date(cw.dt * 1000).toISOString(),
    temperature_2m: cw.main.temp,
    relative_humidity_2m: cw.main.humidity,
    apparent_temperature: cw.main.feels_like,
    precipitation: cw.rain?.["1h"] ?? cw.snow?.["1h"] ?? 0,
    weather_code: cw.weather[0].id,
    wind_speed_10m: Math.round(cw.wind.speed * 3.6), // m/s -> km/h
    cloud_cover: cw.clouds.all,
    is_day: cw.dt >= cw.sys.sunrise && cw.dt < cw.sys.sunset ? 1 : 0,
  };

  // hourly strip: forecast list is already 3-hour steps
  const hourly = {
    time: fc.list.map((item) => new Date(item.dt * 1000).toISOString()),
    temperature_2m: fc.list.map((item) => item.main.temp),
    weather_code: fc.list.map((item) => item.weather[0].id),
    precipitation_probability: fc.list.map((item) => Math.round((item.pop ?? 0) * 100)),
  };

  // daily outlook: group the 3-hour steps by calendar date
  const byDate = {};
  fc.list.forEach((item) => {
    const date = item.dt_txt.slice(0, 10);
    if (!byDate[date]) byDate[date] = [];
    byDate[date].push(item);
  });
  const dates = Object.keys(byDate).slice(0, 7);
  const daily = {
    time: dates,
    temperature_2m_max: dates.map((d) => Math.max(...byDate[d].map((i) => i.main.temp_max))),
    temperature_2m_min: dates.map((d) => Math.min(...byDate[d].map((i) => i.main.temp_min))),
    weather_code: dates.map((d) => {
      const items = byDate[d];
      const midday = items.find((i) => i.dt_txt.includes("12:00:00")) || items[Math.floor(items.length / 2)];
      return midday.weather[0].id;
    }),
    precipitation_probability_max: dates.map((d) => Math.round(Math.max(...byDate[d].map((i) => i.pop ?? 0)) * 100)),
    // OWM's free forecast endpoint only returns one sunrise/sunset (today's);
    // reused across days as a close approximation.
    sunrise: dates.map(() => sunriseISO),
    sunset: dates.map(() => sunsetISO),
  };

  return { current, hourly, daily };
}

/* ---------------------------------------------------------- */

function useDebounced(value, delay) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debounced;
}

export default function WeatherApp() {
  const [query, setQuery] = useState("");
  const debouncedQuery = useDebounced(query, 400);
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [place, setPlace] = useState({ name: "Vijayawada", admin1: "Andhra Pradesh", country: "IN", latitude: 16.5062, longitude: 80.648 });
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [unit, setUnit] = useState("c");
  const searchRef = useRef(null);

  const keyMissing = !API_KEY || API_KEY === "YOUR_OPENWEATHERMAP_API_KEY";

  const fmtTemp = useCallback(
    (c) => {
      if (c === null || c === undefined) return "--";
      const v = unit === "c" ? c : (c * 9) / 5 + 32;
      return Math.round(v);
    },
    [unit]
  );

  // live geocoding suggestions
  useEffect(() => {
    if (keyMissing) return;
    let cancelled = false;
    searchCities(debouncedQuery)
      .then((r) => { if (!cancelled) setSuggestions(r); })
      .catch(() => { if (!cancelled) setSuggestions([]); });
    return () => { cancelled = true; };
  }, [debouncedQuery, keyMissing]);

  // live weather whenever place changes
  useEffect(() => {
    if (keyMissing) {
      setLoading(false);
      setError("missing-key");
      return;
    }
    setLoading(true);
    setError(null);
    let cancelled = false;
    getWeather(place)
      .then((d) => { if (!cancelled) setData(d); })
      .catch((e) => { if (!cancelled) setError(e.message || "Something went wrong"); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [place, keyMissing]);

  useEffect(() => {
    function handler(e) {
      if (searchRef.current && !searchRef.current.contains(e.target)) setShowSuggestions(false);
    }
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  function pickPlace(p) {
    setPlace(p);
    setQuery("");
    setSuggestions([]);
    setShowSuggestions(false);
  }

  const cur = data?.current;
  const daily = data?.daily;
  const hourly = data?.hourly;
  const info = cur ? weatherInfo(cur.weather_code) : { label: "—", cat: "clear" };
  const isDay = cur ? !!cur.is_day : true;

  let sunProgress = 0.5;
  if (daily?.sunrise?.[0] && daily?.sunset?.[0] && cur?.time) {
    const now = new Date(cur.time).getTime();
    const rise = new Date(daily.sunrise[0]).getTime();
    const set = new Date(daily.sunset[0]).getTime();
    if (isDay) sunProgress = Math.min(1, Math.max(0, (now - rise) / (set - rise)));
  }

  let hourlySlice = [];
  if (hourly?.time && cur?.time) {
    const startIdx = Math.max(0, hourly.time.findIndex((t) => new Date(t) >= new Date(cur.time)));
    hourlySlice = hourly.time.slice(startIdx, startIdx + 8).map((t, i) => ({
      time: t,
      temp: hourly.temperature_2m[startIdx + i],
      code: hourly.weather_code[startIdx + i],
      pop: hourly.precipitation_probability?.[startIdx + i],
    }));
  }

  return (
    <div className="weather-app">
      <style>{`
        ${FONT_IMPORT}
      .weather-app {
  --ink:#1B1B2F;
  --paper:#FBF7EE;
  --gold:#F5B942;
  --coral:#E8623F;
  --slate:#55677A;
  --mist:#C9D6DF;

  font-family:'Inter', sans-serif;
  background:var(--paper);
  color:var(--ink);

  width:100%;
  max-width:100%;
  min-height:100vh;

  margin:0;
  border-radius:0;
  overflow:hidden;

  box-shadow:none;
}
        .weather-app * { box-sizing:border-box; }
        .topbar {
  display:flex;
  align-items:center;
  gap:10px;
  padding:16px 18px 10px;
  position:relative;
  width:100%;
}

.search-wrap {
  position:relative;
  flex:1;
  min-width:0;
}

.search-input {
  width:100%;
  min-width:0;
  padding:10px 14px;
  border-radius:12px;
  border:1px solid #E4DFCF;
  font-family:'Inter',sans-serif;
  font-size:14px;
  background:#FFFDF8;
  color:var(--ink);
  outline:none;
}
        .search-input:focus { border-color:var(--coral); }
        .unit-toggle { display:flex; border:1px solid #E4DFCF; border-radius:10px; overflow:hidden; flex-shrink:0; }
        .unit-toggle button {
          font-family:'IBM Plex Mono',monospace; font-size:12px; padding:8px 10px; border:none; background:#FFFDF8; color:var(--slate); cursor:pointer;
        }
        .unit-toggle button.active { background:var(--ink); color:var(--paper); }
        .suggestions {
          position:absolute; top:calc(100% + 6px); left:0; right:0; background:#FFFDF8; border:1px solid #E4DFCF;
          border-radius:12px; box-shadow:0 12px 30px -10px rgba(27,27,47,0.25); z-index:20; overflow:hidden;
        }
        .suggestions button {
          display:block; width:100%; text-align:left; padding:10px 14px; border:none; background:none; cursor:pointer;
          font-family:'Inter',sans-serif; font-size:13.5px; color:var(--ink); border-bottom:1px solid #F0ECDE;
        }
        .suggestions button:last-child { border-bottom:none; }
        .suggestions button:hover { background:#F5F1E4; }
        .suggestions .sub { color:var(--slate); font-size:11.5px; }

        .sky-hero {
  position:relative;
  margin:6px 18px 0;
  width:calc(100% - 36px);
  height:clamp(180px, 45vw, 260px);
  border-radius:18px;
  overflow:hidden;
  transition:background 0.8s ease;
}
        .sky-hero-glow { position:absolute; inset:0; }
        .celestial { position:absolute; width:34px; height:34px; border-radius:50%; transform:translate(-50%,-50%); transition:left 1.2s ease, top 1.2s ease, background 0.8s ease; }
        .cloud-layer { position:absolute; bottom:0; left:0; right:0; height:70%; transition:opacity 0.8s ease; }
        .sky-hero-label { position:absolute; left:16px; bottom:14px; }
        .eyebrow { font-family:'IBM Plex Mono',monospace; font-size:11px; letter-spacing:0.06em; color:#FBF7EEcc; background:rgba(27,27,47,0.28); padding:4px 9px; border-radius:20px; }

        .particle-field { position:absolute; inset:0; overflow:hidden; }
        .particle { position:absolute; top:-10%; width:2px; height:14px; background:linear-gradient(#FBF7EEaa,#FBF7EE00); border-radius:2px; animation-name:fall; animation-timing-function:linear; animation-iteration-count:infinite; }
        .particle.snow { width:5px; height:5px; border-radius:50%; background:#FBF7EEee; animation-name:fallSnow; }
        @keyframes fall { from { transform:translateY(0); } to { transform:translateY(240px); } }
        @keyframes fallSnow { from { transform:translate(0,0); } to { transform:translate(var(--drift),240px); } }

       .headline {
  padding:18px clamp(16px, 5vw, 22px) 4px;
}
        .temp-row { display:flex; align-items:flex-start; gap:14px; }
        .temp-big {
  font-family:'Fraunces',serif;
  font-size:clamp(56px, 15vw, 72px);
  line-height:1;
  font-weight:500;
}
        .temp-meta { padding-top:10px; }
        .condition { font-size:15px; font-weight:600; }
        .feels { font-family:'IBM Plex Mono',monospace; font-size:12px; color:var(--slate); margin-top:2px; }
        .hilo { font-family:'IBM Plex Mono',monospace; font-size:12px; color:var(--slate); margin-top:2px; }
        .hilo .hi { color:var(--coral); } .hilo .lo { color:var(--mist); filter:brightness(0.6); }

        .section-label { font-family:'IBM Plex Mono',monospace; font-size:11px; letter-spacing:0.08em; text-transform:uppercase; color:var(--slate); padding:20px 22px 8px; }
        .hourly-strip {
  display:flex;
  gap:10px;
  overflow-x:auto;
  padding:0 clamp(16px, 5vw, 22px) 6px;
  scrollbar-width:none;
  -webkit-overflow-scrolling:touch;
}
        .hourly-strip::-webkit-scrollbar { display:none; }
        .hour-chip {
  flex:0 0 60px;
  width:60px;
  text-align:center;
  background:#FFFDF8;
  border:1px solid #EFEADA;
  border-radius:14px;
  padding:10px 4px;
}
        .hour-chip .t { font-family:'IBM Plex Mono',monospace; font-size:11px; color:var(--slate); }
        .hour-chip .g { margin:6px auto; color:var(--ink); }
        .hour-chip .temp { font-family:'Fraunces',serif; font-size:15px; font-weight:500; }

        .daily-list {
  padding:2px clamp(16px, 5vw, 22px) 10px;
  display:flex;
  flex-direction:column;
}
        .day-row { display:flex; align-items:center; gap:10px; padding:9px 0; border-bottom:1px solid #F0ECDE; }
        .day-row:last-child { border-bottom:none; }
      .day-name {
  width:clamp(54px, 18vw, 72px);
  flex-shrink:0;
  font-size:13px;
  font-weight:500;
}
        .day-glyph { color:var(--slate); width:24px; }
        .day-pop { width:34px; font-family:'IBM Plex Mono',monospace; font-size:11px; color:var(--mist); filter:brightness(0.7); text-align:right; }
        .day-range { flex:1; display:flex; align-items:center; gap:8px; font-family:'IBM Plex Mono',monospace; font-size:12px; }
        .bar-track { flex:1; height:4px; background:#EFEADA; border-radius:4px; position:relative; }
        .bar-fill { position:absolute; height:100%; border-radius:4px; background:linear-gradient(90deg,var(--mist),var(--coral)); }

        .detail-grid { display:grid; grid-template-columns:1fr 1fr; gap:10px; padding:6px 22px 22px; }
        .detail-card { background:#FFFDF8; border:1px solid #EFEADA; border-radius:14px; padding:12px 14px; }
        .detail-card .label { font-family:'IBM Plex Mono',monospace; font-size:10.5px; letter-spacing:0.05em; text-transform:uppercase; color:var(--slate); }
        .detail-card .value { font-family:'Fraunces',serif; font-size:22px; margin-top:4px; }

        .state-msg { padding:60px 22px; text-align:center; color:var(--slate); font-family:'Inter',sans-serif; font-size:14px; }
        .state-msg code { background:#EFEADA; padding:2px 6px; border-radius:4px; font-family:'IBM Plex Mono',monospace; font-size:12px; }
      `}
      
  {` 

/* =================================
   RESPONSIVE DESIGN
   ================================= */

/* ---------- Mobile ---------- */

@media (max-width: 600px) {

  .weather-app {
    width: 100%;
    max-width: 100%;
    min-height: 100vh;
    margin: 0;
    border-radius: 0;
  }

  .topbar {
    width: 100%;
    padding: 12px 14px 8px;
    gap: 8px;
  }

  .search-wrap {
    min-width: 0;
    flex: 1;
  }

  .search-input {
    width: 100%;
    padding: 10px 12px;
    font-size: 13px;
  }

  .unit-toggle {
    flex-shrink: 0;
  }

  .unit-toggle button {
    padding: 8px 9px;
    font-size: 11px;
  }

  .sky-hero {
    width: calc(100% - 28px);
    margin: 6px 14px 0;
    height: 200px;
    border-radius: 16px;
  }

  .headline {
    padding: 18px 16px 4px;
  }

  .temp-big {
    font-size: clamp(54px, 15vw, 70px);
  }

  .section-label {
    padding-left: 16px;
    padding-right: 16px;
  }

  .hourly-strip {
    padding-left: 16px;
    padding-right: 16px;
  }

  .daily-list {
    padding-left: 16px;
    padding-right: 16px;
  }

  .detail-grid {
    padding-left: 16px;
    padding-right: 16px;
  }
}


/* ---------- Small phones ---------- */

@media (max-width: 380px) {

  .topbar {
    padding: 10px 12px 7px;
    gap: 6px;
  }

  .search-input {
    padding: 9px 10px;
    font-size: 12px;
  }

  .unit-toggle button {
    padding: 7px 7px;
    font-size: 10px;
  }

  .sky-hero {
    width: calc(100% - 24px);
    margin-left: 12px;
    margin-right: 12px;
    height: 180px;
    border-radius: 14px;
  }

  .headline {
    padding: 15px 14px 4px;
  }

  .temp-row {
    gap: 9px;
  }

  .temp-meta {
    padding-top: 6px;
  }

  .condition {
    font-size: 13px;
  }

  .feels,
  .hilo {
    font-size: 10px;
  }

  .section-label {
    padding-left: 14px;
    padding-right: 14px;
  }

  .hourly-strip {
    padding-left: 14px;
    padding-right: 14px;
    gap: 8px;
  }

  .hour-chip {
    flex-basis: 58px;
    width: 58px;
  }

  .daily-list {
    padding-left: 14px;
    padding-right: 14px;
  }

  .day-row {
    gap: 6px;
  }

  .day-name {
    width: 50px;
    font-size: 12px;
  }

  .day-pop {
    width: 28px;
    font-size: 10px;
  }

  .day-range {
    gap: 5px;
    font-size: 10px;
  }

  .detail-grid {
    padding: 6px 14px 20px;
    gap: 8px;
  }

  .detail-card {
    padding: 10px;
  }

  .detail-card .value {
    font-size: 19px;
  }
}


/* ---------- Tablet ---------- */

@media (min-width: 601px) and (max-width: 1024px) {

  .weather-app {
    width: 100%;
    max-width: 100%;
    min-height: 100vh;
    margin: 0;
    border-radius: 0;
  }

  .topbar {
    padding: 18px 24px 12px;
  }

  .sky-hero {
    width: calc(100% - 48px);
    margin-left: 24px;
    margin-right: 24px;
    height: 280px;
  }

  .headline {
    padding: 22px 28px 6px;
  }

  .section-label {
    padding-left: 28px;
    padding-right: 28px;
  }

  .hourly-strip {
    padding-left: 28px;
    padding-right: 28px;
  }

  .daily-list {
    padding-left: 28px;
    padding-right: 28px;
  }

  .detail-grid {
    padding-left: 28px;
    padding-right: 28px;
  }

  .temp-big {
    font-size: 82px;
  }
}


/* ---------- Laptop / Desktop ---------- */

@media (min-width: 1025px) {

  .weather-app {
    width: 100%;
    max-width: 100%;
    min-height: 100vh;
    margin: 0;
    border-radius: 0;
    box-shadow: none;
  }

  .topbar {
    width: 100%;
    padding: 22px 5%;
  }

  .search-wrap {
    max-width: 700px;
  }

  .sky-hero {
    width: 90%;
    height: 360px;
    margin: 10px auto 0;
    border-radius: 22px;
  }

  .headline {
    width: 90%;
    max-width: 1100px;
    margin: 0 auto;
    padding: 28px 0 8px;
  }

  .section-label {
    width: 90%;
    max-width: 1100px;
    margin: 0 auto;
    padding-left: 0;
    padding-right: 0;
  }

  .hourly-strip {
    width: 90%;
    max-width: 1100px;
    margin: 0 auto;
    padding-left: 0;
    padding-right: 0;
  }

  .daily-list {
    width: 90%;
    max-width: 1100px;
    margin: 0 auto;
    padding-left: 0;
    padding-right: 0;
  }

  .detail-grid {
    width: 90%;
    max-width: 1100px;
    margin: 0 auto;
    padding-left: 0;
    padding-right: 0;
  }

  .temp-big {
    font-size: 90px;
  }

  .detail-grid {
    grid-template-columns: repeat(4, 1fr);
  }
}


/* ---------- Very large screens ---------- */

@media (min-width: 1400px) {

  .sky-hero {
    width: 85%;
    max-width: 1400px;
  }

  .headline,
  .section-label,
  .hourly-strip,
  .daily-list,
  .detail-grid {
    width: 85%;
    max-width: 1400px;
  }
}


/* ---------- Long city names ---------- */

.eyebrow {
  max-width: calc(100% - 20px);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}


/* ---------- Accessibility ---------- */

@media (prefers-reduced-motion: reduce) {

  .celestial,
  .sky-hero,
  .cloud-layer {
    transition: none;
  }

  .particle {
    animation: none;
  }
}
  `}
      </style>

      <div className="topbar" ref={searchRef}>
        <div className="search-wrap">
          <input
            className="search-input"
            placeholder="Search a city…"
            value={query}
            onChange={(e) => { setQuery(e.target.value); setShowSuggestions(true); }}
            onFocus={() => setShowSuggestions(true)}
          />
          {showSuggestions && suggestions.length > 0 && (
            <div className="suggestions">
              {suggestions.map((s) => (
                <button key={s.id} onClick={() => pickPlace(s)}>
                  {s.name}
                  <div className="sub">{[s.admin1, s.country].filter(Boolean).join(", ")}</div>
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="unit-toggle">
          <button className={unit === "c" ? "active" : ""} onClick={() => setUnit("c")}>°C</button>
          <button className={unit === "f" ? "active" : ""} onClick={() => setUnit("f")}>°F</button>
        </div>
      </div>

      <SkyHero
        cat={info.cat}
        isDay={isDay}
        cloudPct={cur?.cloud_cover ?? 40}
        sunProgress={sunProgress}
        place={[place.name, place.admin1].filter(Boolean).join(", ")}
      />

      {keyMissing && (
        <div className="state-msg">
          Add your free OpenWeatherMap API key at the top of this file — the line that says
          {" "}<code>const API_KEY = "YOUR_OPENWEATHERMAP_API_KEY"</code>. Get one at openweathermap.org (free, no card).
        </div>
      )}
      {!keyMissing && loading && <div className="state-msg">Reading the sky…</div>}
      {!keyMissing && !loading && error && <div className="state-msg">{error}</div>}

      {!keyMissing && !loading && !error && cur && (
        <>
          <div className="headline">
            <div className="temp-row">
              <div className="temp-big">{fmtTemp(cur.temperature_2m)}°</div>
              <div className="temp-meta">
                <div className="condition">{info.label}</div>
                <div className="feels">feels like {fmtTemp(cur.apparent_temperature)}°</div>
                {daily && (
                  <div className="hilo">
                    <span className="hi">H {fmtTemp(daily.temperature_2m_max[0])}°</span>{" "}
                    <span className="lo">L {fmtTemp(daily.temperature_2m_min[0])}°</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {hourlySlice.length > 0 && (
            <>
              <div className="section-label">Next hours</div>
              <div className="hourly-strip">
                {hourlySlice.map((h) => {
                  const hi = weatherInfo(h.code);
                  const label = new Date(h.time).toLocaleTimeString([], { hour: "numeric" });
                  return (
                    <div className="hour-chip" key={h.time}>
                      <div className="t">{label}</div>
                      <div className="g"><WeatherGlyph cat={hi.cat} isDay={isDay} size={20} /></div>
                      <div className="temp">{fmtTemp(h.temp)}°</div>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {daily && (
            <>
              <div className="section-label">{daily.time.length}-day outlook</div>
              <div className="daily-list">
                {daily.time.map((t, i) => {
                  const di = weatherInfo(daily.weather_code[i]);
                  const dayLabel = i === 0 ? "Today" : new Date(t).toLocaleDateString([], { weekday: "short" });
                  const lo = daily.temperature_2m_min[i];
                  const hi = daily.temperature_2m_max[i];
                  const globalLo = Math.min(...daily.temperature_2m_min);
                  const globalHi = Math.max(...daily.temperature_2m_max);
                  const left = ((lo - globalLo) / Math.max(1, globalHi - globalLo)) * 100;
                  const width = ((hi - lo) / Math.max(1, globalHi - globalLo)) * 100;
                  return (
                    <div className="day-row" key={t}>
                      <div className="day-name">{dayLabel}</div>
                      <div className="day-glyph"><WeatherGlyph cat={di.cat} isDay={true} size={18} /></div>
                      <div className="day-range">
                        <span>{fmtTemp(lo)}°</span>
                        <div className="bar-track">
                          <div className="bar-fill" style={{ left: `${left}%`, width: `${Math.max(6, width)}%` }} />
                        </div>
                        <span>{fmtTemp(hi)}°</span>
                      </div>
                      <div className="day-pop">{daily.precipitation_probability_max?.[i] ?? 0}%</div>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          <div className="section-label">Right now</div>
          <div className="detail-grid">
            <div className="detail-card">
              <div className="label">Humidity</div>
              <div className="value">{cur.relative_humidity_2m}%</div>
            </div>
            <div className="detail-card">
              <div className="label">Wind</div>
              <div className="value">{Math.round(cur.wind_speed_10m)} km/h</div>
            </div>
            <div className="detail-card">
              <div className="label">Cloud cover</div>
              <div className="value">{cur.cloud_cover}%</div>
            </div>
            <div className="detail-card">
              <div className="label">Precipitation</div>
              <div className="value">{cur.precipitation} mm</div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
