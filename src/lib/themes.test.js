// Guards the weather themes' text contrast. Small text always sits on a glass panel,
// which adds contrast, so the bare gradient checks here are a floor, not the full
// picture: 4.5:1 against the bottom stop (the footer sits on it) and 3:1 against
// the top stop (only the large logo and panel-backed controls sit there).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const css = readFileSync(new URL('../styles.css', import.meta.url), 'utf8');

const themes = [...css.matchAll(/\.scene\[data-theme='([a-z-]+)'\] \{ --g1: (#[0-9a-f]{6}); --g2: (#[0-9a-f]{6}); \}/g)].map(
  ([, name, g1, g2]) => ({ name, g1, g2 }),
);

// The rule that switches bright skies to dark text: its selectors and its --text value.
const darkRule = css.match(/((?:\.scene\[data-theme='[a-z-]+'\],?\s*)+)\{[^}]*--text: (#[0-9a-f]{6})/);
const darkThemes = [...darkRule[1].matchAll(/'([a-z-]+)'/g)].map((m) => m[1]);
const darkText = darkRule[2];
const lightText = css.match(/\.scene \{[^}]*--text: (#[0-9a-f]{6})/)[1];

const luminance = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const lin = (c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
};
const contrast = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

test('every weather theme is defined and parsed', () => {
  assert.equal(themes.length, 12);
  assert.deepEqual(darkThemes.sort(), ['clear-day', 'cloudy', 'fog', 'snow']);
});

for (const { name, g1, g2 } of themes) {
  const text = darkThemes.includes(name) ? darkText : lightText;
  test(`${name}: text keeps its contrast against the gradient`, () => {
    assert.ok(contrast(text, g2) >= 4.5, `${text} on ${g2} is ${contrast(text, g2).toFixed(2)}:1`);
    assert.ok(contrast(text, g1) >= 3, `${text} on ${g1} is ${contrast(text, g1).toFixed(2)}:1`);
  });
}
