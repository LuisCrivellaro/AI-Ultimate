# AI-Ultimate · Inteligência comercial pessoal

> Sistema pessoal do Luis para **descobrir o que ainda não sabe**: problemas reais que as pessoas pagariam para resolver, negócios que dá para criar rápido, o que cresce lá fora e pode ser adaptado ao Brasil, e **quem seriam os primeiros clientes**. Uso pessoal; não é um produto à venda.

Ele responde, continuamente:

- O que posso criar para ganhar dinheiro? Que problemas ainda não foram bem resolvidos?
- Quais empresas têm problemas que eu resolvo com tecnologia e IA?
- O que cresce no exterior e cabe no Brasil? Que serviços vendo com o que já sei?
- Quem seriam meus primeiros clientes e como vendo antes de construir tudo?

## Como funciona

```
Fontes públicas ──► motor (coleta, sem IA) ──► armazém dados/inteligencia/ ◄── agentes no Claude Code (raciocínio)
 HN, Stack Exchange,     radar de dores,            sinais, oportunidades,         Opportunity Hunter, Pain Finder,
 App Store, GitHub,      prospecção + auditoria,    leads, tendências,             Business Generator, Market Validator,
 Product Hunt, OSM,      tendências, validação,     pesquisas, pedidos             Competitor Analyst, Lead Hunter,
 Google Notícias...      concorrentes, rotina                                       Lead Qualifier, Sales Strategist,
                                   ▲                                               Feasibility Analyst, Trend Hunter
                                   └──────── painel web (app/) em http://127.0.0.1:8792 ─────────┘
```

- **Motor** (`motor/`, Node sem dependências): coleta dados reais, deduplica, pontua e guarda. Roda sozinho, inclusive numa rotina diária.
- **Agentes** (`.claude/agents/` e `.claude/commands/`): transformam sinais em negócios completos (25 itens), validam, analisam concorrentes, qualificam leads e escrevem abordagens. Rodam no Claude Code, sem API paga.
- **Painel** (`app/`): Dashboard, Radar, Gerador de Negócios, Prospecção, Leads, Validação, Tendências, Concorrentes, Internacionais, Agentes, Projetos, Histórico e Configurações.

Detalhes: [`docs/ARQUITETURA.md`](docs/ARQUITETURA.md) · fontes e limites: [`docs/FONTES.md`](docs/FONTES.md) · fluxos de uso: [`docs/FLUXOS.md`](docs/FLUXOS.md) · protocolo dos agentes: [`docs/AGENTES.md`](docs/AGENTES.md).

## Começar

Precisa do Node 18 ou mais novo.

```bash
node motor/servidor.mjs          # ou: npm start
```

Abra `http://127.0.0.1:8792/`. Na primeira vez:

1. **Configurações:** confira competências, cidade base e cidades de prospecção, e preencha o preço das suas ofertas (sem preço, o sistema não estima valor).
2. **Dashboard → Descobrir novas oportunidades:** coleta os sinais agora e cria um pedido para os agentes.
3. No **Claude Code**, aberto nesta pasta, rode `/processar-pedidos` (ou um comando direto, como `/descobrir`).
4. **Prospecção:** escolha cidade e segmento. O motor acha as empresas, visita os sites e pré-qualifica. Os leads aparecem em **Leads Qualificados** com rascunho de abordagem. **Nada é enviado automaticamente.**

## Comandos

| Onde | Comando | O que faz |
|---|---|---|
| Terminal | `node motor/cli.mjs ajuda` | Lista todos os comandos do motor |
| Terminal | `node motor/cli.mjs radar` | Coleta dores e pedidos de ferramenta |
| Terminal | `node motor/cli.mjs prospectar --cidade "Campinas, SP" --segmento "Dentistas"` | Encontra e audita empresas |
| Terminal | `node motor/cli.mjs validar "ideia" --en "termo" --pt "termo"` | Sinais públicos de demanda |
| Terminal | `node motor/cli.mjs rotina` | Roda o que estiver vencido na agenda (para o Agendador do Windows) |
| Terminal | `npm test` | Testes do motor |
| Claude Code | `/descobrir`, `/gerar-negocios`, `/pesquisar-nicho`, `/validar`, `/internacional`, `/receita-rapida`, `/prospectar`, `/vender-sites`, `/vender-automacoes`, `/vender-agentes`, `/abordagem`, `/processar-pedidos` | Fluxos com os agentes |

## Onde ficam os dados

- Tudo em `dados/inteligencia/` (JSON) e `dados/inteligencia/relatorios/` (relatório diário em Markdown). **Fora do git**: o repositório é público.
- Configurações → Exportar tudo gera um JSON de backup.
- As ideias e projetos do Laboratório antigo (que ficavam no `localStorage`) são copiados para o servidor na primeira abertura de Projetos; a cópia no navegador não é apagada.
- Opcional: o motor conversa com o cofre **AI Brain** (memória de longo prazo do Luis, fora do repositório) para ler contexto e guardar oportunidades validadas e leads. Sem o cofre, tudo funciona igual.

## O que o sistema não faz

- Não envia mensagens, e-mails nem formulários. Abordagens são rascunhos.
- Não contorna bloqueios (login, Cloudflare, CAPTCHA) nem raspa sites em massa. Fontes que exigem isso ficam com os agentes, via busca web, ou não são usadas.
- Não inventa números, clientes, preços ou evidências. Sem link, não é evidência; a nota de demanda é cortada automaticamente.

## Regras

Ver [`CLAUDE.md`](CLAUDE.md). Projeto arquivado `projetos/sinete/` fica como referência de método de prospecção.
