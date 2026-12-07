"""Modelo financeiro da agência: gera cenários de 12 meses.

Uso:  python3 finance/modelo.py            (imprime as tabelas em Markdown)
      python3 finance/modelo.py --csv      (grava finance/cenarios.csv)

Todas as premissas estão em PREMISSAS: altere ali e rode de novo.
Nada aqui é previsão de resultado: são cenários para decidir preço e metas.
"""
import csv
import sys
from pathlib import Path

PREMISSAS = {
    "usd_brl": 5.50,  # câmbio usado para custos em dólar (verificar no dia)
    "imposto": 0.155,  # Simples Nacional Anexo V, faixa inicial (conservador; com fator R pode cair p/ ~6%)
    "custos_fixos_mes": 650.0,  # contador da agência ~R$350, e-mail/ferramentas ~R$100, domínio rateado, reserva
    "planos": {
        # receita e custos variáveis por cliente/mês
        "essencial": {
            "implantacao": 4900.0,
            "mensal": 1190.0,
            "clientes_do_escritorio": 300,
        },
        "profissional": {
            "implantacao": 8900.0,
            "mensal": 2190.0,
            "clientes_do_escritorio": 1000,
        },
    },
    "desconto_fundador": 0.40,  # 40% na implantação dos 3 primeiros clientes
    # premissas de uso por empresa-cliente do escritório, por mês
    "templates_por_cliente": 3,
    "preco_template_brl": 0.06,  # WhatsApp utility no Brasil (fontes citam ~R$0,04; folga p/ reajuste)
    "conversas_por_cliente": 5,
    "turnos_por_conversa": 8,
    "tokens_in_por_turno": 6000,
    "tokens_out_por_turno": 300,
    "fracao_modelo_maior": 0.10,  # turnos que vão p/ modelo mais capaz (resumo/triagem difícil)
    # preços por milhão de tokens (US$) — tabela Anthropic cacheada em 03/11/2026
    "llm_rapido": {"in": 0.10, "out": 0.50},  # Claude Haiku 5.5
    "llm_maior": {"in": 2.00, "out": 10.00},  # Claude Sonnet 5.5
    "folga_llm": 1.5,  # +50% de margem de segurança no consumo
    "infra_por_cliente_brl": 60.0,  # rateio de servidor, banco, armazenamento de arquivos
    "monitoramento_brl": 20.0,
    "taxa_cobranca_brl": 5.0,  # boleto/PIX
    # capacidade: 1 pessoa sustenta ~8 clientes ativos + 2 implantações/mês.
    # A cada 8 clientes além dos primeiros 8, entra um apoio técnico (freelancer/PJ).
    "clientes_por_pessoa": 8,
    "custo_apoio_mes": 3500.0,
}


def custo_variavel(plano: str, p=PREMISSAS) -> dict:
    n = p["planos"][plano]["clientes_do_escritorio"]
    whatsapp = n * p["templates_por_cliente"] * p["preco_template_brl"]
    turnos = n * p["conversas_por_cliente"] * p["turnos_por_conversa"]
    def custo(modelo, fr):
        t = turnos * fr
        usd = (t * p["tokens_in_por_turno"] * modelo["in"] + t * p["tokens_out_por_turno"] * modelo["out"]) / 1e6
        return usd * p["usd_brl"]
    llm = (custo(p["llm_rapido"], 1 - p["fracao_modelo_maior"]) + custo(p["llm_maior"], p["fracao_modelo_maior"])) * p["folga_llm"]
    infra = p["infra_por_cliente_brl"] * (1 if plano == "essencial" else 2)
    total = whatsapp + llm + infra + p["monitoramento_brl"] + p["taxa_cobranca_brl"]
    return {"whatsapp": whatsapp, "llm": llm, "infra": infra,
            "outros": p["monitoramento_brl"] + p["taxa_cobranca_brl"], "total": total}


