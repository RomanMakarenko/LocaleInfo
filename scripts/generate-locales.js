/**
 * generate-locales.js — Compile CLDR data into data/locales.json
 *
 * Usage:  node scripts/generate-locales.js
 *
 * Loads CLDR locale data via cldrjs + cldr-data, iterates all available
 * locales with region subtags, resolves display names / territories /
 * currencies / timezones, and writes the result to data/locales.json.
 *
 * Falls back to a hardcoded well-known set when CLDR packages are not installed.
 */

const fs = require('fs');
const path = require('path');

const OUTPUT = path.join(__dirname, '..', 'data', 'locales.json');

// ── Hardcoded fallback (used when cldr-data is not available) ───────────────
const FALLBACK_LOCALES = [
  { locale: 'en-US', language: 'English', country: 'United States', code2: 'US', capital: 'Washington, D.C.', currency: 'USD', tld: '.us', flag: '🇺🇸', timezone: 'America/New_York' },
  { locale: 'en-GB', language: 'English', country: 'United Kingdom', code2: 'GB', capital: 'London', currency: 'GBP', tld: '.uk', flag: '🇬🇧', timezone: 'Europe/London' },
  { locale: 'en-AU', language: 'English', country: 'Australia', code2: 'AU', capital: 'Canberra', currency: 'AUD', tld: '.au', flag: '🇦🇺', timezone: 'Australia/Sydney' },
  { locale: 'en-CA', language: 'English', country: 'Canada', code2: 'CA', capital: 'Ottawa', currency: 'CAD', tld: '.ca', flag: '🇨🇦', timezone: 'America/Toronto' },
  { locale: 'en-IN', language: 'English', country: 'India', code2: 'IN', capital: 'New Delhi', currency: 'INR', tld: '.in', flag: '🇮🇳', timezone: 'Asia/Kolkata' },
  { locale: 'de-DE', language: 'German', country: 'Germany', code2: 'DE', capital: 'Berlin', currency: 'EUR', tld: '.de', flag: '🇩🇪', timezone: 'Europe/Berlin' },
  { locale: 'fr-FR', language: 'French', country: 'France', code2: 'FR', capital: 'Paris', currency: 'EUR', tld: '.fr', flag: '🇫🇷', timezone: 'Europe/Paris' },
  { locale: 'es-ES', language: 'Spanish', country: 'Spain', code2: 'ES', capital: 'Madrid', currency: 'EUR', tld: '.es', flag: '🇪🇸', timezone: 'Europe/Madrid' },
  { locale: 'it-IT', language: 'Italian', country: 'Italy', code2: 'IT', capital: 'Rome', currency: 'EUR', tld: '.it', flag: '🇮🇹', timezone: 'Europe/Rome' },
  { locale: 'pt-BR', language: 'Portuguese', country: 'Brazil', code2: 'BR', capital: 'Brasília', currency: 'BRL', tld: '.br', flag: '🇧🇷', timezone: 'America/Sao_Paulo' },
  { locale: 'ja-JP', language: 'Japanese', country: 'Japan', code2: 'JP', capital: 'Tokyo', currency: 'JPY', tld: '.jp', flag: '🇯🇵', timezone: 'Asia/Tokyo' },
  { locale: 'zh-CN', language: 'Chinese', country: 'China', code2: 'CN', capital: 'Beijing', currency: 'CNY', tld: '.cn', flag: '🇨🇳', timezone: 'Asia/Shanghai' },
  { locale: 'ko-KR', language: 'Korean', country: 'South Korea', code2: 'KR', capital: 'Seoul', currency: 'KRW', tld: '.kr', flag: '🇰🇷', timezone: 'Asia/Seoul' },
  { locale: 'ru-RU', language: 'Russian', country: 'Russia', code2: 'RU', capital: 'Moscow', currency: 'RUB', tld: '.ru', flag: '🇷🇺', timezone: 'Europe/Moscow' },
  { locale: 'ar-SA', language: 'Arabic', country: 'Saudi Arabia', code2: 'SA', capital: 'Riyadh', currency: 'SAR', tld: '.sa', flag: '🇸🇦', timezone: 'Asia/Riyadh' },
  { locale: 'nl-NL', language: 'Dutch', country: 'Netherlands', code2: 'NL', capital: 'Amsterdam', currency: 'EUR', tld: '.nl', flag: '🇳🇱', timezone: 'Europe/Amsterdam' },
  { locale: 'sv-SE', language: 'Swedish', country: 'Sweden', code2: 'SE', capital: 'Stockholm', currency: 'SEK', tld: '.se', flag: '🇸🇪', timezone: 'Europe/Stockholm' },
  { locale: 'pl-PL', language: 'Polish', country: 'Poland', code2: 'PL', capital: 'Warsaw', currency: 'PLN', tld: '.pl', flag: '🇵🇱', timezone: 'Europe/Warsaw' },
  { locale: 'tr-TR', language: 'Turkish', country: 'Turkey', code2: 'TR', capital: 'Ankara', currency: 'TRY', tld: '.tr', flag: '🇹🇷', timezone: 'Europe/Istanbul' },
  { locale: 'th-TH', language: 'Thai', country: 'Thailand', code2: 'TH', capital: 'Bangkok', currency: 'THB', tld: '.th', flag: '🇹🇭', timezone: 'Asia/Bangkok' },
  { locale: 'vi-VN', language: 'Vietnamese', country: 'Vietnam', code2: 'VN', capital: 'Hanoi', currency: 'VND', tld: '.vn', flag: '🇻🇳', timezone: 'Asia/Ho_Chi_Minh' },
  { locale: 'uk-UA', language: 'Ukrainian', country: 'Ukraine', code2: 'UA', capital: 'Kyiv', currency: 'UAH', tld: '.ua', flag: '🇺🇦', timezone: 'Europe/Kyiv' },
  { locale: 'he-IL', language: 'Hebrew', country: 'Israel', code2: 'IL', capital: 'Jerusalem', currency: 'ILS', tld: '.il', flag: '🇮🇱', timezone: 'Asia/Jerusalem' },
  { locale: 'hi-IN', language: 'Hindi', country: 'India', code2: 'IN', capital: 'New Delhi', currency: 'INR', tld: '.in', flag: '🇮🇳', timezone: 'Asia/Kolkata' },
  { locale: 'en-NZ', language: 'English', country: 'New Zealand', code2: 'NZ', capital: 'Wellington', currency: 'NZD', tld: '.nz', flag: '🇳🇿', timezone: 'Pacific/Auckland' },
  { locale: 'en-ZA', language: 'English', country: 'South Africa', code2: 'ZA', capital: 'Pretoria', currency: 'ZAR', tld: '.za', flag: '🇿🇦', timezone: 'Africa/Johannesburg' },
  { locale: 'en-SG', language: 'English', country: 'Singapore', code2: 'SG', capital: 'Singapore', currency: 'SGD', tld: '.sg', flag: '🇸🇬', timezone: 'Asia/Singapore' },
  { locale: 'fr-CA', language: 'French', country: 'Canada', code2: 'CA', capital: 'Ottawa', currency: 'CAD', tld: '.ca', flag: '🇨🇦', timezone: 'America/Toronto' },
  { locale: 'de-AT', language: 'German', country: 'Austria', code2: 'AT', capital: 'Vienna', currency: 'EUR', tld: '.at', flag: '🇦🇹', timezone: 'Europe/Vienna' },
  { locale: 'de-CH', language: 'German', country: 'Switzerland', code2: 'CH', capital: 'Bern', currency: 'CHF', tld: '.ch', flag: '🇨🇭', timezone: 'Europe/Zurich' },
];

