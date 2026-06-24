const express = require('express');
const path = require('path');

const locales = require('./data/locales.json');

const app = express();

// Static files
app.use(express.static(path.join(__dirname, 'public')));

// GET /api/locales — list all locales, optional ?search= filter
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

// 500 — global error handler
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});

// Export for testing
module.exports = app;

// Only listen when run directly (not imported in tests)
if (require.main === module) {
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => {
    console.log(`LocaleInfo server listening on http://localhost:${PORT}`);
  });
}