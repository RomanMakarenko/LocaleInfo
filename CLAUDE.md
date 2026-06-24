# LocaleInfo — World Locales Reference

A lightweight client-server web application that displays a reference table of world locales. Each entry includes locale code, language, country, currency, TLD, flag emoji, timezone, and capital city.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| **Backend** | Node.js + Express |
| **Data** | Static JSON file generated from CLDR data |
| **Flag rendering** | Emoji regional indicators (generated from ISO 3166-1 alpha-2 codes) |
| **Frontend** | Vanilla HTML + CSS + JavaScript (no framework) |
| **Hosting** | Render.com / Railway.app / Fly.io (free tier) |
| **Deployment** | GitHub → auto-deploy |

## Project Structure

```
LocaleInfo/
├── package.json
├── CLAUDE.md
├── server.js                 # Express entry point
├── data/
│   └── locales.json          # Compiled locales dataset
├── public/
│   ├── index.html            # Main page
│   ├── style.css             # Styling
│   └── app.js                # Client-side logic
├── scripts/
│   └── generate-locales.js   # One-time data generator
└── .gitignore
```

## Data Model

Each locale record in `locales.json`:

```json
{
  "locale": "en-AU",
  "language": "English",
  "country": "Australia",
  "code2": "AU",
  "capital": "Canberra",
  "currency": "AUD",
  "tld": ".au",
  "flag": "🇦🇺",
  "timezone": "Australia/Sydney"
}
```

## API

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/locales` | Return all locale records |
| GET | `/api/locales?search=au` | Filter by locale code, language, or country |

Static files served from `/public/`.

## Flag Emoji Conversion

Flags are rendered using Unicode regional indicator symbols, derived from the ISO 3166-1 alpha-2 country code:

```js
code2.toUpperCase().split('').map(c =>
  String.fromCodePoint(0x1F1E6 + c.charCodeAt(0) - 65)
).join('')
```

No external image CDN or asset downloads required.

## Hosting Requirements

- Node.js runtime
- Static file serving
- Environment variable `PORT` for bind port (Express fallback to 3000)
- No database required
- No build step required

## Development

```bash
npm install
node scripts/generate-locales.js   # (optional) regenerate data
node server.js
```

Open http://localhost:3000

## Design Goals

- **Simplicity** — single-process, zero external services
- **Portability** — deployable to any free Node.js host with no extra configuration
- **Offline-capable data** — all locale data ships with the repo, no runtime API calls for content
- **Fast cold start** — static JSON served with minimal overhead