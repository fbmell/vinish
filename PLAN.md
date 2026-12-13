# Vinish – plan og fremdrift

> Denne fil er projektets hukommelse. En ny session skal læse den først og opdatere **Fremdrift** og **Næste skridt**, før den slutter. Commit og push ofte.

**Siden:** https://fbmell.github.io/vinish/ (GitHub Pages fra `main`)
**Arbejdsgren:** session 2 pusher direkte til `main` (det virker herfra); Pages bygger selv.
**Søsterprojekter:** [Flasker](https://github.com/fbmell/Flasker) (spiritus-kurv, scraping-erfaringer) og [champagne](https://github.com/fbmell/champagne) (pris × kvalitet, kritikerscorer).

## Mål

Et lækkert, interaktivt dashboard om vin – på dansk – for både begyndere og kendere. Man skal lære noget om vin og blive bedre til at købe vin.

- Vine fra danske netbutikker: pris, butik, mængdepris, lager, fragt
- Gode tilbud lige nu (prishistorik og normalpris, som i Flasker)
- Druer, producenter, regioner og lande – sider man kan bladre i
- Interaktivt kort over lande og regioner
- Mad til vinen, smag, druernes typiske smag
- Lagring og drikkevindue – butikkens/producentens egne oplysninger, ellers et regelbaseret **estimat** (tydeligt markeret)
- Druernes slægtskab (VIVC, Wikidata/Wikipedia) og druer der ligner hinanden i stil
- Kritikerscorer – kun dem butikkerne selv angiver, med kilde
- "Det kan jeg lide" → forslag
- Min kælder, egne vurderinger, smagsnoter, ønskeliste, drikkevinduer – i localStorage med eksport/import
- Ekstra: læringsforløb, smagsquiz, sammenligning, prishistorik

## Faste beslutninger

1. **Ingen scraping af Vivino, CellarTracker eller andre rating-tjenester.** Kun butikkernes egne data og åbne kilder (Wikipedia/Wikidata, VIVC, Natural Earth).
2. **Ingen udtræk af API-nøgler.** Kun butikkernes egne offentlige søgninger, kategorisider, sitemaps og JSON-endpoints. Pauser mellem forespørgsler.
3. **Statisk side** som Flasker: ingen server, intet byggetrin på siden, ingen GitHub Actions. Biblioteker fra CDN (D3, topojson). Data delt i mange JSON-filer (indeks + skår), så siden er hurtig med titusindvis af vine.
4. **Match:** samme vin hos flere butikker = producent + vin/cuvée + årgang + flaskestørrelse. Andre årgange af samme vin vises samlet (samme "familie").
5. **Butikker:** start med de største danske, verificér levering til private, fragtregler pr. butik i `data/shops.json` (samme felter som Flaskers `shops.json`).
6. **Priser hentes i den indbyggede browser i Claude-appen** på brugerens computer (`mcp__remote-devices__Claude_Browser__*`, `javascript_tool` på butikkens egen side). Sandkassen kan ikke nå butikkerne.
7. **Drikkevindue-estimater** markeres altid som estimat og forklares (hvilke regler gav hvilket tal).
8. **Kritikerscorer:** kun fra butikkernes egne sider, med kritiker og butik som kilde. Internationale kritikere holdes adskilt fra danske medier/konkurrencer (som i champagne-projektet). Stjerner, medaljer og "testvinder" er ikke point.
9. Hele siden på dansk; fagudtryk må stå på originalsproget.
10. Størrelser: halvflasker, magnummer osv. er egne vine (størrelsen er en del af nøglen). Udelades: gaveæsker med glas/tilbehør, smagekasser og blandede kasser. Bag-in-box tages med som egen størrelse. Alkoholfri vin markeres med flaget `alkoholfri` og kan filtreres fra.

## Arkitektur

```
index.html            app-skal (hash-router), indlæser css/ og js/
css/vinish.css        design (lys/mørk), farvetema bordeaux/creme
js/*.js               ES-moduler uden byggetrin: app, data, views/*, store (localStorage), charts
data/
  shops.json          butikker, fragtregler, fravalgte butikker
  meta.json           opdateringsdato, antal, kilder (skrives af assemble)
  wines.json          kompakt indeks over alle vine (kolonner), skrives af assemble
  w/<xx>.json         vindetaljer, skåret efter familie-hash (256 skår): tilbud pr. butik, kritikerscorer, smag, mad, drikkevindue, beskrivelse
  h/<xx>.json         prishistorik pr. vin/butik/dato, samme skæring
  deals.json          virkelig gode tilbud lige nu
  producers.json      producenter (genereret + kuraterede noter)
  kb/grapes.json      druer: farve, smag, struktur, forældre (VIVC), lignende druer, regioner, mad, lagring
  kb/regions.json     regioner/appellationer med koordinater, land, druer, stil, klima
  kb/countries.json   lande (ISO), tekst, hoveddruer
  kb/foods.json       madkategorier og regler for mad ↔ vin
  kb/aging.json       regler for drikkevindue-estimat
  kb/learn.json       læringsforløb og quizspørgsmål
  geo/world.json      Natural Earth 50m (topojson via world-atlas)
  raw/<butik>.jsonl   rå scraper-output (én vare pr. linje)
  pins/<butik>.json   låste varer (som Flasker), hvis nødvendigt
scrape/
  lib/*.js            fælles: normalisering, navnetolkning, kritiker-parser, størrelse, farve
  <platform>.js       scrapere (kører i browseren på butikkens side)
  build.py            laver scrape/dist/<scraper>.js (lib + scraper), så de kan indlæses fra GitHub Pages
  assemble.js         raw → wines.json, w/, h/, deals.json, producers.json, meta.json
tools/                vidensbase-værktøjer (Wikidata/VIVC-hentning), kører i sandkassen
```

## Datamodel (kort – fuld beskrivelse i `DATAMODEL.md`)

- **Rå vare** (`data/raw/<butik>.jsonl`, én JSON pr. linje): butikkens egne felter normaliseret til korte nøgler – navn, producent, årgang, størrelse, farve/type, land, region, druer, pris, mængdetrin, lager, url, kritikerscorer, mad, drikkevindue, alkohol, beskrivelse.
- **Vin** = nøgle `producent|cuvée|årgang|cl` → id (base36-hash, 8 tegn). **Familie** = `producent|cuvée` → fid. Tilbud fra flere butikker samles på vinen.
- **Tilbud** pr. butik: pris (1 fl.), mængdetrin, lager, url, dato.
- **Historik**: pris pr. vin, butik, dato (120 dage) → normalpris = median 90 dage → tilbud (≥15 % og ≥20 kr. under egen normalpris og ≥5 % under laveste normalpris alle steder – Flaskers regel).
- **Drikkevindue**: `{fra, til, top?, kilde: 'butik'|'producent'|'estimat', regler: [...]}`.
- **Brugerdata** (localStorage `vinish.v1`): kælder (flasker, antal, købt, pris, placering, eget drikkevindue), vurderinger (1–5 stjerner + 100-point valgfrit), smagsnoter (strukturerede: syre, tannin, krop, sødme, aromaer + fritekst), ønskeliste, "kan lide"-signaler. Eksport/import som JSON-fil.

## Faser

| Fase | Indhold | Status |
|---|---|---|
| 0 | Læs champagne + Flasker, PLAN.md, datamodel, repo-struktur | færdig |
| 1 | Vidensbase: druer (smag, slægtskab fra VIVC), regioner, lande, mad, lagringsregler, kortdata | færdig (session 1) |
| 2 | Side v1: forside/dashboard, druer, regioner + kort, læring/quiz, min kælder (virker uden prisdata) | færdig (session 1) |
| 3 | Scrapere + matcher + assemble for 2–3 butikker (Philipson, H.J. Hansen, VildMedVin) – kræver brugerens computer | færdig (session 2) |
| 4 | Vin-sider: liste med filtre, vinside, tilbud, prishistorik, sammenligning, forslag | virker med rigtige data; prishistorik/"virkelig gode tilbud" kræver flere uger |
| 5 | Udvid til 10–15 butikker, fragtregler, verificér levering | 14 butikker inkl. 4 supermarkeder (se tabel) |
| 6 | Ugentlig planlagt opgave (mandag eftermiddag, efter Flaskers 9.56-kørsel) | oprettet (mandag 13.57) |
| 7 | Forfining: flere druer/regioner, bedre estimater, flere læringsforløb | i gang: +10 druer, +16 regioner, hedvin-estimater, forløb om hedvin (10/12) |

## Butikker

| Butik | Kilde (afprøvet 10/12-2026) | Vine | Scorer | Status |
|---|---|---|---|---|
| Philipson Wine | Dynamicweb-søgefeed med tom søgning = hele kataloget (200/side) + produktside (`.masonry-grid-item` = ALLE anmeldelser; toppen viser kun 3) + htmx-afsnit (smagsnoter, smagsprofil) | ~4.250 | ja, int. + danske, en primeur-spænd | i drift |
| H.J. Hansen | kategorisider som JSON (`Accept: application/json`, `?pageSize=200&page=N`) + produkt-JSON (specifikationer, anmeldelser med citater → kritikerens drikkevindue) | ~1.300 | ja | i drift |
| VildMedVin | Vue Storefront katalog-API, kategori Vine (37) + `/api/product/prices`; point_*-felter, `external_reviews` med årgang, `storage` ("2-8" år) | ~4.050 | ja | i drift |
| Kjær & Sommerfeldt | `POST api.kjaersommerfeldt.dk/search/api/search/products?term=*&categoryId=33792&page=N` (sidens "Vis flere"), 20/side | ~1.740 | ja (med årgang; stjerner ignoreres) | i drift |
| Juul's | `/system/data/products-with-filters?GroupId=GROUP56&PageSize=200` (HTML-kort i JSON). Produktsidens anmeldelser hører til andre varer! | ~1.440 | ja (tabel; badges kun som reserve) | i drift |
| Vinoble | WooCommerce `/wp-json/wc/store/v1/products` (øre). Ingen årgange i navnene → matches ikke til en bestemt årgang | ~1.430 | sjældent (fritekst) | i drift |
| Laudrup | Shopify `/products.json` + `/collections/all?page=N` for mængdepris ("Fra X kr. … ved køb af 6 stk") | ~980 | fritekst før "Anmeldt i tidligere årgange" | i drift |
| Uhrskov Vine | Magento `/produkter/vin?p=N` (24/side). Blokerer eksterne scripts → `scrape/dist/uhrskov.inline.js` / komprimeret udgave indsættes direkte | ~3.770 | nej | i drift |
| Supervin | brugerfladen i en usynlig iframe (`/vin/<type>?Products_dk%5Bpage%5D=N`, 48/side, `app-search-page-results article`) – Algolia-nøglen bruges ALDRIG | ~6–7.000 | ja (kortet; tidligere-årgang-flag vises ikke) | første kørsel 10/12 |
| Bichel | Magento + Clerk (klient-renderet). Brugerfladen `/vine.html?p=N` i en usynlig iframe (`section.shoppen-body__products .product-card`, ~24/side), derefter produktsidens tabel "Specifikationer" (Vintype, Druesort, Appellation, Gemmepotentiale = drikkevindue, Lagring, Velegnet til). Clerk-nøglen bruges ALDRIG. Cloudflare kan blokere – omgå ikke | ~630 | badges ("Vinous - 91 P."; stjerner ignoreres) | første kørsel 10/12 |
| Holte Vinlager | `/vine/?page=N`, `[data-guid]` (champagne-projektet) – men levering kun lokalt/afhentning | | nej | fravalgt indtil videre |
| MENY Vin | Dynamicweb (som Philipson): søgefeedet med tom søgning giver hele kataloget med producent, type, land, område, årgang, druer, enkeltpris og pris ved 6 samt `ExpertRatings` | ~960 | ja – ExpertRatings | første kørsel 10/12 |
| Nemlig.com | server-renderet; kategorisider + produktsider som JSON i `ng-state`. Blokerer eksterne scripts og fetch til github.io → indsæt inline. "6 x 0,75 l" = kassepris omregnet pr. flaske | ~480 | point i beskrivelsen ("94 point … - Vin For Kvinder (årg. 2022)") | første kørsel 10/12 |
| BilkaToGo | brugerfladen: routeren skifter vintype, "Indlæs flere", kortene læses (navn, producent, "Pris gældende … \| før …", "3 FOR 2", "Mix 6 for …"). Søgetjenestens nøgle bruges ALDRIG | ~600 | nej | første kørsel 10/12 |
| føtex.dk | brugerfladen i usynlig iframe (routeren opdaterer ikke listen) + server-renderede produktsider (schema.org: mærke, navn, GTIN). De fleste vine sælges kun i kasser à 6 | ~700 | nej | første kørsel 10/12 |
| Vininvestoren | vinklub – medlemspris kræver 99 kr./md.; vis som særskilt "butik" med tydelig mærkning | | | senere |
| Lieu Dit, Vinens Verden, Østerbro Vin, Theis Vin, Kolonial | | | | ikke undersøgt |

## Erfaringer (fra Flasker – gælder også her)

- Højst ca. 9 faner ad gangen; nye faner med `tabs_create` + `navigate`.
- Indlæs scrapere fra GitHub Pages med loader-linjen (se `SCRAPING.md`). Nemlig.com og Uhrskov Vine blokerer eksterne scripts → indsæt koden direkte, så hold bundterne små.
- Hent resultater med "VINISHDATA"-tricket: returnér data + en lang fyldstreng, så værktøjssvaret gemmes som fil, og klip blokken ud. Store resultater hentes i bidder.
- Lange tal (≥12 cifre) skrives som `~` + base36, ellers sløres de som kortnumre.
- Shopify viser ikke udsolgte varer i søgningen → `/products/<handle>.js`.
- BilkaToGo: udsolgte kort har ingen pris (regn ud fra literprisen); weekendtilbud kan stå online til mandag. Bilka/føtex-aviser gælder fre–tor, Nemlig man–søn.
- Generiske navne (BilkaToGo, føtex) kræver låste varer (pins).
- Champagne-projektet: Skjold Burne sælger ikke længere online til private; Vinspecialisten har ingen samlet webshop; Holte Vinlager, Vinoble, Laudrup og Bichel viser ingen pointtal; Philipson viser hele anmeldelseslisten på produktsiden.
- GitHub herfra: kun `gh api` REST (push til main virker med git).
- **Session 2-erfaringer:** enhedsbroen afkorter værktøjssvar over ca. 258.000 tegn → `vinChunk` bruger 180.000 tegn data + polstring til 200.000. Når browserpanelet er skjult, drosler systemet siden kraftigt (setTimeout op til ét vågn pr. minut, og alt går 4–5× langsommere uden aktivitet) → pauser ligger i en Web Worker, og lange kørsler går hurtigst, når panelet er synligt eller der arbejdes i andre faner imens. `ingest.mjs` tager nyeste fil først. Fritekst-point er farlige: brug kun tekst før "tidligere årgange", og kun kendte kritikere.
- **Session 4-erfaringer:** `preview_start` genbruger en åben fane med samme oprindelse – en kørende scraper i den fane går tabt. Brug altid `tabs_create` + `navigate` ved siden af lange kørsler. Er browserpanelet lukket, kan det åbnes igen med `preview_start` (Vinobles sidste 319 produktsider tog ca. 1,5 min med synligt panel mod ca. 1 time skjult). Vinobles kurv ligger bag en aldersbekræftelse, som Vinish ikke klikker sig forbi (fragten under grænsen er derfor ukendt). Delta-kørsler er testet mod fulde kørsler gennem den rigtige assemble (identiske raw-filer, historik og wines.json).
- **Session 8-erfaringer:** `node --check fil.js` fanger IKKE syntaksfejl i siderne (læser dem som CommonJS) – brug `tools/check_js.sh`. En ' i en dansk tekst ("UC Davis' …") inde i en '…'-streng væltede /om i fire timer. Før hver push: `tools/check_js.sh` og `node tools/scan_pages.mjs` (null/NaN i teksten, "Noget gik galt", vandret overløb). DOM'ens `replaceChildren(null)` skriver "null" – brug `h()` eller filtrér.
- **Session 7-erfaringer:** `vinChunk(i)` tæller fra 0. Efter en delta-kørsel: tæl de ændrede felter (`_d`-linjerne) pr. butik – hvis næsten alle varer "ændrer" samme felt, er det listen og produktsiden, der skriver feltet forskelligt (Philipson: druer; H.J. Hansen: type/land/region), ikke butikken. Kan sandkassen ikke hente fra github.io (proxy 403), så tjek nye bundter fra browserfanen.
- **Fra champagne-projektet (`fra-champagne/README.md`):** spær rosé↔hvid, sec/demi-sec/doux↔brut, Blanc de Blancs/Noirs som ekstraord; NV ≠ årgang; konkurrencer/medaljer/stjerner/brugerscorer er ikke point; spænd → midtpunkt; danske medier holdes adskilt; justeret score (K=2, regression mod ln(stykpris)) og merpoint; laveste stykpris inkl. mængderabat blandt butikker med varen på lager; gaveæske/trækasse = samme vin (kan være billigere); "spar tokens": hent forrige data fra GitHub inde i browseren og send kun ændringer ud.

## Fremdrift (log – nyeste øverst)

- **2026-12-13 (aften, 2)** Producentsider: "Pr. cuvée" (standard) – én række pr. vin med årgange og størrelser som knapper med pris (udsolgte dæmpet), "fra"-pris og højeste point; "Alle vine" som før. Producenter, der kun adskiller sig ved forbogstaver, er slået sammen (E. Guigal + Guigal = 105 vine; G.H. Mumm → Champagne Mumm; U-Delas Freres → Maison Delas Freres; Vajra → G.D. Vajra). Slægtstræet tegnes i en bredde efter indholdet (læseligt på mobil; brede træer kan rulles og starter i midten). "Ligner i stil" og "Druer du bør smage" kan svippes vandret på mobil i stedet for seks kort under hinanden.

- **2026-12-13 (aften)** Vinlisterne på mobil: navn og producent får hele bredden ved siden af prisen, typeprikken står sammen med teksten (stod før alene på en linje), mærkerne (point, mængderabat, drikkevindue) på linjen under over hele bredden. Tilbud: de lange forklaringer er foldet sammen ("Sådan er tilbuddene regnet", "Om førpriserne"), og vælgerne har fået samme udseende som resten. "Det kan jeg lide": de 12 mest udbredte røde og hvide druer først, 👍/👎 vises på knapperne, en linje opsummerer valgene, og "Alle 97 druer" er foldet sammen med søgning. Forsidens glas lægger sig ikke længere hen over tallene på mobil. Producenter: "Flest vine" (standard, 60 ad gangen) eller "A–Å" med bogstavsnavigation; kompakte rækker (tre spalter på bred skærm) i stedet for ét kort pr. producent. Min kælder: nøgletallene 2 × 2 på mobil. Vinens side på mobil: butikspriser og kritikere som små blokke i stedet for smalle tabelkolonner (lagerstatus blev skåret af), kritikerlisten viser de første 8 med "Vis alle". Pris × kvalitet: zoom flytter prikkerne med én transform (hurtigere på telefoner), navnene kommer, når bevægelsen stopper.

- **2026-12-13 (eftermiddag, 4)** Pris × kvalitet kan zoomes: akserne regnes om (prikkerne beholder størrelsen), træk flytter, Ctrl/⌘ + rul, knib eller dobbeltklik zoomer, to fingre på telefonen; +/−/nulstil, "Zoom til bedste køb" (udsnittet omkring de 25 bedste køb), og vinenes navne vises uden overlap, når man er zoomet ind. På telefonen viser et tryk på en prik vinen med et link i stedet for at springe direkte til den.

- **2026-12-13 (eftermiddag, 3)** Brugeren mente "stilkortet under fanen Druer" (ikke kortet under druerne) – region- og landesiderne har igen kortet ved siden af faktaboksen (som før). Nyt stilkort (`js/stylemap.js`): tegnes i skærmens bredde; druer med samme værdier pakkes i klynger (d3-force) i stedet for spiraler oven i hinanden; prikkens størrelse = antal vine i butikkerne; navne direkte på kortet uden overlap (flest vine først); to visninger: syre × krop og tannin × krop (kun røde); fire hjørnefelter (fyldig/let × blød/frisk); tryk viser et kort med struktur, aromaer, "minder om" (forbundet med streger), 👍/👎 (ring på kortet) og links til druen og vinene; søgning fremhæver i stedet for at fjerne.

- **2026-12-13 (eftermiddag, 2)** Kortet har fået regionsflader: 74 regioner tilnærmet med Natural Earths departementer/provinser/delstater (`tools/region_shapes.mjs` → `data/geo/regions.json`, 102 kB, 32 kB komprimeret; Bordeaux = Gironde, Rioja = La Rioja, Toscana = Toscana, Marlborough = Marlborough District …; Napa og Sonoma er de rigtige AVA-grænser fra UC Davis, CC0) – regionen i fokus er guld, overregionen lys, underregioner stiplede; ikke Tyskland og Sydafrika (enhederne er for grove). Vinlandene farves efter antal vine (4 trin), landegrænser og kyst tegnes som tynde linjer, andre lande dæmpes på et lands side. Regionssider zoomer til regionens flade.

- **2026-12-13 (eftermiddag)** Nyt kort (`js/map.js`): tegnes i containerens egen bredde (navne 12 px og prikker i fast størrelse – før var alt skaleret ned til ca. 4 px på mobil), højere på mobil, tegnes om ved ny bredde. Projektionen dækker kloden; land/region er første zoom (Spanien/Portugal = fastlandet, USA = vestkysten). Navne placeres uden overlap (højre/venstre/over/under), landenavne i versaler, underregioner først tæt på. Tryk/klik vælger et land (zoomer ind) eller en region og viser et infokort med druer, antal vine og links; valgte steder flyttes fri af kortet. Mobil: én finger ruller siden, to fingre flytter/zoomer; computer: Ctrl/⌘ + rul zoomer (almindelig rul ruller siden). /kort har genveje (Europa, Nordamerika, Sydamerika, Sydafrika, Australien & NZ, Hele verden) og en kompakt landeliste (lande uden vine i én linje). USA's drueliste pegede på et ukendt id ("zinfandel" → primitivo), som gav en fejl på /land/US.

- **2026-12-13 (søndag, session 8)** Land og region fra butikkernes beskrivelser, når navn og felter intet siger (`placeFromText` i assemble: "en spansk rødvin", "rødvin fra Italien", "fra Bordeaux i Frankrig", "Puglia-regionen"; kun de to første sætninger før "Om producenten", ikke efter "ikke/behøver …", og de tæller kun 0,4 mod butikkernes egne felter) → supermarkedernes vine uden land 38 % → 8 %. Bichels produktside har regionen i producentfeltet ("Rainer Sauer, Franken") → Bichel uden land 15 % → 0 %, uden region 30 % → 3 %, og anmeldelsesmærkerne ("DinVinGuide - 91 P.") læses nu (detaljepas på 525 Bichel-varer på lager: 178 med point, bl.a. Wine Advocate, Vinous, Suckling, Jyllands-Posten, Politiken). De sammenlagte regioner er delt: Rheinhessen og Nahe (fra Pfalz), Washington (fra Oregon), Valencia (fra La Mancha, nu "La Mancha & Murcia"), Niederösterreich over Wachau, Kamptal & Kremstal og Thermenregion, South Australia over Barossa, McLaren Vale, Adelaide Hills og Coonawarra ("South Australia" gav før Barossa). I alt: vine på lager uden land 342 → 78, uden region 1.217 → ca. 1.040. Producentnavne: "Limited"/"Estate Winery" fjernes ved sammenligning (Te Mata).

- **2026-12-10 (nat, session 7 – generalprøve)** Mandagens opdatering prøvet af med delta på H.J. Hansen, K&S, Juul's, Laudrup, Vinoble og MENY (alle i én bid: 13–48 kB i stedet for 0,5–1,1 MB). Fundet og rettet: H.J. Hansens liste kender kun type/land/region som URL-slugs ("new-zealand", "bourgogne > cote-de-nuits") og ville "ændre" 1.291 af 1.297 varer – nu bevares produktsidens værdier for den butik (`VIN_STICKY_EXTRA` i scraperen = `STICKY_EXTRA` i assemble) → 18 ændrede; hos de andre butikker slår listens rettelser igennem (Juul's "New" → "New Zealand", "Ribera del" → "Ribera del Duero"). "Demi-Sec"/"Demi-Muid" blev læst som halvflaske (37,5 cl) – 38 vine rettet. Tappe-/degorgeringsår ("Colheita 2006 Bottled 2026", "disgorged 2021") er ikke årgangen ("Estate Bottled 2021" er). Skifter en butik årgang på samme vare, droppes den gamle årgangs anmeldelser, vindue og `dt`, så produktsiden hentes igen ugen efter. '3 fl.'-pakker og vinkartoner sorteres fra. Producenter med initialer blev beskåret ("G.H. Martel" → "Martel", "E. Guigal" → "Guigal", "19 Crimes" → "Crimes"); versalreglen gælder nu kun Vinobles navne, og forkortelser uden vokaler (JCB, MRG, FX) bevares. HTML-mærker i navne (Nemligs "<bolditalic>") fjernes. Samme nat også Supervin, Bichel, føtex og BilkaToGo med delta: Supervins kategorisider kalder typen "Mousserende"/"Hedvin", produktsiden "Mousserende vin"/"Sherry / hedvin" (255 falske ændringer) → `VIN_STICKY_EXTRA = ['c']` for Supervin. Delta-formatet sender nu kun antal uændrede + de udgåede nøgler (`_rest`/`_gone`) i stedet for alle uændrede nøgler (`_same`): Supervin fra 304 til ca. 50 kB; offline-testen (fuld kørsel = delta-kørsel, også historik og wines.json) bestået for H.J. Hansen, Supervin, Vinoble og føtex. Datafiler hentes nu med `meta.build` som version (meta hentes altid frisk), så en opdatering aldrig blander gammel og ny data. Regioner: Andalusien (over Jerez og Montilla-Moriles) + aliaser – vine på lager uden region 8 % → 7 %. Raymond Chan (NZ) som ikke-international kritiker. Supervin-, Bichel-, føtex- og BilkaToGo-data er fra 10/12 og samlet 13/12 med `VIN_DATE=2026-12-10`. 25.357 vine, 17.557 på lager, 1.810 i flere butikker.

