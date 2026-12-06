# AI-Ultimate — Agência de Automação com IA

> Marca: **Sinete**. *A rotina do escritório, selada.* Nome escolhido em 06/12/2026 ([opções avaliadas](branding/01-opcoes-de-nome.md) · [guia de marca](branding/guia-de-marca.md)).

Agência que implanta, para **escritórios contábeis de médio porte**, uma central de atendimento e coleta de documentos com IA no **WhatsApp oficial**: cobra e organiza os documentos do mês, responde as dúvidas de rotina e encaminha o resto para a pessoa certa, já resumido.

## Estado atual

Veja [`CHECKPOINT.md`](CHECKPOINT.md): o que está pronto, o que falta e qual é o próximo passo.

## Mapa do repositório

| Pasta | Conteúdo |
|---|---|
| `research/` | Pesquisa de mercado e ranking de nichos |
| `strategy/` | Oferta comercial, preços, objeções, estratégia de fechamento |
| `branding/` | Opções de nome e, depois da escolha, a identidade visual |
| `finance/` | Modelo financeiro (`modelo.py` gera os cenários) |
| `documentation/` | Registro de decisões e manuais |
| `website/` | Site da agência *(próxima fase)* |
| `demos/` | 3 demonstrações interativas *(próxima fase)* |
| `sales/` | Scripts, mensagens, proposta, contrato *(próxima fase)* |
| `prospecting/` | Lista de prospects e CRM *(próxima fase)* |

## Rodar o modelo financeiro

```bash
python3 finance/modelo.py --csv
```

## Regras do projeto

- Nada é publicado, registrado, comprado ou enviado a clientes sem autorização explícita do Luis.
- Nenhum dado, depoimento, cliente ou resultado inventado. Dados de demonstração são sempre marcados como fictícios.
- Credenciais só em variáveis de ambiente (`.env`, nunca versionado).
