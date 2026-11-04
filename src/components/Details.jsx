import { compass, fmtClock, UNITS, uvLabel } from '../lib/weather.js';

export default function Details({ data, units }) {
  const { current, daily } = data;
  const uv = daily.uv_index_max[0];

  const items = [
    { icon: '🌡️', label: 'Feels like', value: `${Math.round(current.apparent_temperature)}${UNITS[units].tempLabel}` },
    { icon: '💧', label: 'Humidity', value: `${current.relative_humidity_2m}%` },
    {
      icon: '💨',
      label: 'Wind',
      value: `${Math.round(current.wind_speed_10m)} ${UNITS[units].windLabel} ${compass(current.wind_direction_10m)}`,
    },
    { icon: '🧭', label: 'Pressure', value: `${Math.round(current.pressure_msl)} hPa` },
    { icon: '😎', label: 'UV index', value: `${Math.round(uv)} · ${uvLabel(uv)}` },
    { icon: '🌅', label: 'Sunrise', value: fmtClock(daily.sunrise[0]) },
    { icon: '🌇', label: 'Sunset', value: fmtClock(daily.sunset[0]) },
    { icon: '☔', label: 'Rain chance', value: `${daily.precipitation_probability_max?.[0] ?? 0}%` },
  ];

  return (
    <section className="panel">
      <h2>Details</h2>
      <dl className="details">
        {items.map((item) => (
          <div key={item.label} className="detail">
            <dt>
              <span aria-hidden="true">{item.icon}</span> {item.label}
            </dt>
            <dd>{item.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
