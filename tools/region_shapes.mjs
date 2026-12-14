// Regionsflader til kortet: vinregionerne tilnærmet med administrative enheder fra Natural Earth (admin 1, 1:10m – departementer,
// provinser, delstater). Kun hvor enhederne passer rimeligt til vinregionen (Bordeaux = Gironde, Rioja = La Rioja, Toscana = Toscana …);
// resten (fx Pauillac, Mosel, Stellenbosch) forbliver prikker. Napa og Sonoma er de rigtige AVA-grænser fra UC Davis' AVA-projekt (CC0).
// Kilder:  https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_admin_1_states_provinces.geojson (public domain)
//          https://raw.githubusercontent.com/UCDavisLibrary/ava/master/avas_aggregated_files/avas.geojson (CC0)
// Brug:  npm i --prefix /tmp/vendor topojson-server@3 topojson-simplify@3 topojson-client@3
//        NODE_PATH=/tmp/vendor/node_modules node tools/region_shapes.mjs /sti/til/ne_10m_admin_1_states_provinces.geojson /sti/til/avas.geojson
// Skriver data/geo/regions.json (TopoJSON, objekt "regions", id = regionens id).
import fs from 'node:fs'; import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { topology } = require('topojson-server'); const { merge, quantize } = require('topojson-client'); const { presimplify, simplify, quantile } = require('topojson-simplify');

// region → enheder: ISO 3166-2-koder, eller 'IT:<region>' / 'ES:<region>' for alle provinser i en italiensk/spansk region
const MAP = {
  bordeaux: ['FR-33'], bourgogne: ['FR-21', 'FR-71', 'FR-89'], chablis: ['FR-89'], beaujolais: ['FR-69'], champagne: ['FR-51', 'FR-10'],
  alsace: ['FR-67', 'FR-68'], loire: ['FR-44', 'FR-49', 'FR-37', 'FR-41', 'FR-18', 'FR-58'], muscadet: ['FR-44'], sancerre: ['FR-18'],
  rhone: ['FR-07', 'FR-26', 'FR-84', 'FR-30'], 'rhone-nord': ['FR-07', 'FR-26'], 'rhone-syd': ['FR-84', 'FR-30'], languedoc: ['FR-34', 'FR-11', 'FR-66'],
  provence: ['FR-83', 'FR-13'], sydvest: ['FR-24', 'FR-47', 'FR-32', 'FR-46', 'FR-81', 'FR-82', 'FR-64', 'FR-40', 'FR-65'], jura: ['FR-39'], savoie: ['FR-73', 'FR-74'],
  piemonte: ['IT:Piemonte'], toscana: ['IT:Toscana'], veneto: ['IT:Veneto'], 'trentino-alto-adige': ['IT:Trentino-Alto Adige'], friuli: ['IT:Friuli-Venezia Giulia'],
  abruzzo: ['IT:Abruzzo'], puglia: ['IT:Apulia'], campania: ['IT:Campania'], sicilien: ['IT:Sicily'], etna: ['IT-CT'], sardinien: ['IT:Sardegna'],
  lombardiet: ['IT:Lombardia'], marche: ['IT:Marche'], 'emilia-romagna': ['IT:Emilia-Romagna'], umbrien: ['IT:Umbria'],
  rioja: ['ES-LO'], 'ribera-del-duero': ['ES-BU'], rueda: ['ES-VA'], toro: ['ES-ZA'], bierzo: ['ES-LE'], 'rias-baixas': ['ES-PO'], navarra: ['ES-NA'],
  catalonien: ['ES:Cataluña'], priorat: ['ES-T'], penedes: ['ES-B'], andalusien: ['ES:Andalucía'], jerez: ['ES-CA'], 'montilla-moriles': ['ES-CO'],
  'la-mancha': ['ES-CR', 'ES-TO', 'ES-CU', 'ES-AB', 'ES-MU'], valencia: ['ES-V', 'ES-A', 'ES-CS'], aragon: ['ES:Aragón'], 'sierra-de-gredos': ['ES-AV'],
  mallorca: ['ES-PM'], 'kanariske-oer': ['ES-GC', 'ES-TF'],
  douro: ['PT-17'], 'vinho-verde': ['PT-03', 'PT-16'], dao: ['PT-18'], bairrada: ['PT-01'], alentejo: ['PT-02', 'PT-07', 'PT-12'], madeira: ['PT-30'],
  niederosterreich: ['AT-3'], burgenland: ['AT-1'], steiermark: ['AT-6'], wien: ['AT-9'], tokaj: ['HU-BZ'],
  lazio: ['IT:Lazio'], calabria: ['IT:Calabria'], 'castilla-y-leon': ['ES-SA', 'ES-SG', 'ES-P', 'ES-SO'],
  californien: ['US-CA'], oregon: ['US-OR'], washington: ['US-WA'], napa: ['ava:napa_valley'], sonoma: ['ava:sonoma_coast', 'ava:northern_sonoma', 'ava:sonoma_valley'],
  mendoza: ['AR-M'], salta: ['AR-A'], patagonien: ['AR-Q', 'AR-R'], 'chile-central': ['CL-RM', 'CL-LI', 'CL-ML'], 'chile-kyst': ['CL-VS'],
  'south-australia': ['AU-SA'], victoria: ['AU-VIC'], marlborough: ['NZ-MBH'], 'central-otago': ['NZ-OTA'], 'hawkes-bay': ['NZ-HKB'],
};
const src = process.argv[2]; if (!src) { console.error('Brug: node tools/region_shapes.mjs <ne_10m_admin_1_states_provinces.geojson>'); process.exit(1); }
const ne = JSON.parse(fs.readFileSync(src, 'utf8'));
const want = new Set(Object.values(MAP).flat());
const pick = ne.features.filter(f => { const p = f.properties; return want.has(p.iso_3166_2) || want.has(p.iso_a2 + ':' + p.region); })
  .map(f => ({ type: 'Feature', properties: { k: [f.properties.iso_3166_2, f.properties.iso_a2 + ':' + f.properties.region] }, geometry: f.geometry }));
