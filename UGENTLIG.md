# Vinish – ugentlig prisopdatering

Den planlagte opgave "Vinish: ugentlig prisopdatering" (mandag kl. 13.57, efter Flaskers kørsel kl. 9.56) følger denne fil.
Den kører uden en læser: brug `SendUserMessage` til beskeder til brugeren. Læs `SCRAPING.md` (metode pr. butik) og afsnittet
"Erfaringer" i `PLAN.md` først.

## 1. Forbered

**Lokalt i Claude Code:** brug `node tools/scrape_local.mjs` i stedet for trin 1.1–2 og afsnit 2 (se `CLAUDE.md`), og fortsæt fra afsnit 3.

0. Er priserne allerede hentet i dag (`data/meta.json` → `updated` er dagens dato, fx efter en kørsel, brugeren bad om tidligere
   på dagen), så send kun en kort besked om det og stop.
1. Send brugeren: "Ugentlig prisopdatering af Vinish: tænd computeren og åbn Claude-appen, så den indbyggede browser kan hente priser.
   Det går hurtigst, hvis browserpanelet er synligt (Cmd/Ctrl+Shift+B)."
2. Indlæs skill'en `anthropic-skills:built-in-browser`, og indlæs browserværktøjerne (`mcp__remote-devices__Claude_Browser__`) i ét
   ToolSearch-kald. Kald `tabs_context`. Kan browseren ikke nås, så send en besked om det og stop.
3. Klon `fbmell/vinish` (add_repo med push-adgang). Kør `python3 scrape/build.py`; commit og push `scrape/dist`, hvis den ændrede sig
   (Pages skal have de nye `VIN_KNOWN`, før scraperne indlæses – vent ca. 1 minut, og tjek med fetch, at bundtet er opdateret).

## 2. Hent butikkerne

Højst ca. 10 faner ad gangen (29 butikker: kør i tre omgange); nye faner med `tabs_create` + `navigate`. Indlæs hver scraper med loader-linjen fra `SCRAPING.md`.
Rækkefølge (langsomste først, så de kører, mens resten hentes):

| butik | side | scraper | bemærk |
|---|---|---|---|
| Supervin | https://www.supervin.dk/vin/rodvin | supervin.js | ~25 min (iframe-brugerflade) |
| Bichel | https://bichel.dk/vine.html | bichel.js | ~10 min (iframe-brugerflade + produktsider for nye); Cloudflare-udfordring → spring over, prøv senere |
| føtex.dk | https://www.foetex.dk/vin-spiritus/vin/roedvin/pl/roedvin/ | foetex.js | ~5 min (iframe + produktsider for nye) |
| Nemlig.com | https://www.nemlig.com | nemlig.inline.js | ~10 min; blokerer både eksterne scripts og fetch til vinish.dk (før: github.io): indsæt indholdet af `scrape/dist/nemlig.inline.js` direkte |
| BilkaToGo | https://www.bilkatogo.dk/kategori/drikkevarer/vin/ | bilkatogo.js | ~5 min (brugerfladen, "Indlæs flere") |
| MENY Vin | https://shop.meny.dk | meny.js | 1 min (søgefeed) |
| Philipson | https://philipsonwine.com | philipson.js | 2 min + nye varers produktsider |
| H.J. Hansen | https://www.hjhansen-vin.dk | hjhansen.js | |
| VildMedVin | https://www.vildmedvin.dk | vildmedvin.js | |
| Kjær & Sommerfeldt | https://www.kjaersommerfeldt.dk/vin/c-33792/ | ks.js | |
| Juul's | https://www.juuls.dk/roedvin | juuls.js | |
| Vinoble | https://vinoble.dk | vinoble.js | |
| Laudrup | https://laudrup.dk | laudrup.js | |
| Theis Vine | https://www.theis-vine.dk | theis.js | 1 min (products.json, ca. 10 sider; ingen produktsider) |
| Lieu-dit | https://lieu-dit.dk | lieudit.js | under 1 min (WooCommerce butiks-API, 7 sider) |
| Østerbro Vin | https://osterbrovin.dk | osterbro.js | under 1 min (Shopify-samlinger pr. vintype, ca. 15 sider) |
| Løgismose | https://www.loegismose.dk/vin/ | loegismose.js | ~15 min (sitemap.xml → ca. 1.600 varers egne data; kategorisiderne giver kun første side) |
| Uhrskov | https://www.uhrskov-vine.dk | uhrskov.inline.js | blokerer eksterne scripts: indsæt indholdet af `scrape/dist/uhrskov.inline.js` direkte |
| Jysk Vin | https://www.jyskvin.dk/roedvin | jyskvin.js | ~2 min katalog + produktsider for nye (første kørsel 16/12: 1.110 sider, ~12 min); afvis cookiebanneret |
| Vinstorm | https://vinstorm.dk | vinstorm.js | under 1 min (WooCommerce butiks-API, 2 sider + kategorien Mængderabat) |
| Vininvestoren | https://vininvestoren.dk | vininvestoren.js | under 1 min (Shopify products.json + kollektionssider med MEDLEMSPRIS, gemmes i `mb`) |
| Vinstunder | https://vinstunder.dk/sortiment | vinstunder.js | under 1 min; ÅBN /sortiment først (scraperen læser app-bundtet og den viste liste); ~25 vine |
| Megavin | https://www.megavin.dk | megavin.js | ~2 min katalog + produktsider for nye (første kørsel 17/12: ~1.480 sider, ~60 min; produktsiden er eneste kilde til årgang) |
| AndrupVin | https://www.andrupvin.dk | andrupvin.js | ~2 min (listen som JSON i kategorisiderne, ca. 70 sider) + produktsiden for nye varer (producent, land) |
| Vin med mere | https://vinmedmere.dk | vinmedmere.js | ~1 min (butikkens /json/products pr. kategori) + produktsiden for nye varer (producent, land, druer) |
| Grower Champagne | https://growerchampagne.dk | growerchampagne.js | under 1 min (WooCommerce butiks-API, 1 side) |
| Ludv. Bjørns Vinhandel | https://www.lbv.dk | lbv.js | under 1 min (Shopify products.json, 6 sider; fælles `vinShopify`) |
| Vinimondo | https://vinimondo.dk | vinimondo.js | under 1 min (Shopify; point som tags) |
| Vinhuset | https://www.vinhuset.dk | vinhuset.js | under 1 min (Shopify; kassepriser som varianter) |

