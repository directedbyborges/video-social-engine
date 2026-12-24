#!/usr/bin/env python3
"""Baixa uma família do Google Fonts em TTF, com licença.

Uso: fontes.py "Fraunces" --pesos 400,700,400i --saida fontes/
Gera <saida>/<Familia>/<Familia>-<peso>.ttf, fonte.css, a licença e ONDE-BAIXAR.txt
"""
import argparse, re, sys, urllib.error, urllib.parse, urllib.request
from pathlib import Path


def baixar(url):
    # Sem user-agent de navegador o Google devolve TTF em vez de WOFF2.
    return urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "curl/8"}), timeout=40).read()


def main():
    p = argparse.ArgumentParser()
    p.add_argument("familia")
    p.add_argument("--pesos", default="400,700", help="ex.: 400,700,400i (i = itálico)")
    p.add_argument("--saida", default="fontes")
    a = p.parse_args()
    slug = a.familia.replace(" ", "")
    pasta = Path(a.saida) / slug
    css, baixados = [], []
    for peso in [x.strip() for x in a.pesos.split(",") if x.strip()]:
        ital, w = peso.endswith("i"), peso.rstrip("i")
        eixo = f"ital,wght@1,{w}" if ital else f"wght@{w}"
        url = f"https://fonts.googleapis.com/css2?family={urllib.parse.quote_plus(a.familia)}:{eixo}"
        try:
            folha = baixar(url).decode()
        except urllib.error.HTTPError as e:
            print(f"AVISO: {a.familia} {peso} não existe no Google Fonts (HTTP {e.code})", file=sys.stderr)
            continue
        m = re.search(r"url\((https://[^)]+\.ttf)\)", folha)
        if not m:
            print(f"AVISO: sem TTF para {a.familia} {peso}", file=sys.stderr)
            continue
        pasta.mkdir(parents=True, exist_ok=True)
        nome = f"{slug}-{peso}.ttf"
        (pasta / nome).write_bytes(baixar(m.group(1)))
        baixados.append(nome)
        css.append(f"@font-face{{font-family:'{a.familia}';font-weight:{w};font-style:{'italic' if ital else 'normal'};src:url('{nome}')}}")
    if not baixados:
        sys.exit(f"ERRO: nada baixado. Confira o nome em https://fonts.google.com/?query={urllib.parse.quote(a.familia)}")
    (pasta / "fonte.css").write_text("\n".join(css) + "\n")
    licenca = None
    for tipo, arq in (("ofl", "OFL.txt"), ("apache", "LICENSE.txt"), ("ufl", "UFL.txt")):
        try:
            dados = baixar(f"https://raw.githubusercontent.com/google/fonts/main/{tipo}/{slug.lower()}/{arq}")
        except urllib.error.URLError:
            continue
        (pasta / arq).write_bytes(dados)
        licenca = arq
        break
    (pasta / "ONDE-BAIXAR.txt").write_text(
        f"{a.familia}\nPesos: {a.pesos}\n"
        f"Página oficial: https://fonts.google.com/specimen/{urllib.parse.quote_plus(a.familia)}\n"
        f"Licença: {licenca or 'não localizada, confira na página oficial'}\n")
    print(f"ok {pasta}: {', '.join(baixados)} | licença: {licenca or 'NÃO LOCALIZADA'}")


main()
