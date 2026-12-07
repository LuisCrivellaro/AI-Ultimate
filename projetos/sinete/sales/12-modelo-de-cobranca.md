# Modelo de cobrança e mensalidade

> Como a Sinete cobra, emite nota, controla excedente e lida com atraso.
> Os itens de tributação são **hipóteses a confirmar com um contador**. Esse contador pode até ser um dos escritórios prospectados, o que é uma boa conversa de abertura.

## 1. Pré-requisitos (antes do primeiro recebimento)

| Item | Situação | O que fazer |
|---|---|---|
| CNPJ | **Pendente** | Abrir empresa antes de assinar o primeiro contrato. Verificar com contador se a atividade (desenvolvimento/licenciamento de programas, suporte técnico, consultoria em TI) pode ser MEI. **[HIPÓTESE]** em geral não pode, e o caminho é ME no Simples Nacional. |
| Regime tributário | **Pendente** | Simular Simples Nacional (Anexo III ou V, conforme fator R) com contador. O modelo financeiro usa 15,5% de impostos como premissa ([`finance/modelo.py`](../finance/modelo.py)). |
| Conta PJ | Pendente | Conta digital PJ sem mensalidade. Escolher pela tarifa de boleto e Pix. |
| Emissão de NFS-e | Pendente | Emissor nacional (gov.br/nfse) ou o da prefeitura, conforme o município. |
| Cobrança | Pendente | Boleto e Pix pelo próprio banco PJ, se a tarifa for baixa. Alternativas: Asaas, Mercado Pago, Iugu; comparar tarifas antes. **Não contratar nada pago sem sua autorização.** |

*Para o piloto do primeiro cliente, se o CNPJ ainda não existir: combine com o escritório que a nota sai assim que a empresa estiver aberta, ou adie o início em poucos dias. Não receba sem documento fiscal.*

## 2. O que é cobrado e quando

| Cobrança | Valor | Quando | Como |
|---|---|---|---|
| Piloto Fundador | R$ 1.900 | Na assinatura do aceite | Pix ou boleto à vista |
| Implantação · 1ª metade | 50% do saldo | Na assinatura do contrato | Boleto/Pix |
| Implantação · 2ª metade | 50% do saldo | Na ativação geral | Boleto/Pix |
| Mensalidade | R$ 1.190 / 2.190 / sob medida | Todo dia 10, a partir do mês seguinte à ativação | Boleto/Pix recorrente |
| Excedente de uso | Custo + 10% | Na fatura do mês seguinte | Junto com a mensalidade |
| Horas extras de ajuste | R$ [150]/h, sob aprovação prévia | Na fatura do mês seguinte | Junto com a mensalidade |

**Primeiro mês proporcional:** se a ativação acontecer no meio do mês, cobre proporcional aos dias (mensalidade ÷ 30 × dias), junto com a primeira mensalidade cheia.

## 3. Franquia e excedente

**Franquia inclusa por mês:**

- Lembretes: **3 mensagens de modelo por empresa cliente ativa**. Ex.: 200 clientes → 600 lembretes.
- IA: consumo correspondente ao volume do plano. A premissa do [`finance/modelo.py`](../finance/modelo.py) é de 5 conversas por empresa cliente por mês, ou seja, até **1.500 conversas/mês** no Essencial (300 clientes) e até **5.000** no Profissional (1.000 clientes). É premissa, não medição: revise após os 2 primeiros meses de operação real.

**Cálculo do excedente:**

```
excedente_lembretes = max(0, lembretes_enviados − 3 × clientes_ativos)
valor_lembretes     = excedente_lembretes × preço_meta_utility_do_mês × câmbio × 1,10

excedente_ia        = max(0, custo_ia_do_mês − custo_ia_incluso)
valor_ia            = excedente_ia × 1,10
```

- Use o **preço efetivo da fatura da Meta e do provedor de IA**, não tabela estimada.
- Mostre o cálculo no relatório mensal (seção 7 do [`11-relatorio-de-resultados.md`](11-relatorio-de-resultados.md)).
- Se o excedente passar de **20% da mensalidade** por 2 meses seguidos, proponha a mudança de plano em vez de continuar cobrando excedente.

## 4. Mensagem de cobrança (você envia, não o assistente)

**Envio da fatura (dia 1 a 3):**

```
Olá, [Nome]! Segue a fatura de [mês] da Sinete: R$ [valor], vencimento [dd/mm].
[link do boleto/Pix] · Nota fiscal: [link]
O relatório do mês vai junto/segue até o dia [5º dia útil]. Qualquer dúvida, estou à disposição.
```

**Lembrete (D+3 após vencimento):**

```
Olá, [Nome]! Não identifiquei o pagamento da fatura de [mês] (R$ [valor], venc. [dd/mm]). Pode ter sido só um descompasso do banco; se já pagou, me desconsidere. Segue o link atualizado: [link]
```

**Aviso formal (D+15):**

```
[Nome], a fatura de [mês] segue em aberto. Conforme a cláusula 5.6 do contrato, os envios automáticos podem ser suspensos a partir de [data, D+20] até a regularização; os dados ficam preservados. Posso ajudar com alguma condição?
```

## 5. Reajuste e mudanças de custo

- Reajuste anual pelo IPCA, na data de aniversário do contrato. Avisar com 30 dias de antecedência.
- Condição Fundador: sem reajuste nos primeiros 12 meses.
- Se a Meta ou o provedor de IA mudarem preços no meio do ano, a franquia absorve. O excedente acompanha o custo real automaticamente.

## 6. Controle (mensal, 30 minutos)

| Dia | Tarefa |
|---|---|
| 1 | Baixar faturas da Meta e do provedor de IA; apurar consumo por cliente |
| 1 a 3 | Emitir NFS-e e faturas; enviar com o relatório |
| 10 | Vencimento |
| 13 | Conferir recebimentos; lembrete para quem não pagou |
| 25 | Revisar o mês no CRM: MRR, custos, margem por cliente |

Registre tudo na aba de métricas do CRM (receita de implantação, MRR, custos, margem).
