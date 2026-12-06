# 03 · Arquitetura, stack, custos e APIs

## Hoje: o que existe no repositório

```
AI-Ultimate/
├── website/              Site da agência (Astro 7, estático)
│   ├── src/pages/        13 páginas (home, serviços, 3 demos + índice, sobre, contato,
│   │                     diagnóstico/piloto, privacidade, 404, 2 apresentações)
│   ├── src/scripts/      Lógica das demos (TypeScript, roda no navegador)
│   ├── functions/api/    contato.ts: Cloudflare Pages Function do formulário
│   └── tests/            node:test sobre as regras das demos e do formulário
├── crm/                  CRM em um único HTML (localStorage) + gerador da seed
├── prospecting/          Método de prospecção (dados em dados/, fora do git)
├── sales/                Kit comercial (Markdown)
├── strategy/ research/ finance/ branding/ documentation/
```

```
Visitante ──► Cloudflare Pages (HTML/CSS/JS estático)
                 │
                 └── POST /api/contato ──► Pages Function ──► API da Resend ──► caixa do Luis

Luis ──► crm/index.html (arquivo local) ──► localStorage do navegador
              ▲
              └── crm/dados/seed.js ◄── crm/gerar-seed.py ◄── prospecting/dados/prospects.csv
```

**As demos não chamam nenhuma API.** Tudo é simulado no navegador com dados fictícios (D-006): sem custo, sem chave exposta, comportamento previsível em reunião.

## Produção para clientes (desenho proposto, ainda não construído)

Esta é a arquitetura **planejada** para o primeiro cliente. Nada disso existe no repositório ainda.

```
Cliente do escritório (WhatsApp)
        │
        ▼
Meta WhatsApp Cloud API (número oficial do escritório)
        │ webhook (mensagens recebidas, status de entrega)
        ▼
Backend Sinete (Node/TypeScript)
  ├── Régua de cobrança (agendador)    ──► envia modelos aprovados pela Meta
  ├── Classificador de documentos      ──► LLM lê PDF, foto, XML
  ├── Atendente de 1º nível            ──► LLM responde só com a base aprovada
  ├── Triagem e resumo                 ──► LLM classifica setor, urgência, resumo
  └── Painel do escritório (web)
        │
        ▼
Banco + arquivos (Supabase Pro ou equivalente) ── retenção definida em contrato (LGPD)
```

Princípios: um número e uma conta da Meta **do escritório** (não da Sinete); só a Cloud API oficial (D-005); IA com "rédea curta" (só responde o que a base aprovada cobre; o resto vai para humano); registro de tudo.

## Stack e dependências

### Site (`website/package.json`)

| Pacote | Função |
|---|---|
| `astro` ^7.4 | Gerador de site estático |
| `@astrojs/sitemap` | Sitemap (exclui `/apresentacao/`) |
| `@fontsource/instrument-serif`, `@fontsource/ibm-plex-mono`, `@fontsource-variable/schibsted-grotesk` | Fontes da marca servidas pelo próprio site (sem Google Fonts em tempo de execução) |
| `wrangler` ^4 (dev) | Preview local com Functions e deploy no Cloudflare Pages |

Sem framework de UI (React, Vue): as demos são TypeScript puro. Testes com o runner nativo do Node (`node --test`), que roda `.ts` direto.

### CRM e scripts

- `crm/index.html`: HTML, CSS e JavaScript puros, nenhuma dependência, nenhuma requisição de rede.
- `crm/gerar-seed.py` e `finance/modelo.py`: Python 3 só com biblioteca padrão.

## APIs

| API | Onde é usada | Estado | Autenticação |
|---|---|---|---|
| Resend (`POST https://api.resend.com/emails`) | `functions/api/contato.ts` | Código pronto; conta não criada | `RESEND_API_KEY` como secret da Cloudflare |
| Meta WhatsApp Cloud API | Produção (planejada) | Não construída | Token do app Meta do escritório, em variável de ambiente do backend |
| Anthropic (Claude) | Produção (planejada) | Não construída | `ANTHROPIC_API_KEY` em variável de ambiente do backend, nunca no navegador |
| Sistema contábil do escritório (Domínio, Questor, Alterdata, Gestta, Acessórias) | Upsell de integração | Depende de API disponível em cada um | A levantar por cliente |

## Custos e limites

> Valores de terceiros: **conferir na página oficial antes de contratar.** Os números abaixo vêm de [`finance/modelo-financeiro.md`](../finance/modelo-financeiro.md) §5, levantados de documentação conhecida até 2026, e não foram reconferidos nesta fase.

### Hoje (agência, antes do 1º cliente)

| Item | Custo | Limite ou atenção | Fonte para conferir |
|---|---|---|---|
| GitHub | R$ 0 | O repositório atual é **público**: dados pessoais só em pastas ignoradas | github.com/pricing |
| Cloudflare Pages | R$ 0 | Plano gratuito com limite de builds por mês; Functions contam no limite diário de requisições do Workers Free | cloudflare.com/plans/developer-platform |
| Resend | R$ 0 | Plano gratuito citado no modelo: ~3.000 e-mails/mês e 100/dia | resend.com/pricing |
| Domínio `.ia.br` / `.tec.br` | ~R$ 40/ano (**ESTIMATIVA**) | Pendente de autorização | registro.br |
| CRM | R$ 0 | Dados só no navegador: backup manual | — |

### Por cliente em produção (ESTIMATIVA do modelo financeiro)

| Item | Essencial | Profissional |
|---|--:|--:|
| WhatsApp (modelos "utility", 3 lembretes por empresa-cliente/mês) | R$ 54 | R$ 180 |
| IA (Haiku 5.5 em 90% dos turnos, Sonnet 5.5 em 10%, +50% de folga) | R$ 215 | R$ 718 |
| Infraestrutura rateada | R$ 60 | R$ 120 |
| Monitoramento e cobrança | R$ 25 | R$ 25 |
| **Total variável** | **R$ 354** | **R$ 1.043** |

Premissas e fontes de cada linha estão no modelo financeiro. A franquia de uso da oferta (excedente a custo + 10%) protege a margem se esses custos mudarem.

### Limites que pedem atenção

- **Supabase gratuito** pausa projetos após 7 dias sem uso (segundo o modelo financeiro): inadequado para cliente em produção. Plano pago a partir do 1º cliente.
- **n8n Community**: revender como serviço tem restrições de licença; por isso o backend próprio é o caminho preferido.
- **WhatsApp**: mensagens iniciadas pela empresa fora da janela de 24 h exigem modelo aprovado e são cobradas pela Meta; respostas dentro da janela, não (ver a página de preços da Meta citada no modelo).
