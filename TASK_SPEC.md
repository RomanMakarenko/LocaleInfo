# LocaleInfo — Server Implementation Task Specification

## 1. Overview

Implement the backend for **LocaleInfo**, a lightweight client-server web application that displays a reference table of world locales. The project currently exists only as a specification (`CLAUDE.md`). No source code, data files, or dependencies have been created.

This task covers: project initialisation, Express server, static asset serving, API endpoints with search, CLDR-based locale data generation, locale JSON fixture data, and automated tests.

Design goals: single-process, zero external services, offline-capable data, fast cold start, deployable to any free Node.js host (Render.com / Railway.app / Fly.io).

---

## 2. Requirements

### 2.1 Tech Stack (as specified)

| Layer | Technology |
|-------|-----------|
| **Runtime** | Node.js (>=18 LTS) |
| **Framework** | Express |
| **Data** | Static JSON generated from CLDR via `cldrjs` / `cldr-data` |
| **Flag rendering** | Unicode regional indicator symbols from ISO 3166-1 alpha-2 |
| **Frontend** | Vanilla HTML + CSS + JavaScript (no framework) |
| **Testing** | Vitest + Supertest |
| **Hosting** | Render.com / Railway.app / Fly.io (free tier) |

### 2.2 Functional Requirements

| ID | Requirement | Priority |
|----|-------------|----------|
| FR1 | Express server binds on `PORT` env var, fallback to 3000 | P0 |
| FR2 | Serve static files from `public/` directory | P0 |
| FR3 | `GET /api/locales` returns all locale records as JSON | P0 |
| FR4 | `GET /api/locales?search=<term>` filters by locale code, language, or country (case-insensitive, substring match) | P0 |
| FR5 | Server returns 404 for unknown routes | P1 |
| FR6 | Server returns proper JSON error responses for unexpected errors (500) | P1 |
| FR7 | CORS headers set to allow the same-origin and local dev on different ports | P1 |
| FR8 | Locale records are generated from CLDR data via a CLI script | P1 |
| FR9 | Generated locale dataset includes 240+ records covering known locales | P1 |
| FR10 | A minimal index.html is served at `/` that fetches and renders the locale table from the API | P1 |

### 2.3 Non-Functional Requirements

| ID | Requirement | Priority |
|----|-------------|----------|
| NFR1 | Cold start under 500ms on free-tier Node hosts | P0 |
| NFR2 | No runtime API calls for content — all data ships in the repo | P0 |
| NFR3 | No database required | P0 |
| NFR4 | No build step required | P0 |
| NFR5 | Test suite covers API endpoints (happy path + edge cases) | P1 |
| NFR6 | Code follows CommonJS (require/module.exports) for Node.js compatibility | P1 |
| NFR7 | All npm dependencies are listed in package.json with locked versions | P1 |

---

## 3. Project Structure

```
LocaleInfo/
├── package.json            # Dependencies + scripts
├── CLAUDE.md               # Project spec (existing)
├── TASK_SPEC.md            # This file
├── .gitignore              # Node ignores
├── server.js               # Express entry point
├── data/
│   └── locales.json        # Compiled locales dataset (committed to repo)
├── public/
│   ├── index.html          # Main page
│   ├── style.css           # Styling
│   └── app.js              # Client-side logic
├── scripts/
│   └── generate-locales.js # One-time data generator from CLDR
└── tests/
    ├── api.test.js         # API integration tests (Supertest)
    └── locales.data.js     # Shared test data helper
```

---

## 4. Data Model

### 4.1 Locale Record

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

### 4.2 Locale Identifier

The `locale` field follows BCP 47 format: `<language code>-<region code>` (e.g. `en-AU`, `de-DE`, `ja-JP`).

### 4.3 Flag Emoji Derivation

```js
code2.toUpperCase().split('').map(c =>
  String.fromCodePoint(0x1F1E6 + c.charCodeAt(0) - 65)
).join('')
```

### 4.4 Data Source

The JSON dataset is generated from CLDR via the `cldrjs` + `cldr-data` npm packages. The generator script:

1. Loads CLDR locale data (display names, territories, currencies)
2. Iterates over all available locales with region subtags
3. For each locale, resolves: language display name, country display name, ISO alpha-2 code, capital city, currency code + symbol, top-level domain, timezone
4. Generates the flag emoji from the ISO alpha-2 code
5. Writes the compiled array to `data/locales.json`

**Fallback data**: The generator must handle missing CLDR fields gracefully (e.g., missing capital → empty string, missing timezone → first available zone or empty string). A minimum viable dataset of 20+ well-known locales is hardcoded as a fallback for when CLDR data is unavailable.

---

## 5. API Specification

### 5.1 `GET /api/locales`

Returns all locale records.

**Response 200:**
```json
{
  "total": 240,
  "data": [ { ... locale record ... }, ... ]
}
```

### 5.2 `GET /api/locales?search=<term>`

