# Vinish – datamodel

Alle filer er UTF-8 JSON. Siden læser kun filerne under `data/`. Felter med korte navne er valgt for at holde filerne små.

## 1. Rå scraper-output – `raw/<butik>.jsonl` (katalog) og `raw/hist/<butik>.json` (prishistorik pr. varenummer)

`raw/hist/<butik>.json`: `{ "<varenr>": { "2026-12-14": 164.95 } }` – kun på lager, 120 dage. Fra 14/12 2026 er værdien `[én flaske, kassepris]` (fx `[164.95, 59.95]`), når mængderabat ved højst 12 fl. er billigere end én flaske; ellers et tal. 10/12 er fyldt ud bagefter med `tools/hist_case_backfill.py` (katalogets mængdetrin fra samme commit; 25 datoer, der ikke kunne efterprøves, er slettet).

Én vare pr. linje, som scraperen finder den i butikken (før matchning):

| nøgle | type | betydning |
|---|---|---|
| `i` | str | butikkens varenummer/sku (lange tal som `~`+base36) |
| `n` | str | butikkens varenavn (som vist) |
| `b` | str? | producent/mærke, hvis butikken angiver det særskilt |
| `y` | int? | årgang (null = NV/ukendt) |
| `z` | num? | størrelse i cl |
| `c` | str? | type: `rød`, `hvid`, `rosé`, `mousserende`, `orange`, `dessert`, `hedvin` (normaliseret i scraperen hvis muligt, ellers rå tekst) |
| `co` | str? | land (rå tekst) |
| `r` | str? | region/appellation (rå tekst; flere niveauer adskilt med ` > `) |
| `g` | str[]? | druer (rå tekst, evt. med procent: `"Merlot 80%"`) |
| `p` | num | pris for én flaske i kr. (aktuel salgspris, ikke medlemspris) |
| `pn` | num? | butikkens førpris/vejledende pris, hvis vist |
| `t` | [[antal, stykpris]]? | mængdepriser |
| `s` | 0/1 | på lager online |
| `q` | int? | lagerantal, hvis kendt |
| `u` | str | url til varen |
| `sc` | [[kritiker, point, skala?]]? | kritikerscorer præcis som butikken viser dem (fx `["James Suckling", 93]`, `["Jancis Robinson", 17, 20]`) |
| `f` | str? | butikkens "passer til"-tekst |
| `tn` | str? | butikkens smagsnote/beskrivelse (kort, højst ca. 600 tegn) |
| `dw` | str? | butikkens drikkevindue/lagringstekst (rå) |
| `a` | num? | alkohol % |
| `o` | str[]? | flag: `øko`, `biodynamisk`, `naturvin`, `vegansk`, `alkoholfri` |
| `sr` | str[]? | rå tekst fra butikkens anmeldelses-/pointfelter (tolkes af assemble; kun kendte kritikere tages med) |
| `cat` | str? | butikkens kategori (hjælper typebestemmelsen) |
| `d` | str | dato for seneste kørsel, hvor varen blev set (sættes af assemble) |

Scraperne skriver ikke andet end det butikken selv viser.

## 2. Matchning (scrape/assemble.mjs)