For hver butik: følg `vinStatus()`, og når den er `færdig`, hent `vinChunk(0)`, `vinChunk(1)`, … (antal bidder: se `VINISHDATA_<butik>_1_af_<n>`).
Kør `node scrape/ingest.mjs <butik> /tmp/claude-tool-results/*/*.txt` (nyeste fil vinder). Ingest advarer, hvis en bid mangler – hent den igen.

**Delta (fra 10/12):** scraperne henter selv sidste uges `raw/<butik>.jsonl` fra Pages og sender kun ændringer ud (loggen siger fx
"delta: 12 nye, 340 ændrede, 3800 uændrede (60 af 2900 kB)"), så de fleste butikker fylder én bid. Klon derfor repoet, FØR butikkerne
køres, og kør ikke `assemble.mjs` på andre data imellem: assemble tjekker, at browserens grundlag (antal linjer og dato) er det samme som
den lokale `raw/<butik>.jsonl`, og springer butikken over med "DELTA PASSER IKKE", hvis ikke – kør så butikken igen med
`window.VIN_FULL = 1` før loader-linjen. Nemlig og Uhrskov kan ikke hente fra vinish.dk og sender altid hele kørslen.

**Tjek delta-linjen:** er "ændrede" næsten lige så mange som varerne, er det sjældent butikken, der har ændret sig – listen og produktsiden
skriver samme felt forskelligt (Philipson: druer, H.J. Hansen: type/land/region som URL-slugs). Tæl felterne i fanen:
`const c={}; for (const l of __vin.lines){const r=JSON.parse(l); if(r._d) for(const k in r) if(!['_d','i','u'].includes(k)) c[k]=(c[k]||0)+1} c`.
Typisk er det `q` (lagertal), `p`/`pn` (pris/førpris), `s` (lager) og `t` (mængdepriser). Dominerer et andet felt, så sammenlign et
eksempel med `__vin.base.get(id)` og ret scraperen eller læg feltet i `VIN_STICKY_EXTRA` (scraperen) + `STICKY_EXTRA` (assemble).

**Kontrol pr. butik:** antallet af varer skal ligge tæt på sidste uge (`data/meta.json` → `per_shop`). Falder det mere end ca. 10 %,
så se på loggen (`window.__vin.log`), om et endpoint eller en side har ændret sig, ret scraperen, og kør butikken igen.

## 3. Saml, tjek og udgiv

