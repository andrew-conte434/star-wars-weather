# StarCast — Star Wars Weather

Enter any city and find out which Star Wars planet its current weather most closely resembles, scored on a scale from **Hoth (0)** to **Mustafar (100)**.

## How it works

Weather data from OpenWeather is normalized into a 5-dimensional vector, then linearly transformed into a single scalar score:

```
v = [temp, humidity, precipitation, cloud cover, wind speed]   each ∈ [0.0, 1.0]

W = [+0.55, -0.15, -0.15, -0.10, -0.05]

raw   = W · v
score = (raw − W_MIN) / W_RANGE   ∈ [0.0, 1.0]
```

Temperature normalization: ≤0°F → 0.0, ≥100°F → 1.0. The affine shift uses the theoretical min/max of `W·v`, so the output is guaranteed in [0, 1] without arbitrary clamping.

The scalar is mapped to one of 20 Star Wars planets ordered cold → hot:

| Score | Planet |
|-------|--------|
| 0–4 | Hoth |
| 5–9 | Mygeeto |
| 10–14 | Kamino |
| 15–19 | Dathomir |
| 20–24 | Dagobah |
| 25–29 | Endor |
| 30–34 | Naboo |
| 35–39 | Alderaan |
| 40–44 | Coruscant |
| 45–49 | Kashyyyk |
| 50–54 | Yavin IV |
| 55–59 | Felucia |
| 60–64 | Rodia |
| 65–69 | Bespin |
| 70–74 | Utapau |
| 75–79 | Ryloth |
| 80–84 | Tatooine |
| 85–89 | Geonosis |
| 90–94 | Sullust |
| 95–100 | Mustafar |

## Tech stack

- **Frontend** — React 19, TypeScript, Vite, Tailwind CSS, TanStack Query, React Router
- **Backend** — Node.js, Express
- **Weather data** — OpenWeather API (key stays server-side, never sent to the browser)

## Setup

Requires Node.js installed natively in your environment (not via Windows Node on WSL).

```bash
cp .env.local.example .env.local
# Add your OpenWeather API key to .env.local
npm install
```

## Running

| Command | Description |
|---------|-------------|
| `npm run dev` | Vite dev server (port 5173) + Express API (port 3001) |
| `npm run build` | Build frontend to `dist/` |
| `npm start` | Serve built frontend + API from Express |

In development, Vite proxies `/api/*` requests to Express so the OpenWeather key is never exposed to the browser.
