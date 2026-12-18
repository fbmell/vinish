# Flyt Vinish til Claude Code (Windows)

Engangsopsætning, ca. 15 minutter. Bagefter kører prisopdateringen lokalt, og data går direkte til disk i stedet for gennem chatten.

## 1. Installér

1. **Git**: https://git-scm.com/download/win (standardvalg).
2. **Node.js LTS**: https://nodejs.org (standardvalg).
3. **Python 3** (bruges af `scrape/build.py` og `tools/build_sw.py`): https://www.python.org/downloads/ – sæt flueben i "Add python.exe to PATH".
4. **Claude Code**: følg vejledningen på https://docs.claude.com/en/docs/claude-code (log ind med din Claude-konto).
5. **GitHub-login**, så du kan pushe: installér GitHub CLI (https://cli.github.com) og kør `gh auth login` én gang.

## 2. Hent projektet

Åbn PowerShell:

```
cd $HOME\Documents
git clone https://github.com/fbmell/vinish.git
cd vinish
npm install
npx playwright install chromium
```

(Har du Google Chrome installeret, bruger scriptet den; Chromium er reserven.)

## 3. Start Claude Code

```
cd $HOME\Documents\vinish
claude
```

Claude Code læser selv `CLAUDE.md` (reglerne for projektet). Start en ny samtale pr. opgave – fx "opdater priserne" eller
"ret filteret på Bedste køb" – så samtalerne holder sig korte.

## 4. Ugentlig prisopdatering lokalt

Bed Claude Code om "kør den ugentlige prisopdatering efter UGENTLIG.md, men hent butikkerne med tools/scrape_local.mjs". Eller selv:

```
python scrape/build.py
node tools/scrape_local.mjs            # alle butikker; et Chrome-vindue åbner sig – lad det stå
node scrape/assemble.mjs
node tools/score_suspects.mjs
git add data raw scrape/dist && git commit -m "Priser uge NN" && git push
```

Første gang: afvis/accepter cookiebannere i vinduet, hvis en butik spørger – profilen husker valget. Møder en butik en
"Er du et menneske?"-side, kan du klikke den igen inden for 2 minutter; ellers springes butikken over.

## 5. Den planlagte opgave i skyen

Den ugentlige opgave (mandag 13.57) kører stadig i Claude-appen med den indbyggede browser. Når den lokale kørsel virker, kan
du slå den fra i appens planlagte opgaver – eller bede mig om at gøre det.
