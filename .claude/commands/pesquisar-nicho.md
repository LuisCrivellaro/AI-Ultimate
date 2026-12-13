---
description: Pesquisar um nicho a fundo (dores, concorrentes, tendências, clientes possíveis)
argument-hint: "<nicho>"
---
Pesquise o nicho: $ARGUMENTS

Siga `docs/AGENTES.md`.
1. `node motor/cli.mjs validar "$ARGUMENTS" --completo` e `node motor/cli.mjs concorrentes "$ARGUMENTS" --completo`.
2. Agentes **pain-finder** (dores do nicho), **competitor-analyst** (quem já vende e onde falha) e **trend-hunter** (está crescendo? existe modelo lá fora?).
3. Se o nicho tem negócios locais (ver `node motor/cli.mjs segmentos`), rode uma prospecção de amostra numa cidade de `config.perfil.cidades_prospeccao` (ou pergunte a cidade).
4. Grave 1 a 3 oportunidades e responda com um resumo do nicho: tamanho do problema (com fonte), quem paga, concorrência, melhor porta de entrada.
