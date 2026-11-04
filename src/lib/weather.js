// Pure helpers (no React, no browser APIs) so they can be tested with `node --test`.
// Weather codes follow the WMO table used by Open-Meteo.

const CODES = {
  0: ['Clear sky', '☀️', '🌙', 'clear'],
  1: ['Mainly clear', '🌤️', '🌙', 'clear'],
  2: ['Partly cloudy', '⛅', '☁️', 'cloudy'],
  3: ['Overcast', '☁️', '☁️', 'cloudy'],
  45: ['Fog', '🌫️', '🌫️', 'fog'],
  48: ['Rime fog', '🌫️', '🌫️', 'fog'],
  51: ['Light drizzle', '🌦️', '🌧️', 'rain'],
  53: ['Drizzle', '🌦️', '🌧️', 'rain'],
  55: ['Heavy drizzle', '🌧️', '🌧️', 'rain'],
  56: ['Freezing drizzle', '🌧️', '🌧️', 'rain'],
  57: ['Freezing drizzle', '🌧️', '🌧️', 'rain'],
  61: ['Light rain', '🌦️', '🌧️', 'rain'],
  63: ['Rain', '🌧️', '🌧️', 'rain'],
  65: ['Heavy rain', '🌧️', '🌧️', 'rain'],
  66: ['Freezing rain', '🌧️', '🌧️', 'rain'],
  67: ['Freezing rain', '🌧️', '🌧️', 'rain'],
  71: ['Light snow', '🌨️', '🌨️', 'snow'],
  73: ['Snow', '❄️', '❄️', 'snow'],
  75: ['Heavy snow', '❄️', '❄️', 'snow'],
  77: ['Snow grains', '❄️', '❄️', 'snow'],
  80: ['Light showers', '🌦️', '🌧️', 'rain'],
  81: ['Showers', '🌧️', '🌧️', 'rain'],
  82: ['Violent showers', '⛈️', '⛈️', 'storm'],
  85: ['Snow showers', '🌨️', '🌨️', 'snow'],
  86: ['Heavy snow showers', '❄️', '❄️', 'snow'],
  95: ['Thunderstorm', '⛈️', '⛈️', 'storm'],
  96: ['Thunderstorm with hail', '⛈️', '⛈️', 'storm'],
  99: ['Thunderstorm with heavy hail', '⛈️', '⛈️', 'storm'],
};

export function describe(code, isDay = true) {
  const [label, dayIcon, nightIcon, group] = CODES[code] ?? ['Unknown', '🌡️', '🌡️', 'cloudy'];
  return { label, icon: isDay ? dayIcon : nightIcon, group };
}

/** Visual theme key used for the animated background gradient. */
export function themeFor(code, isDay = true) {
  const { group } = describe(code, isDay);
  if (group === 'clear') return isDay ? 'clear-day' : 'clear-night';
  return isDay ? group : `${group}-night`;
}

export const UNITS = {
  metric: { temp: 'celsius', wind: 'kmh', tempLabel: '°C', windLabel: 'km/h' },
  imperial: { temp: 'fahrenheit', wind: 'mph', tempLabel: '°F', windLabel: 'mph' },
};

export const fmtTemp = (value) => `${Math.round(value) || 0}°`; // `|| 0` turns -0 into 0

/** "2026-11-04T14:00" -> "2 PM". Pure string handling, so it is timezone independent. */
export function fmtHour(iso, now = false) {
  if (now) return 'Now';
  const h = Number(iso.slice(11, 13));
  return `${h % 12 || 12} ${h < 12 ? 'AM' : 'PM'}`;
}

/** "2026-11-04T06:12" -> "6:12 AM". */
export function fmtClock(iso) {
  const h = Number(iso.slice(11, 13));
  return `${h % 12 || 12}:${iso.slice(14, 16)} ${h < 12 ? 'AM' : 'PM'}`;
}

/** "2026-11-04" -> "Wed" (or "Today" for index 0). Uses UTC so the weekday never shifts. */
export function fmtDay(isoDate, index) {
  if (index === 0) return 'Today';
  const [y, m, d] = isoDate.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString('en-US', { weekday: 'short', timeZone: 'UTC' });
}

/** The next `count` hourly entries starting from the current hour. */
export function nextHours(hourly, nowIso, count = 24) {
  const start = `${nowIso.slice(0, 13)}:00`;
  const first = Math.max(0, hourly.time.findIndex((t) => t >= start));
  return hourly.time.slice(first, first + count).map((time, i) => ({
    time,
    temp: hourly.temperature_2m[first + i],
    code: hourly.weather_code[first + i],
    isDay: hourly.is_day[first + i] === 1,
    rain: hourly.precipitation_probability?.[first + i] ?? 0,
  }));
}

export function uvLabel(uv) {
  if (uv < 3) return 'Low';
  if (uv < 6) return 'Moderate';
  if (uv < 8) return 'High';
  if (uv < 11) return 'Very high';
  return 'Extreme';
}

const COMPASS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
export const compass = (degrees) => COMPASS[Math.round((((degrees % 360) + 360) % 360) / 45) % 8];

/** Position (0..1) of a value inside [min, max]; used for the weekly temperature bars. */
export const spanPercent = (value, min, max) => (max === min ? 0 : (value - min) / (max - min));

export function cityLabel(city) {
  return [city.name, city.admin && city.admin !== city.name ? city.admin : null, city.country]
    .filter(Boolean)
    .join(', ');
}
