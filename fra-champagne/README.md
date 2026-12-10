# Erfaringer fra champagne-projektet (fbmell/champagne)

Skrevet 10/12-2026 af champagne-sessionen til Vinish. Champagnesiden (https://fbmell.github.io/champagne/) er en lille udgave af Vinish:
8 danske butikker, ca. 500 champagner, pris × kritikerscore, opdateret 18/11, 30/11, 5/12 og 8/12-2026 med den indbyggede browser.
Denne mappe er kun læsestof og data – den rører ikke Vinish' egne filer. Flyt/slet den, når indholdet er brugt.

| fil | indhold |
|---|---|
| `data/champagne_vine.json` | 513 champagner (75 cl): navn, producent, kategori (grower/kooperativ/hus), stil, laveste pris, alle butikspriser, udsolgt-flag, scorer (rå + justeret), kritikerliste |
| `data/champagne_producenter.json` | 31 producenter med grower/kooperativ/hus og begrundelse |
| `kode/shrink.py` | justeret score (se afsnit 3) |
| `kode/cmp.py` | simpel ny-mod-gammel-pris-matcher (tokens + årgang + grådig parring) |

## 1. Butikker – afprøvede metoder og faldgruber

Vinish har allerede Philipson, K&S, Laudrup og Vinoble. Det her supplerer:

**Philipson** – feedet `Default.aspx?…&feedtype=productListOnly&ID=6770&feed=true&PageNum=n`.
- Listen viser kun de 3 første anmeldelser; hele listen står på produktsiden (`.masonry-grid-item`, kritiker i `.rating-media` (img alt eller tekst), point i `.rating-score`, stjerner som `.fa-star`). For champagne ændrede det 50 af 190 scorer. (Vinish' philipson.js henter allerede produktsiden – godt.)
- Rækkefølgen i feed-JSON er `name … priceWithoutSymbol … quantityDescription … stockState`. En regex, der forventer en anden rækkefølge, glider over i næste vare uden at fejle.
- `quantityDescription` = "Pr. fl. v/ 6 (75 cl.)": prisen er mængdeprisen ved N flasker. "v/ 1" = enkeltpris.
- Gaveæske/Giftbox-varianter af samme vin har ofte en *lavere* pris end den almindelige (fx Piper Brut Giftbox 280 mod Brut 400). Beslut bevidst, om de skal samles med vinen.

**Kjær & Sommerfeldt** – `POST https://api.kjaersommerfeldt.dk/search/api/search/products?term=…&page=n&previousPage=n-1&categoryId=…`, body `{}`.
`inventoryStatus` er `InStock`/`OutOfStock` (og evt. lav-lager). Årgang i `attributes.year` ("0" = NV). `attributes.winery` er ofte tom for store huse – producenten står så kun i navnet.

**Supervin** – Angular + Algolia. Brug kun UI'et: naviger til `…/champagne?Products_dk%5Bpage%5D=N&Products_dk%5BrefinementList%5D%5B…%5D=…` (48 pr. side) og læs `app-search-page-results article`.
- Vent ca. 5 s efter hver navigation. Script, der selv navigerer (`location.href=…`), afbrydes – gem i `sessionStorage` og kør igen på næste side.
- Brug `textContent`, ikke `innerText`: når browserpanelet er skjult, er `innerText` tom for varer uden for skærmen.
- Navn = første `<a>` uden børn med tekst > 8 tegn. Priser: regex `pr\. stk\. ([\d.]+,\d\d) DKK` (1 fl. og 6 fl.) → tag laveste. "Udsolgt" står i kortet.
- Supervin har mange varer, der står som udsolgt i ugevis (Devaux, Dom Pérignon-årgange, Paul Goerg …).
- Udtræk ALDRIG Algolia-nøglen fra siden (blev afvist som uautoriseret adgang).

**Laudrup** (Shopify) – `products.json` giver kun listeprisen. Mængdeprisen ("Fra 407,00 kr." ved 6 stk., ofte −20 %) står kun i kollektions-HTML'en. Kollektionsnavne har årgang klistret på uden mellemrum ("NVMailly Brut…", "2019Pierre Paillard…"). Laudrup hævede 1/12 næsten alle priser 20–55 %.

**Vinoble** (WooCommerce) – `/wp-json/wc/store/v1/products?category=928&per_page=100`; pris i øre i `prices.price`, `is_in_stock`. Navne i versaler med producent bagerst ("BRUT VINTAGE Champagne Louis Roederer"); samme vin optræder flere gange (gaveæske, trækasse, flere årgange uden årgang i navnet) – match med omtanke. Nogle varer har pris 0 eller negativ.

**Holte Vinlager** – `/champagne/?page=N`, parse `[data-guid]` med `.item__name-link` og `.item__price` via DOMParser. Små sortiment, ingen scorer.

**Bichel** (Magento) – listen er klient-renderet; filtrér via `?choose_region=16370` (champagne) og `&p=2`, vent 3–4 s, læs `document.body.innerText`. Hver vare: navn ("Champagne X, Producent") … "Stykpris ved N stk." … pris ("Fra 533 DKK" / "289 DKK") … evt. "Spar", førpris, "Udsolgt". De første 12 linjer er en "Mest populære"-karrusel (ufiltreret). Bichel viste Cloudflare-udfordring 5/12 (403) – omgå den ikke, prøv igen senere (8/12 virkede igen).

**Vininvestoren** (Shopify, vinklub) – kollektionssiderne (`/collections/champagne?page=N`) viser både normalpris og "Medlemspris: X kr" i kortets `<a href="/products/…">`-tekst. Medlemspris kræver medlemskab 99 kr./md. uden binding og er 40–50 % under normalpris – vis den som særskilt "butik" eller med tydelig mærkning, så den ikke ligner en almindelig pris.

**Skjold Burne** sælger ikke længere online til private. **Vinspecialisten** har ingen samlet webshop.

**Spar tokens:** Ved prisopdateringer hentede vi den forrige `vine.json` fra `raw.githubusercontent.com` *inde i browseren* (CORS tilladt) og matchede ny mod gammel dér, så kun ændringerne kom ud af browseren.

## 2. Matchning – fejl vi faktisk ramte

- **Rosé ↔ hvid**: "Nectar Impérial" matchede "Nectar Impérial Rosé"; "La Grande Dame Rosé" matchede den hvide. Kræv at begge eller ingen har `rose|rosé|oeil de perdrix`.
- **Demi-sec/sec/doux ↔ brut**: samme stamme, forskellig vin. Samme spærring.
- **Blanc de Blancs/Blanc de Noirs** som ekstra ord: "X Brut" ≠ "X Blanc de Blancs Brut".
- **Producent først**: Gonet-Médeville "Cuvée Théophile" blev til Roederers "Théophile". Find producenten før cuvée-aliaser anvendes.
- **Årgang**: NV og årgang må aldrig matche hinanden; samme cuvée i to årgange er to vine. Butikker uden årgang i navnet (Vinoble) bør ikke matches til en bestemt årgang.
- Grådig parring på (lighed, −|prisforskel|) med højst én vare pr. butik pr. vin virkede godt (Jaccard ≥ 0,5 på tokens uden fyldord).

## 3. Kritikerscorer

**Internationale kritikere** (brugt som "International"; resten = "Dansk/andre"):
James Suckling, Vinous/Antonio Galloni, Robert Parker/Wine Advocate, Decanter (ikke DWWA-medaljer), Wine Spectator, Wine Enthusiast, Jeb Dunnuck, Tyson Stelzer, Richard Juhlin, Falstaff, Burghound, Tasting Book, Bettane+Desseauve, Jane Anson, Wine & Spirits, Bob Campbell, The Wine Front, James Halliday, The Wine Independent, Gault&Millau, Huon Hooke, The Real Review, La Revue du Vin de France, Essi Avellan, Gilbert & Gaillard, Tim Atkin, Stephen Tanzer, The Drinks Business, Luca Gardini, Ian d'Agata, International Wine Report.

**Ikke point**: stjerner (Jyllands-Posten 6/6 osv.), "testvinder", konkurrencer (IWC, IWSC, Concours, DWWA), community-scorer. Jancis Robinson er på 20-skala (17 ≠ 17/100). Spænd som "92/93" eller "94/96" → midtpunkt. "Politiken 5" o.l. under 80 er stjerner, ikke point.

Danske medier/blogs (Mad & Monopolet, Vinexpressen.dk, WineWherEver, DinVinGuide, Vinhulen, Vinbladet …) giver tydeligt højere point end de internationale → hold dem adskilt (hul markør på champagnesiden).

**Justeret score** (`kode/shrink.py`) – én høj anmeldelse må ikke veje som syv:
`justeret = (n·gennemsnit + K·forventet(pris)) / (n + K)`, K = 2, `forventet(pris) = a + b·ln(pris)` (lineær regression af score mod ln(laveste pris) over vinene med internationale kritikere; for champagne a ≈ 78,9, b ≈ 2,18). Én kritiker flyttes 2/3 af vejen mod det forventede, seks kun 1/4. Eksempel: Lanson Green Label 95 (1 kritiker) → 92,9; Charles Heidsieck Brut Réserve 93,7 (6) → 93,1. Brugeren kan slå justeringen fra.

**Merpoint** = score − forventet(pris). God "mest point for pengene"-liste.

**Bemærk Vinish-reglen "kun butikkernes egne scorer"**: 72 af champagnernes scorer er fundet på nettet (mest Gault&Millau, også Suckling/Vinous/WA via forhandlersider) og er markeret `(fundet på nettet)` i `anmeldelser`. Fjern dem ved import, hvis reglen skal holdes.

## 4. Lager og pris

- Laveste pris = laveste blandt butikker, der har varen på lager; helt udsolgte vine markeres, vises blege og tages ud af "bedste køb".
- Pris = laveste stykpris inkl. mængderabat (6+, 3+, 2+). Vis enkeltpris særskilt, hvis muligt.
- Tilbud forsvinder hurtigt: Black Friday-priser (27/11) holdt hos Philipson i 2+ uger for nogle vine (Larmandier-Bernier −30–40 %, Bollinger La Grande Année 2018 1.295 → 900), mens Supervin var tilbage på normalpris 5/12.

## 5. Klassifikation (champagne, men princippet holder)

- Grower (RM) / grower-familie eller kooperativ (RC/CM) / hus (NM) – se `data/champagne_producenter.json` med begrundelser. Ukendt status → hus.
- Stil ud fra navn: rosé (`rose|oeil de perdrix`) → Blanc de Noirs (`blanc de noirs|blanc de meunier|100% meunier|blanc de pinot noir|…`) → Blanc de Blancs (`blanc de blanc|blanc des blancs|blanc de chardonnay|…`) → ellers blend. Uden druetekst fra butikken bliver en del "blend" forkert.

## 6. Frontend-fejl vi fandt

- **Dark mode**: `@media (prefers-color-scheme:dark)` skiftede tekstfarver, men en senere `body{background:#fff}` overskrev baggrunden → lys tekst på hvid baggrund på mobil. Læg baggrunden i en CSS-variabel, der også skifter.
- **Mobil-filtre**: label + select som par i `display:flex;flex-direction:column`, fuld bredde under 600 px.
- **Test**: Playwright med `/usr/bin/google-chrome`, d3 fra `/opt/npm-tools/node_modules/d3/dist/d3.min.js` via `page.route` (CDN er blokeret i sandkassen), og `color_scheme='dark'` + 400 px viewport.
- Log-skala på prisaksen (140–30.000 kr) og y-akse 88–100 fungerede godt; medianlinjer for pris og score giver fire kvadranter ("Bedste køb" øverst til venstre).
