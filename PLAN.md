# Vinish – plan og fremdrift

> Denne fil er projektets hukommelse. En ny session skal læse den først og opdatere **Fremdrift** og **Næste skridt**, før den slutter. Commit og push ofte.

**Siden:** https://fbmell.github.io/vinish/ (GitHub Pages fra `main`)
**Arbejdsgren:** `claude/relaxed-wright-8l1yf9` – pushes og spoles frem til `main`, så siden opdateres.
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
| 0 | Læs champagne + Flasker, PLAN.md, datamodel, repo-struktur | i gang |
| 1 | Vidensbase: druer (smag, slægtskab fra VIVC), regioner, lande, mad, lagringsregler, kortdata | |
| 2 | Side v1: forside/dashboard, druer, regioner + kort, læring/quiz, min kælder (virker uden prisdata) | |
| 3 | Scrapere + matcher + assemble for 2–3 butikker (Philipson, H.J. Hansen, VildMedVin) – kræver brugerens computer | |
| 4 | Vin-sider: liste med filtre, vinside, tilbud, prishistorik, sammenligning, forslag | |
| 5 | Udvid til 10–15 butikker, fragtregler, verificér levering | |
| 6 | Ugentlig planlagt opgave (mandag eftermiddag, efter Flaskers 9.56-kørsel) | |
| 7 | Forfining: flere druer/regioner, bedre estimater, flere læringsforløb | |

## Butikker – kandidater

| Butik | Platform/kilde (forventet, verificeres) | Leverer til private | Status |
|---|---|---|---|
| Philipson Wine | Dynamicweb-feed (`Default.aspx?…feed=true`), kendt fra Flasker | ja | scraper-udkast |
| H.J. Hansen Vin | `/internal/search?phrase=` JSON, kendt fra Flasker | ja | scraper-udkast |
| VildMedVin | Vue Storefront katalog-API, kendt fra Flasker | ja | scraper-udkast |
| Kjær & Sommerfeldt | ukendt | ja (iflg. Flasker) | |
| Supervin | ukendt | ja | |
| Holte Vinlager | ukendt | lokal butik leverer – fragt afhænger af adresse (Flasker fravalgte den af den grund) | |
| Juul's | `/system/data/relewise-search` (kun 5 pr. søgning) – find kategori-side | ja | |
| Uhrskov Vine | Magento HTML (blokerer eksterne scripts) | ja | |
| Nemlig.com | `ng-state` JSON på søgeside | ja | |
| BilkaToGo | Nuxt-søgning, generiske navne | ja | |
| føtex.dk | Nuxt-søgning, schema.org på produktside | ja | |
| Laudrup Vin, Vinoble, Bichel, Vininvestoren | (brugt i champagne-projektet) | | |
| Lieu Dit, Vinens Verden, Østerbro Vin, Theis Vin, Kolonial, Skjold Burne (sælger ikke online længere) | | | |

## Erfaringer (fra Flasker – gælder også her)

- Højst ca. 9 faner ad gangen; nye faner med `tabs_create` + `navigate`.
- Indlæs scrapere fra GitHub Pages med loader-linjen (se `SCRAPING.md`). Nemlig.com og Uhrskov Vine blokerer eksterne scripts → indsæt koden direkte, så hold bundterne små.
- Hent resultater med "VINISHDATA"-tricket: returnér data + en lang fyldstreng, så værktøjssvaret gemmes som fil, og klip blokken ud. Store resultater hentes i bidder.
- Lange tal (≥12 cifre) skrives som `~` + base36, ellers sløres de som kortnumre.
- Shopify viser ikke udsolgte varer i søgningen → `/products/<handle>.js`.
- BilkaToGo: udsolgte kort har ingen pris (regn ud fra literprisen); weekendtilbud kan stå online til mandag. Bilka/føtex-aviser gælder fre–tor, Nemlig man–søn.
- Generiske navne (BilkaToGo, føtex) kræver låste varer (pins).
- Champagne-projektet: Skjold Burne sælger ikke længere online til private; Vinspecialisten har ingen samlet webshop; Holte Vinlager, Vinoble, Laudrup og Bichel viser ingen pointtal; Philipson viser hele anmeldelseslisten på produktsiden.
- GitHub herfra: kun `gh api` REST.

## Fremdrift (log – nyeste øverst)

- **2026-12-09** Session 1 (forts.): vidensbase færdig (87 druer m. VIVC-slægtskab, 101 regioner, 35 lande, 24 retter, 9 lektioner). Side v1 online (alle sider; vine-delen venter på data). Scrapere for Philipson, H.J. Hansen og VildMedVin + `build.py`, `ingest.mjs`, `assemble.mjs` skrevet og testet lokalt med kunstige data over 6 uger (matchning på tværs af butikker, historik, tilbud, scorer, drikkevinduer). Endpoints er kun afprøvet i Flasker – felterne logges i første kørsel, så scraperne kan rettes til. Se SCRAPING.md.

- **2026-12-09** Session 1: læst champagne og Flasker. Oprettet miljøet "Vinish" med adgang til Wikipedia, Wikidata og VIVC (Wikipedia gav rate-limit; Wikidata og VIVC virker). PLAN.md og datamodel skrevet. Ingen computer tilkoblet → scraping venter.

## Næste skridt

1. Brugerens computer tilkobles (Claude-appen åben) → første kørsel af Philipson, H.J. Hansen, VildMedVin efter SCRAPING.md; ret scraperne efter de loggede felter.
2. assemble → tjek matchning (vine i flere butikker), producentgenkendelse og typer; pins/aliaser efter behov. Commit + push til main.
3. Udvid: Kjær & Sommerfeldt, Supervin, Juul's, Uhrskov, Nemlig, BilkaToGo, føtex, Holte Vinlager m.fl. (verificér privatlevering og fragt).
4. Ugentlig planlagt opgave mandag eftermiddag (efter Flaskers kl. 9.56), når en fuld kørsel virker.
