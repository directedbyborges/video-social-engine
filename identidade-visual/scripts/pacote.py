#!/usr/bin/env python3
"""Confere a pasta de entrega, gera o zip e o envio.json para o Drive.

Uso: pacote.py "entrega/Marca - Identidade Visual"
"""
import hashlib, json, mimetypes, re, shutil, sys
from pathlib import Path

ESPERADO = {
    "00_LEIA-ME.txt": None,
    "01_Logo": ["*.svg", "*.png", "*.pdf", "*.ico"],
    "02_Apresentacao": ["*.pdf"],
    "03_Manual-de-Marca": ["*.pdf"],
    "04_Tipografia": ["*.txt"],
    "05_Cores": ["*.ase", "*.css", "*.txt"],
    "06_Aplicacoes": ["*.png|*.jpg"],
    "07_Redes-Sociais": ["*.png|*.jpg"],
    "08_Preview-Site": ["*.html", "*.png|*.jpg"],
    "09_Pesquisa-e-Processo": ["*.pdf|*.md"],
}
raiz = Path(sys.argv[1]).resolve()
if not raiz.is_dir():
    sys.exit(f"ERRO: pasta não existe: {raiz}")
faltas = []
for item, padroes in ESPERADO.items():
    alvo = raiz / item
    if not alvo.exists():
        faltas.append(f"falta {item}")
        continue
    for grupo in padroes or []:
        if not any(any(alvo.rglob(p)) for p in grupo.split("|")):
            faltas.append(f"{item} sem {grupo.replace('|', ' ou ')}")
arquivos = sorted(f for f in raiz.rglob("*") if f.is_file() and not f.name.startswith("."))
for f in arquivos:
    if f.stat().st_size == 0:
        faltas.append(f"vazio: {f.relative_to(raiz)}")
    if f.suffix == ".svg" and "01_Logo" in f.parts:
        t = f.read_text(errors="ignore")
        if re.search(r"<text[\s>]|<image[\s>]|\{\{", t):
            faltas.append(f"SVG com texto, imagem ou marcador: {f.relative_to(raiz)}")
lista = []
for f in arquivos:
    h = hashlib.sha256(f.read_bytes()).hexdigest()
    lista.append({"pasta": f.parent.relative_to(raiz).as_posix(), "nome": f.name,
                  "mime": mimetypes.guess_type(f.name)[0] or "application/octet-stream",
                  "bytes": f.stat().st_size, "referencia": f"sha256:{h}:{f.as_posix()}"})
pastas = sorted({p.relative_to(raiz).as_posix() for p in raiz.rglob("*") if p.is_dir()})
(raiz.parent / "envio.json").write_text(json.dumps({"projeto": raiz.name, "pastas": pastas, "arquivos": lista}, ensure_ascii=False, indent=1))
z = shutil.make_archive(str(raiz), "zip", raiz.parent, raiz.name)
for x in faltas:
    print("FALTA ", x)
print(f"{len(arquivos)} arquivos, {sum(i['bytes'] for i in lista) / 1e6:.1f} MB | zip: {z} | lista: {raiz.parent / 'envio.json'}")
sys.exit(1 if faltas else 0)
