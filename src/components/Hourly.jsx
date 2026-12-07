import { describe, fmtHour, fmtTemp, nextHours } from '../lib/weather.js';

export default function Hourly({ data }) {
  const hours = nextHours(data.hourly, data.current.time, 24);

  return (
    <section className="panel">
      <h2 id="hourly-heading">Next 24 hours</h2>
      {/* Focusable so keyboard users can scroll the strip sideways. */}
      <ol className="hours" tabIndex={0} aria-labelledby="hourly-heading">
        {hours.map((hour, i) => (
          <li key={hour.time} className={i === 0 ? 'now' : ''}>
            <span className="h-time">{fmtHour(hour.time, i === 0)}</span>
            <span className="h-icon" aria-hidden="true">
              {describe(hour.code, hour.isDay).icon}
            </span>
            <span className="visually-hidden">{describe(hour.code, hour.isDay).label},</span>
            <span className="h-temp">{fmtTemp(hour.temp)}</span>
            <span className="h-rain" title="Chance of precipitation">
              {hour.rain > 0 ? (
                <>
                  <span aria-hidden="true">💧</span>
                  {hour.rain}%<span className="visually-hidden"> chance of rain</span>
                </>
              ) : (
                ' '
              )}
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}
