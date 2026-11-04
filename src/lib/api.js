import { UNITS } from './weather.js';

const GEOCODING = 'https://geocoding-api.open-meteo.com/v1/search';
const FORECAST = 'https://api.open-meteo.com/v1/forecast';

/** Search cities by name. Open-Meteo needs no API key. */
export async function searchCities(query, signal) {
  const q = query.trim();
  if (q.length < 2) return [];

  const url = `${GEOCODING}?name=${encodeURIComponent(q)}&count=6&language=en&format=json`;
  const response = await fetch(url, { signal });
  if (!response.ok) throw new Error('City search failed. Please try again.');

  const data = await response.json();
  return (data.results ?? []).map((r) => ({
    id: r.id,
    name: r.name,
    admin: r.admin1,
    country: r.country,
    lat: r.latitude,
    lon: r.longitude,
  }));
}

/** Current conditions + 48h hourly + 7 day daily forecast in one request. */
export async function getForecast({ lat, lon }, units, signal) {
  const u = UNITS[units];
  const params = new URLSearchParams({
    latitude: lat,
    longitude: lon,
    timezone: 'auto',
    forecast_days: '7',
    temperature_unit: u.temp,
    wind_speed_unit: u.wind,
    current:
      'temperature_2m,apparent_temperature,relative_humidity_2m,is_day,weather_code,wind_speed_10m,wind_direction_10m,pressure_msl',
    hourly: 'temperature_2m,weather_code,is_day,precipitation_probability',
    daily:
      'weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max,precipitation_probability_max',
  });

  const response = await fetch(`${FORECAST}?${params}`, { signal });
  if (!response.ok) throw new Error('Could not load the forecast. Please try again.');
  return response.json();
}
