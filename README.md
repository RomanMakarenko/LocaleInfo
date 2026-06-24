# LocaleInfo — World Locales Reference

A lightweight client-server web application that displays a reference table of all world locales — 197 entries with locale code, language, country, currency, TLD, flag emoji, timezone, and capital city.

![LocaleInfo screenshot](data/locales.jpg)

## Features

- **🌍 197 locales** — all UN member states plus select territories
- **🔍 Instant search** — filter by locale code, language, or country (case-insensitive)
- **🚩 Native emoji flags** — no external image CDN required
- **🌙 Dark mode** — responsive design with light/dark theme support
- **⚡ Fast cold start** — static JSON served with minimal overhead

## Tech Stack

| Layer | Technology |
|-------|-----------|
| **Backend** | Node.js + Express |
| **Data** | Static JSON file (197 locale records) |
| **Flag rendering** | Emoji regional indicators (Unicode) |
| **Frontend** | Vanilla HTML + CSS + JavaScript |
| **Hosting** | Any Node.js host (Render, Railway, Fly.io, etc.) |

## Quick Start

```bash
npm install
npm start
```

Open http://localhost:3000

## Development

```bash
npm install          # Install dependencies
npm start            # Start server on PORT (default 3000)
npm test             # Run test suite (11 tests)
npm run generate     # Regenerate locales from CLDR (if cldr-data installed)
```

## API

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/locales` | Returns all 197 locale records |
| GET | `/api/locales?search=au` | Filters by locale code, language, or country |

Response format: `{ total: number, data: LocaleRecord[] }`

## Data Model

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

## Project Structure

```
LocaleInfo/
├── package.json
├── server.js                 # Express entry point
├── README.md                 # This file
├── data/
│   ├── locales.json          # 197 locale records
│   └── locales.jpg           # Screenshot for README
├── public/
│   ├── index.html            # Main page
│   ├── style.css             # Styling
│   └── app.js                # Client-side logic
├── scripts/
│   └── generate-locales.js   # Data generator (CLDR / fallback)
└── tests/
    ├── api.test.js           # API endpoint tests
    └── locales.data.js       # Test fixture
```

## Deployment

Deploy to any Node.js hosting platform. The app:

- Binds on `$PORT` (default 3000)
- Requires no database
- Requires no build step
- Serves everything from static files

## License

MIT
