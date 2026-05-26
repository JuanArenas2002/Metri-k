/**
 * Mapeo de nombre de país (varias grafías) → ISO 3166-1 alpha-2.
 * Usado para renderizar banderas con `react-country-flag`.
 */
export const PAIS_ISO2: Record<string, string> = {
  // A
  'Afghanistan':'AF','Albania':'AL','Algeria':'DZ','Andorra':'AD','Angola':'AO',
  'Antigua and Barbuda':'AG','Argentina':'AR','Armenia':'AM','Australia':'AU',
  'Austria':'AT','Azerbaijan':'AZ',
  // B
  'Bahamas':'BS','Bahrain':'BH','Bangladesh':'BD','Barbados':'BB','Belarus':'BY',
  'Belgium':'BE','Belize':'BZ','Benin':'BJ','Bhutan':'BT','Bolivia':'BO',
  'Bosnia and Herzegovina':'BA','Bosnia Herzegovina':'BA','Botswana':'BW',
  'Brazil':'BR','Brunei':'BN','Brunei Darussalam':'BN','Bulgaria':'BG',
  'Burkina Faso':'BF','Burundi':'BI',
  // C
  'Cabo Verde':'CV','Cambodia':'KH','Cameroon':'CM','Canada':'CA',
  'Cape Verde':'CV','Central African Republic':'CF','Chad':'TD','Chile':'CL',
  'China':'CN','Colombia':'CO','Comoros':'KM','Congo':'CG',
  'Democratic Republic of the Congo':'CD','Costa Rica':'CR','Croatia':'HR',
  'Cuba':'CU','Cyprus':'CY','Czech Republic':'CZ','Czechia':'CZ',
  // D
  'Denmark':'DK','Djibouti':'DJ','Dominican Republic':'DO',
  // E
  'Ecuador':'EC','Egypt':'EG','El Salvador':'SV','Equatorial Guinea':'GQ',
  'Eritrea':'ER','Estonia':'EE','Eswatini':'SZ','Ethiopia':'ET',
  // F
  'Fiji':'FJ','Finland':'FI','France':'FR','French Guiana':'GF',
  // G
  'Gabon':'GA','Gambia':'GM','Georgia':'GE','Germany':'DE','Ghana':'GH',
  'Greece':'GR','Guatemala':'GT','Guinea':'GN','Guinea-Bissau':'GW',
  'Guyana':'GY',
  // H
  'Haiti':'HT','Honduras':'HN','Hong Kong':'HK','Hungary':'HU',
  // I
  'Iceland':'IS','India':'IN','Indonesia':'ID','Iran':'IR','Iraq':'IQ',
  'Ireland':'IE','Israel':'IL','Italy':'IT','Ivory Coast':'CI',
  "Côte d'Ivoire":'CI',
  // J
  'Jamaica':'JM','Japan':'JP','Jordan':'JO',
  // K
  'Kazakhstan':'KZ','Kenya':'KE','Kosovo':'XK','Kuwait':'KW','Kyrgyzstan':'KG',
  // L
  'Laos':'LA','Latvia':'LV','Lebanon':'LB','Lesotho':'LS','Liberia':'LR',
  'Libya':'LY','Liechtenstein':'LI','Lithuania':'LT','Luxembourg':'LU',
  // M
  'Macau':'MO','Macao':'MO','Madagascar':'MG','Malawi':'MW','Malaysia':'MY',
  'Maldives':'MV','Mali':'ML','Malta':'MT','Mauritania':'MR','Mauritius':'MU',
  'Mexico':'MX','Moldova':'MD','Monaco':'MC','Mongolia':'MN','Montenegro':'ME',
  'Morocco':'MA','Mozambique':'MZ','Myanmar':'MM',
  // N
  'Namibia':'NA','Nepal':'NP','Netherlands':'NL','New Caledonia':'NC',
  'New Zealand':'NZ','Nicaragua':'NI','Niger':'NE','Nigeria':'NG',
  'North Korea':'KP','North Macedonia':'MK','Macedonia':'MK',
  'Republic of Macedonia':'MK','Norway':'NO',
  "Democratic People's Republic of Korea":'KP',
  // O
  'Oman':'OM',
  // P
  'Pakistan':'PK','Palestine':'PS','Palestinian Territory':'PS',
  'Panama':'PA','Papua New Guinea':'PG','Paraguay':'PY','Peru':'PE',
  'Philippines':'PH','Poland':'PL','Portugal':'PT','Puerto Rico':'PR',
  // Q
  'Qatar':'QA',
  // R
  'Romania':'RO','Russia':'RU','Rwanda':'RW',
  // S
  'Saudi Arabia':'SA','Senegal':'SN','Serbia':'RS','Sierra Leone':'SL',
  'Singapore':'SG','Slovakia':'SK','Slovenia':'SI','Somalia':'SO',
  'South Africa':'ZA','South Korea':'KR','South Sudan':'SS','Spain':'ES',
  'Sri Lanka':'LK','Sudan':'SD','Suriname':'SR','Swaziland':'SZ',
  'Sweden':'SE','Switzerland':'CH','Syria':'SY',
  // T
  'Taiwan':'TW','Tajikistan':'TJ','Tanzania':'TZ','Thailand':'TH',
  'Timor-Leste':'TL','East Timor':'TL','Togo':'TG','Trinidad and Tobago':'TT',
  'Tunisia':'TN','Turkey':'TR','Turkmenistan':'TM',
  // U
  'Uganda':'UG','Ukraine':'UA','United Arab Emirates':'AE',
  'United Kingdom':'GB','Scotland':'GB','Wales':'GB','Northern Ireland':'GB',
  'United States':'US','Uruguay':'UY','Uzbekistan':'UZ',
  // V
  'Vatican City State':'VA','Holy See':'VA','Venezuela':'VE',
  'Viet Nam':'VN','Vietnam':'VN',
  // Y Z
  'Yemen':'YE','Zambia':'ZM','Zimbabwe':'ZW',
};

/**
 * Resuelve un país a su código ISO2.
 * - `name`: nombre del país (case-sensitive contra la tabla, idealmente normalizado).
 * - `fallbackISO2`: código ISO2 ya conocido (ej. del backend) si la tabla no matchea.
 */
export function getCountryISO2(name?: string | null, fallbackISO2?: string | null): string | null {
  if (name) {
    const code = PAIS_ISO2[name];
    if (code) return code;
  }
  return fallbackISO2 ?? null;
}