- **2026-12-10 (aften, session 6 – gennemgang)** Alle sidetyper set på computer og mobil. Rettet: sammenligningens kolonner (CSS-variabler via `h()` virkede ikke), butikssidens vinantal, kortnavne overlapper ikke (prioritet: valgt region, underregioner, overregioner, flest vine), mobil uden vandret rulning (`.split > * { min-width: 0 }`, rullende segmentknapper) og en prislinje øverst på vinsiden, prishistorik med kun én dato vises som tekst, mad-forslag og "Det kan jeg lide" sorteres efter værdi (merpoint, pris) i stedet for højeste score, kælderflasker uden vindue får et estimat. Data: navne i versaler (Vinoble) skrives om, type fra regionens druer og fra navne (Amarone, Barolo, Rivesaltes, alkoholfri rosé), butikkernes "Lagring 10–15 år" tolkes som lagringspotentiale (klar fra ca. ¼), vermouth, spritz og pakker med flere årgange ud, Marche adskilt fra Umbrien. Søgning: også på region, land og druer; "rød"/"hvid" i søgningen filtrerer på type; ord i navnet vejer mest. Fundet ved en live delta-kørsel af Philipson: listens primærdrue overskrev produktsidens fulde drueliste ("100 % Pinot Grigio", blandinger med %) – nu vinder produktsidens felter (`VIN_STICKY`), og Philipsons delta fylder 63 af 3.808 kB. Producenter: selskabsformer (S.A., s.l., Pty Ltd) ud, HTML-rester ud. Delingskort (Open Graph) og "Metode og kilder" opdateret. Live-siden testet i browseren: 20 ruter uden fejl, wines.json 3,9 MB (838 kB gzip) hentes på ca. 0,2 s.