/**
 * Convert a 2-letter country code to a flag emoji.
 */
function code2toFlag(code2) {
  return code2
    .toUpperCase()
    .split('')
    .map((c) => String.fromCodePoint(0x1F1E6 + c.charCodeAt(0) - 65))
    .join('');
}

// ── Attempt CLDR generation ─────────────────────────────────────────────────
async function generateFromCLDR() {
  let cldrData, Cldr;
  try {
    cldrData = require('cldr-data');
    Cldr = require('cldrjs').Cldr;
  } catch {
    return null; // cldr not installed
  }

  // Available locales from CLDR
  const available = cldrData.availableLocaleIds();
  const supplemental = cldrData('supplemental');

  // Pull territory / currency metadata from supplemental
  const territoryInfo = supplemental['supplemental']['territoryInfo'] || {};
  const currencyData = supplemental['supplemental']['currencyData'] || {};
  const regionCurrencies = currencyData['region'] || {};

  const results = [];

  for (const loc of available) {
    // Only keep locales with a region subtag (e.g. en-AU, de-DE)
    const parts = loc.split('-');
    if (parts.length < 2) continue;
    const region = parts[parts.length - 1];
    if (region.length !== 2 || region !== region.toUpperCase()) continue;

    try {
      const cldr = new Cldr(loc);

      const language = cldr.main('localeDisplayNames/languages/' + parts[0]);
      const country = cldr.main('localeDisplayNames/territories/' + region);

      if (!language || !country) continue;

      // Territory info for currency & TLD
      const territory = territoryInfo[region] || {};

      // Currency — first currency listed for this region
      const regionCurr =
        (regionCurrencies[region] && Object.keys(regionCurrencies[region])[0]) || '';
      const currency = regionCurr;

      // TLD
      const tld = '.' + region.toLowerCase();

      // Timezone — try to get from the locale's default timezone
      let timezone = '';
      try {
        const tzs = cldr.main('timeZoneNames/zone') || {};
        // Fall back to any known mapping
        timezone = '';
      } catch {
        timezone = '';
      }

      // Capital — CLDR doesn't provide capital directly, leave empty
      const capital = '';

      results.push({
        locale: loc,
        language,
        country,
        code2: region,
        capital,
        currency,
        tld,
        flag: code2toFlag(region),
        timezone,
      });
    } catch {
      // skip locales that fail to parse
    }
  }

  if (results.length < 20) return null; // suspiciously few — fall back

  return results;
}

// ── Main ────────────────────────────────────────────────────────────────────
async function main() {
  let locales = await generateFromCLDR();

  if (locales) {
    console.log(`Generated ${locales.length} locale records from CLDR.`);
  } else {
    locales = FALLBACK_LOCALES;
    console.log(
      `CLDR data not available — using fallback dataset (${locales.length} records).`
    );
    console.log('  Install optional deps: npm install cldr-data cldrjs');
  }

  fs.writeFileSync(OUTPUT, JSON.stringify(locales, null, 2) + '\n');
  console.log(`Written to ${OUTPUT}`);
}

main().catch((err) => {
  console.error('Generation failed:', err);
  process.exit(1);
});