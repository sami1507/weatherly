import { useEffect, useState } from 'react';
import { getForecast } from './lib/api.js';
import { cityLabel, themeFor, UNITS } from './lib/weather.js';
import { loadSettings, pushRecent, saveSettings } from './lib/storage.js';
import SearchBox from './components/SearchBox.jsx';
import Current from './components/Current.jsx';
import Hourly from './components/Hourly.jsx';
import Daily from './components/Daily.jsx';
import Details from './components/Details.jsx';

export default function App() {
  const [settings, setSettings] = useState(loadSettings);
  const [forecast, setForecast] = useState(null);
  const [status, setStatus] = useState('loading'); // loading | ready | error
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);

  const { city, units, recent } = settings;

  useEffect(() => saveSettings(settings), [settings]);

  // Fetch whenever the city or the units change (or the user presses "Try again").
  useEffect(() => {
    const controller = new AbortController();
    setStatus('loading');
    getForecast(city, units, controller.signal)
      .then((data) => {
        setForecast(data);
        setStatus('ready');
      })
      .catch((err) => {
        if (err.name === 'AbortError') return;
        setError(err.message || 'Something went wrong.');
        setStatus('error');
      });
    return () => controller.abort();
  }, [city, units, attempt]);

  const selectCity = (next) =>
    setSettings((s) => ({ ...s, city: next, recent: pushRecent(s.recent, next) }));

  const toggleUnits = () => setSettings((s) => ({ ...s, units: s.units === 'metric' ? 'imperial' : 'metric' }));

  const current = forecast?.current;
  const theme = current ? themeFor(current.weather_code, current.is_day === 1) : 'clear-day';

  return (
    <div className="scene" data-theme={theme}>
      <div className="orb orb-1" />
      <div className="orb orb-2" />

      <div className="shell">
        <header className="header">
          <div className="logo">
            <span aria-hidden="true">⛅</span> Weatherly
          </div>
          <SearchBox onSelect={selectCity} />
          <div className="segmented" role="group" aria-label="Units">
            {Object.keys(UNITS).map((key) => (
              <button
                key={key}
                className={units === key ? 'active' : ''}
                aria-pressed={units === key}
                onClick={() => units !== key && toggleUnits()}
              >
                {UNITS[key].tempLabel}
              </button>
            ))}
          </div>
        </header>

        {recent.length > 0 && (
          <nav className="chips" aria-label="Recent cities">
            {recent.map((c) => (
              <button
                key={`${c.lat},${c.lon}`}
                className={`chip${c.lat === city.lat && c.lon === city.lon ? ' active' : ''}`}
                onClick={() => selectCity(c)}
              >
                {c.name}
              </button>
            ))}
          </nav>
        )}

        {status === 'error' && (
          <div className="panel error" role="alert">
            <p>😕 {error}</p>
            <button className="btn" onClick={() => setAttempt((n) => n + 1)}>
              Try again
            </button>
          </div>
        )}

        {status !== 'error' && !forecast && <div className="panel skeleton tall" aria-hidden="true" />}

        <p className="visually-hidden" role="status">
          {status === 'loading' ? `Loading the forecast for ${cityLabel(city)}…` : ''}
          {status === 'ready' ? `Showing the forecast for ${cityLabel(city)}.` : ''}
        </p>

        {status !== 'error' && forecast && (
          <main className={`content${status === 'loading' ? ' is-refreshing' : ''}`} aria-busy={status === 'loading'}>
            <Current data={forecast} place={cityLabel(city)} units={units} />
            <Hourly data={forecast} />
            <div className="two-col">
              <Daily data={forecast} />
              <Details data={forecast} units={units} />
            </div>
          </main>
        )}

        <footer className="footer">
          Data by{' '}
          <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">
            Open-Meteo
          </a>{' '}
          · Built with React + Vite
        </footer>
      </div>
    </div>
  );
}
