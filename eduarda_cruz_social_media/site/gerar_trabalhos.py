#!/usr/bin/env python3
"""
Lê as pastas dentro de "trabalhos" e grava a lista de arquivos em js/trabalhos-gerado.js.
Use pelo duplo clique em atualizar-trabalhos.bat (ou: python gerar_trabalhos.py).

  trabalhos/<pasta>/  -> fotos e vídeos de um trabalho, tocados em ordem de nome
"""
import json
import os
import re
import sys
from datetime import datetime

BASE = os.path.dirname(os.path.abspath(__file__))
PASTA = os.path.join(BASE, "trabalhos")
SAIDA = os.path.join(BASE, "js", "trabalhos-gerado.js")

IMG = {".jpg", ".jpeg", ".png", ".webp", ".avif", ".gif"}
VID = {".mp4", ".webm", ".mov", ".m4v"}
GRANDE_MB = 15


def natural(s):
    """Ordem natural: foto2 vem antes de foto10."""
    return [int(t) if t.isdigit() else t.lower() for t in re.split(r"(\d+)", s)]


def main():
    avisos = []
    dados = {}
    if not os.path.isdir(PASTA):
        os.makedirs(PASTA)

    for nome in sorted(os.listdir(PASTA), key=natural):
        caminho = os.path.join(PASTA, nome)
        if not os.path.isdir(caminho) or nome.startswith("."):
            continue
        if re.search(r"[^A-Za-z0-9_\-]", nome):
            avisos.append(f"Pasta '{nome}': prefira nomes sem acento, espaço ou símbolos.")
        arqs = []
        for f in sorted(os.listdir(caminho), key=natural):
            ext = os.path.splitext(f)[1].lower()
            if f.startswith(".") or ext not in IMG | VID:
                continue
            arqs.append(f)
            mb = os.path.getsize(os.path.join(caminho, f)) / 1_048_576
            if mb > GRANDE_MB:
                avisos.append(f"'{nome}/{f}' tem {mb:.0f} MB: o site vai ficar lento. Comprima para menos de {GRANDE_MB} MB.")
            if ext == ".mov":
                avisos.append(f"'{nome}/{f}': .mov pode não tocar em todos os navegadores. Prefira .mp4.")
        dados[nome] = arqs

    os.makedirs(os.path.dirname(SAIDA), exist_ok=True)
    with open(SAIDA, "w", encoding="utf-8") as f:
        f.write("/* ARQUIVO GERADO AUTOMATICAMENTE — não edite à mão.\n")
        f.write("   Rode \"atualizar-trabalhos.bat\" (duplo clique) para atualizar esta lista.\n")
        f.write(f"   Última atualização: {datetime.now():%d/%m/%Y %H:%M} */\n")
        f.write("window.TRABALHOS_ARQUIVOS = " + json.dumps(dados, ensure_ascii=False, indent=1) + ";\n")

    print("Trabalhos atualizados!\n")
    for nome, arqs in dados.items():
        fotos = sum(1 for a in arqs if os.path.splitext(a)[1].lower() in IMG)
        print(f"  {nome}: {fotos} foto(s), {len(arqs) - fotos} vídeo(s)" + ("  (vazia: usa exemplo ou fica escondido)" if not arqs else ""))
    if not dados:
        print("  Nenhuma pasta em trabalhos/.")
    print("\n  Lembre: cada pasta precisa ter um bloco com o mesmo nome em config.js (trabalhos).")
    for a in avisos:
        print("  ATENÇÃO:", a)


if __name__ == "__main__":
    try:
        main()
    except Exception as e:  # mensagem amigável
        print("Algo deu errado:", e)
        sys.exit(1)