- **2026-12-10 (aften, session 5)** Regioner: 15 nye i vidensbasen (Rhône som overregion for Nord-/Sydrhône, Catalonien over Penedès/Priorat, Madeira, Ahr, Emilia-Romagna, Umbrien, Montilla-Moriles, Aragonien, Sierra de Gredos, Mallorca, De Kanariske Øer, Patagonien, Thermenregion, Steiermark, Adelaide Hills) og mange aliaser (Bourgognes grand crus og landsbyer, Costières, Rivesaltes, danske øer m.fl.). Regionsfeltet tjekkes mod butikkens land ("Californien > Central Valley" er ikke Chile), og en underregion i navnet vinder over en overregion i feltet. assemble logger "regioner uden match". Vine på lager uden region: 11 % → 8 %. Land: producentens land, når butikkerne ikke har det (≥ 80 % af producentens andre vine) – uden land 612 → 351. Pakketilbud ('Køb 5 og få 1', 'N flasker'), gløgg, Campari/Aperol og 'kassen' sorteres altid fra. Drikkevinduer (estimater): oxidative hedvine (madeira, oloroso, amontillado, PX, rancio, tawny/colheita) regnes fra i dag og holder i 8–30 år; årgangsport årgang+12 til +50; LBV årgang+4 til +12; årgangsmousserende mindst 12 år (20 over 600 kr.), tidligst årgang+5; regionens lagringstal vægter dobbelt; dyre vine (over 1.500/4.000 kr.) får længere vindue; Auslese/Spätlese længere. Vine på lager med et estimat, der allerede er udløbet: 767 → 478. Nyt læringsforløb: "Hedvin: portvin, sherry og madeira" (10 forløb i alt). Producenter: Vinobles navne læses led for led (sidste led med små bogstaver, der ikke er et sted, en stil eller emballage), "Château Trotte Vieille"/"Pontet-Canet" gættes med alle navneord efter præfikset, "Château de X" = "Château X", butikkens eget navn ("Laudrup Vin") bruges kun, hvis intet andet findes, og hver producent har ét visningsnavn. **Flyttede vine:** `data/moved.json` (gammelt id → nyt id via samme butiksvare) skrives af assemble og blev udfyldt fra alle tidligere udgaver i git (`tools/backfill_moved.mjs`, 8.895 id'er); siden henter den kun, når brugerens gemte vine (kælder, vurderinger, ønskeliste, noter, sammenligning) eller et gammelt link peger på et id, der ikke findes, og skriver dem om. Madeira uden drue = Tinta Negra; Montilla = Pedro Ximénez. Brødkrummer uden tomme led.

- **2026-12-10 (sen aften, session 4)** "Spar tokens": scraperne henter selv sidste push af `raw/<butik>.jsonl` fra Pages og sender kun ændringer (`vinBase`/`vinDelta` i common.js; assemble fletter `_d`/`_same`-linjer og afviser en delta, hvis grundlaget ikke passer). Testet mod fulde kørsler (H.J. Hansen 977 → 17 kB, føtex 525 → 9 kB) og live på VildMedVin (3.163 → 148 kB, én bid). Varer sorteres også fra på butikkens egen varegruppe (øl, spiritus, gløgg, sake, vingaver, smagekasser, tilbehør, delikatesser: ca. 100 varer). Druer ud fra appellationen, hvor reglerne kun tillader én drue pr. farve (Bourgogne, Chablis, Beaujolais, Barolo/Barbaresco, Brunello, Chianti, Sancerre/Pouilly-Fumé, Vouvray, Muscadet, Chinon, Ribera/Toro, Rías Baixas, Rueda, Etna, sherry = Palomino, Champagne Blanc de Blancs = Chardonnay) – 1.318 vine, markeret på vinsiden. VildMedVin: drue-sætninger fra den fulde beskrivelse (`gs`). Vine på lager med druer: 91 % (vinhandlere 77–98 %, supermarkeder 71–98 %). Nye kritikere: WineAlign, Sara d'Amato, Pekka Nuikki, Ray Jordan, A la Carte, wine-pages (= Tom Cannavan); Italian Wine Guy, Wine Maniacs, John On Wine, Blue Lifestyle og Thomas Rydberg som ikke-internationale. Laudrup-fragt: 79 kr. under 999 kr. 10 nye druer i vidensbasen (Tinta Negra, Boal, Sercial, Verdelho, Malvasia, Fetească Neagră/Albă/Regală, Friulano, Băbească Neagră) – VIVC og Wikidata hentet i browseren (sandkassen kan ikke nå dem nu), tilføjet med `tools/add_grapes.py` uden at genbygge resten. Druer på lager: 92 %. Vinoble: årgang for yderligere 501 vine (1.113 af 1.432 har detaljer; browserpanelet blev lukket under resten – de ugentlige kørsler tager de sidste ca. 320). I alt 25.427 vine, 17.628 på lager, 1.760 i flere butikker.

- **2026-12-10 (aften, session 3)** Detaljer fra produktsiderne: nyt detaljepas (`vinPatchRun` → linjer med `_patch: 1`, som assemble fletter ind uden at røre priser). Supervin (2.054 vine på lager: producent, druer, område, årgang, alle kritikere med årgangsflag, "Lagring +N år"), K&S (1.646: druer, lagring, GTIN), Laudrup (869: land, område, druer), Uhrskov/Juul's/Vinoble kører. Scraperne slår nu selv produktsiden op for nye varer (`window.vinAfter`). Druer findes også i beskrivelsens drue-sætninger. Efter Supervin, K&S, Laudrup, Juul's og Uhrskov: uden druer 41 % → 24 % (vine på lager hos vinhandlerne: 72–98 % har druer), uden producent 20 % → 6 %. I alt 25.465 vine, 17.651 på lager, 1.737 vine i flere butikker (Vinobles årgange skiller nu deres vine ad og matcher dem med andre butikkers årgange). BilkaToGo kan ikke: produktsiden må ikke vises i en iframe. Vinoble (årgang): 612 af 1.432 nået – resten tages af de ugentlige kørsler (varer uden `dt`). Champagne: grower/kooperativ/hus vises på producentsiden (31 producenter fra champagne-projektet). Ny side **Bedste køb** (`#/bedste-koeb`): pris pr. 75 cl (log) mod justeret score, medianlinjer, forventet-linje, filtre, liste sorteret efter merpoint. Rettet: andenvine ("Le C des Carmes Haut-Brion") slås ikke sammen med grand vin; "Château Saint-Georges Côte Pavie" gættes ikke længere som Château Pavie (producenten efter "Château/Domaine" vinder); vermouth ud; Luca Maroni regnes ikke som international (99 point til billig Primitivo).

- **2026-12-10 (eftermiddag)** Supermarkederne med: MENY Vin (962), Nemlig.com (477), BilkaToGo (602) og føtex.dk (698). I alt 14 butikker → 25.011 vine (16.381 cuvéer, 3.309 producenter), 17.138 på lager, 1.679 vine i mere end én butik (før 716 – supermarkederne deler mange vine med vinhandlerne). Ny sektion på /tilbud: "Ugens tilbud i supermarkederne" (785 tilbud med førpris eller mængderabat og slutdato). Rettet: `vinNum("1319,40")` gav 131 (kræver nu tusindtalspunktum for at læse som tusinder); Nemligs kassepriser ("6 x 0,75 l") omregnes pr. flaske. Coop, Rema, Lidl, Netto, SPAR/Min Købmand har ingen netbutik med vin og levering (kun Wolt) – se shops.json → excluded.

- **2026-12-10 (aften)** Alle 10 butikker kørt og samlet: 25.298 varelinjer → 23.501 vine (15.160 cuvéer, 2.921 producenter), 15.863 på lager, 716 vine i mere end én butik. Supervin (6.355 varer, heraf ~4.300 udsolgte – kontrolleret mod schema.org OutOfStock) og Bichel (632, via brugerfladen + produktsider) tilføjet. Philipsons fulde anmeldelseslister (1.061 vine fik flere scorer, 165 kritikervinduer). En primeur-varer mærkes (`ep`): tæller ikke som lager eller tilbud og vises som "En primeur". Producentfeltet renses før producentlisten (emballage som "Trækasse", størrelser, lotnumre); generiske nøgler ("grand cru", "rose", "pape") bruges ikke til at gætte producenter. "i trækasse", OWC, MG (magnum) i navne. Flere kritikere genkendt.

- **2026-12-10** Session 2: brugerens computer tilkoblet. Første rigtige kørsler: Philipson (4.245 vine, alle produktsider; derefter fuld anmeldelsesliste for de 1.506 med 3+), H.J. Hansen (1.298), VildMedVin (4.048), K&S (1.741), Juul's (1.441), Vinoble (1.432), Laudrup (979, med mængdepriser), Uhrskov (3.768), Supervin (brugerflade-iframe). Supervin er IKKE fravalgt alligevel. Bichel: Clerk-nøgle → senere via brugerfladen. Matchning: cuvée-klynger pr. producent+type (ekstra ord kun bløde: region/land/generiske), navnets størrelse/årgang vinder, pakker/kollektioner/te udelukkes. Scorer: kendte kritikere (int./danske), årgangsmærkede scorer kun for den årgang, hyppigste tal pr. kritiker, justeret score + merpoint. Drikkevindue: kritikerens (fra citater) > butikkens tekst > estimat. Frontend: smagsprofil, kilder, butikkernes egne tilbud (førpris), stykpris med mængderabat, "Mest point for pengene", mobilfiltre. Erfaringerne fra `fra-champagne/` er indarbejdet.

- **2026-12-09** Session 1 (forts.): vidensbase færdig (87 druer m. VIVC-slægtskab, 101 regioner, 35 lande, 24 retter, 9 lektioner). Side v1 online (alle sider; vine-delen venter på data). Scrapere for Philipson, H.J. Hansen og VildMedVin + `build.py`, `ingest.mjs`, `assemble.mjs` skrevet og testet lokalt med kunstige data over 6 uger (matchning på tværs af butikker, historik, tilbud, scorer, drikkevinduer). Endpoints er kun afprøvet i Flasker – felterne logges i første kørsel, så scraperne kan rettes til. Se SCRAPING.md.

- **2026-12-09** Session 1: læst champagne og Flasker. Oprettet miljøet "Vinish" med adgang til Wikipedia, Wikidata og VIVC (Wikipedia gav rate-limit; Wikidata og VIVC virker). PLAN.md og datamodel skrevet. Ingen computer tilkoblet → scraping venter.

## Næste skridt

1. Ugentlig planlagt opgave (mandag eftermiddag) – oprettet 10/12, se `UGENTLIG.md`. Første ugentlige kørsel giver prishistorik; "virkelig gode tilbud" kræver nogle ugers historik.
2. Vinoble-fragt under 750 kr.: beregnes først i kassen, når hele leveringsadressen er udfyldt (tjekket 10/12 med brugerens tilladelse: aldersbekræftelse, én flaske i kurven, generelt postnummer – kurven tømt igen). Brugeren oplyste 10/12: 99 kr. (indført i shops.json). Laudrup: 79 kr. Bichel: land mangler på produktsiden (gættes fra region eller producentens andre vine).
3. "Spar tokens": lavet 10/12 (delta), generalprøve på seks butikker samme nat (se Fremdrift). Alle butikker undtagen Nemlig/Uhrskov (sender altid alt) er prøvet med delta – tjek ændrede felter pr. butik efter mandagens første kørsel: mistænkeligt mange 'ændrede' betyder, at listen og produktsiden skriver samme felt forskelligt. Nemlig og Uhrskov kan ikke hente fra github.io og sender stadig alt. Nye druer til vidensbasen: hent VIVC-pas og Wikidata i browseren og brug `tools/add_grapes.py` (`build_grapes.py` kræver VIVC-cachen, som sandkassen ikke kan genopbygge).
4. Detaljer fra produktsider: lavet for Supervin, K&S, Laudrup, Uhrskov, Juul's og Vinoble (alle 1.432 Vinoble-varer har nu detaljer, 10/12 kl. 20). Mangler: BilkaToGo (produktsiden må ikke vises i en iframe). Druer på lager 92 % (10/12); resten er mest portvin, Bordeaux-blandinger og supermarkedernes generiske navne. GTIN (K&S, Supervin, føtex) overlapper kun ~8 vine – ikke værd at matche på endnu.
5. Vininvestoren (medlemspris, særskilt mærket). Supermarkeder: GTIN fra føtex kunne bruges til at matche Bilka/føtex sikkert; BilkaToGos produktside renderes i browseren (land/drue mangler – gættes fra navn/region).
6. Pris × kvalitet: lavet (#/bedste-koeb). Mulige forbedringer: danske kritikere som hule prikker (separat skala), zoom.
7. Champagne: grower/kooperativ/hus fra `fra-champagne/data/champagne_producenter.json` på producentsider – lavet (`data/champagne_producenter.json`, kort på producentsiden for producenter med champagne/mousserende; tjekket 13/12: 28 af 31 matcher).
