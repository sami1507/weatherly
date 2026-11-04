import { describe, fmtHour, fmtTemp, nextHours } from '../lib/weather.js';

export default function Hourly({ data }) {
  const hours = nextHours(data.hourly, data.current.time, 24);

  return (
    <section className="panel">
      <h2>Next 24 hours</h2>
      <ol className="hours">
        {hours.map((hour, i) => (
          <li key={hour.time} className={i === 0 ? 'now' : ''}>
            <span className="h-time">{fmtHour(hour.time, i === 0)}</span>
            <span className="h-icon" aria-hidden="true">
              {describe(hour.code, hour.isDay).icon}
            </span>
            <span className="h-temp">{fmtTemp(hour.temp)}</span>
            <span className="h-rain" title="Chance of precipitation">
              {hour.rain > 0 ? `💧${hour.rain}%` : ' '}
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}
