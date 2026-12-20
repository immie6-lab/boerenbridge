# Kaarten

De hofkaarten van Boerenbridge: boer (J), vrouw (Q) en heer (K) in de vier kleuren. De cijferkaarten en de azen tekent het spel zelf.

| Bestand | Kaart |
|---|---|
| `J_H.svg`, `Q_H.svg`, `K_H.svg` | boer, vrouw, heer van harten |
| `J_S.svg`, `Q_S.svg`, `K_S.svg` | schoppen |
| `J_D.svg`, `Q_D.svg`, `K_D.svg` | ruiten |
| `J_C.svg`, `Q_C.svg`, `K_C.svg` | klaveren |

Elk bestand is 4 tot 7 KB: alleen vlakken en lijnen, geen plaatjes of lettertypes erin.

## Herkomst

Getekend voor dit spel, gebaseerd op het Engelse patroon van Dmitry Fomin (Wikimedia Commons, CC0, publiek domein).

## Een kaart aanpassen

- `bron/` bevat de kaarten zoals ze getekend zijn (hele kaart, kleine hoek).
- De bestanden in deze map zijn daarvan gemaakt met `bron/make_cards.py`: het kader iets kleiner, zodat de letter in de hoek even groot is als op de cijferkaarten.
- Pas dus de tekening in `bron/` aan en draai daarna het script. De uitleg staat bovenin het script.