# novos clientes por mês (m1..m12) e fração no plano profissional
CENARIOS = {
    "conservador": {"novos": [0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1], "frac_pro": 0.0},
    "intermediario": {"novos": [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1], "frac_pro": 0.3},
    "crescimento": {"novos": [1, 1, 2, 2, 2, 2, 2, 2, 3, 3, 3, 3], "frac_pro": 0.3},
}


def simular(nome: str, p=PREMISSAS):
    cen = CENARIOS[nome]
    cv = {k: custo_variavel(k, p)["total"] for k in p["planos"]}
    ativos = {"essencial": 0.0, "profissional": 0.0}
    acumulado_clientes = 0
    caixa = 0.0
    linhas = []
    for mes, novos in enumerate(cen["novos"], start=1):
        implantacao = 0.0
        for _ in range(novos):
            acumulado_clientes += 1
            desconto = p["desconto_fundador"] if acumulado_clientes <= 3 else 0.0
            for plano, frac in (("essencial", 1 - cen["frac_pro"]), ("profissional", cen["frac_pro"])):
                implantacao += frac * p["planos"][plano]["implantacao"] * (1 - desconto)
                ativos[plano] += frac
        mrr = sum(ativos[k] * p["planos"][k]["mensal"] for k in ativos)
        receita = mrr + implantacao
        custos_var = sum(ativos[k] * cv[k] for k in ativos)
        imposto = receita * p["imposto"]
        n_ativos = sum(ativos.values())
        blocos_extra = max(0, -(-int(round(n_ativos)) // p["clientes_por_pessoa"]) - 1)
        apoio = blocos_extra * p["custo_apoio_mes"]
        resultado = receita - custos_var - imposto - p["custos_fixos_mes"] - apoio
        caixa += resultado
        linhas.append({"mes": mes, "clientes": round(sum(ativos.values()), 1), "mrr": mrr,
                       "implantacao": implantacao, "receita": receita, "custos_var": custos_var,
                       "imposto": imposto, "fixos": p["custos_fixos_mes"], "apoio": apoio, "resultado": resultado,
                       "acumulado": caixa})
    return linhas


def brl(v: float) -> str:
    return f"R$ {v:,.0f}".replace(",", ".")


def main():
    print("## Custo variável por cliente (mês)\n")
    print("| Plano | WhatsApp | IA (LLM) | Infra | Outros | **Total** | Mensalidade | Margem bruta |")
    print("|---|--:|--:|--:|--:|--:|--:|--:|")
    for k, v in PREMISSAS["planos"].items():
        c = custo_variavel(k)
        mg = 1 - c["total"] / v["mensal"]
        print(f"| {k} | {brl(c['whatsapp'])} | {brl(c['llm'])} | {brl(c['infra'])} | {brl(c['outros'])} | **{brl(c['total'])}** | {brl(v['mensal'])} | {mg:.0%} |")
    rows_csv = []
    for nome in CENARIOS:
        linhas = simular(nome)
        print(f"\n## Cenário {nome}\n")
        print("| Mês | Clientes | MRR | Implantação | Receita | Custos var. | Imposto | Fixos | Apoio | Resultado | Acumulado |")
        print("|--:|--:|--:|--:|--:|--:|--:|--:|--:|--:|--:|")
        for l in linhas:
            print(f"| {l['mes']} | {l['clientes']} | {brl(l['mrr'])} | {brl(l['implantacao'])} | {brl(l['receita'])} | "
                  f"{brl(l['custos_var'])} | {brl(l['imposto'])} | {brl(l['fixos'])} | {brl(l['apoio'])} | {brl(l['resultado'])} | {brl(l['acumulado'])} |")
            rows_csv.append({"cenario": nome, **{k: round(v, 2) for k, v in l.items()}})
    if "--csv" in sys.argv:
        out = Path(__file__).with_name("cenarios.csv")
        with out.open("w", newline="", encoding="utf-8") as f:
            w = csv.DictWriter(f, fieldnames=list(rows_csv[0].keys()))
            w.writeheader()
            w.writerows(rows_csv)
        print(f"\nCSV gravado em {out}")


if __name__ == "__main__":
    main()
