# Genera el wordmark de Termin4l: "TERMIN" + el 4 biselado del icono (media/logo.svg) + "L", en un marco.
# Uso (desde la raíz del repo):
#   uv run --no-project --with fonttools --with brotli python tools/wordmark.py \
#       src/assets/fonts/united_sans_medium.woff2 media/wordmark
#   rsvg-convert -w 988 media/wordmark-png.svg -o media/logo.png && rm media/wordmark-png.svg
import sys
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen

font_path, out_prefix = sys.argv[1], sys.argv[2]
f = TTFont(font_path)
gs = f.getGlyphSet()
cmap = f.getBestCmap()
upm = f["head"].unitsPerEm
cap = f["OS/2"].sCapHeight or 700

# 4 del icono (coordenadas del path de logo.svg), base y=159.42 (pie), techo y=116.55
FOUR = "M101.42 121.05L105.92 116.55H110.42V138.5H120V116.55H124.5L129 121.05V138.5H137.14V147.5H129V159.42H120V147.5H108.83L101.42 140.09Z"
four_x0, four_x1, four_top, four_bot = 101.42, 137.14, 116.55, 159.42

S = 100.0 / cap          # escala: altura de mayúscula = 100 unidades
tracking = 20.0
embolden = 10.0  # trazo añadido a las letras para igualar el peso del 4
paths, x = [], 0.0
for ch in "TERMIN4L":
    if ch == "4":
        k = (100.0 + embolden) / (four_bot - four_top)  # mismo alto que las mayúsculas
        w = (four_x1 - four_x0) * k
        # Espaciado lateral parecido al de la fuente
        sb = 8.0
        paths.append(f'<path transform="translate({x + sb - four_x0 * k:.2f} {-embolden/2 - four_top * k:.2f}) scale({k:.4f})" d="{FOUR}"/>')
        x += w + 2 * sb + tracking
        continue
    gname = cmap[ord(ch)]
    pen = SVGPathPen(gs)
    # fuente: y hacia arriba; SVG: y hacia abajo, techo de mayúscula en y=0
    tp = TransformPen(pen, (S, 0, 0, -S, x + embolden/2, 100.0))
    gs[gname].draw(tp)
    paths.append(f'<path class="l" d="{pen.getCommands()}"/>')
    x += gs[gname].width * S + embolden + tracking
text_w = x - tracking

stroke, pad_x, pad_y = 10.0, 34.0, 26.0
W = text_w + 2 * (pad_x + stroke)
H = 100 + embolden + 2 * (pad_y + stroke)

def svg(ink, bg=None):
    bgr = f'<rect width="{W:.2f}" height="{H:.2f}" fill="{bg}"/>' if bg else ""
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W:.2f} {H:.2f}" width="{W:.0f}" height="{H:.0f}">'
            f'<title>Termin4l</title>{bgr}'
            f'<style>.l{{stroke:{ink};stroke-width:{embolden};stroke-linejoin:miter;stroke-miterlimit:2}}</style>'
            f'<rect x="{stroke/2}" y="{stroke/2}" width="{W-stroke:.2f}" height="{H-stroke:.2f}" fill="none" stroke="{ink}" stroke-width="{stroke}"/>'
            f'<g fill="{ink}" transform="translate({pad_x+stroke:.2f} {pad_y+stroke+embolden/2:.2f})">{"".join(paths)}</g></svg>\n')

open(out_prefix + "-light.svg", "w").write(svg("#292d32"))   # para fondos claros
open(out_prefix + "-dark.svg", "w").write(svg("#eaeaeb"))    # para fondos oscuros
open(out_prefix + "-png.svg", "w").write(svg("#292d32", "#ffffff"))
print(f"{W:.0f}x{H:.0f}")
