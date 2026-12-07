import { describe, fmtDay, fmtTemp, spanPercent } from '../lib/weather.js';

export default function Daily({ data }) {
  const { daily } = data;
  const weekMin = Math.min(...daily.temperature_2m_min);
  const weekMax = Math.max(...daily.temperature_2m_max);

  return (
    <section className="panel">
      <h2>7-day forecast</h2>
      <ul className="days">
        {daily.time.map((date, i) => {
          const lo = spanPercent(daily.temperature_2m_min[i], weekMin, weekMax) * 100;
          const hi = spanPercent(daily.temperature_2m_max[i], weekMin, weekMax) * 100;
          const rain = daily.precipitation_probability_max?.[i] ?? 0;
          return (
            <li key={date}>
              <span className="d-name">{fmtDay(date, i)}</span>
              <span className="d-icon" aria-hidden="true" title={describe(daily.weather_code[i]).label}>
                {describe(daily.weather_code[i]).icon}
              </span>
              <span className="visually-hidden">{describe(daily.weather_code[i]).label},</span>
              <span className="d-rain">
                {rain >= 20 && (
                  <>
                    <span aria-hidden="true">💧</span>
                    {rain}%<span className="visually-hidden"> chance of rain,</span>
                  </>
                )}
              </span>
              <span className="d-low">
                <span className="visually-hidden">low </span>
                {fmtTemp(daily.temperature_2m_min[i])}
              </span>
              <span className="bar" aria-hidden="true">
                <span className="bar-fill" style={{ left: `${lo}%`, width: `${Math.max(hi - lo, 6)}%` }} />
              </span>
              <span className="d-high">
                <span className="visually-hidden">high </span>
                {fmtTemp(daily.temperature_2m_max[i])}
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
