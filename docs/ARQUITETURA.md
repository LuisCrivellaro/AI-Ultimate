# Arquitetura

## Visão geral

| Camada | Onde | Faz | Não faz |
|---|---|---|---|
| Motor | `motor/` | Coleta em fontes públicas, deduplica, detecta dor, pontua, audita sites, gera alertas e relatórios, roda a agenda | Raciocinar sobre o mercado, escrever negócios |
| Armazém | `dados/inteligencia/*.json` | Guarda tudo (fora do git) | — |
| Agentes | `.claude/agents/`, `.claude/commands/` | Transformam sinais em negócios (25 itens), validam, analisam concorrentes, qualificam leads, escrevem abordagens | Enviar mensagens, gastar, publicar |
| Painel | `app/` | Mostra, filtra, dispara coletas e cria pedidos aos agentes | Chamar IA sozinho |

Tudo roda no computador do Luis. O servidor só escuta em `127.0.0.1`.

## Motor

```
motor/
  servidor.mjs        painel + API HTTP; agenda a cada 30 min (desligue com AIU_SEM_AGENDA=1)
  cli.mjs             mesma lógica pela linha de comando (usada pelos agentes e pelo Agendador do Windows)
  agentes.mjs         lê .claude/agents e .claude/commands para o painel
  nucleo/
    armazem.mjs       coleções JSON, escrita atômica, upsert por chave, limites de tamanho
    http.mjs          fetch com limite por host, novas tentativas em 429/5xx, robots.txt
    texto.mjs         limpeza de HTML, detecção de dor (PT/EN), temas recorrentes
    pontuacao.mjs     critérios 0–100, tetos por evidência
    esquemas.mjs      os 25 itens de uma oportunidade, campos de lead, normalização e validação
    config.mjs        configuração padrão + dados/inteligencia/config.json
    cerebro.mjs       ponte opcional com o cofre AI Brain
  fontes/             comunidades (HN, Stack Exchange, GitHub), mercado (App Store, Product Hunt,
                      Wikipedia, Google Notícias), locais (OpenStreetMap, BrasilAPI), catálogo
  modulos/
    inteligencia.mjs  radar, internacionais, tendências, validação rápida, concorrentes, temas
    prospeccao.mjs    empresas → auditoria → lead pré-qualificado + rascunho de abordagem
    auditoria-site.mjs  uma visita à página inicial, respeitando robots.txt
    registro.mjs      registro de pesquisas, gravação de sinais, alertas, estado geral
    rotina.mjs        agenda, oportunidades, pedidos, relatório diário
  testes/             node --test (sem internet)
```

### Coleções

| Coleção | Conteúdo | Chave de deduplicação |
|---|---|---|
| `sinais` | dores, pedidos de ferramenta, avaliações ruins, lançamentos, notícias | hash da URL |
| `oportunidades` | negócios com os 25 itens e a pontuação | `op:<nome>:<hash do problema>` |
| `leads` | empresas com problema observável | `lead:<empresa>:<cidade>` ou id do OpenStreetMap |
| `tendencias` | séries mensais por termo e fonte | termo + fonte + data |
| `pesquisas` | cada coleta: parâmetros, fontes ok/erro, tempo, resumo, resultado | id |
| `alertas` | dor forte, lead quente, oportunidade 70+, tendência subindo | id do item de origem |
| `pedidos` | trabalho para os agentes criado pelo painel | id |
| `agenda` | última execução de cada tarefa | — |
| `laboratorio` | caixa de ideias e projetos (função complementar) | — |
| `config` | perfil, fontes, consultas, ofertas e preços, agenda, alertas | — |

Uma coleta nunca apaga o trabalho feito: o upsert mescla e preserva status, notas e histórico. Arquivo corrompido é copiado para o lado (`.corrompido-<data>`) e o motor para com erro em vez de sobrescrever.

### Pontuação

Oportunidade (0–100): demanda comprovada 20 · monetização 15 · velocidade da primeira venda 15 · facilidade de desenvolvimento 10 · facilidade de aquisição 10 · baixo investimento 10 · diferenciação 10 · escalabilidade 5 · automação 5.

Travas do motor (em `nucleo/pontuacao.mjs`):

- Demanda: sem evidência com link, no máximo 4; com 1, no máximo 10; com menos de 4 evidências ou menos de 2 sites diferentes, no máximo 15.
- Nota sem justificativa (menos de 15 caracteres) conta 0.
- Confiança geral cai para "baixa" se a demanda não tiver prova.
- Estimativa de preço, receita ou investimento só vira FATO com link de fonte.

Lead (0–100): problema evidenciado 25 · encaixe com as ofertas 20 · canal público 15 · capacidade de pagar 15 · urgência 15 · confiabilidade dos dados 10. Sem evidência observada (FATO), problema vai a no máximo 8 e encaixe a no máximo 10.

### API (resumo)

`GET /api/estado`, `/api/meta`, `/api/sinais`, `/api/temas`, `/api/oportunidades`, `/api/leads`, `/api/tendencias`, `/api/pesquisas[/id]`, `/api/alertas`, `/api/pedidos`, `/api/config`, `/api/relatorios[/nome]`, `/api/laboratorio`, `/api/exportar`, `/api/agentes`, `/api/cerebro`, `/api/tarefas/:id`.

Ações demoradas (`POST /api/acoes/{radar,internacional,tendencias,prospectar,validar,concorrentes,rotina}`) rodam em segundo plano e devolvem um id de tarefa; o painel acompanha o progresso. Proteções: só `127.0.0.1`, conferência do cabeçalho Host, e escrita só com mesma origem e corpo JSON (bloqueia sites de terceiros chamando a API pelo navegador).

## Agentes

Os 10 agentes compartilham o armazém pelo `motor/cli.mjs` (ver [`AGENTES.md`](AGENTES.md)). Antes de criar algo, cada um consulta o que já existe (`listar`, `mostrar`) para não duplicar. Gravam por `salvar`, que valida, normaliza, recalcula a nota e liga os sinais usados.

| Agente | Papel |
|---|---|
| Opportunity Hunter | Coordena a descoberta e cruza sinais de várias fontes |
| Pain Finder | Acha dores reais com evidência |
| Business Generator | Escreve o negócio completo (25 itens) |
| Market Validator | Testa demanda e desenha a pré-venda |
| Competitor Analyst | Concorrentes, preços, pontos fracos |
| Lead Hunter | Encontra empresas com problema observável |
| Lead Qualifier | Confere fatos e qualifica |
| Sales Strategist | Oferta, preço, abordagem (rascunho) |
| Feasibility Analyst | Custo, complexidade, prazo para o Luis executar |
| Trend Hunter | O que cresce e o que adaptar ao Brasil |

## AI Brain (opcional)

Se o cofre existir (`AI_BRAIN_DIR`, padrão `C:/Users/Pichau/AI Brain`), o motor lê contexto de negócios e grava, sob demanda, oportunidades e leads como notas (só dados públicos de estabelecimento). Notas do cofre nunca entram no repositório.
