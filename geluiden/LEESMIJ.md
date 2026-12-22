# Geluiden voor Boerenbridge

Zet hier mp3-bestanden neer. Het spel vindt ze vanzelf, je hoeft geen code aan te passen.

## Reeks-geluiden (willekeurig uit een lijst)

Per soort mag je zoveel geluiden neerzetten als je wilt. Nummer ze door zonder gaten:
`verliesreeks-1.mp3`, `verliesreeks-2.mp3`, `verliesreeks-3.mp3`, ...
Het spel kiest aan het eind van de ronde willekeurig één geluid. Online hoort iedereen hetzelfde geluid.

| Soort | Wanneer |
|---|---|
| `twee-keer-mis` | iemand mist 2 rondes achter elkaar zijn bod |
| `verliesreeks` | iemand mist 3 of meer rondes achter elkaar (elke ronde opnieuw zolang de reeks loopt). Het spel kiest dan uit `verliesreeks`- én `twee-keer-mis`-geluiden samen |
| `winreeks` | iemand haalt 3 of meer rondes achter elkaar zijn bod |
| `veel-punten` | iemand haalt 16 punten of meer in één ronde (een bod van 3 of meer gehaald) |
| `afgepakt` | meteen als iemand een Q, K of A die de slag had toch overneemt, met een hogere kaart of een troef. Hooguit 1x per slag, los van de andere reeks-geluiden |

Per ronde klinkt hooguit één reeks-geluid. Volgorde van belangrijkheid: verliesreeks, twee-keer-mis, winreeks, veel-punten.
Geen bestand voor een soort? Dan klinkt het gewone geluid van gehaald of gemist.

## Vaste geluiden (één bestand)

`kaart`, `delen`, `bieden`, `troef`, `slag-gewonnen`, `slag-ander`, `kapot`, `speler-erbij`, `bod-gehaald`, `bod-mis`,
`spel-gewonnen`, `overgeboden`, `ondergeboden`, `gelijk-geboden`, `emote-1` t/m `emote-8`.
Bijvoorbeeld `bod-gehaald.mp3`. Zonder bestand klinkt het ingebouwde geluidje.