// D3 vil have ydre ringe med uret (som Natural Earths shapefiler); GeoJSON fra AVA-projektet har dem mod uret – ellers bliver fladen hele kloden minus Napa
const area2 = r => { let a = 0; for (let i = 0, j = r.length - 1; i < r.length; j = i++) a += (r[j][0] - r[i][0]) * (r[j][1] + r[i][1]); return a; }; // < 0: med uret (nord opad)
const rewind = g => { const poly = p => p.map((r, i) => (i === 0) === (area2(r) < 0) ? r : r.slice().reverse()); return g.type === 'Polygon' ? { type: 'Polygon', coordinates: poly(g.coordinates) } : { type: 'MultiPolygon', coordinates: g.coordinates.map(poly) }; };
if (process.argv[3]) { const ava = JSON.parse(fs.readFileSync(process.argv[3], 'utf8'));
  for (const f of ava.features) if (want.has('ava:' + f.properties.ava_id) && !f.properties.removed) pick.push({ type: 'Feature', properties: { k: ['ava:' + f.properties.ava_id] }, geometry: rewind(f.geometry) }); }
const topo = topology({ a: { type: 'FeatureCollection', features: pick } }, 1e6);
const geoms = topo.objects.a.geometries;
const out = [];
for (const [id, keys] of Object.entries(MAP)) {
  const gs = geoms.filter(g => g.properties.k.some(k => keys.includes(k)));
  if (!gs.length) { console.error('ingen enheder for', id, keys); continue; }
  out.push({ type: 'Feature', id, properties: {}, geometry: merge(topo, gs) });
}
let t2 = presimplify(topology({ regions: { type: 'FeatureCollection', features: out } }));
t2 = simplify(t2, quantile(t2, +(process.env.Q || .2)));
t2.arcs = t2.arcs.map(a => a.map(p => [+p[0].toFixed(4), +p[1].toFixed(4)])); // vægten (z) skal ikke med i filen
for (const g of t2.objects.regions.geometries) delete g.properties;
t2 = quantize(t2, 1e5);
fs.mkdirSync('data/geo', { recursive: true });
const json = JSON.stringify(t2); fs.writeFileSync('data/geo/regions.json', json);
console.log(out.length, 'regioner,', Math.round(json.length / 1024), 'kB');
