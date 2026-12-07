import { useEffect, useId, useRef, useState } from 'react';
import { searchCities } from '../lib/api.js';
import { cityLabel } from '../lib/weather.js';

export default function SearchBox({ onSelect }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [active, setActive] = useState(-1);
  const wrapper = useRef(null);
  const listId = useId();
  const optionId = (i) => `${listId}-option-${i}`;

  // Debounced search; the previous request is cancelled when the user keeps typing.
  useEffect(() => {
    if (query.trim().length < 2) {
      setResults([]);
      setMessage('');
      return;
    }
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const found = await searchCities(query, controller.signal);
        setResults(found);
        setActive(-1);
        setMessage(found.length ? '' : 'No cities found');
        setOpen(true);
      } catch (err) {
        if (err.name !== 'AbortError') {
          setResults([]);
          setMessage(err.message);
          setOpen(true);
        }
      }
    }, 300);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  // Close the list when clicking elsewhere.
  useEffect(() => {
    const close = (event) => !wrapper.current?.contains(event.target) && setOpen(false);
    document.addEventListener('pointerdown', close);
    return () => document.removeEventListener('pointerdown', close);
  }, []);

  const choose = (city) => {
    onSelect(city);
    setQuery('');
    setResults([]);
    setOpen(false);
  };

  const locate = () => {
    if (!navigator.geolocation) {
      setMessage('Geolocation is not supported by this browser');
      setOpen(true);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      ({ coords }) =>
        choose({ id: 'me', name: 'My location', lat: coords.latitude, lon: coords.longitude }),
      () => {
        setMessage('Location permission was denied');
        setOpen(true);
      },
      { timeout: 10000 },
    );
  };

  const onKeyDown = (event) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActive((i) => Math.min(i + 1, results.length - 1));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (event.key === 'Enter') {
      const pick = results[active] ?? results[0];
      if (pick) choose(pick);
    } else if (event.key === 'Escape') {
      setOpen(false);
    }
  };

  return (
    <div className="search" ref={wrapper}>
      <div className="search-field">
        <span aria-hidden="true">🔍</span>
        <input
          type="search"
          role="combobox"
          aria-expanded={open && results.length > 0}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={open && active >= 0 ? optionId(active) : undefined}
          aria-label="Search for a city"
          placeholder="Search for a city…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
        />
        <button className="locate" onClick={locate} title="Use my location" aria-label="Use my location">
          📍
        </button>
      </div>

      {open && results.length > 0 && (
        <ul className="suggestions" id={listId} role="listbox" aria-label="Matching cities">
          {results.map((city, i) => (
            <li
              key={city.id}
              id={optionId(i)}
              role="option"
              aria-selected={i === active}
              className={i === active ? 'active' : ''}
              onMouseEnter={() => setActive(i)}
              onClick={() => choose(city)}
            >
              {cityLabel(city)}
            </li>
          ))}
        </ul>
      )}
      {open && message && <p className="suggestions-note">{message}</p>}
      {/* Announces how many cities matched, or why none did. */}
      <p className="visually-hidden" role="status">
        {open && (message || (results.length ? `${results.length} ${results.length === 1 ? 'city' : 'cities'} found` : ''))}
      </p>
    </div>
  );
}
