const KEY = 'weatherly:v1';

const DEFAULTS = {
  units: 'metric',
  city: { id: 292223, name: 'Dubai', admin: 'Dubai', country: 'United Arab Emirates', lat: 25.07725, lon: 55.30927 },
  recent: [],
};

// localStorage can throw (private mode, blocked storage), so every access is guarded.
export function loadSettings() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    if (saved?.city?.lat != null) return { ...DEFAULTS, ...saved };
  } catch {
    /* use defaults */
  }
  return DEFAULTS;
}

export function saveSettings(settings) {
  try {
    localStorage.setItem(KEY, JSON.stringify(settings));
  } catch {
    /* storage unavailable: the app still works, settings just will not persist */
  }
}

/** Most-recent-first list without duplicates, capped at 5. */
export function pushRecent(recent, city) {
  const key = (c) => `${c.lat.toFixed(2)},${c.lon.toFixed(2)}`;
  return [city, ...recent.filter((c) => key(c) !== key(city))].slice(0, 5);
}
