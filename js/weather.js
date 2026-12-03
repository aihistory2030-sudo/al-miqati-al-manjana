// خدمة الطقس الحية لولاية المسجد بأيقونات SVG نظيفة عالية الدقة (دون إيموجي النظام)

const WEATHER_CACHE_PREFIX = "masjid_dz_weather_svg_";
const CACHE_TTL_MS = 30 * 60 * 1000;

const SVG_ICONS = {
  sun: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>`,
  moon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`,
  cloud: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/></svg>`,
  rain: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M16 13V5a4 4 0 0 0-8 0"/><path d="M17.5 16H9a6 6 0 1 1 5.8-7.5h2.7a3.5 3.5 0 1 1 0 7Z"/><path d="M8 19v2M12 19v2M16 19v2"/></svg>`,
  storm: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M17.5 16H9a6 6 0 1 1 5.8-7.5h2.7a3.5 3.5 0 1 1 0 7Z"/><polyline points="13 16 11 20 14 20 12 23"/></svg>`
};

function mapWmoCode(code, isNight = false) {
  if (code === 0) return { iconSvg: isNight ? SVG_ICONS.moon : SVG_ICONS.sun, label: isNight ? "صافٍ" : "مشمس" };
  if (code <= 48) return { iconSvg: SVG_ICONS.cloud, label: "غائم" };
  if (code >= 51 && code <= 82) return { iconSvg: SVG_ICONS.rain, label: "ممطر" };
  if (code >= 95) return { iconSvg: SVG_ICONS.storm, label: "رعدي" };
  return { iconSvg: SVG_ICONS.cloud, label: "معتدل" };
}

export async function getWilayaWeather(wilaya) {
  const cacheKey = `${WEATHER_CACHE_PREFIX}${wilaya.code}`;
  try {
    const cachedRaw = localStorage.getItem(cacheKey);
    if (cachedRaw) {
      const cached = JSON.parse(cachedRaw);
      if (Date.now() - cached.ts < CACHE_TTL_MS) return cached.data;
    }
  } catch {}

  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${wilaya.lat}&longitude=${wilaya.lng}&current=temperature_2m,weather_code,is_day&timezone=Africa%2FAlgiers`;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timer);
    if (!res.ok) return null;

    const json = await res.json();
    const current = json?.current;
    if (!current || typeof current.temperature_2m !== "number") return null;

    const mapped = mapWmoCode(current.weather_code, current.is_day === 0);
    const data = {
      temp: Math.round(current.temperature_2m),
      iconSvg: mapped.iconSvg,
      label: mapped.label
    };

    try {
      localStorage.setItem(cacheKey, JSON.stringify({ ts: Date.now(), data }));
    } catch {}
    return data;
  } catch {
    try {
      const cachedRaw = localStorage.getItem(cacheKey);
      if (cachedRaw) return JSON.parse(cachedRaw).data;
    } catch {}
    return null;
  }
}