Filters records where `locale` code, `language`, or `country` contains the search term (case-insensitive).

**Response 200:**
```json
{
  "total": 3,
  "data": [ ... matching records ... ]
}
```

**Edge cases:**
- Empty search term (`?search=`): returns all records (same as no param)
- No matches: returns `{ "total": 0, "data": [] }`
- Whitespace-only search: trimmed to empty, returns all records
- Search is applied across 3 fields (`locale`, `language`, `country`) with OR logic

### 5.3 Unhandled Routes

Any non-static non-API route returns a 404 JSON response:
```json
{ "error": "Not found" }
```

### 5.4 Error Responses

Server errors return:
```json
{ "error": "Internal server error" }
```
with HTTP 500 status.

---

## 6. Frontend Specification

### 6.1 `public/index.html`

Serves a single-page table of locales. On load, fetches `GET /api/locales`, renders a searchable table.

### 6.2 `public/style.css`

Clean, responsive styling. Dark/light neutral theme. Table with sticky header, search input, row hover.

### 6.3 `public/app.js`

- Fetches `/api/locales` on page load
- Renders the table into the DOM
- Debounced search input (300ms) that calls `/api/locales?search=<term>` and re-renders the table
- Shows loading state while fetching, and a "No results" state for empty results

---

## 7. Test Specification

### 7.1 Test Framework

- **Runner**: Vitest
- **HTTP assertions**: Supertest
- **Test data**: A static subset fixture (`tests/locales.data.js`) with 5–10 known locale records

### 7.2 Test Cases (`tests/api.test.js`)

| # | Test | Expected |
|---|------|----------|
| 1 | `GET /api/locales` returns 200 with all records | `res.body.data.length` matches fixture count |
| 2 | `GET /api/locales?search=au` returns matching records | Matches `au` in locale/language/country |
| 3 | `GET /api/locales?search=XYZ` (no matches) | `total: 0`, `data: []` |
| 4 | `GET /api/locales?search=` (empty search) | Returns all records |
| 5 | `GET /api/locales?search=  ` (whitespace) | Returns all records |
| 6 | `GET /api/locales?search=english` | Returns all English locales |
| 7 | `GET /api/locales?search=ENGLISH` (case insensitive) | Returns all English locales |
| 8 | `GET /api/locales?search=germany` | Returns German locales |
| 9 | `GET /api/locales?search=en-AU` (locale code match) | Returns specifically `en-AU` |
| 10 | `GET /unknown-route` | 404 JSON response |
| 11 | Server returns 500 on JSON parse error (if middleware throws) | 500 JSON error response |

### 7.3 Test Harness

The test imports the Express app (without calling `.listen()`) and uses Supertest to make requests, so tests are fast and don't require a running server.

Where the server loads JSON from disk, tests inject a fixture via `app.locals.locales` or by stubbing the data path.

---

## 8. Implementation Plan

### Phase 1 — Project scaffolding

- Initialise `package.json` (`npm init`)
- Create `.gitignore` (node_modules, .env, etc.)
- Install dependencies: `express`
- Install devDependencies: `vitest`, `supertest`
- Install generator dependencies: `cldrjs`, `cldr-data` (as optional dependencies)

### Phase 2 — Server + API

- Create `server.js` with Express app
- Load `data/locales.json` into memory at startup
- Implement `GET /api/locales` with search filtering
- Serve static files from `public/`
- Handle 404s and 500s

### Phase 3 — Locale data

- Create `data/` directory with a starter `locales.json` (minimum 20 well-known locales hand-crafted)
- Create `scripts/generate-locales.js` CLDR-based generator

### Phase 4 — Frontend

- Create `public/index.html`, `public/style.css`, `public/app.js`

### Phase 5 — Tests

- Create `tests/locales.data.js` with fixture data
- Create `tests/api.test.js` with all test cases

### Phase 6 — Verification

- Run tests and verify all pass
- Verify `node server.js` starts and serves pages
- Verify `GET /api/locales?search=...` returns correct results

---

## 9. Acceptance Criteria

1. `npm start` boots the server on the specified port
2. `GET /api/locales` returns a JSON array of locale objects
3. `GET /api/locales?search=au` correctly filters results
4. `GET /api/locales?search=xyz` returns an empty result set
5. Unknown routes return a 404 JSON
6. `npm test` passes all tests
7. Static files (`/index.html`, `/style.css`, `/app.js`) are served correctly
8. The locale generator script runs with `node scripts/generate-locales.js`
9. All data ships with the repo — no runtime API calls
10. No database required

---

## 10. Out of Scope

- Authentication / authorisation
- Database integration
- Docker / containerisation
- CI/CD pipeline configuration
- HTTPS configuration (handled by hosting platform)
- Rate limiting
- Pagination (the dataset is small enough to return all at once)
- Sort / order parameters
- Live search suggestions / autocomplete
- i18n / localisation of the UI itself
- PWA / offline service worker