# Vinish – sådan hentes priserne

Butikkerne kan ikke nås fra Claudes sky-maskine. Priserne hentes derfor i **den indbyggede browser i Claude-appen på brugerens computer**
(værktøjerne `mcp__remote-devices__Claude_Browser__*`), præcis som i Flasker. Scraperen køres med `javascript_tool` på butikkens egen side
og bruger kun butikkens egne offentlige søgninger, kategorisider og JSON-endpoints – aldrig udtrukne API-nøgler, aldrig Vivino/CellarTracker.
Der er pause (`VIN_PAUSE`, 350 ms) mellem alle forespørgsler og nye forsøg ved 429/5xx.

## Filer

| fil | rolle |
|---|---|
| `scrape/common.js` | fælles hjælpere (fetch med pause, størrelse/årgang, etiket→felt-kort `VIN_MAP`, kritikerscorer i tekst, `vinChunk`) |
| `scrape/<butik>.js` | butikkens scraper (`window.vinRun`), slutter med `vinStart('<butik>')` |
| `scrape/build.py` | bygger `scrape/dist/<butik>.js` = søgeord fra vidensbasen (`VIN_TERMS`) + kendte varenumre (`VIN_KNOWN`) + common + scraper |
| `scrape/ingest.mjs` | gemte værktøjssvar → `raw/in/<butik>.jsonl` |
| `scrape/assemble.mjs` | fletter ind i `raw/<butik>.jsonl` + `raw/hist/<butik>.json`, matcher og skriver `data/` |

## Kørsel (pr. butik)

1. Åbn butikkens forside i en ny fane (`tabs_create` + `navigate`; højst ca. 9 faner).
2. Indlæs scraperen fra GitHub Pages (samme linje som i Flasker):

```js
const url = 'https://fbmell.github.io/vinish/scrape/dist/<butik>.js?v=' + Date.now(); let how; try { await new Promise((ok, bad) => { const s = document.createElement('script'); s.src = url; s.onload = ok; s.onerror = bad; document.head.appendChild(s); }); how = 'script'; } catch (e) { try { (0, eval)(await (await fetch(url)).text()); how = 'eval'; } catch (e2) { how = 'FEJL ' + e2; } } how
```

   Butikker, der blokerer eksterne scripts (fx Nemlig.com, Uhrskov Vine), får koden indsat direkte (hold bundtet lille).
3. Følg med: `vinStatus()` (status, antal varer, fremdrift og de seneste logbeskeder – fx hvilke felter et endpoint har).
4. Når status er `færdig`: hent resultatet i bidder med `vinChunk(0)`, `vinChunk(1)`, … Hvert svar er
   `VINISHDATA_<butik>_<i>_af_<n>` … `VINISHDATA_END` + lang udfyldning, så værktøjssvaret gemmes som fil (FLASKERDATA-tricket).
5. I sky-sessionen: `node scrape/ingest.mjs <butik> <gemte filer…>` (advarer, hvis en bid mangler).
6. Når alle butikker er hentet: `node scrape/assemble.mjs`, kig på loggen (antal varer, antal i flere butikker, tilbud), og
   `python3 scrape/build.py` (opdaterer `VIN_KNOWN`, så næste kørsel springer kendte produktsider over). Commit og push til `main`.

Første kørsel pr. butik henter produktsider for detaljer (land, region, druer, scorer, drikkevindue) og tager længere tid; ugentlige
kørsler henter kun søgning/katalog + nye varer. Sæt `window.VIN_DETAILS = false` før indlæsning for kun at hente priser.
`window.VIN_ONLY_TERMS = ['barolo']` begrænser søgningen (til test).

## Butikker

| butik | metode | noter |
|---|---|---|
| Philipson Wine | søgefeedet `Default.aspx?…&feed=true&feedtype=productListOnly&PageSize=48&PageNum=n` med søgeord + produktsider | mængdepris i `googleImpression.price` + "Pr. fl. v/ N"; anmeldelser står på produktsiden |
| H.J. Hansen Vin | `/internal/search?phrase=` (JSON) + produktsiden som JSON (`Accept: application/json`) | `prices[].fromQuantity` = mængdepriser |
| VildMedVin | Vue Storefront-kataloget (`/api/catalog/…/product/_search`, `attribute/_search`) + `/api/product/prices` | hele kataloget bladres igennem; tilbudspris med datoer |

Ved en ny butik: skriv `scrape/<butik>.js`, tilføj butikken i `data/shops.json` (fragtregler som i Flasker, `delivers_private`, `checked`),
kør `build.py`. Felterne en scraper skal levere står i `DATAMODEL.md` afsnit 1.

## Rettelser

- `data/pins/<butik>.json`: `{"<varenummer>": {"b": "Producent", "n": "Navn", "y": 2019, "z": 75, "skip": true}}` overstyrer butikkens felter
  (fx generiske navne hos BilkaToGo/føtex) eller udelader en vare.
- `data/aliases.json`: `{"producer": {"<normaliseret>": "<normaliseret>"}, "cuvee": {…}}` samler stavemåder.
