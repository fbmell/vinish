# Vinish – instruks til Claude Code

Vinish (https://vinish.dk) er en dansk vinside: priser fra danske vinbutikker samlet pr. vin, kritikerpoint, tilbud, "Bedste køb",
kort over regioner, druer, blindsmagning, mad og vin. Ejer: Fredrik. **Svar altid på dansk.**

Læs `PLAN.md` (projektets hukommelse: beslutninger, butikstabel, erfaringer, log) før større ændringer. `UGENTLIG.md` er den ugentlige
prisopdatering, `SCRAPING.md` metoden pr. butik, `DATAMODEL.md` datamodellen.

## Faste regler (fra den oprindelige opgave – ufravigelige)

- Scrap ALDRIG Vivino, CellarTracker eller andre rating-tjenester. Brug butikkernes egne data og åbne kilder (Wikipedia/Wikidata, VIVC,
  Natural Earth til kortet).
- Prøv ALDRIG at udtrække API-nøgler fra sider. Brug kun butikkernes egne offentlige søgninger, kategorisider, sitemaps og JSON-endpoints.
  Skån butikkerne med pauser.
- Omgå aldrig Cloudflare eller andre robot-udfordringer – spring butikken over og prøv senere.
- Statisk side: ingen server, intet byggetrin, ingen GitHub Actions. Biblioteker hentes fra CDN. `package.json` er KUN til lokale værktøjer.
- Betaling, MitID og oprettelse af konti gør Fredrik selv.
- **"Byg en kasse" er slået fra (`BOX = false` i `js/features.js`). Genindfør, foreslå eller byg ikke videre på kassen, før Fredrik selv beder om det.**
- **Nye butikker venter**, til Fredrik siger til (kandidaterne står i butikstabellen i `PLAN.md`).
- GitHub: push direkte til `main`; Pages bygger fra `main`. Grene og Pages-indstillinger styrer Fredrik.

## Arbejdsgang

- Commit og push ofte, med beskrivende danske commit-beskeder.
- Efter hver afsluttet opgave: en linje i `PLAN.md` lige under overskriften `## Fremdrift (log – nyeste øverst)` (nyeste øverst, med dato),
  og opdater `## Næste skridt`, hvis noget er åbent.
- Kom der filer til eller væk under `js/`, `css/` eller `data/`: kør `python3 tools/build_sw.py` (offline-listen i `sw.js`).

## Pipeline (prisopdatering)

1. `python3 scrape/build.py` – bundter `scrape/<butik>.js` + `common.js` + søgeord + `VIN_KNOWN` til `scrape/dist/<butik>.js`.
2. `node tools/scrape_local.mjs [butik …]` – åbner hver butik i et synligt Chrome-vindue (Playwright, fast profil i `tools/cache/`),
   kører scraperen i siden og skriver `raw/in/<butik>.jsonl` direkte. Uden navne: alle 29 butikker, højst 6 ad gangen (`VIN_PAR`).
   `VIN_FULL=1` sender hele kørslen i stedet for delta. `VIN_REDO=<butik,…>` henter alle produktsider igen (fx efter en rettelse i pointlæseren). Delta-grundlaget er den lokale `raw/<butik>.jsonl`, så kør ikke assemble imellem.
   (Gammel vej i chat-browseren: `vinChunk(i)` + `node scrape/ingest.mjs <butik> <filer>` – se `UGENTLIG.md`.)
3. `node scrape/assemble.mjs` (evt. `VIN_DATE=ÅÅÅÅ-MM-DD`) → `data/*.json`, `raw/<butik>.jsonl`. Læs loggen: antal vine, i flere butikker,
   tilbud, ukendte kritikere, "regioner uden match", "DELTA PASSER IKKE", "ADVARSEL" (kørsel afvist, fordi butikken mangler over 20 % af varerne – hent den igen).
4. `node tools/score_suspects.mjs` → `raw/score_suspects.json`. Tjek NYE mistænkte på butikkens side.
5. Tests (nedenfor), `python3 scrape/build.py`, commit `data/ raw/ scrape/dist` **og siderne til Google: `drue/ region/ land/ vin/ sitemap.xml`** (skrives af assemble via
   `scrape/pages.mjs`; kommer de ikke med, viser de gamle priser) og push. `git add -A` på mapperne, så slettede sider også kommer med.

## Data og regler i assemble

- Pris pr. flaske = laveste stykpris inkl. mængderabat (`t`) og medlemspris (`mb`; Vininvestorens medlemspris er standard).
- "Virkelig gode tilbud": mindst 20 % og 25 kr. under butikkens egen normalpris OG mindst 10 % under laveste normalpris i alle butikker
  (`OWN_DROP`, `OWN_MIN_KR`, `MARKET_DROP`).
- Point: kun kendte kritikere (`critic()`/`CRITICS`, `intl`-flag); konkurrencer, medaljer, stjerner og brugerscorer er ikke point.
  Meget gavmilde anmeldere (`GENEROUS`: Luca Maroni, Best Italian Wines …) vises nederst og tæller aldrig med. Over 100 droppes; samme kritiker: hyppigste tal, ved lighed det laveste. "Top 100"-lister er IKKE point (`VIN_SCORE_LIST` i common.js,
  `\btop\b` i `critic()`).
- Producent mangler hos butikken: `scrape/brands.json` (mærke i varenavnet → producent, land). Er du i tvivl, så lad den stå tom.
- Rettelser pr. vare: `data/pins/<butik>.json`. Forkerte point: `xsc: [{c: "kritiker-regex", v: point, why}]`.
  Bekræftet rigtige point: `data/pins/scores_ok.json` = `{vin-id: "kritiker"}`.
- Matchning: cuvée-klynger pr. producent+type; andenvine (Le C des Carmes ≠ Les Carmes Haut-Brion) via `cuvKey`; `data/moved.json` holder
  brugernes gemte vine på nye id'er – commit den.

## Tests

```
python3 -m http.server 8765 --bind 127.0.0.1 &      # fra repoets rod
bash tools/check_js.sh                              # "alle moduler ok"
node tools/scan_pages.mjs                           # "ingen fund", "ingen JS-fejl"
node tools/test_scores.mjs                          # pointlæserne: "Top 100", "92+/100", spænd, flere kritikere i én tekst
node tools/test_page.mjs /tmp/shots
node tools/test_value.mjs                           # Bedste køb: prikker = liste, tællere
node tools/test_qty.mjs                             # prisvalget 1/6/12 flasker mod data/w
node tools/test_wine.mjs                            # vinsiden åbnet direkte: vises uden vinindekset, udsolgt, flyttet, ukendt
node tools/test_blind.mjs
node tools/test_sync.mjs                            # synkode: fletning + to browsere mod falsk Supabase
node tools/test_sip.mjs                             # "Jeg drikker den nu": hele flowet, glas 2, Min smag, vinpas, Eftersmag
node tools/test_friend.mjs                          # venner: profil-link, smagsmatch, gavehjælper, links der er pillet ved
node tools/test_room.mjs                            # "Smag sammen": tre telefoner i ét rum mod falsk Supabase
```
(Headless-testene kræver Playwright; installeret med `npm install` i roden.)

## Frontend

`index.html` + ES-moduler i `js/` (hash-router i `js/app.js`, visninger i `js/views/`), fælles filterpanel i `js/filters.js`
(`makeFilter`, bruges af Tilbud og Bedste køb).
Menuen er fem punkter (`NAV` i `app.js`: Hjem, Find vin, Smag, Min vin, Lær) – i bunden på mobil – med undersider i rækken under toppen.
`wines()` = vine på lager, `allWines()` = også udsolgte, `home()` = forsidens lille fil, `findWine(id)` = én vin fra `data/id/<xx>.json` uden at vente på indekset. Alle priser vises med `price(w)`, som følger prisvalget 1/6/12. Ingen konsolfejl er acceptable.
