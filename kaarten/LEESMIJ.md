# Kaarten

Alle 52 kaarten van Boerenbridge als losse tekeningen (SVG). Het spel tekent zelf alleen het papier, de rand en de ronde hoeken.

| Bestand | Kaart |
|---|---|
| `2_H.svg` … `10_H.svg` | de cijferkaarten van harten |
| `J_H.svg`, `Q_H.svg`, `K_H.svg` | boer, vrouw en heer van harten |
| `A_H.svg` | de aas van harten |

De andere kleuren heten hetzelfde, met `_S` (schoppen), `_D` (ruiten) en `_C` (klaveren).

Samen zijn de 52 bestanden ongeveer 125 KB: alleen vlakken en lijnen, geen plaatjes of lettertypes erin.

## Herkomst

Getekend voor dit spel. De hofkaarten zijn gebaseerd op het Engelse patroon van Dmitry Fomin (Wikimedia Commons, CC0, publiek domein).

## Een kaart aanpassen

- `bron/` bevat de kaarten zoals ze getekend zijn. De cijferkaarten daarin komen uit `bron/maak_cijfers.py`.
- De bestanden in deze map zijn daarvan gemaakt met `bron/make_cards.py`. Dat script zet de waarde in de hoek om naar een vorm, zodat hij er op elk apparaat hetzelfde uitziet, en maakt bij de hofkaarten het kader iets kleiner.
- Pas dus de tekening in `bron/` aan en draai daarna `make_cards.py`. De uitleg staat bovenin het script.
