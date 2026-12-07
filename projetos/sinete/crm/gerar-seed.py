#!/usr/bin/env python3
"""Converte a lista de prospects (CSV) em crm/dados/seed.js para o CRM.

Uso:
    python3 crm/gerar-seed.py
    python3 crm/gerar-seed.py --csv outro.csv --saida crm/dados/seed.js

O CSV e o seed.js ficam em pastas ignoradas pelo git (contêm nomes de pessoas).
Este script é versionado; os dados não.
"""
from __future__ import annotations

import argparse
import csv
import json
import sys
from datetime import date
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
CSV_PADRAO = RAIZ / "prospecting" / "dados" / "prospects.csv"
SAIDA_PADRAO = RAIZ / "crm" / "dados" / "seed.js"

COLUNAS = [
    "id", "prioridade", "empresa", "segmento", "cidade_uf", "site", "perfil_publico",
    "possivel_decisor", "canal_comercial_publico", "problema_potencial",
    "por_que_bom_prospect", "abordagem_sugerida", "fonte", "data_pesquisa", "status",
]
ETAPAS = ["Encontrado", "Abordado", "Respondeu", "Reunião marcada", "Reunião feita",
          "Proposta", "Cliente", "Perdido"]


def ler(caminho: Path) -> list[dict]:
    with caminho.open(encoding="utf-8-sig", newline="") as f:
        amostra = f.read(4096)
        f.seek(0)
        delim = ";" if amostra.split("\n", 1)[0].count(";") > amostra.split("\n", 1)[0].count(",") else ","
        leitor = csv.DictReader(f, delimiter=delim)
        faltando = [c for c in COLUNAS if c not in (leitor.fieldnames or [])]
        if faltando:
            sys.exit(f"Erro: colunas ausentes no CSV: {', '.join(faltando)}")
        linhas = []
        ids = set()
        for n, linha in enumerate(leitor, start=2):
            item = {c: (linha.get(c) or "").strip() for c in COLUNAS}
            if not item["id"] or not item["empresa"]:
                print(f"Aviso: linha {n} sem id ou empresa, ignorada.", file=sys.stderr)
                continue
            if item["id"] in ids:
                sys.exit(f"Erro: id repetido na linha {n}: {item['id']}")
            ids.add(item["id"])
            if item["status"] not in ETAPAS:
                if item["status"]:
                    print(f"Aviso: status desconhecido '{item['status']}' em {item['id']}; usando 'Encontrado'.",
                          file=sys.stderr)
                item["status"] = "Encontrado"
            linhas.append(item)
        return linhas


def main() -> None:
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("--csv", type=Path, default=CSV_PADRAO)
    p.add_argument("--saida", type=Path, default=SAIDA_PADRAO)
    a = p.parse_args()

    if not a.csv.exists():
        sys.exit(f"Erro: não encontrei {a.csv}. Veja prospecting/README.md.")
    leads = ler(a.csv)
    a.saida.parent.mkdir(parents=True, exist_ok=True)
    corpo = json.dumps({"gerado_em": date.today().isoformat(), "leads": leads}, ensure_ascii=False, indent=1)
    a.saida.write_text(
        "// Gerado por crm/gerar-seed.py. Não edite à mão e não versione (contém nomes de pessoas).\n"
        f"window.SEED = {corpo};\n",
        encoding="utf-8",
    )
    por_prio = {k: sum(1 for l in leads if l["prioridade"].startswith(k)) for k in "ABC"}
    print(f"{len(leads)} prospects → {a.saida.relative_to(RAIZ) if a.saida.is_relative_to(RAIZ) else a.saida} "
          f"(A: {por_prio['A']}, B: {por_prio['B']}, C: {por_prio['C']})")


if __name__ == "__main__":
    main()
