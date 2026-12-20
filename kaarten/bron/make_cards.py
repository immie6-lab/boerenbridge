"""Turn the cards as drawn (kaarten/bron/*.svg) into the files the game loads (kaarten/*.svg).

Only needed when a drawing in bron/ changes. Needs Python with fontTools and DMSerifDisplay-Regular.ttf
(https://github.com/google/fonts/tree/main/ofl/dmserifdisplay):

    python make_cards.py <path-to>/DMSerifDisplay-Regular.ttf

The number cards in bron/ come from bron/maak_cijfers.py (run that first when the pip layout changes).

For every card: the corner value becomes a path, so it looks the same on every device
(an SVG in <img> cannot use the page's fonts).

For the court cards (J, Q, K) also:
- the picture frame is scaled to 80% around the centre, so the corner letter is as large as on the number cards;
- the outer card rectangle is removed: paper, border and rounded corners come from the game.
"""
import os
import re
import sys

from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont

HERE = os.path.dirname(os.path.abspath(__file__))
DEST = os.path.dirname(HERE)
SCALE = .8       # picture frame, around the card centre (100, 142)
SIZE = 52        # corner letter, in card units (card = 200 x 284)
MX, TOP = 24, 18  # corner index: x centre and top of the letter

font = TTFont(sys.argv[1])
gs, cmap, upm = font.getGlyphSet(), font.getBestCmap(), font['head'].unitsPerEm
num = lambda v: ('%.1f' % v).rstrip('0').rstrip('.')


def glyph_path(text, x, y, size, fit=None):
    """SVG path data for a corner value, centred on x, baseline on y. fit = total width to squeeze into (for '10')."""
    names = [cmap[ord(ch)] for ch in text]
    s = size / upm
    width = sum(gs[n].width for n in names) * s
    kx = fit / width if fit else 1
    pen = SVGPathPen(gs, ntos=num)
    at = x - width * kx / 2
    for n in names:
        gs[n].draw(TransformPen(pen, (s * kx, 0, 0, -s, at, y)))
        at += gs[n].width * s * kx
    return pen.getCommands()


OUTER = '<rect x="1" y="1" width="198" height="282" rx="16" fill="#fbf8f1" stroke="#0c1c4826" stroke-width="2"/>\n'
FRAME = '<rect x="32" y="17" width="136" height="250" rx="3" class="p" stroke="#15203f" stroke-width="2"/>'
FIGURE = '<g stroke="#15203f" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">'
# corner as drawn: letter, suit sign, and a copy of the suit sign inside the frame
CORNER = re.compile(r'<text x="[\d.]+" y="[\d.]+" text-anchor="middle" font-size="[\d.]+" font-family="[^"]*">([JQK])</text>'
                    r'<path id="pip" d="([^"]+)"/><use href="#pip" transform="translate\(34 -11\)"/>')
COLOUR = re.compile(r'<g id="a"><g fill="(#[0-9a-f]{6})">')
TEXTRULE = re.compile(r'text\{(stroke:#[0-9a-f]{6};stroke-width:1)\}')
ZOOM = 'translate(100 142) scale(%s) translate(-100 -142)' % num(SCALE)
BASE = TOP + SIZE * .7                      # baseline: the capitals are 0.7 em tall
PIP_Y = BASE + 6 + 12 * SIZE / 34           # the suit sign is drawn 24 high around (17, 54) for a 34 letter

for name in sorted(os.listdir(HERE)):
    if not re.fullmatch(r'[JQK]_[HSDC]\.svg', name):
        continue
    s = open(os.path.join(HERE, name), encoding='utf-8').read().replace('\r\n', '\n')
    for part, n in ((OUTER, 1), (FRAME, 1)):
        assert s.count(part) == n, (name, part[:40])
    assert len(CORNER.findall(s)) == 1 and len(TEXTRULE.findall(s)) == 1 and s.count(FIGURE) >= 1, name
    assert CORNER.search(s).group(1) == name[0], name
    colour = COLOUR.search(s).group(1)
    s = s.replace(OUTER, '')
    s = CORNER.sub(lambda m: '<path class="t" d="%s"/><path d="%s" transform="translate(%s %s) scale(%s) translate(-17 -54)"/></g>'
                   '<g fill="%s" transform="%s"><path d="%s" transform="translate(34 -11)"/>'
                   % (glyph_path(m.group(1), MX, BASE, SIZE), m.group(2), num(MX), num(PIP_Y), num(SIZE / 34), colour, ZOOM, m.group(2)), s)
    s = s.replace(FIGURE, FIGURE[:-1] + ' transform="%s">' % ZOOM, 1)
    s = s.replace(FRAME, '<rect x="%s" y="%s" width="%s" height="%s" rx="3" class="p" stroke="#15203f" stroke-width="%s"/>'
                  % (num(100 - 68 * SCALE), num(142 - 125 * SCALE), num(136 * SCALE), num(250 * SCALE), num(2 * SCALE)))
    s = TEXTRULE.sub(lambda m: '.t{%s}' % m.group(1), s)
    assert '<text' not in s and 'font-family' not in s and 'href="#pip"' not in s, name
    open(os.path.join(DEST, name), 'w', encoding='utf-8', newline='\n').write(s)
    print(name, len(s.encode('utf-8')), 'bytes')

# number cards and aces are drawn in the game layout already: only the corner value becomes a path
VALUE = re.compile(r'<text x="([\d.]+)" y="([\d.]+)" text-anchor="middle" font-size="([\d.]+)" font-family="[^"]*"'
                   r'(?: textLength="([\d.]+)" lengthAdjust="spacingAndGlyphs")?>(10|[2-9A])</text>')
for name in sorted(os.listdir(HERE)):
    if not re.fullmatch(r'(10|[2-9A])_[HSDC]\.svg', name):
        continue
    s = open(os.path.join(HERE, name), encoding='utf-8').read().replace('\r\n', '\n')
    assert len(VALUE.findall(s)) == 1 and len(TEXTRULE.findall(s)) == 1, name
    assert VALUE.search(s).group(5) == name.split('_')[0], name
    s = VALUE.sub(lambda m: '<path class="t" d="%s"/>' % glyph_path(m.group(5), float(m.group(1)), float(m.group(2)), float(m.group(3)),
                                                                   float(m.group(4)) if m.group(4) else None), s)
    s = TEXTRULE.sub(lambda m: '.t{%s}' % m.group(1), s)
    assert '<text' not in s and 'font-family' not in s, name
    open(os.path.join(DEST, name), 'w', encoding='utf-8', newline='\n').write(s)
    print(name, len(s.encode('utf-8')), 'bytes')
