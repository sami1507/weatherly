import { describe, fmtTemp, UNITS } from '../lib/weather.js';

export default function Current({ data, place, units }) {
  const { current, daily } = data;
  const { label, icon } = describe(current.weather_code, current.is_day === 1);

  return (
    <section className="panel hero">
      <div className="hero-main">
        <h1 className="place">
          <span aria-hidden="true">📍 </span>
          {place}
        </h1>
        <div className="temp">
          {fmtTemp(current.temperature_2m)}
          <span className="unit">{UNITS[units].tempLabel.slice(1)}</span>
        </div>
        <p className="condition">{label}</p>
        <p className="range">
          H: {fmtTemp(daily.temperature_2m_max[0])} · L: {fmtTemp(daily.temperature_2m_min[0])} · Feels like{' '}
          {fmtTemp(current.apparent_temperature)}
        </p>
      </div>
      <div className="hero-icon" aria-hidden="true">
        {icon}
      </div>
    </section>
  );
}
