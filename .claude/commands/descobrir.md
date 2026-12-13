---
description: Descobrir novas oportunidades de negócio (radar + pesquisa web + geração com os 25 itens)
argument-hint: "[foco opcional: setor, público ou tipo de negócio]"
---
Descubra oportunidades que o Luis ainda não conhece. Foco opcional: $ARGUMENTS

Siga `docs/AGENTES.md`. Em sequência:
1. `node motor/cli.mjs estado`; se o radar tem mais de 24 h, `node motor/cli.mjs radar`.
2. Use o agente **pain-finder** para levantar as 5 a 10 dores mais bem evidenciadas (dados coletados + busca web).
3. Use o agente **business-generator** para transformar as 3 a 5 melhores em oportunidades completas (25 itens) e gravá-las.
4. Use **competitor-analyst** e **feasibility-analyst** nas 2 melhores e atualize-as.
5. Responda com a tabela: nome, nota, confiança, primeira venda estimada, próximo passo. Links das evidências principais.