1. **Normalisering** (`js/lib/norm.js`, deles med siden): små bogstaver, æ→ae, ø→o, å→a, accenter væk, tegn → mellemrum, årgang/størrelse/procent fjernet, fyldord fjernet (`vin`, `rodvin`, `hvidvin`, `wine`, `75 cl` …).
2. **Producent**: butikkens felt `b` hvis givet; ellers længste kendte producentnavn i starten af navnet (kendte navne = alle `b` fra alle butikker + `data/aliases.json`). Producent-aliaser samles (fx `domaine x` = `x`, `chateau` = `château`).
3. **Cuvée** = navnet minus producent, årgang, størrelse og fyldord (AOC/DOC, vin, øko …); ordene sorteres, så rækkefølgen ikke betyder noget ("Barolo Bussia, Prunotto" = "Prunotto Barolo Bussia").
4. **Nøgle**: `producent|cuvée|årgang|cl` → **vin-id** = base36 af FNV-1a-hash (8 tegn). **Familie-id** = hash af `producent|cuvée` (alle årgange og størrelser).
5. Tvivlstilfælde rettes i `data/pins/<butik>.json` (`{"<butik-sku>": {"b":…, "n":…, "y":…, "skip":true}}`) eller samles i `data/aliases.json` (felterne er beskrevet i `SCRAPING.md` under "Rettelser").
6. **Samme vin under to producenter** (22/12): er ordene i producent + navn tilsammen de samme, og står begge producenters egne ord hos begge, er det én vin ("Beauregard | Ducasse Blanc" = "Beauregard Ducasse | Blanc"). Står butikkens producent slet ikke i varenavnet, og passer navnet helt på en anden producents vin i samme område, vinder navnet. Hos bordeauxslotte tæller klassifikationen ("2. Cru Classé") ikke med; andenvine holdes ude. Til sidst samles stavefejl på ét bogstav og ekstra druer/steder, men kun når ingen butik har begge, og prisen er nogenlunde ens. `VIN_DUPLOG=<fil>` skriver, hvad reglerne flyttede.

## 3. Sidens filer

### `data/wines.json` og `data/sold.json` – indeks (kolonneformat, v2)

`wines.json` = vine på lager (hentes af alle sider), `sold.json` = udsolgte og rent forsalg (hentes kun af vinsiden, producenten, kælderen,
søgefeltet og "På lager" slået fra: `allWines()` i `js/data.js`). Samme kolonner; `sold.json` bruger `producers` fra `wines.json`.
Én liste pr. kolonne (pakker bedre end én pr. vin). Værktøjer læser begge som rækker med `readWines()` i `tools/lib_wines.mjs`.

```json
{ "v": 2, "updated": "2026-12-21", "n": 25576, "cols": ["id","fs","fn","n","pr", …], "shopIdx": [...], "producers": [...], "shops": [...],
  "data": [ ["k3j9x0aa", …], ["f8", …], [17, …], ["Barolo Bussia", …], [12, …], … ] }
```

### `data/id/<xx>.json` – indekset skåret efter vin-id

Samme format og rækker som `wines.json` + `sold.json`, delt efter vin-id'ets to første tegn (72 filer à ca. 15–25 kB pakket) med egen `producers`.
Vinsiden slår sin vin op her (`findWine` i `js/data.js`), når den åbnes direkte, i stedet for at vente på hele indekset.

### `data/home.json` – forsiden

Samme format med de ca. 60–100 vine, forsiden kan vise, plus `finds`, `deals` (kandidater, også til prisvalget 1/6) og `img` {vin-id: billedadresse}.
Udvalget sker efter reglerne i `js/lib/picks.js`, som både assemble og forsiden bruger.

| kolonne | betydning |
|---|---|
| `id` | vin-id |
| `fs`, `fn` | familiens skår (to tegn, filnavnet under `w/` og `h/`) og løbenummer; `fid` = fs + fn og skifter fra gang til gang |
| `n` | vinens navn (uden producent) |
| `pr` | indeks i `producers` |
| `y` | årgang (0 = NV) |
| `z` | cl |
| `c` | type: `r` rød, `w` hvid, `p` rosé, `s` mousserende, `o` orange, `d` dessert, `f` hedvin |
| `co` | ISO-landekode |
| `r` | region-id fra `kb/regions.json` (eller null) |
| `g` | drue-id'er fra `kb/grapes.json` |
| `p` | laveste pris for én flaske på lager (ellers laveste udsolgte) |
| `pm`, `pq` | kassepris: laveste flaskepris ved køb af højst 12 fl. (`CASE_MAX`) og antallet, den kræver (fx 6) – udfyldt, når den er lavere end `p`. **Siden viser `pm` som hovedpris** (`js/lib/price.js`: `price(w)`), enkeltprisen med småt; søgning, prisfiltre, sortering, "Billigst ét sted" og ønskelistens prisfald bruger den |
| `p6`, `q6` | pris ved højst 6 flasker og antallet, den kræver – kun når den er en anden end `pm` |
| `ps` | antal butikker |
| `s` | bitfelt: 1 = på lager et sted, 2 = tilbud lige nu, 4 = mængderabat |
| `sc` | afrundet gennemsnit af de internationale kritikerscorer (100-skala) eller null |
| `dw` | drikkevindue `[fra, til, kilde]`, kilde `b` butik/producent, `e` estimat |
| `o` | flag |
| `sh` | butikker med vinen på lager, fladt: butiksindeks, kassepris, … (billigste først) |
| `sx` | samme butikker til prisvalget: butiksindeks, pris for 1, pris ved højst 6, … – kun når flere butikker har vinen, og prisen afhænger af antallet |
| `dl` | rabat i % hvis "virkelig godt tilbud", ellers 0 |

