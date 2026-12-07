# Checkpoint de continuidade

> **Projeto arquivado · não está à venda.** Em 07/12/2026 o Luis decidiu que o AI-Ultimate é um sistema de uso pessoal, para ter ideias e começar projetos, e não uma agência. Este material (plano de agência, site, preços, kit de venda, prospects e CRM) fica guardado aqui só como referência e como exemplo de projeto na biblioteca. Nada daqui deve ser publicado, enviado ou usado para vender. Para voltar a usar, é preciso decisão explícita do Luis.

**Atualizado:** 07/12/2026 · **Fase atual:** 10 de 10 concluída. Próximo passo: executar o [plano de 7 dias](strategy/plano-7-dias.md).

## Concluído

- [x] **Fase 1:** ambiente e pesquisa de mercado → `research/01-relatorio-de-mercado.md`
- [x] **Fase 2:** nicho (escritórios contábeis de médio porte) e oferta → `strategy/oferta-comercial.md`
- [x] **Fase 3:** opções de nome → `branding/01-opcoes-de-nome.md`. **Nome definitivo: Sinete** (D-004)
- [x] **Fase 4:** identidade visual → `branding/guia-de-marca.md`, `branding/assets/`
- [x] **Fase 5:** site Astro estático, 13 páginas, formulário com Cloudflare Pages Function + Resend → `website/`
- [x] **Fase 6:** 3 demos interativas com `?escritorio=` e selo "dados fictícios" → `website/src/pages/demonstracoes/`
- [x] **Fase 7:** kit comercial (18 materiais + régua de cobrança) → `sales/`
- [x] **Fase 8:** prospecção e CRM
  - `prospecting/README.md` (método, fontes, critérios A/B/C, LGPD)
  - `prospecting/dados/prospects.csv`: 23 prospects (10 A, 6 B, 7 C), pesquisa de 06/12/2026 · **fora do git**
  - `prospecting/dados/excluidos.md`: 4 descartados com motivo · **fora do git**
  - `crm/index.html` (CRM em arquivo único) e `crm/gerar-seed.py` (CSV → `crm/dados/seed.js`, **fora do git**)
- [x] **Fase 9:** `strategy/plano-7-dias.md` (dom 06/12 a sáb 12/12/2026), com rotina de horários livres e de fim de semana
- [x] **Fase 10:** `documentation/` com índice, 5 documentos técnicos e 4 manuais operacionais
- [x] Modelo financeiro → `finance/`
- [x] Registro de decisões D-001 a D-009 → `documentation/decisoes.md`

## Verificação (06/12/2026)

- `cd website && npm test`: 4 testes passando.
- `npx astro build`: 13 páginas.
- CRM testado no navegador: carga da seed, registro de contato, mudança de etapa, métricas, exportação e reimportação CSV sem perda, layout no celular sem rolagem horizontal.

## Git

- Tudo está no `main`: fases 1 a 7 ("Commit 1"), fases 8 a 10 (PR [#1](https://github.com/LuisCrivellaro/AI-Ultimate/pull/1)) e `CLAUDE.md` + este checkpoint (PR [#2](https://github.com/LuisCrivellaro/AI-Ultimate/pull/2)), mergeados em 07/12/2026. Trabalhe a partir do `main`.
- Este computador não tem login no GitHub (sem `gh`, `git push` pede usuário). Push e PR são feitos pelo Luis, pelo GitHub Desktop.
- Antes de qualquer commit, `git status` não pode listar nada de `prospecting/dados/` ou `crm/dados/` (o repositório é público).

## Para quem retomar (pessoa ou IA)

1. Ler as regras em [`CLAUDE.md`](CLAUDE.md), este arquivo, [`documentation/decisoes.md`](documentation/decisoes.md) e o [plano de 7 dias](strategy/plano-7-dias.md).
2. **Dados privados não estão no git.** A lista de prospects (`prospecting/dados/prospects.csv`, 23 linhas), os excluídos e a seed do CRM (`crm/dados/seed.js`) existem só no computador do Luis. Num clone novo, essas pastas vêm vazias: peça os arquivos ao Luis ou refaça a pesquisa pelo método de [`prospecting/README.md`](prospecting/README.md).
3. **O estado das vendas está no CRM**, no `localStorage` do navegador do Luis, não no repositório. Para saber quem já foi abordado, peça um Backup JSON exportado pelo CRM.
4. Verificar o ambiente: `cd website && npm install && npm test && npx astro build` (4 testes, 13 páginas).

## Pendências que dependem do Luis

| # | Pendência | Bloqueia |
|---|---|---|
| 1 | Informar a cidade | Priorização local da lista |
| 2 | Escolher e-mail e perfil de LinkedIn para abordar | Início das abordagens |
| 3 | Autorizar a publicação no `*.pages.dev` | Links personalizados de demo |
| 4 | Abrir CNPJ com contador (provável ME no Simples, não MEI: **HIPÓTESE**) | Nota fiscal do 1º cliente |
| 5 | Registrar `sinete.ia.br` ou `.tec.br` | E-mail profissional, formulário com Resend |
| 6 | Busca da marca no INPI (classes 35, 42 e 9) | Material impresso |
| 7 | Revisão jurídica do contrato | Assinatura do 1º contrato |
| 8 | Conta Meta Business e WhatsApp oficial | Produção |

## Próximos passos técnicos (depois do 1º "sim")

1. Construir o backend de produção do módulo Coleta (Cloud API + régua + classificação + painel), conforme `documentation/04-fluxos-das-automacoes.md`.
2. Medir o custo real de WhatsApp e IA no piloto e atualizar `finance/modelo.py`.

## Próximo comando para continuar

> "Minha cidade é **Y**, vou abordar pelo e-mail **[escolha]**, autorizo publicar no pages.dev. Siga o dia 1 do plano de 7 dias."
