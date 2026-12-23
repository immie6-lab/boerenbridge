# Kaarttafel

Boerenbridge, Hartenjagen en Troeven, online met vrienden. Gewone bestanden, geen bouwstap: wat in deze map staat, is wat GitHub Pages toont.

## Indeling

| Bestand of map | Wat het is |
|---|---|
| `index.html` | Het menu: de drie spellen, de Party (praten en emotes) en de ranglijst. Een spel opent in een venster binnen deze pagina. |
| `boerenbridge.html` | Boerenbridge. Werkt ook los geopend. |
| `hartenjagen.html` | Hartenjagen. |
| `troeven.html` | Troeven. |
| `css/kaarttafel.css` | Gedeelde stijl. Nu de lettertypes; gedeelde kleuren en maten horen hier ook. |
| `js/config.js` | Gedeelde instellingen, zoals de link naar de ranglijst-database. |
| `js/entree.js` | De entree van spelers (foto, vlag, bijnaam, muziekje). Spelers maken hem zelf via *Mijn entree* bij de ranglijst; Boerenbridge speelt hem af aan het begin van een spel. Opslag in de database onder `entree/`. |
| `js/entree3d.js` | De 3D-arena voor de entree (Three.js, met bloom en reflecties): catwalk, ledscherm met vlag, spotlights, publiek, vonken en een echt 3D-mens (Mixamo, motion capture) met het eigen hoofd, in de kleur van de speler. Lukt het model niet, dan komt de getekende vechter; zonder WebGL de 2D-versie. |
| `modellen/` | Het 3D-mens (`james.glb`) en zijn bewegingen: `walk`, `victory` en 9 dansjes (`dans1`–`dans3`, `kip`, `slang`, `golf`, `tut`, `winkelkar`, `ymca`; van mixamo.com, omgezet naar glb). Elke speler kiest in Mijn entree 1 tot 3 dansjes (die komen achter elkaar), of krijgt een verrassing die nog niemand anders doet. Opgeslagen als `dans`: sleutels met komma, bv. `kip,ymca,tut`. |
| `js/vendor/` | Losse onderdelen van Three.js (model laden, bloom, belichting). Niet aanpassen. |
| `fonts/` | DM Sans en DM Serif Display (SIL Open Font License, zie `fonts/OFL-*.txt`). |
| `kaarten/` | Alle 52 kaarten van Boerenbridge als losse tekeningen (SVG). Zie `kaarten/LEESMIJ.md`. |
| `geluiden/` | Geluiden voor Boerenbridge. Zie `geluiden/LEESMIJ.md` voor de bestandsnamen. |
| `firebase-regels.json` | De regels van de ranglijst-database (Firebase Realtime Database). Na een wijziging hier moeten ze ook in de Firebase-console worden geplakt (Realtime Database > Regels > Publiceren). |

## Iets aanpassen

- Pas het bestand van dat spel aan, niet `index.html`. De spellen zitten niet meer als gecodeerde tekst in `index.html`.
- Upload geen oude versie van `index.html` waar de spellen nog in zitten: dan toont het menu weer de oude spellen.
- Haal eerst de nieuwste versie op (`git pull`, of download het bestand van GitHub) voordat je iets uploadt.
- Lettertype: `DM Serif Display` alleen voor koppen en kaarten, `DM Sans` voor al het andere, ook cijfers.

## Lokaal bekijken

```
python -m http.server 8800
```

Open daarna http://127.0.0.1:8800/. Rechtstreeks het bestand openen (`file://`) werkt niet voor online spelen en geluiden.
