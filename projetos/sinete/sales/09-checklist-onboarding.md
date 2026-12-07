# Checklist de onboarding do cliente

> Vai do **"de acordo"** até a **ativação geral**. Copie para `clientes/[escritorio]/onboarding.md` e marque item a item. O prazo de referência é de 10 dias úteis. Para o piloto, use só os itens marcados com **(P)**.

## Dia 0 · Fechamento

- [ ] **(P)** Aceite por escrito do escritório (e-mail ou mensagem com "de acordo") arquivado.
- [ ] **(P)** Cobrança emitida (piloto ou 1ª parcela da implantação) e nota fiscal de serviço emitida.
- [ ] Contrato enviado para assinatura (minuta revisada por advogado; ver [`03-contrato-modelo.md`](03-contrato-modelo.md)).
- [ ] **(P)** CRM atualizado: status "Cliente (piloto)" ou "Cliente", valores e data de início.
- [ ] **(P)** Pasta do cliente criada (sem dados pessoais em repositório público).
- [ ] **(P)** Mensagem de boas-vindas enviada com a data do diagnóstico e a lista do que o escritório precisa separar (abaixo).

**Mensagem de boas-vindas:**

```
[Nome], bem-vindos! Diagnóstico marcado para [data] às [hora] (1 hora).
Para aproveitarmos bem, separe se possível:
1. Lista dos 50 clientes do piloto (nome da empresa, nome do contato e WhatsApp), em planilha;
2. Os documentos que cada tipo de cliente envia por mês;
3. As 15 perguntas que mais chegam no WhatsApp e como vocês respondem;
4. Quem é o administrador da conta da empresa no Facebook/Meta (se houver).
```

## Dias 1 a 2 · Diagnóstico e acessos

- [ ] **(P)** Diagnóstico de 1 h realizado com [`05-roteiro-de-diagnostico.md`](05-roteiro-de-diagnostico.md).
- [ ] **(P)** Meta do piloto escrita e confirmada pelo sócio por escrito.
- [ ] **(P)** Lista de clientes do piloto recebida. **Confirmar que o escritório tem base legal para contatá-los** (são clientes ativos com relação contratual) e que o WhatsApp é canal já usado com eles.
- [ ] **(P)** Escritório adiciona a Sinete como parceira no Gerenciador de Negócios da Meta (acesso de parceiro, não senha).
- [ ] **(P)** Iniciada a verificação da empresa na Meta, se ainda não houver (documentos do CNPJ, site, domínio).
- [ ] **(P)** Decidido o número: número novo dedicado ou migração do número atual. Riscos de migração explicados.
- [ ] **(P)** Nome de exibição definido (ex.: "[Escritório] · Atendimento").

## Dias 2 a 5 · Conteúdo

- [ ] **(P)** Régua de cobrança redigida (dias e textos) e enviada para aprovação.
- [ ] **(P)** Modelos de mensagem (templates "utility") cadastrados na Meta e aprovados.
- [ ] Base de respostas do Atendente redigida (15 a 20 perguntas) e enviada para aprovação.
- [ ] Lista do que o assistente **não** responde, com encaminhamento por setor.
- [ ] Responsáveis por setor e canal de encaminhamento definidos.
- [ ] **(P)** Aprovação escrita do escritório para todos os textos (guardar o e-mail ou print).

## Dias 5 a 8 · Configuração e testes

- [ ] **(P)** Credenciais guardadas em gerenciador de segredos/variáveis de ambiente, **nunca** no código ou em planilha.
- [ ] **(P)** Fluxos configurados no ambiente de produção do cliente (isolado de outros clientes).
- [ ] **(P)** Teste ponta a ponta com 2 a 3 números da equipe do escritório: lembrete, envio de documento, documento errado, pergunta fora da base, pedido para falar com pessoa, mensagem fora do horário.
- [ ] **(P)** Teste de "parar tudo": desligar os envios automáticos em menos de 5 minutos.
- [ ] **(P)** Monitoramento e alerta de falha configurados (você recebe aviso se o envio falhar).
- [ ] Painel de pendências entregue ao coordenador, com acesso individual.

## Dias 8 a 10 · Ativação

- [ ] **(P)** Ativação controlada com um grupo pequeno (10 a 15 clientes) por 1 a 2 dias.
- [ ] **(P)** Revisão de todas as conversas desse grupo com o coordenador. Ajustes feitos.
- [ ] **(P)** Ativação para todos os clientes contratados.
- [ ] Treinamento de 1 h com a equipe: como ler o painel, como assumir uma conversa, como pedir mudança na base.
- [ ] **(P)** Escritório avisa os clientes do novo canal (mensagem sugerida pela Sinete, enviada pelo escritório).
- [ ] 2ª parcela da implantação cobrada (plano) / mensalidade programada.

## Primeiros 30 dias

- [ ] **(P)** Revisão de amostra de conversas a cada 15 dias com o coordenador.
- [ ] **(P)** Relatório de resultados ao fim do período ([`11-relatorio-de-resultados.md`](11-relatorio-de-resultados.md)).
- [ ] **(P)** Reunião de resultado (piloto): bateu a meta? Proposta do plano com abatimento do piloto.
- [ ] Pedido de indicação, se o cliente estiver satisfeito: "Conhece outro escritório com o mesmo problema?"
- [ ] Condição Fundador: combinar data para o rascunho do case (só com números medidos e aprovação do cliente).