1. `node scrape/assemble.mjs` – tjek loggen: antal vine, "findes i mere end én butik", tilbud, ukendte kritikere (tilføj nye rigtige
   kritikere til `CRITICS` i assemble.mjs; konkurrencer, medaljer, stjerner og brugerscorer er IKKE point).
   "regioner uden match" viser butikkernes regionsfelter, som vidensbasen ikke kender: tilføj aliaser (eller nye regioner) i
   `tools/regions_seed.txt` og kør `python3 tools/build_regions.py` (ingen netværk nødvendigt).
   Kør derefter `node tools/score_suspects.mjs`: den lister (1) store kritikeres 97+ point på vine, der er langt billigere end vine med
   de point plejer at være, og hvor de andre anmeldere ligger mindst 4 point lavere, og (2) 99–100 point fra en international
   anmelder, hvor alle andre giver 5+ point mindre (fanger "Top 100"-lister læst som point). Tjek de NYE på listen på butikkens side
   (WebFetch er nok). Fejl ("Top 100" læst som 100 point, grand vin'ens point på andenvinen, point der ikke står på siden) skrives
   som `xsc: [{c: "kritiker", v: point, why}]` på varen i `data/pins/<butik>.json`; bekræftet rigtige som `{vin-id: "kritiker"}` i
   `data/pins/scores_ok.json`. Kør assemble igen, hvis der kom nye xsc.
   "flyttede vin-id'er" er vine, som har fået nyt id (bedre matchning); `data/moved.json` sørger for, at brugernes gemte vine følger med –
   commit den sammen med resten af `data/`.
2. Stikprøver: 5 vine i flere butikker (samme vin? samme årgang og størrelse?), 5 af de største "virkelig gode tilbud" (er prisen
   rigtig på butikkens side?), og 5 med 100 point (står det sådan hos butikken?).
3. Test pointlæserne: `node tools/test_scores.mjs` ("alle pointlæsere ok"). Test siden headless: `python3 -m http.server 8765 --bind 127.0.0.1 &` og `NODE_PATH=$(npm root -g) node tools/test_page.mjs /tmp/shots`, derefter `tools/check_js.sh`, `node tools/test_box.mjs` (kassen = udtømmende søgning), `node tools/test_blind.mjs` (blindsmagningen gætter 10 klassikere) og `NODE_PATH=$(npm root -g) node tools/scan_pages.mjs` (skal svare "ingen fund" og "ingen JS-fejl"). Er der kommet nye filer under `js/`, så kør `python3 tools/build_sw.py` (listen over filer, der virker uden net)
   (d3/topojson installeres med `npm i --prefix /tmp/vendor d3@7 topojson-client@3`). Ingen konsolfejl ud over blokerede skrifttyper.
4. `python3 scrape/build.py`, commit (`data/`, `raw/`, `scrape/dist` og siderne til Google: `drue/ region/ land/ vin/ sitemap.xml`) og push til `main`.
5. Tilføj en linje i `PLAN.md` → Fremdrift (dato, butikker, antal vine, problemer).

## 4. Regler

- Prøv ALDRIG at udtrække API-nøgler fra sider (Supervin/Algolia, Bichel/Clerk m.fl.). Brug kun butikkernes egne offentlige sider,
  kategorisider og JSON-kald, som `SCRAPING.md` beskriver. Omgå aldrig Cloudflare-udfordringer – prøv igen senere.
- Scrap ALDRIG Vivino, CellarTracker eller andre vurderingstjenester.
- Tilbudsuger: Nemlig man–søn; Bilka/føtex fre–tor (weekendtilbud fre–søn kan stå online til mandag). Kørslen mandag eftermiddag fanger Nemligs nye uge og Bilka/føtex midt i deres uge; tilbuddene vises med slutdato under "Ugens tilbud i supermarkederne" på /tilbud.
- Tjek fragtvilkårene i `data/shops.json` mod butikkernes leveringssider, hvis noget ser ændret ud.

## 5. Afslut

Send en kort besked på dansk med `SendUserMessage`: hvilke butikker der blev opdateret, hvilke der fejlede, antal vine og antal
"virkelig gode tilbud", og eventuelle ændringer i butikkerne.

## Produktsider for nye varer (fra 10/12)

Scraperne slår selv produktsiden op for varer på lager, som Vinish ikke har detaljer for endnu (`window.vinAfter`, efter listen). Normalt er
det få nye varer om ugen, men varer, som et tidligere detaljepas ikke nåede (fx Vinoble, hvis sider er langsomme), tages med, indtil alle har
`dt: 1`. Uhrskov husker de opslåede varer i sin egen `localStorage` (`vinish_known`) i den indbyggede browser; er den tømt, slår kørslen alle
varer på lager op igen (ca. 40 min). `vinStatus()` viser "produktsider N/M", mens det står på.
