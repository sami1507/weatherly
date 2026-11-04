import test from 'node:test';
import assert from 'node:assert/strict';
import {
  describe,
  themeFor,
  fmtHour,
  fmtClock,
  fmtDay,
  fmtTemp,
  nextHours,
  uvLabel,
  compass,
  spanPercent,
  cityLabel,
} from './weather.js';

test('describe maps WMO codes and switches icon at night', () => {
  assert.deepEqual(describe(0, true), { label: 'Clear sky', icon: '☀️', group: 'clear' });
  assert.equal(describe(0, false).icon, '🌙');
  assert.equal(describe(95).group, 'storm');
  assert.equal(describe(12345).label, 'Unknown');
});

test('themeFor picks a background per condition and time of day', () => {
  assert.equal(themeFor(0, true), 'clear-day');
  assert.equal(themeFor(0, false), 'clear-night');
  assert.equal(themeFor(63, true), 'rain');
  assert.equal(themeFor(63, false), 'rain-night');
});

test('formatters', () => {
  assert.equal(fmtTemp(21.6), '22°');
  assert.equal(fmtTemp(-0.4), '0°'); // never show "-0°"
  assert.equal(fmtTemp(-3.6), '-4°');
  assert.equal(fmtHour('2026-11-04T00:00'), '12 AM');
  assert.equal(fmtHour('2026-11-04T13:00'), '1 PM');
  assert.equal(fmtHour('2026-11-04T13:00', true), 'Now');
  assert.equal(fmtClock('2026-11-04T06:12'), '6:12 AM');
  assert.equal(fmtClock('2026-11-04T18:45'), '6:45 PM');
  assert.equal(fmtDay('2026-11-04', 0), 'Today');
  assert.equal(fmtDay('2026-11-05', 1), 'Thu');
});

test('nextHours starts at the current hour and respects the count', () => {
  const time = Array.from({ length: 48 }, (_, i) => {
    const day = i < 24 ? '04' : '05';
    return `2026-11-${day}T${String(i % 24).padStart(2, '0')}:00`;
  });
  const hourly = {
    time,
    temperature_2m: time.map((_, i) => i),
    weather_code: time.map(() => 1),
    is_day: time.map((_, i) => (i % 24 >= 6 && i % 24 < 18 ? 1 : 0)),
    precipitation_probability: time.map(() => 10),
  };
  const hours = nextHours(hourly, '2026-11-04T14:15', 24);
  assert.equal(hours.length, 24);
  assert.equal(hours[0].time, '2026-11-04T14:00');
  assert.equal(hours[0].temp, 14);
  assert.equal(hours[23].time, '2026-11-05T13:00');
  assert.equal(hours[0].isDay, true);
});

test('uvLabel buckets', () => {
  assert.equal(uvLabel(1), 'Low');
  assert.equal(uvLabel(4), 'Moderate');
  assert.equal(uvLabel(7), 'High');
  assert.equal(uvLabel(9), 'Very high');
  assert.equal(uvLabel(12), 'Extreme');
});

test('compass converts degrees to a direction', () => {
  assert.equal(compass(0), 'N');
  assert.equal(compass(90), 'E');
  assert.equal(compass(225), 'SW');
  assert.equal(compass(359), 'N');
  assert.equal(compass(-90), 'W');
});

test('spanPercent', () => {
  assert.equal(spanPercent(5, 0, 10), 0.5);
  assert.equal(spanPercent(5, 5, 5), 0);
});

test('cityLabel skips duplicates and missing parts', () => {
  assert.equal(cityLabel({ name: 'Paris', admin: 'Île-de-France', country: 'France' }), 'Paris, Île-de-France, France');
  assert.equal(cityLabel({ name: 'Singapore', admin: 'Singapore', country: 'Singapore' }), 'Singapore, Singapore');
  assert.equal(cityLabel({ name: 'Somewhere' }), 'Somewhere');
});
