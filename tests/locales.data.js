/**
 * Locale fixture data for tests.
 * A representative subset of 12 locale records covering multiple continents & languages.
 */
const fixtureLocales = [
  { locale: 'en-US', language: 'English', country: 'United States', code2: 'US', capital: 'Washington, D.C.', currency: 'USD', tld: '.us', flag: '🇺🇸', timezone: 'America/New_York' },
  { locale: 'en-GB', language: 'English', country: 'United Kingdom', code2: 'GB', capital: 'London', currency: 'GBP', tld: '.uk', flag: '🇬🇧', timezone: 'Europe/London' },
  { locale: 'en-AU', language: 'English', country: 'Australia', code2: 'AU', capital: 'Canberra', currency: 'AUD', tld: '.au', flag: '🇦🇺', timezone: 'Australia/Sydney' },
  { locale: 'de-DE', language: 'German', country: 'Germany', code2: 'DE', capital: 'Berlin', currency: 'EUR', tld: '.de', flag: '🇩🇪', timezone: 'Europe/Berlin' },
  { locale: 'fr-FR', language: 'French', country: 'France', code2: 'FR', capital: 'Paris', currency: 'EUR', tld: '.fr', flag: '🇫🇷', timezone: 'Europe/Paris' },
  { locale: 'ja-JP', language: 'Japanese', country: 'Japan', code2: 'JP', capital: 'Tokyo', currency: 'JPY', tld: '.jp', flag: '🇯🇵', timezone: 'Asia/Tokyo' },
  { locale: 'uk-UA', language: 'Ukrainian', country: 'Ukraine', code2: 'UA', capital: 'Kyiv', currency: 'UAH', tld: '.ua', flag: '🇺🇦', timezone: 'Europe/Kyiv' },
  { locale: 'pt-BR', language: 'Portuguese', country: 'Brazil', code2: 'BR', capital: 'Brasília', currency: 'BRL', tld: '.br', flag: '🇧🇷', timezone: 'America/Sao_Paulo' },
  { locale: 'ar-SA', language: 'Arabic', country: 'Saudi Arabia', code2: 'SA', capital: 'Riyadh', currency: 'SAR', tld: '.sa', flag: '🇸🇦', timezone: 'Asia/Riyadh' },
  { locale: 'zh-CN', language: 'Chinese', country: 'China', code2: 'CN', capital: 'Beijing', currency: 'CNY', tld: '.cn', flag: '🇨🇳', timezone: 'Asia/Shanghai' },
  { locale: 'ru-RU', language: 'Russian', country: 'Russia', code2: 'RU', capital: 'Moscow', currency: 'RUB', tld: '.ru', flag: '🇷🇺', timezone: 'Europe/Moscow' },
  { locale: 'ko-KR', language: 'Korean', country: 'South Korea', code2: 'KR', capital: 'Seoul', currency: 'KRW', tld: '.kr', flag: '🇰🇷', timezone: 'Asia/Seoul' },
];

export default fixtureLocales;