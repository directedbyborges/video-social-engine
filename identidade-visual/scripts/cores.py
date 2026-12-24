#!/usr/bin/env python3
"""Paleta: RGB, CMYK aproximado, contraste, .ase (Adobe), .css e tabela.

Entrada: [{"nome":"Verde mata","hex":"#1F3D2B","papel":"dominante","uso":60}, ...]
Uso: cores.py cores.json --saida pasta/
"""
import argparse, json, re, struct, unicodedata
from pathlib import Path

p = argparse.ArgumentParser()
p.add_argument("entrada")
p.add_argument("--saida", required=True)
a = p.parse_args()
cores = json.loads(Path(a.entrada).read_text())
out = Path(a.saida)
out.mkdir(parents=True, exist_ok=True)


def rgb(h):
    if not re.fullmatch(r"#[0-9A-Fa-f]{6}", h):
        raise SystemExit(f"ERRO: hex inválido: {h}")
    return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))


def cmyk(c):
    r, g, b = (v / 255 for v in c)
    k = 1 - max(r, g, b)
    return (0, 0, 0, 100) if k == 1 else tuple(round(100 * v) for v in ((1-r-k)/(1-k), (1-g-k)/(1-k), (1-b-k)/(1-k), k))


def lum(c):
    f = [v / 255 / 12.92 if v / 255 <= .04045 else ((v / 255 + .055) / 1.055) ** 2.4 for v in c]
    return .2126 * f[0] + .7152 * f[1] + .0722 * f[2]


def contraste(x, y):
    m, n = sorted((lum(x), lum(y)), reverse=True)
    return (m + .05) / (n + .05)


def slug(s):
    s = unicodedata.normalize("NFD", s).encode("ascii", "ignore").decode().lower()
    return re.sub(r"[^a-z0-9]+", "-", s).strip("-")


for c in cores:
    c["hex"] = c["hex"].upper()
    c["rgb"] = rgb(c["hex"])
    c["cmyk_aproximado"] = cmyk(c["rgb"])

blocos = b""
for c in cores:
    nome = c["nome"].encode("utf-16-be") + b"\0\0"
    corpo = struct.pack(">H", len(nome) // 2) + nome + b"RGB " + struct.pack(">3f", *(v / 255 for v in c["rgb"])) + struct.pack(">H", 0)
    blocos += struct.pack(">HI", 1, len(corpo)) + corpo
(out / "paleta.ase").write_bytes(b"ASEF" + struct.pack(">HHI", 1, 0, len(cores)) + blocos)
(out / "paleta.css").write_text(":root{\n" + "".join(f"  --{slug(c['nome'])}: {c['hex']};\n" for c in cores) + "}\n")
(out / "paleta.json").write_text(json.dumps(cores, ensure_ascii=False, indent=2))

l = ["PALETA", ""]
for c in cores:
    l.append(f"{c['nome']} ({c.get('papel','')}{', ' + str(c['uso']) + '%' if c.get('uso') else ''})  {c['hex']}  "
             f"RGB {' '.join(map(str, c['rgb']))}  CMYK* {' '.join(map(str, c['cmyk_aproximado']))}")
l += ["", "* CMYK por conversão matemática. Peça prova de cor antes de imprimir.",
      "Pantone: escolher na escala física.", "", "CONTRASTE (texto pede 4,5; título grande e ícone, 3,0)"]
base = cores + [{"nome": n, "hex": h, "rgb": rgb(h)} for n, h in (("Branco puro", "#FFFFFF"), ("Preto puro", "#000000")) if h not in [c["hex"] for c in cores]]
for i, x in enumerate(base):
    for y in base[i + 1:]:
        r = contraste(x["rgb"], y["rgb"])
        l.append(f"{r:5.1f}  {'texto' if r >= 4.5 else 'só título/ícone' if r >= 3 else 'não usar junto'}  {x['nome']} + {y['nome']}")
(out / "paleta.txt").write_text("\n".join(l) + "\n")
print("\n".join(l))
