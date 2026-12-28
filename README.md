# Life System
## Run
1. Install Node.js 18 or newer.
2. In this folder run `node server.js` and open http://localhost:8080.

Opening index.html directly works for everything except Strava.

## Connect Strava
1. At https://www.strava.com/settings/api create an app. Strava currently requires a subscription for standard API access.
2. Set "Authorization Callback Domain" to `localhost`.
3. Paste the Client ID and Client Secret into Settings, save, then choose Connect with Strava.

The secret stays in this browser, so use this for personal use only and don't publish your keys.

## Backups
Settings > Export JSON. Data lives per browser and address, so export before switching.
