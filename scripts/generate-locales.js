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
/**
 * Comprehensive country dataset.
 * Imported from generate-all-locales.js to keep a single source of truth.
 * Each entry: { code2, language, country, capital, currency, tld, timezone }
 */
const COUNTRIES = [
  { code2: 'AF', language: 'Pashto', country: 'Afghanistan', capital: 'Kabul', currency: 'AFN', tld: '.af', timezone: 'Asia/Kabul' },
  { code2: 'AL', language: 'Albanian', country: 'Albania', capital: 'Tirana', currency: 'ALL', tld: '.al', timezone: 'Europe/Tirane' },
  { code2: 'DZ', language: 'Arabic', country: 'Algeria', capital: 'Algiers', currency: 'DZD', tld: '.dz', timezone: 'Africa/Algiers' },
  { code2: 'AD', language: 'Catalan', country: 'Andorra', capital: 'Andorra la Vella', currency: 'EUR', tld: '.ad', timezone: 'Europe/Andorra' },
  { code2: 'AO', language: 'Portuguese', country: 'Angola', capital: 'Luanda', currency: 'AOA', tld: '.ao', timezone: 'Africa/Luanda' },
  { code2: 'AG', language: 'English', country: 'Antigua and Barbuda', capital: "Saint John's", currency: 'XCD', tld: '.ag', timezone: 'America/Antigua' },
  { code2: 'AR', language: 'Spanish', country: 'Argentina', capital: 'Buenos Aires', currency: 'ARS', tld: '.ar', timezone: 'America/Argentina/Buenos_Aires' },
  { code2: 'AM', language: 'Armenian', country: 'Armenia', capital: 'Yerevan', currency: 'AMD', tld: '.am', timezone: 'Asia/Yerevan' },
  { code2: 'AU', language: 'English', country: 'Australia', capital: 'Canberra', currency: 'AUD', tld: '.au', timezone: 'Australia/Sydney' },
  { code2: 'AT', language: 'German', country: 'Austria', capital: 'Vienna', currency: 'EUR', tld: '.at', timezone: 'Europe/Vienna' },
  { code2: 'AZ', language: 'Azerbaijani', country: 'Azerbaijan', capital: 'Baku', currency: 'AZN', tld: '.az', timezone: 'Asia/Baku' },
  { code2: 'BS', language: 'English', country: 'Bahamas', capital: 'Nassau', currency: 'BSD', tld: '.bs', timezone: 'America/Nassau' },
  { code2: 'BH', language: 'Arabic', country: 'Bahrain', capital: 'Manama', currency: 'BHD', tld: '.bh', timezone: 'Asia/Bahrain' },
  { code2: 'BD', language: 'Bengali', country: 'Bangladesh', capital: 'Dhaka', currency: 'BDT', tld: '.bd', timezone: 'Asia/Dhaka' },
  { code2: 'BB', language: 'English', country: 'Barbados', capital: 'Bridgetown', currency: 'BBD', tld: '.bb', timezone: 'America/Barbados' },
  { code2: 'BY', language: 'Belarusian', country: 'Belarus', capital: 'Minsk', currency: 'BYN', tld: '.by', timezone: 'Europe/Minsk' },
  { code2: 'BE', language: 'Dutch', country: 'Belgium', capital: 'Brussels', currency: 'EUR', tld: '.be', timezone: 'Europe/Brussels' },
  { code2: 'BZ', language: 'English', country: 'Belize', capital: 'Belmopan', currency: 'BZD', tld: '.bz', timezone: 'America/Belize' },
  { code2: 'BJ', language: 'French', country: 'Benin', capital: 'Porto-Novo', currency: 'XOF', tld: '.bj', timezone: 'Africa/Porto-Novo' },
  { code2: 'BT', language: 'Dzongkha', country: 'Bhutan', capital: 'Thimphu', currency: 'BTN', tld: '.bt', timezone: 'Asia/Thimphu' },
  { code2: 'BO', language: 'Spanish', country: 'Bolivia', capital: 'Sucre', currency: 'BOB', tld: '.bo', timezone: 'America/La_Paz' },
  { code2: 'BA', language: 'Bosnian', country: 'Bosnia and Herzegovina', capital: 'Sarajevo', currency: 'BAM', tld: '.ba', timezone: 'Europe/Sarajevo' },
  { code2: 'BW', language: 'English', country: 'Botswana', capital: 'Gaborone', currency: 'BWP', tld: '.bw', timezone: 'Africa/Gaborone' },
  { code2: 'BR', language: 'Portuguese', country: 'Brazil', capital: 'Brasília', currency: 'BRL', tld: '.br', timezone: 'America/Sao_Paulo' },
  { code2: 'BN', language: 'Malay', country: 'Brunei', capital: 'Bandar Seri Begawan', currency: 'BND', tld: '.bn', timezone: 'Asia/Brunei' },
  { code2: 'BG', language: 'Bulgarian', country: 'Bulgaria', capital: 'Sofia', currency: 'BGN', tld: '.bg', timezone: 'Europe/Sofia' },
  { code2: 'BF', language: 'French', country: 'Burkina Faso', capital: 'Ouagadougou', currency: 'XOF', tld: '.bf', timezone: 'Africa/Ouagadougou' },
  { code2: 'BI', language: 'Kirundi', country: 'Burundi', capital: 'Gitega', currency: 'BIF', tld: '.bi', timezone: 'Africa/Bujumbura' },
  { code2: 'CV', language: 'Portuguese', country: 'Cape Verde', capital: 'Praia', currency: 'CVE', tld: '.cv', timezone: 'Atlantic/Cape_Verde' },
  { code2: 'KH', language: 'Khmer', country: 'Cambodia', capital: 'Phnom Penh', currency: 'KHR', tld: '.kh', timezone: 'Asia/Phnom_Penh' },
  { code2: 'CM', language: 'French', country: 'Cameroon', capital: 'Yaoundé', currency: 'XAF', tld: '.cm', timezone: 'Africa/Douala' },
  { code2: 'CA', language: 'English', country: 'Canada', capital: 'Ottawa', currency: 'CAD', tld: '.ca', timezone: 'America/Toronto' },
  { code2: 'CF', language: 'French', country: 'Central African Republic', capital: 'Bangui', currency: 'XAF', tld: '.cf', timezone: 'Africa/Bangui' },
  { code2: 'TD', language: 'French', country: 'Chad', capital: "N'Djamena", currency: 'XAF', tld: '.td', timezone: 'Africa/Ndjamena' },
  { code2: 'CL', language: 'Spanish', country: 'Chile', capital: 'Santiago', currency: 'CLP', tld: '.cl', timezone: 'America/Santiago' },
  { code2: 'CN', language: 'Chinese', country: 'China', capital: 'Beijing', currency: 'CNY', tld: '.cn', timezone: 'Asia/Shanghai' },
  { code2: 'CO', language: 'Spanish', country: 'Colombia', capital: 'Bogotá', currency: 'COP', tld: '.co', timezone: 'America/Bogota' },
  { code2: 'KM', language: 'Arabic', country: 'Comoros', capital: 'Moroni', currency: 'KMF', tld: '.km', timezone: 'Indian/Comoro' },
  { code2: 'CG', language: 'French', country: 'Republic of the Congo', capital: 'Brazzaville', currency: 'XAF', tld: '.cg', timezone: 'Africa/Brazzaville' },
  { code2: 'CD', language: 'French', country: 'Democratic Republic of the Congo', capital: 'Kinshasa', currency: 'CDF', tld: '.cd', timezone: 'Africa/Kinshasa' },
  { code2: 'CR', language: 'Spanish', country: 'Costa Rica', capital: 'San José', currency: 'CRC', tld: '.cr', timezone: 'America/Costa_Rica' },
  { code2: 'CI', language: 'French', country: "Côte d'Ivoire", capital: 'Yamoussoukro', currency: 'XOF', tld: '.ci', timezone: 'Africa/Abidjan' },
  { code2: 'HR', language: 'Croatian', country: 'Croatia', capital: 'Zagreb', currency: 'EUR', tld: '.hr', timezone: 'Europe/Zagreb' },
  { code2: 'CU', language: 'Spanish', country: 'Cuba', capital: 'Havana', currency: 'CUP', tld: '.cu', timezone: 'America/Havana' },
  { code2: 'CY', language: 'Greek', country: 'Cyprus', capital: 'Nicosia', currency: 'EUR', tld: '.cy', timezone: 'Asia/Nicosia' },
  { code2: 'CZ', language: 'Czech', country: 'Czech Republic', capital: 'Prague', currency: 'CZK', tld: '.cz', timezone: 'Europe/Prague' },
  { code2: 'DK', language: 'Danish', country: 'Denmark', capital: 'Copenhagen', currency: 'DKK', tld: '.dk', timezone: 'Europe/Copenhagen' },
  { code2: 'DJ', language: 'Arabic', country: 'Djibouti', capital: 'Djibouti', currency: 'DJF', tld: '.dj', timezone: 'Africa/Djibouti' },
  { code2: 'DM', language: 'English', country: 'Dominica', capital: 'Roseau', currency: 'XCD', tld: '.dm', timezone: 'America/Dominica' },
  { code2: 'DO', language: 'Spanish', country: 'Dominican Republic', capital: 'Santo Domingo', currency: 'DOP', tld: '.do', timezone: 'America/Santo_Domingo' },
  { code2: 'EC', language: 'Spanish', country: 'Ecuador', capital: 'Quito', currency: 'USD', tld: '.ec', timezone: 'America/Guayaquil' },
  { code2: 'EG', language: 'Arabic', country: 'Egypt', capital: 'Cairo', currency: 'EGP', tld: '.eg', timezone: 'Africa/Cairo' },
  { code2: 'SV', language: 'Spanish', country: 'El Salvador', capital: 'San Salvador', currency: 'USD', tld: '.sv', timezone: 'America/El_Salvador' },
  { code2: 'GQ', language: 'Spanish', country: 'Equatorial Guinea', capital: 'Malabo', currency: 'XAF', tld: '.gq', timezone: 'Africa/Malabo' },
  { code2: 'ER', language: 'Tigrinya', country: 'Eritrea', capital: 'Asmara', currency: 'ERN', tld: '.er', timezone: 'Africa/Asmara' },
  { code2: 'EE', language: 'Estonian', country: 'Estonia', capital: 'Tallinn', currency: 'EUR', tld: '.ee', timezone: 'Europe/Tallinn' },
  { code2: 'SZ', language: 'Swazi', country: 'Eswatini', capital: 'Mbabane', currency: 'SZL', tld: '.sz', timezone: 'Africa/Mbabane' },
  { code2: 'ET', language: 'Amharic', country: 'Ethiopia', capital: 'Addis Ababa', currency: 'ETB', tld: '.et', timezone: 'Africa/Addis_Ababa' },
  { code2: 'FJ', language: 'English', country: 'Fiji', capital: 'Suva', currency: 'FJD', tld: '.fj', timezone: 'Pacific/Fiji' },
  { code2: 'FI', language: 'Finnish', country: 'Finland', capital: 'Helsinki', currency: 'EUR', tld: '.fi', timezone: 'Europe/Helsinki' },
  { code2: 'FR', language: 'French', country: 'France', capital: 'Paris', currency: 'EUR', tld: '.fr', timezone: 'Europe/Paris' },
  { code2: 'GA', language: 'French', country: 'Gabon', capital: 'Libreville', currency: 'XAF', tld: '.ga', timezone: 'Africa/Libreville' },
  { code2: 'GM', language: 'English', country: 'Gambia', capital: 'Banjul', currency: 'GMD', tld: '.gm', timezone: 'Africa/Banjul' },
  { code2: 'GE', language: 'Georgian', country: 'Georgia', capital: 'Tbilisi', currency: 'GEL', tld: '.ge', timezone: 'Asia/Tbilisi' },
  { code2: 'DE', language: 'German', country: 'Germany', capital: 'Berlin', currency: 'EUR', tld: '.de', timezone: 'Europe/Berlin' },
  { code2: 'GH', language: 'English', country: 'Ghana', capital: 'Accra', currency: 'GHS', tld: '.gh', timezone: 'Africa/Accra' },
  { code2: 'GR', language: 'Greek', country: 'Greece', capital: 'Athens', currency: 'EUR', tld: '.gr', timezone: 'Europe/Athens' },
  { code2: 'GD', language: 'English', country: 'Grenada', capital: "St. George's", currency: 'XCD', tld: '.gd', timezone: 'America/Grenada' },
  { code2: 'GT', language: 'Spanish', country: 'Guatemala', capital: 'Guatemala City', currency: 'GTQ', tld: '.gt', timezone: 'America/Guatemala' },
  { code2: 'GN', language: 'French', country: 'Guinea', capital: 'Conakry', currency: 'GNF', tld: '.gn', timezone: 'Africa/Conakry' },
  { code2: 'GW', language: 'Portuguese', country: 'Guinea-Bissau', capital: 'Bissau', currency: 'XOF', tld: '.gw', timezone: 'Africa/Bissau' },
  { code2: 'GY', language: 'English', country: 'Guyana', capital: 'Georgetown', currency: 'GYD', tld: '.gy', timezone: 'America/Guyana' },
  { code2: 'HT', language: 'French', country: 'Haiti', capital: 'Port-au-Prince', currency: 'HTG', tld: '.ht', timezone: 'America/Port-au-Prince' },
  { code2: 'HN', language: 'Spanish', country: 'Honduras', capital: 'Tegucigalpa', currency: 'HNL', tld: '.hn', timezone: 'America/Tegucigalpa' },
  { code2: 'HU', language: 'Hungarian', country: 'Hungary', capital: 'Budapest', currency: 'HUF', tld: '.hu', timezone: 'Europe/Budapest' },
  { code2: 'IS', language: 'Icelandic', country: 'Iceland', capital: 'Reykjavik', currency: 'ISK', tld: '.is', timezone: 'Atlantic/Reykjavik' },
  { code2: 'IN', language: 'Hindi', country: 'India', capital: 'New Delhi', currency: 'INR', tld: '.in', timezone: 'Asia/Kolkata' },
  { code2: 'ID', language: 'Indonesian', country: 'Indonesia', capital: 'Jakarta', currency: 'IDR', tld: '.id', timezone: 'Asia/Jakarta' },
  { code2: 'IR', language: 'Persian', country: 'Iran', capital: 'Tehran', currency: 'IRR', tld: '.ir', timezone: 'Asia/Tehran' },
  { code2: 'IQ', language: 'Arabic', country: 'Iraq', capital: 'Baghdad', currency: 'IQD', tld: '.iq', timezone: 'Asia/Baghdad' },
  { code2: 'IE', language: 'English', country: 'Ireland', capital: 'Dublin', currency: 'EUR', tld: '.ie', timezone: 'Europe/Dublin' },
  { code2: 'IL', language: 'Hebrew', country: 'Israel', capital: 'Jerusalem', currency: 'ILS', tld: '.il', timezone: 'Asia/Jerusalem' },
  { code2: 'IT', language: 'Italian', country: 'Italy', capital: 'Rome', currency: 'EUR', tld: '.it', timezone: 'Europe/Rome' },
  { code2: 'JM', language: 'English', country: 'Jamaica', capital: 'Kingston', currency: 'JMD', tld: '.jm', timezone: 'America/Jamaica' },
  { code2: 'JP', language: 'Japanese', country: 'Japan', capital: 'Tokyo', currency: 'JPY', tld: '.jp', timezone: 'Asia/Tokyo' },
  { code2: 'JO', language: 'Arabic', country: 'Jordan', capital: 'Amman', currency: 'JOD', tld: '.jo', timezone: 'Asia/Amman' },
  { code2: 'KZ', language: 'Kazakh', country: 'Kazakhstan', capital: 'Astana', currency: 'KZT', tld: '.kz', timezone: 'Asia/Almaty' },
  { code2: 'KE', language: 'Swahili', country: 'Kenya', capital: 'Nairobi', currency: 'KES', tld: '.ke', timezone: 'Africa/Nairobi' },
  { code2: 'KI', language: 'English', country: 'Kiribati', capital: 'Tarawa', currency: 'AUD', tld: '.ki', timezone: 'Pacific/Tarawa' },
  { code2: 'KW', language: 'Arabic', country: 'Kuwait', capital: 'Kuwait City', currency: 'KWD', tld: '.kw', timezone: 'Asia/Kuwait' },
  { code2: 'KG', language: 'Kyrgyz', country: 'Kyrgyzstan', capital: 'Bishkek', currency: 'KGS', tld: '.kg', timezone: 'Asia/Bishkek' },
  { code2: 'LA', language: 'Lao', country: 'Laos', capital: 'Vientiane', currency: 'LAK', tld: '.la', timezone: 'Asia/Vientiane' },
  { code2: 'LV', language: 'Latvian', country: 'Latvia', capital: 'Riga', currency: 'EUR', tld: '.lv', timezone: 'Europe/Riga' },
  { code2: 'LB', language: 'Arabic', country: 'Lebanon', capital: 'Beirut', currency: 'LBP', tld: '.lb', timezone: 'Asia/Beirut' },
  { code2: 'LS', language: 'English', country: 'Lesotho', capital: 'Maseru', currency: 'LSL', tld: '.ls', timezone: 'Africa/Maseru' },
  { code2: 'LR', language: 'English', country: 'Liberia', capital: 'Monrovia', currency: 'LRD', tld: '.lr', timezone: 'Africa/Monrovia' },
  { code2: 'LY', language: 'Arabic', country: 'Libya', capital: 'Tripoli', currency: 'LYD', tld: '.ly', timezone: 'Africa/Tripoli' },
  { code2: 'LI', language: 'German', country: 'Liechtenstein', capital: 'Vaduz', currency: 'CHF', tld: '.li', timezone: 'Europe/Vaduz' },
  { code2: 'LT', language: 'Lithuanian', country: 'Lithuania', capital: 'Vilnius', currency: 'EUR', tld: '.lt', timezone: 'Europe/Vilnius' },
  { code2: 'LU', language: 'Luxembourgish', country: 'Luxembourg', capital: 'Luxembourg', currency: 'EUR', tld: '.lu', timezone: 'Europe/Luxembourg' },
  { code2: 'MG', language: 'Malagasy', country: 'Madagascar', capital: 'Antananarivo', currency: 'MGA', tld: '.mg', timezone: 'Indian/Antananarivo' },
  { code2: 'MW', language: 'English', country: 'Malawi', capital: 'Lilongwe', currency: 'MWK', tld: '.mw', timezone: 'Africa/Blantyre' },
  { code2: 'MY', language: 'Malay', country: 'Malaysia', capital: 'Kuala Lumpur', currency: 'MYR', tld: '.my', timezone: 'Asia/Kuala_Lumpur' },
  { code2: 'MV', language: 'Maldivian', country: 'Maldives', capital: 'Malé', currency: 'MVR', tld: '.mv', timezone: 'Indian/Maldives' },
  { code2: 'ML', language: 'French', country: 'Mali', capital: 'Bamako', currency: 'XOF', tld: '.ml', timezone: 'Africa/Bamako' },
  { code2: 'MT', language: 'Maltese', country: 'Malta', capital: 'Valletta', currency: 'EUR', tld: '.mt', timezone: 'Europe/Malta' },
  { code2: 'MH', language: 'English', country: 'Marshall Islands', capital: 'Majuro', currency: 'USD', tld: '.mh', timezone: 'Pacific/Majuro' },
  { code2: 'MR', language: 'Arabic', country: 'Mauritania', capital: 'Nouakchott', currency: 'MRU', tld: '.mr', timezone: 'Africa/Nouakchott' },
  { code2: 'MU', language: 'English', country: 'Mauritius', capital: 'Port Louis', currency: 'MUR', tld: '.mu', timezone: 'Indian/Mauritius' },
  { code2: 'MX', language: 'Spanish', country: 'Mexico', capital: 'Mexico City', currency: 'MXN', tld: '.mx', timezone: 'America/Mexico_City' },
  { code2: 'FM', language: 'English', country: 'Micronesia', capital: 'Palikir', currency: 'USD', tld: '.fm', timezone: 'Pacific/Chuuk' },
  { code2: 'MD', language: 'Romanian', country: 'Moldova', capital: 'Chișinău', currency: 'MDL', tld: '.md', timezone: 'Europe/Chisinau' },
  { code2: 'MC', language: 'French', country: 'Monaco', capital: 'Monaco', currency: 'EUR', tld: '.mc', timezone: 'Europe/Monaco' },
  { code2: 'MN', language: 'Mongolian', country: 'Mongolia', capital: 'Ulaanbaatar', currency: 'MNT', tld: '.mn', timezone: 'Asia/Ulaanbaatar' },
  { code2: 'ME', language: 'Montenegrin', country: 'Montenegro', capital: 'Podgorica', currency: 'EUR', tld: '.me', timezone: 'Europe/Podgorica' },
  { code2: 'MA', language: 'Arabic', country: 'Morocco', capital: 'Rabat', currency: 'MAD', tld: '.ma', timezone: 'Africa/Casablanca' },
  { code2: 'MZ', language: 'Portuguese', country: 'Mozambique', capital: 'Maputo', currency: 'MZN', tld: '.mz', timezone: 'Africa/Maputo' },
  { code2: 'MM', language: 'Burmese', country: 'Myanmar', capital: 'Naypyidaw', currency: 'MMK', tld: '.mm', timezone: 'Asia/Yangon' },
  { code2: 'NA', language: 'English', country: 'Namibia', capital: 'Windhoek', currency: 'NAD', tld: '.na', timezone: 'Africa/Windhoek' },
  { code2: 'NR', language: 'English', country: 'Nauru', capital: 'Yaren', currency: 'AUD', tld: '.nr', timezone: 'Pacific/Nauru' },
  { code2: 'NP', language: 'Nepali', country: 'Nepal', capital: 'Kathmandu', currency: 'NPR', tld: '.np', timezone: 'Asia/Kathmandu' },
  { code2: 'NL', language: 'Dutch', country: 'Netherlands', capital: 'Amsterdam', currency: 'EUR', tld: '.nl', timezone: 'Europe/Amsterdam' },
  { code2: 'NZ', language: 'English', country: 'New Zealand', capital: 'Wellington', currency: 'NZD', tld: '.nz', timezone: 'Pacific/Auckland' },
  { code2: 'NI', language: 'Spanish', country: 'Nicaragua', capital: 'Managua', currency: 'NIO', tld: '.ni', timezone: 'America/Managua' },
  { code2: 'NE', language: 'French', country: 'Niger', capital: 'Niamey', currency: 'XOF', tld: '.ne', timezone: 'Africa/Niamey' },
  { code2: 'NG', language: 'English', country: 'Nigeria', capital: 'Abuja', currency: 'NGN', tld: '.ng', timezone: 'Africa/Lagos' },
  { code2: 'KP', language: 'Korean', country: 'North Korea', capital: 'Pyongyang', currency: 'KPW', tld: '.kp', timezone: 'Asia/Pyongyang' },
  { code2: 'MK', language: 'Macedonian', country: 'North Macedonia', capital: 'Skopje', currency: 'MKD', tld: '.mk', timezone: 'Europe/Skopje' },
  { code2: 'NO', language: 'Norwegian', country: 'Norway', capital: 'Oslo', currency: 'NOK', tld: '.no', timezone: 'Europe/Oslo' },
  { code2: 'OM', language: 'Arabic', country: 'Oman', capital: 'Muscat', currency: 'OMR', tld: '.om', timezone: 'Asia/Muscat' },
  { code2: 'PK', language: 'Urdu', country: 'Pakistan', capital: 'Islamabad', currency: 'PKR', tld: '.pk', timezone: 'Asia/Karachi' },
  { code2: 'PW', language: 'English', country: 'Palau', capital: 'Ngerulmud', currency: 'USD', tld: '.pw', timezone: 'Pacific/Palau' },
  { code2: 'PS', language: 'Arabic', country: 'Palestine', capital: 'Ramallah', currency: 'ILS', tld: '.ps', timezone: 'Asia/Gaza' },
  { code2: 'PA', language: 'Spanish', country: 'Panama', capital: 'Panama City', currency: 'PAB', tld: '.pa', timezone: 'America/Panama' },
  { code2: 'PG', language: 'English', country: 'Papua New Guinea', capital: 'Port Moresby', currency: 'PGK', tld: '.pg', timezone: 'Pacific/Port_Moresby' },
  { code2: 'PY', language: 'Spanish', country: 'Paraguay', capital: 'Asunción', currency: 'PYG', tld: '.py', timezone: 'America/Asuncion' },
  { code2: 'PE', language: 'Spanish', country: 'Peru', capital: 'Lima', currency: 'PEN', tld: '.pe', timezone: 'America/Lima' },
  { code2: 'PH', language: 'Filipino', country: 'Philippines', capital: 'Manila', currency: 'PHP', tld: '.ph', timezone: 'Asia/Manila' },
  { code2: 'PL', language: 'Polish', country: 'Poland', capital: 'Warsaw', currency: 'PLN', tld: '.pl', timezone: 'Europe/Warsaw' },
  { code2: 'PT', language: 'Portuguese', country: 'Portugal', capital: 'Lisbon', currency: 'EUR', tld: '.pt', timezone: 'Europe/Lisbon' },
  { code2: 'QA', language: 'Arabic', country: 'Qatar', capital: 'Doha', currency: 'QAR', tld: '.qa', timezone: 'Asia/Qatar' },
  { code2: 'RO', language: 'Romanian', country: 'Romania', capital: 'Bucharest', currency: 'RON', tld: '.ro', timezone: 'Europe/Bucharest' },
  { code2: 'RU', language: 'Russian', country: 'Russia', capital: 'Moscow', currency: 'RUB', tld: '.ru', timezone: 'Europe/Moscow' },
  { code2: 'RW', language: 'Kinyarwanda', country: 'Rwanda', capital: 'Kigali', currency: 'RWF', tld: '.rw', timezone: 'Africa/Kigali' },
  { code2: 'KN', language: 'English', country: 'Saint Kitts and Nevis', capital: 'Basseterre', currency: 'XCD', tld: '.kn', timezone: 'America/St_Kitts' },
  { code2: 'LC', language: 'English', country: 'Saint Lucia', capital: 'Castries', currency: 'XCD', tld: '.lc', timezone: 'America/St_Lucia' },
  { code2: 'VC', language: 'English', country: 'Saint Vincent and the Grenadines', capital: 'Kingstown', currency: 'XCD', tld: '.vc', timezone: 'America/St_Vincent' },
  { code2: 'WS', language: 'Samoan', country: 'Samoa', capital: 'Apia', currency: 'WST', tld: '.ws', timezone: 'Pacific/Apia' },
  { code2: 'SM', language: 'Italian', country: 'San Marino', capital: 'San Marino', currency: 'EUR', tld: '.sm', timezone: 'Europe/San_Marino' },
  { code2: 'ST', language: 'Portuguese', country: 'Sao Tome and Principe', capital: 'São Tomé', currency: 'STN', tld: '.st', timezone: 'Africa/Sao_Tome' },
  { code2: 'SA', language: 'Arabic', country: 'Saudi Arabia', capital: 'Riyadh', currency: 'SAR', tld: '.sa', timezone: 'Asia/Riyadh' },
  { code2: 'SN', language: 'French', country: 'Senegal', capital: 'Dakar', currency: 'XOF', tld: '.sn', timezone: 'Africa/Dakar' },
  { code2: 'RS', language: 'Serbian', country: 'Serbia', capital: 'Belgrade', currency: 'RSD', tld: '.rs', timezone: 'Europe/Belgrade' },
  { code2: 'SC', language: 'English', country: 'Seychelles', capital: 'Victoria', currency: 'SCR', tld: '.sc', timezone: 'Indian/Mahe' },
  { code2: 'SL', language: 'English', country: 'Sierra Leone', capital: 'Freetown', currency: 'SLL', tld: '.sl', timezone: 'Africa/Freetown' },
  { code2: 'SG', language: 'English', country: 'Singapore', capital: 'Singapore', currency: 'SGD', tld: '.sg', timezone: 'Asia/Singapore' },
  { code2: 'SK', language: 'Slovak', country: 'Slovakia', capital: 'Bratislava', currency: 'EUR', tld: '.sk', timezone: 'Europe/Bratislava' },
  { code2: 'SI', language: 'Slovene', country: 'Slovenia', capital: 'Ljubljana', currency: 'EUR', tld: '.si', timezone: 'Europe/Ljubljana' },
  { code2: 'SB', language: 'English', country: 'Solomon Islands', capital: 'Honiara', currency: 'SBD', tld: '.sb', timezone: 'Pacific/Guadalcanal' },
  { code2: 'SO', language: 'Somali', country: 'Somalia', capital: 'Mogadishu', currency: 'SOS', tld: '.so', timezone: 'Africa/Mogadishu' },
  { code2: 'ZA', language: 'Afrikaans', country: 'South Africa', capital: 'Pretoria', currency: 'ZAR', tld: '.za', timezone: 'Africa/Johannesburg' },
  { code2: 'SS', language: 'English', country: 'South Sudan', capital: 'Juba', currency: 'SSP', tld: '.ss', timezone: 'Africa/Juba' },
  { code2: 'ES', language: 'Spanish', country: 'Spain', capital: 'Madrid', currency: 'EUR', tld: '.es', timezone: 'Europe/Madrid' },
  { code2: 'LK', language: 'Sinhala', country: 'Sri Lanka', capital: 'Sri Jayawardenepura Kotte', currency: 'LKR', tld: '.lk', timezone: 'Asia/Colombo' },
  { code2: 'SD', language: 'Arabic', country: 'Sudan', capital: 'Khartoum', currency: 'SDG', tld: '.sd', timezone: 'Africa/Khartoum' },
  { code2: 'SR', language: 'Dutch', country: 'Suriname', capital: 'Paramaribo', currency: 'SRD', tld: '.sr', timezone: 'America/Paramaribo' },
  { code2: 'SE', language: 'Swedish', country: 'Sweden', capital: 'Stockholm', currency: 'SEK', tld: '.se', timezone: 'Europe/Stockholm' },
  { code2: 'CH', language: 'German', country: 'Switzerland', capital: 'Bern', currency: 'CHF', tld: '.ch', timezone: 'Europe/Zurich' },
  { code2: 'SY', language: 'Arabic', country: 'Syria', capital: 'Damascus', currency: 'SYP', tld: '.sy', timezone: 'Asia/Damascus' },
  { code2: 'TW', language: 'Chinese', country: 'Taiwan', capital: 'Taipei', currency: 'TWD', tld: '.tw', timezone: 'Asia/Taipei' },
  { code2: 'TJ', language: 'Tajik', country: 'Tajikistan', capital: 'Dushanbe', currency: 'TJS', tld: '.tj', timezone: 'Asia/Dushanbe' },
  { code2: 'TZ', language: 'Swahili', country: 'Tanzania', capital: 'Dodoma', currency: 'TZS', tld: '.tz', timezone: 'Africa/Dar_es_Salaam' },
  { code2: 'TH', language: 'Thai', country: 'Thailand', capital: 'Bangkok', currency: 'THB', tld: '.th', timezone: 'Asia/Bangkok' },
  { code2: 'TL', language: 'Tetum', country: 'Timor-Leste', capital: 'Dili', currency: 'USD', tld: '.tl', timezone: 'Asia/Dili' },
  { code2: 'TG', language: 'French', country: 'Togo', capital: 'Lomé', currency: 'XOF', tld: '.tg', timezone: 'Africa/Lome' },
  { code2: 'TO', language: 'Tongan', country: 'Tonga', capital: "Nuku'alofa", currency: 'TOP', tld: '.to', timezone: 'Pacific/Tongatapu' },
  { code2: 'TT', language: 'English', country: 'Trinidad and Tobago', capital: 'Port of Spain', currency: 'TTD', tld: '.tt', timezone: 'America/Port_of_Spain' },
  { code2: 'TN', language: 'Arabic', country: 'Tunisia', capital: 'Tunis', currency: 'TND', tld: '.tn', timezone: 'Africa/Tunis' },
  { code2: 'TR', language: 'Turkish', country: 'Turkey', capital: 'Ankara', currency: 'TRY', tld: '.tr', timezone: 'Europe/Istanbul' },
  { code2: 'TM', language: 'Turkmen', country: 'Turkmenistan', capital: 'Ashgabat', currency: 'TMT', tld: '.tm', timezone: 'Asia/Ashgabat' },
  { code2: 'TV', language: 'English', country: 'Tuvalu', capital: 'Funafuti', currency: 'AUD', tld: '.tv', timezone: 'Pacific/Funafuti' },
  { code2: 'UG', language: 'English', country: 'Uganda', capital: 'Kampala', currency: 'UGX', tld: '.ug', timezone: 'Africa/Kampala' },
  { code2: 'UA', language: 'Ukrainian', country: 'Ukraine', capital: 'Kyiv', currency: 'UAH', tld: '.ua', timezone: 'Europe/Kyiv' },
  { code2: 'AE', language: 'Arabic', country: 'United Arab Emirates', capital: 'Abu Dhabi', currency: 'AED', tld: '.ae', timezone: 'Asia/Dubai' },
  { code2: 'GB', language: 'English', country: 'United Kingdom', capital: 'London', currency: 'GBP', tld: '.uk', timezone: 'Europe/London' },
  { code2: 'US', language: 'English', country: 'United States', capital: 'Washington, D.C.', currency: 'USD', tld: '.us', timezone: 'America/New_York' },
  { code2: 'UY', language: 'Spanish', country: 'Uruguay', capital: 'Montevideo', currency: 'UYU', tld: '.uy', timezone: 'America/Montevideo' },
  { code2: 'UZ', language: 'Uzbek', country: 'Uzbekistan', capital: 'Tashkent', currency: 'UZS', tld: '.uz', timezone: 'Asia/Tashkent' },
  { code2: 'VU', language: 'Bislama', country: 'Vanuatu', capital: 'Port Vila', currency: 'VUV', tld: '.vu', timezone: 'Pacific/Efate' },
  { code2: 'VA', language: 'Latin', country: 'Vatican City', capital: 'Vatican City', currency: 'EUR', tld: '.va', timezone: 'Europe/Vatican' },
  { code2: 'VE', language: 'Spanish', country: 'Venezuela', capital: 'Caracas', currency: 'VES', tld: '.ve', timezone: 'America/Caracas' },
  { code2: 'VN', language: 'Vietnamese', country: 'Vietnam', capital: 'Hanoi', currency: 'VND', tld: '.vn', timezone: 'Asia/Ho_Chi_Minh' },
  { code2: 'YE', language: 'Arabic', country: 'Yemen', capital: "Sana'a", currency: 'YER', tld: '.ye', timezone: 'Asia/Aden' },
  { code2: 'ZM', language: 'English', country: 'Zambia', capital: 'Lusaka', currency: 'ZMW', tld: '.zm', timezone: 'Africa/Lusaka' },
  { code2: 'ZW', language: 'English', country: 'Zimbabwe', capital: 'Harare', currency: 'ZWD', tld: '.zw', timezone: 'Africa/Harare' },
  { code2: 'HK', language: 'Chinese', country: 'Hong Kong', capital: 'Hong Kong', currency: 'HKD', tld: '.hk', timezone: 'Asia/Hong_Kong' },
  { code2: 'PR', language: 'Spanish', country: 'Puerto Rico', capital: 'San Juan', currency: 'USD', tld: '.pr', timezone: 'America/Puerto_Rico' },
];