### `drue/`, `region/`, `land/`, `vin/` og `sitemap.xml` – sider til søgemaskiner

Færdige HTML-sider, som `scrape/pages.mjs` (kaldt af assemble) skriver forfra hver gang: druer, regioner og lande samt vine i mindst 3 butikker
(`PAGE_SHOPS`). Appens egne adresser ligger bag `#`, som Google ikke ser. Kun Vinish' egne tekster og fakta – ikke butikkernes beskrivelser.
Falder en vin under 3 butikker, forsvinder dens side, og adressen viser `404.html`.

### `data/w/<xx>.json` – detaljer (skår `xx` = første to tegn af familie-id)

```json
{ "<vin-id>": {
   "fid": "...", "pr": "Prunotto", "n": "Barolo Bussia", "y": 2019, "z": 75,
   "offers": [{"s":"philipson","p":289,"t":[[6,259]],"st":1,"u":"https://…","nm":"butikkens navn","d":"2026-12-14","pn":349}],
   "scores": [{"c":"James Suckling","v":94,"s":"philipson"}],
   "dw": {"from":2027,"to":2040,"peak":[2030,2036],"src":"estimat","why":["Nebbiolo fra Barolo: 8–25 år","Årgang 2019"]},
   "food": ["vildt","svampe","oksekød"], "taste": ["kirsebær","rose","tjære"],
   "tn": "butikkens beskrivelse …", "tn_s": "philipson", "a": 14.5, "flags": ["oko"]
 } }
```

### `data/h/<xx>.json` – prishistorik

`{ "<vin-id>": { "<butik>": { "2026-12-14": 289, … } } }` – kasseprisen (laveste flaskepris ved højst 12 fl., ellers én flaske) på lager, de seneste 120 dage.

### `data/deals.json`

`{"updated":…, "deals":[{"id":"…","s":"philipson","p":69.95,"q":6,"p1":179.95,"normal_here":149.95,"normal_best":149.95,"pct":53.4}]}` (pct i forhold til laveste normalpris; `p` er kasseprisen, `q` antal flasker den kræver og `p1` prisen for én flaske, når der er mængderabat) – alt på kassepris. Flaskers regel: ≥15 % og ≥20 kr. under butikkens egen normalpris (median 90 dage) og ≥5 % under laveste normalpris i alle butikker.

`finds` (samme fil): Ugens fund – `{"id","s","p","next","ns","pct","n"}`: butik `s` er `pct` % billigere end den næstbilligste butik `ns` (pris `next`), `n` butikker har vinen på lager. 20–55 % og mindst 30 kr.

### `data/blind.json`

Til blindsmagningen (`#/blind`): `g["<drue>|<type>"] = {n, a:{"<duft>": antal}}` – hvor mange vine af druen (vine med højst to druer, delt) butikkerne har givet hver duft (kun butikkernes egne duftfelter, ikke ord fundet i beskrivelser); `r["<region>|<type>"]` det samme pr. region; `t["<type>"]` alle vine af typen (baggrund); `gr["<drue>|<type>"] = {"<region>": antal}` hvor druen kommer fra (alle vine, første drue; `_` = uden region). Dufte samles til ordbogen i `js/lib/aromas.js` (fx "røde kirsebær", "kirsch" → kirsebær; "sten/stenagtig" → mineral).

