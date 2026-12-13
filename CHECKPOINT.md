# Checkpoint

**Atualizado:** 12/12/2026

## Estado

- **O AI-Ultimate agora é o sistema pessoal de inteligência comercial do Luis** (L-005): descoberta de oportunidades, geração e validação de negócios, tendências, concorrentes e prospecção. Continua de uso pessoal.
- **Motor** (`motor/`, Node sem dependências): servidor + API em `127.0.0.1:8792`, linha de comando, 10 fontes automáticas testadas, auditoria de sites, pontuação com travas por evidência, alertas, agenda e relatório diário. Arquitetura em `docs/ARQUITETURA.md` (L-006).
- **10 agentes** em `.claude/agents/` e **12 comandos** em `.claude/commands/` (`/descobrir`, `/prospectar`, `/processar-pedidos`...). Protocolo em `docs/AGENTES.md`.
- **Painel** (`app/`) com os 13 módulos. O Laboratório antigo virou "Projetos em Execução"; as ideias e projetos do `localStorage` são copiados para o servidor na primeira abertura (sem apagar a cópia do navegador).
- Fontes que não dá para automatizar sem conta, pagamento ou violar termos (Reddit, Google Trends, Maps, Reclame Aqui, LinkedIn, G2...) ficam com os agentes via busca web (L-007, `docs/FONTES.md`).

## Testado em 12/12/2026 (com uma pasta de dados de teste, não a real)

- `npm test`: 18 testes do motor passando (pontuação e tetos, 25 itens, deduplicação, pedidos, agenda, detecção de dor, robots.txt, lead FATO × HIPÓTESE, auditoria contra servidor local).
- Coletas reais: radar (557 sinais), internacionais (130), tendências (8 termos, 21 séries), prospecção de dentistas em Campinas (24 no mapa, 12 analisadas), validação e concorrentes, CNPJ, auditoria de site.
- Painel no navegador: todos os módulos abrem sem erro no console; abrir oportunidade e lead, reauditar site, validação rápida, pedido aos agentes, salvar configurações, projetos, celular.

## Não testado

- Os agentes rodando de ponta a ponta no Claude Code (`/descobrir`, `/prospectar`...). Precisa de uma sessão do Claude Code nesta pasta.
- A pasta de dados real (`dados/inteligencia/`) ainda não existe: nasce na primeira coleta.
- Agendador do Windows (`scripts/agendar-rotina.ps1`): escrito, não executado.

## Git

- Nada commitado. Tudo o que está acima está só no disco. O push é feito pelo Luis (GitHub Desktop).
- Antes do commit: `git status` não pode mostrar nada de `dados/`.

## Próximos passos

1. Configurações: cidade base, cidades de prospecção e **preço de cada oferta**.
2. Rodar `/descobrir` no Claude Code e revisar as primeiras oportunidades.
3. Prospectar um segmento na cidade base e revisar os 5 melhores leads.
4. Decidir se agenda a rotina diária (`scripts/agendar-rotina.ps1`).
5. Opcional, com autorização: app "script" no Reddit e token do GitHub (ambos gratuitos, exigem conta).