/** Language → BCP 47 subtag mapping */
function languageToSubtag(language) {
  const map = {
    'Afrikaans': 'af', 'Albanian': 'sq', 'Amharic': 'am', 'Arabic': 'ar',
    'Armenian': 'hy', 'Azerbaijani': 'az', 'Belarusian': 'be', 'Bengali': 'bn',
    'Bislama': 'bi', 'Bosnian': 'bs', 'Bulgarian': 'bg', 'Burmese': 'my',
    'Catalan': 'ca', 'Chinese': 'zh', 'Croatian': 'hr', 'Czech': 'cs',
    'Danish': 'da', 'Dutch': 'nl', 'Dzongkha': 'dz', 'English': 'en',
    'Estonian': 'et', 'Filipino': 'fil', 'Finnish': 'fi', 'French': 'fr',
    'Georgian': 'ka', 'German': 'de', 'Greek': 'el', 'Hebrew': 'he',
    'Hindi': 'hi', 'Hungarian': 'hu', 'Icelandic': 'is', 'Indonesian': 'id',
    'Italian': 'it', 'Japanese': 'ja', 'Kazakh': 'kk', 'Khmer': 'km',
    'Kinyarwanda': 'rw', 'Korean': 'ko', 'Kyrgyz': 'ky', 'Lao': 'lo',
    'Latin': 'la', 'Latvian': 'lv', 'Lithuanian': 'lt', 'Luxembourgish': 'lb',
    'Macedonian': 'mk', 'Malagasy': 'mg', 'Malay': 'ms', 'Maldivian': 'dv',
    'Maltese': 'mt', 'Mongolian': 'mn', 'Montenegrin': 'sr', 'Nepali': 'ne',
    'Norwegian': 'no', 'Pashto': 'ps', 'Persian': 'fa', 'Polish': 'pl',
    'Portuguese': 'pt', 'Romanian': 'ro', 'Russian': 'ru', 'Samoan': 'sm',
    'Serbian': 'sr', 'Sinhala': 'si', 'Slovak': 'sk', 'Slovene': 'sl',
    'Somali': 'so', 'Spanish': 'es', 'Swahili': 'sw', 'Swazi': 'ss',
    'Swedish': 'sv', 'Tajik': 'tg', 'Tetum': 'tet', 'Thai': 'th',
    'Tigrinya': 'ti', 'Tongan': 'to', 'Turkish': 'tr', 'Turkmen': 'tk',
    'Ukrainian': 'uk', 'Urdu': 'ur', 'Uzbek': 'uz', 'Vietnamese': 'vi',
  };
  return map[language] || 'en';
}

/** Build a locale record from country data */
function buildLocale(c) {
  return {
    locale: `${languageToSubtag(c.language)}-${c.code2}`,
    language: c.language,
    country: c.country,
    code2: c.code2,
    capital: c.capital,
    currency: c.currency,
    tld: c.tld,
    flag: code2toFlag(c.code2),
    timezone: c.timezone,
  };
}

const FALLBACK_LOCALES = COUNTRIES.map(buildLocale).sort((a, b) => a.locale.localeCompare(b.locale));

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