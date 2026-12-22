"""Generate the 36 Boerenbridge number cards beside this script."""
from pathlib import Path

HERE = Path(__file__).resolve().parent
PIPS = {
    'H': 'M17 65C14 60 6 55 6 49C6 42 14 41 17 47C20 41 28 42 28 49C28 55 20 60 17 65Z',
    'S': 'M17 42C14 48 6 52 6 58C6 64 13 65 16 60L13 66H21L18 60C21 65 28 64 28 58C28 52 20 48 17 42Z',
    'D': 'M17 42L28 54L17 66L6 54Z',
    'C': 'M17 42C11 42 10 49 14 52C6 48 2 61 11 62Q14 62 16 59L13 66H21L18 59Q20 62 23 62C32 61 28 48 20 52C24 49 23 42 17 42Z',
}


def positions(rank):
    if rank < 4:
        return [(100, y) for y in ((52, 232) if rank == 2 else (52, 142, 232))]
    rows = (52, 232) if rank <= 5 else (52, 142, 232) if rank <= 8 else (52, 112, 172, 232)
    center = {5: (142,), 7: (97,), 8: (97, 187), 9: (142,), 10: (82, 202)}
    return [(x, y) for y in rows for x in (69, 131)] + [(100, y) for y in center.get(rank, ())]


def card(rank, suit):
    color = '#d9233a' if suit in 'HD' else '#15203f'
    pip = PIPS[suit]
    fit = ' textLength="40" lengthAdjust="spacingAndGlyphs"' if rank == 10 else ''
    points = positions(rank)
    assert len(set(points)) == len(points) == rank
    marks = []
    for x, y in points:
        assert 52 <= x - 16.5 and x + 16.5 <= 148 and 30 <= y - 18 and y + 18 <= 254
        flip = ' rotate(180)' if y > 142 else ''
        marks.append(f'<use href="#p" transform="translate({x} {y}){flip}"/>')
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 284" width="200" height="284">
<style>@media(max-width:60px){{text{{stroke:{color};stroke-width:1}}}}</style>
<g id="c" fill="{color}"><text x="24" y="54.4" text-anchor="middle" font-size="52" font-family="DM Serif Display, Georgia, serif"{fit}>{rank}</text><path d="{pip}" transform="translate(24 78.8) scale(1.5) translate(-17 -54)"/></g><use href="#c" transform="rotate(180 100 142)"/>
<defs><path id="p" fill="{color}" d="{pip}" transform="scale(1.5) translate(-17 -54)"/></defs>
{''.join(marks)}
</svg>
'''


if __name__ == '__main__':
    for key in PIPS:
        for value in range(2, 11):
            data = card(value, key).encode('ascii')
            assert len(data) <= 3000
            (HERE / f'{value}_{key}.svg').write_bytes(data)
    print('Generated 36 cards in', HERE)
