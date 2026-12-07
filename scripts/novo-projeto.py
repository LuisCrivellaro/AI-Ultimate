#!/usr/bin/env python3
"""Cria a pasta de um projeto novo a partir de projetos/_modelo/.

Uso (na raiz do repositório):
    python3 scripts/novo-projeto.py "Nome do projeto"

Cria projetos/<nome-em-minusculas>/README.md já preenchido com nome e datas.
Nunca sobrescreve: se a pasta já existir, para com erro.
"""
from __future__ import annotations

import re
import shutil
import sys
import unicodedata
from datetime import date, timedelta
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
MODELO = RAIZ / "projetos" / "_modelo"


def slug(texto: str) -> str:
    t = unicodedata.normalize("NFD", texto)
    t = "".join(c for c in t if unicodedata.category(c) != "Mn").lower()
    t = re.sub(r"[^a-z0-9]+", "-", t).strip("-")
    return t[:60] or "projeto"


def main() -> None:
    if len(sys.argv) < 2 or not sys.argv[1].strip():
        sys.exit('Uso: python3 scripts/novo-projeto.py "Nome do projeto"')
    nome = " ".join(sys.argv[1:]).strip()
    pasta = RAIZ / "projetos" / slug(nome)
    if pasta.name.startswith("_"):
        sys.exit("Erro: nomes que começam com _ são reservados.")
    if pasta.exists():
        sys.exit(f"Erro: {pasta.relative_to(RAIZ)} já existe. Nada foi alterado.")
    if not MODELO.is_dir():
        sys.exit(f"Erro: modelo não encontrado em {MODELO.relative_to(RAIZ)}.")

    shutil.copytree(MODELO, pasta)
    hoje = date.today()
    readme = pasta / "README.md"
    texto = readme.read_text(encoding="utf-8")
    texto = (texto.replace("{{NOME}}", nome)
                  .replace("{{DATA}}", hoje.strftime("%d/%m/%Y"))
                  .replace("{{REVISAO}}", (hoje + timedelta(days=14)).strftime("%d/%m/%Y")))
    readme.write_text(texto, encoding="utf-8")
    print(f"Criado: {pasta.relative_to(RAIZ)}/README.md")
    print("Registre o projeto no Laboratório (app/index.html) com essa pasta.")


if __name__ == "__main__":
    main()
