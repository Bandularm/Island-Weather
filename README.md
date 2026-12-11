# Island Weather — Ultimate Edition

A responsive Sri Lanka weather dashboard with:
- 30 Sri Lankan cities and towns (including all 25 district capitals/centres represented in the location list)
- Current conditions, feels-like temperature, humidity, wind direction/speed/gusts, pressure, visibility, cloud cover and dew point
- 24-hour hourly forecast and 16-day daily outlook
- Sunrise, sunset and daylight duration
- Temperature and rain-probability charts
- Automatic forecast-based weather notices (not official warnings)
- Air-quality estimates (US AQI, PM2.5, PM10, ozone and NO2)
- Interactive Sri Lanka map with selectable locations
- City comparison, place search, browser geolocation, favourites, Celsius/Fahrenheit and share forecast
- Responsive layout and animated weather scene

## Run locally
1. Extract the ZIP.
2. Open the folder in VS Code.
3. Use Live Server or another local HTTP server to open `index.html`.
4. Internet access is required for weather data, map tiles, fonts and the map library.

## Data and important limitations
- Forecast and air-quality data use Open-Meteo endpoints. The free API is intended for non-commercial use; review Open-Meteo terms and attribution requirements before public/commercial deployment.
- Map tiles are provided by OpenStreetMap contributors.
- Automated notices are generated from forecast thresholds in this app. They are NOT official alerts and must not be presented as government warnings.
- The app is a front-end prototype. For a public production service, add a backend cache, monitoring, rate limiting, privacy policy, accessibility testing, security headers and a verified official-alert integration.
- Browser location requires the user's permission and generally a secure context (HTTPS or localhost).
- The language button is currently a placeholder; Sinhala and Tamil UI translations are a planned enhancement.

## Main files
- `index.html` — page structure
- `styles.css` — responsive design and animation
- `app.js` — API integration, map, charts and interactions
