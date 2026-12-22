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
const url = 'https://vinish.dk/scrape/dist/<butik>.js?v=' + Date.now(); let how; try { await new Promise((ok, bad) => { const s = document.createElement('script'); s.src = url; s.onload = ok; s.onerror = bad; document.head.appendChild(s); }); how = 'script'; } catch (e) { try { (0, eval)(await (await fetch(url)).text()); how = 'eval'; } catch (e2) { how = 'FEJL ' + e2; } } how
```

   Butikker, der blokerer eksterne scripts (fx Nemlig.com, Uhrskov Vine), får koden indsat direkte (hold bundtet lille).
3. Følg med: `vinStatus()` (status, antal varer, fremdrift og de seneste logbeskeder – fx hvilke felter et endpoint har).
4. Når status er `færdig`: hent resultatet i bidder med `vinChunk(0)`, `vinChunk(1)`, … Hvert svar er
   `VINISHDATA_<butik>_<i>_af_<n>` … `VINISHDATA_END` + lang udfyldning, så værktøjssvaret gemmes som fil (FLASKERDATA-tricket).
5. I sky-sessionen: `node scrape/ingest.mjs <butik> <gemte filer…>` (advarer, hvis en bid mangler).
6. Når alle butikker er hentet: `node scrape/assemble.mjs`, kig på loggen (antal varer, antal i flere butikker, tilbud), og
   `python3 scrape/build.py` (opdaterer `VIN_KNOWN`, så næste kørsel springer kendte produktsider over). Commit og push til `main`.

**Delta ("spar tokens", fra 10/12):** før listen henter `vinBase` sidste push af `raw/<butik>.jsonl` fra Pages (giver også `VIN_KNOWN`).
Efter kørslen erstatter `vinDelta` linjerne med: `{_base:{n,d}}`, nye varer som hele linjer, `{_d:1, i, <ændrede felter>, _x:[fjernede
felter]}` og `{_rest: antal uændrede, _gone: antal udgåede}` + `{_gone:[nøgler]}` (uændrede varer sendes ikke – assemble tager dem fra grundlaget, som det har tjekket; den gamle form `{_same:[nøgler]}` læses stadig, men Supervins lange URL-nøgler fyldte 250 kB). Ændringerne regnes som fletningen i assemble (`vinMergeRec` = `mergeRec`; for varer med `dt` vinder produktsidens felter i `VIN_STICKY`/`STICKY` – navn, producent, alle druer, alle anmeldelser m.m. – over listens kortere udgave; en scraper kan tilføje butiksspecifikke felter med `window.VIN_STICKY_EXTRA`, som skal stå tilsvarende i `STICKY_EXTRA` i assemble – H.J. Hansen: type/land/region. Har listen en anden årgang end grundlaget, droppes `sc`, `scv`, `dwc`, `dw` og `dt`, så produktsiden hentes igen næste gang), så resultatet er det samme som
en fuld kørsel (testet på H.J. Hansen og føtex: 977 kB → 17 kB). assemble afviser en delta, hvis grundlaget ikke passer med den lokale
raw-fil. `window.VIN_FULL = 1` før indlæsning sender hele kørslen. Sider, der blokerer fetch til github.io (Nemlig, Uhrskov), sender altid alt.

Første kørsel pr. butik henter produktsider for detaljer (Philipson, H.J. Hansen) og tager længere tid; ugentlige kørsler henter kun
katalog + nye varer (`VIN_KNOWN` = varer med `dt: 1` i `raw/<butik>.jsonl`). `window.VIN_DETAILS = false` før indlæsning henter kun priser;
`window.VIN_LIMIT = 3` begrænser detaljer/katalog (til test).

### Produktsider (detaljer)

Listerne har sjældent druer, producent og region. Derfor slår scraperne produktsiden op for **nye varer på lager** (efter selve listen,
`window.vinAfter`): Philipson, H.J. Hansen, Bichel, Supervin (`ng-state` → `product.meta`: producent, druer, område, årgang, kritikere med
`isPreviousVintage`, "Lagring +10 år"), Uhrskov (tabellen), K&S (Nuxt-state: `grapes`, `agingPotential`, `barcode`), Juul's
(specifikationer + producent), Laudrup (badges), Vinoble (årgang), Nemlig (alle varer – tilbudsperioderne skifter), føtex (nye).
Kendte varer = `dt: 1` i `raw/<butik>.jsonl` (`VIN_KNOWN` i bundtet). Uhrskov indsættes direkte og husker i stedet de opslåede varer i
sin egen `localStorage` (`vinish_known`) i den indbyggede browser.

**Detaljepas på eksisterende varer** (uden at hente priserne igen): indlæs bundtet uden den sidste `vinStart(...)`-linje og kør
`vinPatchRun('<butik>', vin<Butik>Detail)`. Den henter butikkens katalog fra Pages (`raw/<butik>.jsonl`), slår produktsiden op for varer på
lager uden `dt`, og `vinChunk` giver linjer med `_patch: 1`. `ingest.mjs` + `assemble.mjs` fletter dem ind i de eksisterende varer uden at
røre priser, lager eller prishistorik.

Land og region, som hverken står i navnet eller i butikkens felter, findes i beskrivelsens to første sætninger (`placeFromText` i assemble – "en spansk rødvin", "fra Bordeaux i Frankrig"); de vejer mindre end butikkernes egne felter. Bichel har regionen i producentfeltet (`b2`: "Rainer Sauer, Franken").

Druer, der hverken står i listen eller på produktsiden, findes i butikkens beskrivelse – kun i sætninger om druerne ("lavet på", "drue",
"%", "blend"). VildMedVin gemmer sådanne sætninger fra den fulde beskrivelse i `gs`, når katalogets drueattribut er tom.

Varer sorteres fra på navnet (`NOT_WINE`) og på butikkens egen varegruppe (`NOT_CAT`, første led af `c`: øl, spiritus, gløgg, sake,
vingaver, smagekasser, tilbehør, delikatesser m.m.).

## Butikker

| butik | fil | metode | tid (første/ugentlig) | noter |
|---|---|---|---|---|
| Philipson Wine | philipson.js | søgefeedet med TOM søgning = hele kataloget (`PageSize=200`) + produktside + htmx-afsnit (`ProductPageComponent=TastingNotesSection/FlavorProfileSection`) for nye varer | 1–2 t / 2 min | ALLE anmeldelser i `.masonry-grid-item` (toppen viser kun 3); mængdetrin "6+ flasker 95,00" på siden, feedet viser kun sidste trin; typen "Vinsmagning" udelades |
| H.J. Hansen Vin | hjhansen.js | kategorisider som JSON (`Accept: application/json`, `/roedvin?pageSize=200&page=N` m.fl.) + produkt-JSON for nye | 15 min / 1 min | `prices[]` med `priceType: Offer`, `listPrice`, `expiresAt`; anmeldelsescitater → kritikerens drikkevindue (citaterne gemmes ikke) |
| VildMedVin | vildmedvin.js | katalog-API kategori 37 + `/api/product/prices` | 3 min | option-id'er oversættes via `attribute/_search`; `grape_types` er par `[id, pct]`; `external_reviews` har årgang; `storage` = "2-8" år |
| Kjær & Sommerfeldt | ks.js | `POST api.kjaersommerfeldt.dk/search/api/search/products?term=*&page=N&previousPage=N-1&categoryId=33792` (body med tomme filtre) | 3 min | stjerner ignoreres; `year` "0" = NV; `winery` ofte tom for store huse |
| Juul's | juuls.js | `/system/data/products-with-filters?GroupId=GROUP56&PageSize=200` (HTML-kort) | 1 min | typen låst til kendte typeord (smagsnoter står foran); produktsidens anmeldelsestabeller hører til ANDRE varer – brug den ikke |
| Vinoble | vinoble.js | WooCommerce `/wp-json/wc/store/v1/products?per_page=100` | 1 min | pris i øre; ingen årgange; navne "CUVÉE, Producent" (rens ØKO/GRAPHIC BOX) |
| Laudrup | laudrup.js | Shopify `/products.json?limit=250` + `/collections/all?page=N` (mængdepris "Fra X kr. … ved køb af 6 stk") | 2 min | fritekst-point kun før "Anmeldt i tidligere årgange" |
| Uhrskov Vine | uhrskov.js | `/produkter/vin?p=N` (24/side, ~160 sider) | 4 min | blokerer eksterne scripts → indsæt `scrape/dist/uhrskov.inline.js` direkte (eller den komprimerede udgave fra 10/12 i sessionsloggen) |
| Supervin | supervin.js | brugerfladen i usynlig iframe: `/vin/<type>?Products_dk%5Bpage%5D=N` (48/side), `app-search-page-results article` | ~25 min | ALDRIG Algolia-nøglen; point fra `app-product-compact-rating` ("95+", "92-94"; stjerner/glas/⭐ ignoreres) |
| Bichel | bichel.js | brugerfladen i usynlig iframe: `/vine.html?p=N` (~24/side, ~27 sider), `section.shoppen-body__products .product-card`; derefter produktsidens tabel "Specifikationer" for nye varer (2 ad gangen) | ~10 min | ALDRIG Clerk-nøglen; "Stykpris ved 12 stk. 110 DKK" + overstreget pris = enkeltpris; badges "Vinous - 91 P." (stjerner ignoreres); "Gemmepotentiale 5-8 år fra høståret" = drikkevindue; intet land på siden; Cloudflare-udfordring → stop, prøv senere |
| MENY Vin | meny.js | Dynamicweb som Philipson: søgefeedet med tom søgning (`/Default.aspx?Search=&ID=6301&…&feed=true&feedtype=productListOnly&PageSize=200`, fast sortering) | 1 min | felterne står direkte i feedet: `producerName`, `type`, `area`, `country`, `year`, `bottleSizeCl`, `primaryGrape`, `oneUnitPrice` (enkeltpris) og `volumeUnitPrice` (pris pr. flaske ved 6 = den reelle pris), `ExpertRatings` (kritikerscorer), `isPrimeur` |
| Theis Vine | theis.js | Shopify `/products.json?limit=250&page=N`; hver årgang er en variant (`option2`). Tags: `[Vintage:Å]breadcrumb:Type / Land / Område / Distrikt`, `[Vintage:Å]grape:…`, `volume:number:75`, `before_price` (førpris), `ep:boolean`, `productionmethod:Økologisk`; `qb_Å_antal_pris_før_spar` = mængdepris; `<sku>_review_<kritiker>_<point>_0-100` (spænd `90-92` → [92,100,90]; stjerner og Vivino springes over) | ~1 min | ingen produktsider |
| Løgismose | loegismose.js | Next.js. Kategorisiderne leveres kun med første side (resten via et søge-API med nøgle, som ikke bruges), så varerne findes i `sitemap.xml` (ca. 2.000 `/produkter/<slug>/<id>/`), og hver vares egne data hentes fra `/_next/data/<build>/produkter/<slug>/<id>.json`: `SpecificationGroups` (Type, Årgang, Land, Region, Distrikt, Producent, Druer med %, Nettoindhold, Alkohol, Restsukker, Forventet holdbarhed, Passer godt til, Nøgleord), `Variants[0]` (pris, førpris, lager, `Campaigns` = mængdetilbud) og `ProductReviews`. Mad, smagekasser og events springes over | ~15 min | build-id læses fra siden (`__NEXT_DATA__`) |
| Lieu-dit | lieudit.js | WooCommerce `/wp-json/wc/store/v1/products?per_page=100&page=N` (øre); attributterne Drue, Land, Område, Producent, Produkttype, Årgang, Indhold. Kort beskrivelse er ofte et link eller næringsindhold – bruges ikke | <1 min | naturvin |
| Østerbro Vin | osterbro.js | Shopify `/collections/<vintype>/products.json?limit=250&page=N` (rodvin, hvidvin, rosevin, mousserende, champagne, orangevin, dessertvin, portvin, hedvin, alkoholfri-vin; `vin` for resten). Tags: Land_, Druetype_, Vin Producent_, Årgang_, "<Land> Regioner/Kommuner/områder_", Flaske Størrelse_, Passer til_. Beskrivelsens faktatabel (Alc. styrke, Område) og afsnittene Beskrivelse:, Duft:, Drikkevindue:. Fragt under 499 kr. står ikke på siden (fee: null) | <1 min | nej |
| Nemlig.com | nemlig.js | server-renderet: `/kategori/vin-og-spiritus/<type>?page=N` (80/side) og `/produkt/<id>`, data som JSON i `<script id="ng-state">` | ~10 min | blokerer eksterne scripts OG fetch til github.io: indsæt indholdet af `scrape/dist/nemlig.inline.js` direkte. "6 x 0,75 l" = kassepris → omregnes pr. flaske (`mk`). Produktsiden: Vinhus/Brand = producent, Druesort, Distrikt, kampagneperiode (`campaignLabel.campaignPeriod.end` → `te`), point i beskrivelsen ("94 point … - Vin For Kvinder (årg. 2022)"). Tilbudsuge man–søn |
| BilkaToGo | bilkatogo.js | brugerfladen: sidens router skifter til `/kategori/drikkevarer/vin/<type>/`, "Indlæs flere" trykkes til alle kort er vist (60 ad gangen) | ~5 min | start på https://www.bilkatogo.dk/kategori/drikkevarer/vin/. ALDRIG søgetjenestens nøgle. Kort: `p.name`, `.description strong` = producent, "Pris gældende 04/12 - 10/12 \| før 109,00", "3 FOR 2", "Mix 6 for 269.-". Produktsiden renderes i browseren og bruges ikke. Tilbudsuge fre–tor |
| føtex.dk | foetex.js | brugerfladen i usynlig iframe: `/vin-spiritus/vin/<type>/pl/<type>/` + "Indlæs flere"; derefter produktsiden (server-renderet schema.org Product: mærke, navn, GTIN, beskrivelse) for nye varer | ~15 min første gang | routeren opdaterer IKKE listen mellem kategorier efter en fuld sideindlæsning – derfor iframen. Kortnavne er generiske ("Pinot Noir"); "59,- pr. fl … Sælges á 6 fl" = kun hele kasser (`mk`); "6x75cl" = kassepris. Tilbudsuge fre–tor |

**Langsomme kørsler:** når browserpanelet er skjult, drosler systemet siden. Lad panelet være synligt (Cmd/Ctrl+Shift+B) eller arbejd i andre faner imens.
**Bidder:** `vinChunk` giver højst 180.000 tegn data (enhedsbroen afkorter svar over ca. 258.000 tegn). `ingest.mjs` tager nyeste fil først.

Ved en ny butik: skriv `scrape/<butik>.js`, tilføj butikken i `data/shops.json` (fragtregler som i Flasker, `delivers_private`, `checked`),
kør `build.py`. Felterne en scraper skal levere står i `DATAMODEL.md` afsnit 1.

## Rettelser

- `data/pins/<butik>.json`: `{"<varenummer>": {"b": "Producent", "n": "Navn", "y": 2019, "z": 75, "skip": true}}` overstyrer butikkens felter
  (fx generiske navne hos BilkaToGo/føtex) eller udelader en vare.
- `data/aliases.json` samler stavemåder: `b` (butikkens producentfelt → rigtigt navn, "" = ingen producent), `producer` (nøgle → nøgle),
  `word` (stavefejl i vinnavne), `phrase` (flere ord, der hører sammen), `soft`/`hard` (ord, der er overflødige / betyder noget hos én producent),
  `geo` (steder, der ikke er regioner), `house` (ejere, der skrives foran vingården: Antinori, Gaja) og `cuvee`.
| Jysk Vin | jyskvin.js | OpenCart: kategorisider `/roedvin?products_per_page=90&sorts=p.price-ASC&page=N` (page fra 0) + produktsiden (Land, Område, Producent, Drue, Alkohol, Flaskestørrelse, alle mængdetrin) for nye | ~2 min / ~12 min første gang | druer som links uden mellemrum ("SyrahViognier") deles ved stort bogstav; kortets navn kan være afkortet ("…") → produktsidens h1; konkurrencer/danske medier i anmeldelserne |
| Vinstorm | vinstorm.js | WooCommerce `/wp-json/wc/store/v1/products?per_page=100` (attributter Producent, Drue, Land, Område) + `/vare-kategori/maengderabat/` ("Pr. fl. v/6 stk. 95,00 kr.") | under 1 min | ~190 varer |
| Vininvestoren | vininvestoren.js | Shopify `/products.json` (varianter = årgange) + `/collections/all?page=N` (land, region, drue, **medlemspris**) | under 1 min | medlemsprisen kræver betalt medlemskab (99 kr./md.) → `mb`, vises særskilt på vinsiden, aldrig som butikkens pris |
| Vinstunder | vinstunder.js | app (TanStack Start): data-arrayet i `assets/wines-*.js` læses som TEKST og omformes til JSON (ingen kode køres) + den viste liste /sortiment i usynlig iframe | under 1 min | ~25 vine; åbn /sortiment før indlæsning |

