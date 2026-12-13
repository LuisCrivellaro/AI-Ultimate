---
description: Encontrar e qualificar potenciais clientes (empresas com problemas identificáveis)
argument-hint: "<segmento> em <Cidade, UF> | para <id de oportunidade O-...>"
---
Prospecte: $ARGUMENTS

Siga `docs/AGENTES.md`.
- Serviço local (segmento + cidade): `node motor/cli.mjs prospectar --cidade "<Cidade, UF>" --segmento "<segmento>"`; depois agente **lead-hunter** para completar o que o OpenStreetMap não tem, e **lead-qualifier** para revisar os 15 melhores.
- Oportunidade (`O-...`): **lead-hunter** procura compradores do perfil de cliente ideal dela; grave os leads com `oportunidade_id`.
Termine com **sales-strategist** escrevendo rascunhos de abordagem para os 5 melhores. Nunca envie nada.
