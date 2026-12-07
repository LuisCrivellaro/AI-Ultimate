# 09 · Manual de entrega

Como implantar, ligar, acompanhar e reportar. Checklists em [`sales/10-checklist-de-entrega.md`](../sales/10-checklist-de-entrega.md) (antes de ligar) e [`sales/11-relatorio-de-resultados.md`](../sales/11-relatorio-de-resultados.md) (mensal).

> **Estado atual:** o backend de produção ainda não foi construído. Este manual define o padrão de entrega que ele deve cumprir. Desenho técnico em [04-fluxos-das-automacoes.md](04-fluxos-das-automacoes.md) e [03-arquitetura-stack-custos.md](03-arquitetura-stack-custos.md).

## Princípios

1. **Canal oficial, do cliente.** WhatsApp Cloud API no número do escritório; conta Meta do escritório. Nunca bibliotecas não oficiais (D-005).
2. **IA com rédea curta.** Responde só o que a base aprovada cobre. Técnico ou fora da base → humano, com resumo.
3. **Tudo auditável.** Cada resposta registra intenção, fonte, confiança e ação.
4. **Segredos fora do código.** Tokens da Meta, chave de IA e banco só em variáveis de ambiente do servidor.
5. **Dados mínimos e retenção combinada** (anexo LGPD do contrato).

## Antes de ligar (portão de qualidade)

Só ligue para clientes do escritório com o [`checklist de entrega`](../sales/10-checklist-de-entrega.md) completo e assinado. Pontos que não podem faltar:

- Modelos de mensagem aprovados pela Meta, com o nome do escritório.
- Base de conhecimento aprovada **por escrito** pelo escritório.
- Teste de ponta a ponta com números da equipe interna: lembrete, recebimento de cada tipo de arquivo, pergunta coberta, pergunta técnica (tem que ir para humano), pedido de humano.
- Encaminhamentos chegando à pessoa certa.
- Opção de sair: o cliente do escritório pode pedir para não receber lembretes.
- Plano de contingência: quem atende se o assistente cair (a equipe do escritório, pelo mesmo número).

## Operação mensal

| Quando | O quê |
|---|---|
| Diário (5 min) | Fila de revisão humana e erros de entrega |
| Semanal (30 min) | Perguntas que caíram fora da base → propor novos textos ao escritório |
| Antes da régua do mês | Conferir lista de documentos e calendário de vencimentos |
| Fim do mês | Relatório de resultados e conferência da franquia de uso |

## Suporte (como na oferta, §4.5)

- Horário comercial; resposta em até 4 h úteis.
- Incidente crítico (assistente fora do ar): até 1 h útil.
- Atualizações da base: até 4/mês no Essencial; no Profissional, dentro do razoável.

## Relatório mensal

Usar [`sales/11-relatorio-de-resultados.md`](../sales/11-relatorio-de-resultados.md). Só números medidos, comparados com a linha de base do diagnóstico:

- Coleta: % de empresas completas até o dia combinado; documentos recebidos; lembretes; itens em revisão.
- Atendente: conversas; % resolvidas sem humano; encaminhamentos por motivo.
- Triagem (Profissional): volume por setor; tempo de primeira resposta.
- Uso da franquia (lembretes e IA) e excedente, se houver, a custo + 10% ([`sales/12-modelo-de-cobranca.md`](../sales/12-modelo-de-cobranca.md)).

## Fim do piloto (dia 30)

1. Relatório do piloto contra a meta combinada.
2. Reunião de 30 min: resultado, o que ajustar, proposta do plano (piloto 100% abatido da implantação se contratar em até 15 dias).
3. Se o cliente aceitar a Condição Fundador: pedir autorização por escrito para publicar o case com os números medidos e, se ele quiser, um depoimento real.
4. Atualizar o CRM: plano, valores, mensalidade.

## Encerramento de contrato

Exportar e entregar os dados ao escritório, excluir o que a Sinete guarda dentro do prazo do contrato, revogar acessos (Meta, armazenamento), registrar a data de exclusão.
