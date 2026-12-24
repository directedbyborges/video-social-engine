#!/usr/bin/env python3
"""Converte texto em curvas SVG, com kerning e acentos corretos. Um <path> por glifo.

Uso: letreiro.py --fonte F.ttf --texto "Serra" [--tracking -10] [--eixos wght=700] [--cor "{{c1}}"] --saida t.svg
Tracking em milésimos de em, como no Illustrator. A caixa sai justa no desenho.
"""
import argparse, io, re
from xml.sax.saxutils import quoteattr
import pathops
import uharfbuzz as hb
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont

p = argparse.ArgumentParser()
p.add_argument("--fonte", required=True)
p.add_argument("--texto", required=True)
p.add_argument("--tracking", type=float, default=0)
p.add_argument("--eixos", help="fonte variável: wght=700,opsz=72")
p.add_argument("--features", default="", help="OpenType: ss01,liga=0")
p.add_argument("--cor", default="{{c1}}")
p.add_argument("--altura", type=float, default=1000, help="unidades por em na saída")
p.add_argument("--saida", required=True)
a = p.parse_args()

fonte = TTFont(a.fonte)
if "fvar" in fonte:
    from fontTools.varLib.instancer import instantiateVariableFont
    eixos = {x.axisTag: x.defaultValue for x in fonte["fvar"].axes}
    if a.eixos:
        eixos.update({k: float(v) for k, v in (e.split("=") for e in a.eixos.split(","))})
    fonte = instantiateVariableFont(fonte, eixos)
buf = io.BytesIO()
fonte.save(buf)
hbf = hb.Font(hb.Face(buf.getvalue()))
b = hb.Buffer()
b.add_str(a.texto)
b.guess_segment_properties()
feats = {}
for f in filter(None, a.features.split(",")):
    k, _, v = f.partition("=")
    feats[k] = int(v or 1)
hb.shape(hbf, b, feats)

glifos, ordem = fonte.getGlyphSet(), fonte.getGlyphOrder()
esc = a.altura / fonte["head"].unitsPerEm
faltam = {a.texto[i.cluster] for i in b.glyph_infos if i.codepoint == 0}
if faltam:
    raise SystemExit(f"ERRO: a fonte não tem: {' '.join(sorted(faltam))}")

x, itens, caixas = 0.0, [], []
for info, pos in zip(b.glyph_infos, b.glyph_positions):
    nome = ordem[info.codepoint]
    m = (esc, 0, 0, -esc, x + pos.x_offset * esc, -pos.y_offset * esc)
    bp = BoundsPen(glifos)
    glifos[nome].draw(TransformPen(bp, m))
    if bp.bounds:
        caixas.append(bp.bounds)
        itens.append((a.texto[info.cluster], nome, m))
    x += pos.x_advance * esc + a.tracking * a.altura / 1000
if not caixas:
    raise SystemExit("ERRO: nada para desenhar")
x0, y0 = min(c[0] for c in caixas), min(c[1] for c in caixas)
x1, y1 = max(c[2] for c in caixas), max(c[3] for c in caixas)

paths = []
for i, (ch, nome, m) in enumerate(itens):
    sp = SVGPathPen(glifos, ntos=lambda v: f"{v:.2f}".rstrip("0").rstrip("."))
    # Une contornos sobrepostos: sem isso, vazar a letra com evenodd abre buracos no desenho.
    limpo = pathops.Path()
    glifos[nome].draw(TransformPen(limpo.getPen(glyphSet=glifos), m[:4] + (m[4] - x0, m[5] - y0)))
    limpo.simplify(fix_winding=True, keep_starting_points=False)
    limpo.draw(sp)
    ident = f"l{i}-" + re.sub(r"\W", "", ch, flags=re.A)
    paths.append(f"  <path id={quoteattr(ident)} d={quoteattr(sp.getCommands())}/>")
open(a.saida, "w").write(
    f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {x1-x0:.2f} {y1-y0:.2f}" fill={quoteattr(a.cor)}>\n'
    f'  <!-- linha de base em y={-y0:.2f} -->\n' + "\n".join(paths) + "\n</svg>\n")
print(f"ok {a.saida}: {x1-x0:.0f}x{y1-y0:.0f}, base y={-y0:.1f}, {len(itens)} glifos")
