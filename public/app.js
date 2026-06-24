/* ── State ──────────────────────────────────────────────────────────────── */
let searchTimeout = null;

/* ── DOM refs ───────────────────────────────────────────────────────────── */
const $ = (sel) => document.querySelector(sel);
const searchInput = $('#search');
const countEl = $('#count');
const loadingEl = $('#loading');
const errorEl = $('#error');
const emptyEl = $('#empty');
const tableEl = $('#locales-table');
const tbody = $('#locales-body');

/* ── Fetch & render ─────────────────────────────────────────────────────── */
async function fetchLocales(search) {
  const params = search ? `?search=${encodeURIComponent(search)}` : '';
  const res = await fetch(`/api/locales${params}`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

function renderTable({ total, data }) {
  // Update count
  countEl.textContent = `${total} locale${total !== 1 ? 's' : ''}`;

  // Empty state
  if (total === 0) {
    tableEl.classList.add('hidden');
    emptyEl.classList.remove('hidden');
    return;
  }

  emptyEl.classList.add('hidden');
  tableEl.classList.remove('hidden');

  tbody.innerHTML = data
    .map(
      (loc) => `
    <tr>
      <td>${loc.flag}</td>
      <td><code>${esc(loc.locale)}</code></td>
      <td>${esc(loc.language)}</td>
      <td>${esc(loc.country)}</td>
      <td>${esc(loc.capital || '—')}</td>
      <td>${esc(loc.currency)}</td>
      <td>${esc(loc.tld)}</td>
      <td>${esc(loc.timezone || '—')}</td>
    </tr>`
    )
    .join('');
}

function esc(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

/* ── UI states ──────────────────────────────────────────────────────────── */
function showLoading() {
  loadingEl.classList.remove('hidden');
  errorEl.classList.add('hidden');
  emptyEl.classList.add('hidden');
  tableEl.classList.add('hidden');
  countEl.textContent = '';
}

function showError(msg) {
  loadingEl.classList.add('hidden');
  errorEl.classList.remove('hidden');
  errorEl.textContent = msg;
  emptyEl.classList.add('hidden');
  tableEl.classList.add('hidden');
  countEl.textContent = '';
}

/* ── Load ───────────────────────────────────────────────────────────────── */
async function load(search) {
  showLoading();
  try {
    const result = await fetchLocales(search);
    renderTable(result);
  } catch (err) {
    showError('Failed to load locales. Please try again.');
    console.error(err);
  } finally {
    loadingEl.classList.add('hidden');
  }
}

/* ── Search debounce ─────────────────────────────────────────────────────── */
searchInput.addEventListener('input', () => {
  clearTimeout(searchTimeout);
  searchTimeout = setTimeout(() => {
    load(searchInput.value);
  }, 300);
});

/* ── Init ────────────────────────────────────────────────────────────────── */
load('');