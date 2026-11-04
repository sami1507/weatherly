# ⛅ Weatherly — Live Weather

A beautiful **live weather app** built with **React 19** and **Vite**. Search any city in the world and get current conditions, an hourly strip, and a 7-day forecast, on a background that changes with the weather. Powered by the free [Open-Meteo](https://open-meteo.com/) API: **no API key needed**.

[![Live demo](https://img.shields.io/badge/live-demo-3b82f6?style=for-the-badge&logo=githubpages&logoColor=white)](https://sami1507.github.io/weatherly/)
[![CI](https://github.com/sami1507/weatherly/actions/workflows/deploy.yml/badge.svg)](https://github.com/sami1507/weatherly/actions/workflows/deploy.yml)
![React](https://img.shields.io/badge/React-19-61dafb?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646cff?logo=vite&logoColor=white)
![License](https://img.shields.io/badge/license-MIT-green)

**👉 [Try it live](https://sami1507.github.io/weatherly/)**

![Weatherly screenshot](docs/screenshot.png)

## ✨ Features

- 🔍 **City search** with debounced suggestions and full keyboard support (↑ ↓ Enter Esc)
- 📍 **"Use my location"** button (uses the browser's geolocation, only when you click it)
- 🌡️ **Current conditions**: temperature, feels-like, humidity, wind and direction, pressure, UV index, sunrise and sunset
- 🕐 **Next 24 hours** strip with day/night icons and rain chance
- 📅 **7-day forecast** with temperature range bars
- 🎨 **Dynamic theme**: the background changes for clear, cloudy, rain, storm, snow and fog, day and night
- °C / °F toggle, and your last cities are saved as quick chips
- Loading skeletons, error state with retry, and in-flight requests cancelled with `AbortController`
- Responsive, down to small phones

## 🚀 Getting started

```bash
git clone https://github.com/sami1507/weatherly.git
cd weatherly
npm install
npm run dev
```

Then open the URL Vite prints (usually http://localhost:5173).

| Command           | What it does                         |
| ----------------- | ------------------------------------ |
| `npm run dev`     | Start the dev server with hot reload |
| `npm run build`   | Production build into `dist/`        |
| `npm run preview` | Serve the production build locally   |
| `npm test`        | Run the unit tests (Node test runner) |

## 🧠 How it works

- **Two API calls** to Open-Meteo: the geocoding endpoint turns a city name into coordinates, and the forecast endpoint returns current, hourly and daily data in a single request ([`src/lib/api.js`](src/lib/api.js)).
- **Pure helpers** in [`src/lib/weather.js`](src/lib/weather.js) map WMO weather codes to labels, icons and themes, slice the next 24 hours, and format times. They use plain string handling for times, so the output never shifts with the viewer's timezone. They are unit tested in [`src/lib/weather.test.js`](src/lib/weather.test.js).
- **Races are handled**: every search and forecast request is cancelled when a newer one starts, so a slow response can never overwrite a fresher one.
- **Settings** (units, last city, recent cities) are saved with a guarded `localStorage` wrapper.

## 📁 Project structure

```
src/
├── App.jsx               # data fetching, settings, layout
├── styles.css            # glassmorphism UI + weather themes
├── lib/
│   ├── api.js            # Open-Meteo requests
│   ├── weather.js        # pure helpers (tested)
│   ├── weather.test.js
│   └── storage.js        # localStorage wrapper
└── components/
    ├── SearchBox.jsx
    ├── Current.jsx
    ├── Hourly.jsx
    ├── Daily.jsx
    └── Details.jsx
```

## 🛣️ Ideas for next steps

- Air quality and precipitation charts
- Weather alerts
- Installable PWA with offline cache
- Arabic / RTL translation

## 🙏 Credits

Weather data by [Open-Meteo.com](https://open-meteo.com/) (CC BY 4.0).

## 📄 License

[MIT](LICENSE)
