# AI-Ultimate · Agência de Automação com IA

> **Projeto arquivado · não está à venda.** Em 07/12/2026 o Luis decidiu que o AI-Ultimate é um sistema de uso pessoal, para ter ideias e começar projetos, e não uma agência. Este material (plano de agência, site, preços, kit de venda, prospects e CRM) fica guardado aqui só como referência e como exemplo de projeto na biblioteca. Nada daqui deve ser publicado, enviado ou usado para vender. Para voltar a usar, é preciso decisão explícita do Luis.

> Marca: **Sinete**. *A rotina do escritório, selada.* Nome escolhido em 06/12/2026 ([opções avaliadas](branding/01-opcoes-de-nome.md) · [guia de marca](branding/guia-de-marca.md)).

Agência que implanta, para **escritórios contábeis de médio porte**, uma central de atendimento e coleta de documentos com IA no **WhatsApp oficial**: cobra e organiza os documentos do mês, responde as dúvidas de rotina e encaminha o resto para a pessoa certa, já resumido.

## Estado atual

Veja [`CHECKPOINT.md`](CHECKPOINT.md): o que está pronto, o que falta e qual é o próximo passo. Para começar a vender, siga o [plano de 7 dias](strategy/plano-7-dias.md).

## Mapa do repositório

| Pasta | Conteúdo |
|---|---|
| `research/` | Pesquisa de mercado e ranking de nichos |
| `strategy/` | Oferta comercial e preços; [plano de 7 dias](strategy/plano-7-dias.md) |
| `branding/` | Opções de nome, guia de marca e logos em SVG |
| `finance/` | Modelo financeiro (`modelo.py` gera os cenários) |
| `website/` | Site da agência (Astro, estático, para Cloudflare Pages): 13 páginas, 3 demos interativas e 2 apresentações |
| `sales/` | Kit comercial: proposta, orçamento, contrato (minuta), roteiros, objeções, mensagens, checklists, relatório, cobrança ([índice](sales/README.md)) |
| `prospecting/` | Método de prospecção ([README](prospecting/README.md)). A lista fica em `prospecting/dados/`, **fora do git** |
| `crm/` | CRM em arquivo único (`index.html`) e gerador da seed (`gerar-seed.py`). Os dados ficam em `crm/dados/`, **fora do git** |
| `documentation/` | Instalação, publicação, arquitetura, fluxos, manutenção, manuais e registro de decisões ([índice](documentation/README.md)) |

## Comandos

```bash
cd website && npm install && npm run dev
```

```bash
cd website && npm test && npx astro build
```

```bash
python3 crm/gerar-seed.py
```

```bash
python3 finance/modelo.py --csv
```

Depois de gerar a seed, abra `crm/index.html` no navegador. Detalhes em [`documentation/01-instalacao-e-execucao.md`](documentation/01-instalacao-e-execucao.md).

## Regras do projeto

- Nada é publicado, registrado, comprado, enviado a clientes ou commitado sem autorização explícita do Luis.
- Nenhum dado, depoimento, cliente ou resultado inventado. Dados de demonstração são sempre marcados como fictícios.
- Credenciais só em variáveis de ambiente (`.env`, `.dev.vars`), nunca versionadas.
- **O repositório é público:** dados pessoais (prospects, CRM) só em `prospecting/dados/` e `crm/dados/`, que estão no `.gitignore`.
- WhatsApp só pela Cloud API oficial da Meta.
