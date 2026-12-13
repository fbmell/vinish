// Fælles duftordbog til blindsmagning: butikkernes mange stavemåder ("røde kirsebær", "kirsch", "sten/stenagtig", "peber, sort")
// samles til ét ord, og ordene er grupperet i familier til afkrydsning. Bruges af siden (js/views/blind.js) og af scrape/assemble.mjs,
// der tæller, hvilke dufte butikkerne nævner for hver drue og region (data/blind.json).
export const FAMILIES = [
  ['Rød frugt', ['kirsebær', 'jordbær', 'hindbær', 'ribs', 'tranebær', 'rød frugt']],
  ['Mørk frugt', ['sorte kirsebær', 'brombær', 'solbær', 'blåbær', 'blomme', 'mørke bær']],
  ['Tørret frugt', ['tørret frugt', 'rosin', 'figen', 'sveske']],
  ['Citrus', ['citron', 'lime', 'grapefrugt', 'appelsin', 'citrus', 'bergamot']],
  ['Æble, pære og stenfrugt', ['grønt æble', 'æble', 'pære', 'kvæde', 'fersken', 'abrikos', 'stenfrugt']],
  ['Tropisk frugt og melon', ['tropisk frugt', 'ananas', 'mango', 'passionsfrugt', 'litchi', 'banan', 'melon']],
  ['Blomster', ['viol', 'rose', 'hvide blomster', 'hyldeblomst', 'blomster']],
  ['Grønt og urter', ['græs', 'stikkelsbær', 'solbærblad', 'grøn peberfrugt', 'tomatblad', 'urter', 'garrigue', 'laurbær', 'mynte', 'eukalyptus', 'anis', 'citrongræs', 'hø']],
  ['Krydderier', ['sort peber', 'hvid peber', 'lakrids', 'krydderier', 'kanel', 'ingefær']],
  ['Jord, mineral og røg', ['mineral', 'salt', 'skovbund', 'svampe', 'trøffel', 'tjære', 'røg', 'petroleum']],
  ['Eg og ristet', ['vanilje', 'kokos', 'cedertræ', 'fad', 'toast', 'kaffe', 'chokolade', 'karamel']],
  ['Modning og gær', ['honning', 'nødder', 'hasselnød', 'mandel', 'brød', 'smør', 'tobak', 'læder', 'kød']],
];
export const TERMS = FAMILIES.flatMap(f => f[1]);
// butikkernes og vidensbasens ord → ordbogens ord (ord, der allerede står i TERMS, behøver ikke at stå her)
const MAP = {
  'røde kirsebær': 'kirsebær', 'kirsch': 'kirsebær', 'mørke kirsebær': 'sorte kirsebær', 'surkirsebær': 'kirsebær', 'skovjordbær': 'jordbær',
  'skovbær': 'rød frugt', 'sommerfrugter': 'rød frugt', 'granatæble': 'rød frugt', 'rødbede': 'rød frugt', 'hyben': 'rød frugt',
  'mørk frugt': 'mørke bær', 'boysenbær': 'mørke bær', 'syltede brombær': 'brombær', 'solbærlikør': 'solbær', 'hyldebær': 'mørke bær',
  'rød blomme': 'blomme', 'gul blomme': 'blomme', 'sveskeblomme': 'blomme', 'mirabelle': 'blomme', 'reine claude blomme': 'blomme',
  'rosiner': 'rosin', 'sultana': 'rosin', 'rosin (amarone)': 'rosin', 'tørret/kogt frugt': 'tørret frugt', 'kandiseret frugt': 'tørret frugt', 'svesker': 'sveske', 'figner': 'figen', 'daddel': 'figen', 'dadel': 'figen',
  'citrus frugt': 'citrus', 'kandiseret citrus': 'citrus', 'grape': 'grapefrugt', 'rosa grape': 'grapefrugt', 'orangenoter': 'appelsin', 'mandarin': 'appelsin', 'blodappelsin': 'appelsin', 'appelsinskal': 'appelsin', 'marmelade': 'appelsin', 'bergamotte': 'bergamot',
  'grønne æbler': 'grønt æble', 'grøn æble': 'grønt æble', 'grøn frugt': 'grønt æble', 'gul æble': 'æble', 'rød æble': 'æble', 'æblekerne': 'æble', 'gul pære': 'pære', 'grøn pære': 'pære',
  'hvid fersken': 'fersken', 'nektarin': 'fersken', 'sten frugt': 'stenfrugt',
  'eksotiske frugter': 'tropisk frugt', 'tutti frutti': 'tropisk frugt', 'lychee': 'litchi', 'kiwi': 'tropisk frugt', 'honningmelon': 'melon', 'galiamelon': 'melon', 'cantaloupemelon': 'melon',
  'iris': 'viol', 'floral / blomstret': 'blomster', 'blomstret': 'blomster', 'parfume': 'blomster', 'parfumeret': 'blomster', 'pæon': 'blomster', 'lavendel': 'blomster', 'lyng': 'blomster',
  'akacie': 'hvide blomster', 'hvidtjørn': 'hvide blomster', 'æbleblomst': 'hvide blomster', 'citronblomst': 'hvide blomster', 'appelsinblomst': 'hvide blomster', 'jasmin': 'hvide blomster', 'fresia': 'hvide blomster', 'kaprifolium': 'hvide blomster', 'syren': 'hvide blomster', 'kamille': 'hø',
  'solbærblade': 'solbærblad', 'tomatstilk': 'tomatblad', 'tomat': 'tomatblad', 'peberfrugt': 'grøn peberfrugt', 'rød peberfrugt': 'grøn peberfrugt', 'grønsagsagtigt': 'græs', 'brændenælde': 'græs',
  'herbes de provence': 'garrigue', 'timian': 'garrigue', 'rosmarin': 'garrigue', 'citrontimian': 'garrigue', 'krydderurter': 'urter', 'friske urter': 'urter', 'urtet': 'urter', 'tørrede urter': 'urter', 'salvie': 'urter', 'oregano': 'urter', 'enebær': 'urter', 'estragon': 'anis', 'urtete': 'urter', 'te': 'urter',
  'laurbærblade': 'laurbær', 'mint': 'mynte', 'fennikel': 'anis', 'dild': 'anis', 'citronverbena': 'citrongræs', 'citronmelisse': 'citrongræs', 'melisse': 'citrongræs', 'jernurt': 'citrongræs',
  'peber, sort': 'sort peber', 'peber': 'sort peber', 'grøn peber': 'sort peber', 'tyrkisk peber': 'lakrids', 'varme krydderier': 'krydderier', 'andre krydderier': 'krydderier', 'søde krydderier': 'krydderier', 'nellike': 'krydderier', 'muskat': 'krydderier', 'safran': 'krydderier', 'safran (botrytis)': 'krydderier', 'karry': 'krydderier',
  'sten/stenagtig': 'mineral', 'våde sten': 'mineral', 'mineralitet': 'mineral', 'flintesten': 'mineral', 'flint': 'mineral', 'grafit': 'mineral', 'blyant': 'mineral', 'maritime noter': 'salt', 'havsalt': 'salt',
  'umami': 'svampe', 'aske': 'røg', 'vulkansk røg': 'røg', 'petroleum (moden)': 'petroleum', 'blæk': 'mineral',
  'vanilje (eg)': 'vanilje', 'træ': 'fad', 'cigarkasse': 'cedertræ', 'ristet brød': 'toast', 'toast / brød': 'toast', 'kakao': 'chokolade',
  'nød': 'nødder', 'nød (fad)': 'nødder', 'valnød': 'nødder', 'oxidation': 'nødder', 'rancio': 'nødder', 'mandler': 'mandel',
  'gær': 'brød', 'gærnoter': 'brød', 'gær (sur lie)': 'brød', 'gær (flor)': 'brød', 'småkage': 'brød', 'yoghurt': 'smør', 'laktiske noter': 'smør', 'fløde': 'smør',
  'animalske noter': 'kød', 'animalsk': 'kød', 'bacon': 'kød', 'røget kød': 'kød', 'vildt': 'kød', 'funky': 'kød', 'voks': 'honning',
};
const T = new Set(TERMS);
export function canonAroma(w) {
  const t = String(w || '').toLowerCase().replace(/\s+/g, ' ').trim(); if (!t) return null;
  if (T.has(t)) return t; if (MAP[t]) return MAP[t];
  const u = t.replace(/\s*\(.*\)\s*$/, ''); if (T.has(u)) return u; if (MAP[u]) return MAP[u];
  return null;
}
