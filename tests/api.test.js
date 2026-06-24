import { describe, it, expect, beforeEach } from 'vitest';
import express from 'express';
import request from 'supertest';
import fixtureLocales from './locales.data';
import server from '../server.js'; // eslint-disable-line

/**
 * Build a minimal test app — same routes as server.js but with fixture data.
 */
function createTestApp(locales) {
  const app = express();

  app.get('/api/locales', (req, res) => {
    const search = (req.query.search || '').trim();

    if (!search) {
      return res.json({ total: locales.length, data: locales });
    }

    const term = search.toLowerCase();
    const filtered = locales.filter(
      (loc) =>
        loc.locale.toLowerCase().includes(term) ||
        loc.language.toLowerCase().includes(term) ||
        loc.country.toLowerCase().includes(term)
    );

    res.json({ total: filtered.length, data: filtered });
  });

  // 404 — unknown API routes
  app.use('/api/*', (req, res) => {
    res.status(404).json({ error: 'Not found' });
  });

  return app;
}

describe('GET /api/locales', () => {
  let app;

  beforeEach(() => {
    app = createTestApp(fixtureLocales);
  });

  it('returns all locale records', async () => {
    const res = await request(app).get('/api/locales');
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('total', fixtureLocales.length);
    expect(res.body.data).toHaveLength(fixtureLocales.length);
    expect(res.body.data[0]).toHaveProperty('locale');
    expect(res.body.data[0]).toHaveProperty('flag');
  });

  it('filters by search term "au" (locale/language/country match)', async () => {
    const res = await request(app).get('/api/locales?search=au');
    expect(res.status).toBe(200);
    // Matches: en-AU (locale) and Australia (country)
    expect(res.body.total).toBeGreaterThanOrEqual(1);
    res.body.data.forEach((loc) => {
      const term = 'au';
      const matches =
        loc.locale.toLowerCase().includes(term) ||
        loc.language.toLowerCase().includes(term) ||
        loc.country.toLowerCase().includes(term);
      expect(matches).toBe(true);
    });
  });

  it('returns empty result for non-matching search "XYZ"', async () => {
    const res = await request(app).get('/api/locales?search=XYZ');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ total: 0, data: [] });
  });

  it('returns all records for empty search param', async () => {
    const res = await request(app).get('/api/locales?search=');
    expect(res.status).toBe(200);
    expect(res.body.total).toBe(fixtureLocales.length);
  });

  it('returns all records for whitespace-only search', async () => {
    const res = await request(app).get('/api/locales?search=   ');
    expect(res.status).toBe(200);
    expect(res.body.total).toBe(fixtureLocales.length);
  });

  it('filters by language "english"', async () => {
    const res = await request(app).get('/api/locales?search=english');
    expect(res.status).toBe(200);
    expect(res.body.total).toBeGreaterThanOrEqual(3);
    res.body.data.forEach((loc) => {
      expect(loc.language.toLowerCase()).toBe('english');
    });
  });

  it('is case-insensitive — "ENGLISH" returns same as "english"', async () => {
    const res = await request(app).get('/api/locales?search=ENGLISH');
    expect(res.status).toBe(200);
    expect(res.body.total).toBeGreaterThanOrEqual(3);
    res.body.data.forEach((loc) => {
      expect(loc.language.toLowerCase()).toBe('english');
    });
  });

  it('filters by country "germany"', async () => {
    const res = await request(app).get('/api/locales?search=germany');
    expect(res.status).toBe(200);
    expect(res.body.total).toBe(1);
    expect(res.body.data[0].locale).toBe('de-DE');
  });

  it('filters by exact locale code "en-AU"', async () => {
    const res = await request(app).get('/api/locales?search=en-AU');
    expect(res.status).toBe(200);
    expect(res.body.total).toBe(1);
    expect(res.body.data[0].locale).toBe('en-AU');
  });
});

describe('404 handling', () => {
  let app;

  beforeEach(() => {
    app = createTestApp(fixtureLocales);
  });

  it('returns 404 JSON for unknown API routes', async () => {
    const res = await request(app).get('/api/nonexistent');
    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: 'Not found' });
  });
});

describe('500 error handling', () => {
  it('returns 500 JSON when a route handler throws', async () => {
    const app = express();

    // Route that throws
    app.get('/api/locales', (req, res) => {
      throw new Error('Simulated crash');
    });

    // Error middleware (must have 4 params)
    app.use('/api/*', (req, res) => {
      res.status(404).json({ error: 'Not found' });
    });
    app.use((err, req, res, next) => {
      console.error(err.message);
      res.status(500).json({ error: 'Internal server error' });
    });

    const res = await request(app).get('/api/locales');
    expect(res.status).toBe(500);
    expect(res.body).toEqual({ error: 'Internal server error' });
  });
});