### `data/gtin.json`

`{"updated":…, "map":{"<EAN-13 eller EAN-8>":"<vin-id>"}}` – stregkoder fra de butikker, der oplyser dem (K&S, Supervin, føtex). Bruges af "Scan stregkoden" (`#/scan`).

### `data/shops.json`

Som Flasker: `id, name, url, type, fee, free_from, fee_when_free, fee_by_subtotal, fee_by_bottles, extra_fees, min_order, delivery_note, checked` + `platform`, `scraper`, `delivers_private`, `scores` (viser butikken kritikerscorer?). `excluded` = fravalgte butikker med begrundelse.

### `data/kb/grapes.json`

```json
{ "id":"nebbiolo", "name":"Nebbiolo", "color":"r", "syn":["Spanna","Chiavennasca"],
  "vivc":8417, "wd":"Q…", "wiki":"https://en.wikipedia.org/wiki/Nebbiolo",
  "parents":[{"vivc":…,"name":"…","id":"…?"}], "parents_src":"VIVC: bekræftet med DNA-markører",
  "origin":"Piemonte, Italien", "body":4,"acid":5,"tannin":5,"alc":4,"sweet":1,
  "aromas":["kirsebær","rose","tjære","lakrids","tobak"], "styles":["…"],
  "regions":["piemonte-barolo",…], "food":["vildt","trøffel","svampe","oksekød"],
  "aging":[8,30], "similar":["…"], "text":"Kort dansk tekst …", "level":"klassiker" }
```

`similar` beregnes (struktur + aromaer) og kan overstyres med `similar_manual`.

### `data/kb/regions.json`

`{ "id":"bourgogne", "name":"Bourgogne", "co":"FR", "parent":null, "lat":47.05, "lon":4.38, "grapes":["pinot-noir","chardonnay"], "climate":"kontinentalt", "text":"…", "aging":{"r":[5,20]}, "level":["Grand Cru","Premier Cru","Village","Régional"], "wd":"Q…" }`

### `data/kb/aging.json`

Regler for drikkevindue-estimat (se `scrape/lib/aging.js`): grundværdi pr. type, justering pr. drue, region/appellation, kvalitetsniveau (ord i navnet som Riserva, Grand Cru, Reserva …), pris (som proxy for ambition), og årgang. Resultat: `[fra, til, top]` i år, markeret som estimat med begrundelser.

## 4. Brugerdata (localStorage `vinish.v1`)

```json
{ "v":1,
  "cellar":[{"uid":"c_…","id":"<vin-id>|null","name":"fri tekst hvis ikke i databasen","y":2019,"qty":3,"bought":"2026-12-01","price":289,"where":"Philipson","loc":"Reol A","dw":[2027,2040]}],
  "ratings":{"<vin-id eller uid>":{"stars":4,"pts":92,"date":"2026-12-10"}},
  "notes":[{"uid":"n_…","ref":"<vin-id|uid>","date":"…","look":"…","nose":["kirsebær"],"palate":{"acid":4,"tannin":4,"body":4,"sweet":1,"finish":4},"text":"…","food":"…"}],
  "wish":["<vin-id>",…], "wishP":{"<vin-id>":{"p0":289,"d0":"2026-12-13","p":259,"d":"2026-12-20","st":1}},
  "box":{"<vin-id>":6}, "boxOff":["<butik>"], "likes":{"grapes":{},"regions":{},"styles":{}}, "quiz":{"best":…}, "lessons":{"done":[…]} }
```

`wishP` = pris, da vinen kom på ønskelisten (p0/d0), og pris/lager sidst listen blev set (p/d/st) – giver "Nyt på din ønskeliste". `box` = kassen (vin-id → antal flasker), `boxOff` = fravalgte butikker. Andre nøgler i localStorage: `vinish.theme`, `vinish.offline` (hvornår alle vinsider blev gemt), `vinish.sw` (service worker lokalt).

Eksport = download af hele objektet som `vinish-<dato>.json`; import fletter (eller erstatter) efter valg.
