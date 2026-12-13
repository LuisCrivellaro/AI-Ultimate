---
description: Executar os pedidos pendentes criados pela interface do AI-Ultimate
---
Execute os pedidos pendentes.

1. `node motor/cli.mjs listar pedidos --status pendente`.
2. Para cada um, rode o fluxo do comando correspondente ao `tipo` (descobrir, gerar-negocios, pesquisar-nicho, validar, internacional, receita-rapida, prospectar, vender-automacoes, vender-sites, vender-agentes, abordagem), usando `parametros` e `descricao` como entrada.
3. Ao terminar cada um: `node motor/cli.mjs concluir <id> "resumo com ids gravados"`.
Siga `docs/AGENTES.md`. Se um pedido for ambíguo, faça o mais útil e explique a escolha no resultado.
