# Modelo de orçamento

> Use o orçamento quando o sócio pedir **"só os valores"** antes da proposta completa, ou anexe-o à proposta. Ele cabe em uma tela de celular.
> Preços de referência: [`strategy/oferta-comercial.md`](../strategy/oferta-comercial.md). Se mudar preço, mude lá primeiro e registre em [`documentation/decisoes.md`](../documentation/decisoes.md).

---

## Modelo para copiar

```
SINETE · Orçamento nº [AAAA-NNN] · [dd/mm/aaaa] · válido por 15 dias
Para: [Nome do escritório] · [cidade/UF] · aos cuidados de [nome]

PILOTO FUNDADOR · 30 dias · Coleta de Documentos · até 50 clientes
  Valor único ........................................ R$ 1.900,00
  (100% abatido da implantação se contratar em até 15 dias após o piloto)

PLANO [ESSENCIAL | PROFISSIONAL]
  Implantação (tabela) ............................... R$ [4.900 | 8.900],00
  Condição Fundador (−40%) ........................... −R$ [1.960 | 3.560],00
  Abatimento do piloto ............................... −R$ 1.900,00
  Saldo de implantação ............................... R$ [1.040 | 3.440],00
     50% na assinatura ............................... R$ [520 | 1.720],00
     50% na ativação geral ........................... R$ [520 | 1.720],00

  Mensalidade (a partir da ativação) ................. R$ [1.190 | 2.190],00
     Travada por 12 meses (Condição Fundador)

Franquia inclusa: até 3 lembretes por empresa cliente por mês + consumo de IA do plano.
Excedente: custo + 10%, demonstrado no relatório mensal.
Prazo mínimo: 6 meses. Pagamento por boleto ou Pix, com nota fiscal de serviço.
Não incluso: orientação tributária/contábil/jurídica, geração de guias, integração com sistema contábil.
```

## Tabela de cenários prontos

Valores em R$. "Com piloto" significa que o escritório fez o piloto de R$ 1.900 e contratou dentro do prazo.

| Cenário | Implantação | Desconto Fundador | Abatimento piloto | Saldo | Parcelas (50/50) | Mensal |
|---|---:|---:|---:|---:|---|---:|
| Essencial, tabela, sem piloto | 4.900 | 0 | 0 | 4.900 | 2.450 + 2.450 | 1.190 |
| Essencial, tabela, com piloto | 4.900 | 0 | 1.900 | 3.000 | 1.500 + 1.500 | 1.190 |
| Essencial, Fundador, com piloto | 4.900 | 1.960 | 1.900 | 1.040 | 520 + 520 | 1.190 |
| Profissional, tabela, sem piloto | 8.900 | 0 | 0 | 8.900 | 4.450 + 4.450 | 2.190 |
| Profissional, tabela, com piloto | 8.900 | 0 | 1.900 | 7.000 | 3.500 + 3.500 | 2.190 |
| Profissional, Fundador, com piloto | 8.900 | 3.560 | 1.900 | 3.440 | 1.720 + 1.720 | 2.190 |

**Receita do 1º ano por cliente** (piloto + saldo de implantação + 12 mensalidades):

| Cenário | Total 12 meses |
|---|---:|
| Essencial, Fundador, com piloto | 1.900 + 1.040 + 14.280 = **17.220** |
| Profissional, Fundador, com piloto | 1.900 + 3.440 + 26.280 = **31.620** |
| Essencial, tabela, com piloto | 1.900 + 3.000 + 14.280 = **19.180** |

## Regras de desconto

1. **Não há desconto além da Condição Fundador.** Se o preço travar a venda, reduza o **escopo** (ex.: só Coleta de Documentos, ou até 150 clientes), não o preço.
2. A Condição Fundador vale para os **3 primeiros clientes**, uma vez só. Registre no CRM.
3. Pagamento anual antecipado da mensalidade: até **5%** de desconto, só se ajudar o caixa e com contrato assinado.
4. Nunca prometa "primeiro mês grátis". O custo da Meta e da IA existe desde o primeiro lembrete.

## Antes de enviar, confira

- [ ] Nome do escritório e do sócio escritos como aparecem no site do escritório.
- [ ] Número de empresas clientes informado pelo escritório cabe no plano.
- [ ] Contas conferidas (desconto de 40% sobre a tabela; piloto abatido do total).
- [ ] Validade e data preenchidas.
- [ ] Registrado no CRM com status "Proposta enviada" e data do próximo follow-up.
