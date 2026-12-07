# Proposta comercial · modelo

> **Como usar:** copie este arquivo para `sales/propostas/AAAA-MM-DD-nome-do-escritorio.md`, troque tudo que está entre `[colchetes]` e apague os blocos marcados como *Nota interna*. Envie em PDF: abra no VS Code ou Typora e exporte, ou cole no Google Docs com título em serif.
> **Regra:** os números da seção 2 vêm **do diagnóstico com o cliente**. Se não houver número, escreva "a medir no piloto". Nunca estime pelo cliente sem dizer que é estimativa.

---

**SINETE** · Automação para escritórios contábeis
Proposta nº `[AAAA-NNN]` · emitida em `[dd/mm/aaaa]` · válida por **15 dias**

Para: **[Nome do sócio]**, [cargo], **[Nome do escritório]**, [cidade/UF]
De: [Seu nome], Sinete · [e-mail] · [WhatsApp]

---

## 1. O que ouvimos de vocês

Na conversa de `[data]`, vocês contaram que:

- A cobrança de documentos do mês é feita **[como: por WhatsApp, um a um, pela equipe de X pessoas]**, e o fechamento costuma esperar até **[dia do mês]**.
- A equipe recebe em média **[N] mensagens por dia** com dúvidas de rotina, como "[exemplo real dito pelo cliente]".
- As mensagens chegam **[em celulares pessoais / num número compartilhado]**, e **[o que se perde ou atrasa]**.
- A prioridade de vocês para os próximos meses é **[ex.: absorver novos clientes sem contratar / chegar organizado à Reforma Tributária]**.

> *Nota interna:* use as palavras do próprio sócio. Se ele disse "é uma novela", escreva "é uma novela".

## 2. O tamanho do problema, com os números de vocês

| Item | Valor informado | Fonte |
|---|---|---|
| Empresas clientes ativas | [N] | Informado pelo escritório |
| Horas por semana em cobrança e dúvidas de rotina (H) | [N] h | Estimativa do escritório |
| Custo por hora da equipe (C) | R$ [N] | Salário + encargos ÷ 176, informado ou combinado |
| Parcela que a automação absorve (P) | 40% | **Premissa conservadora da Sinete**, a validar no piloto |

**Capacidade liberada por mês** ≈ H × 4,3 × P = **[N] horas**
**Equivalente em custo** ≈ H × 4,3 × C × P = **R$ [N]/mês**

*É uma estimativa para orientar a decisão, não uma promessa de resultado. O piloto existe para medir o número real.*

## 3. O que propomos

### Etapa 1 · Piloto Fundador (30 dias)

| | |
|---|---|
| **Escopo** | Módulo **Coleta de Documentos** para até **50 empresas clientes** escolhidas por vocês |
| **Canal** | WhatsApp oficial do escritório (API oficial da Meta) |
| **O que o assistente faz** | Envia lembretes na régua combinada (ex.: D-5, D-2, D0, D+2), recebe os arquivos, identifica o tipo (extrato, NF-e, NFS-e, folha de ponto, fatura de cartão), atualiza o checklist de cada cliente e avisa a equipe sobre quem ficou pendente |
| **O que vocês fazem** | Cerca de **3 horas no total**: 1 h de diagnóstico, aprovação das mensagens e acesso de administrador à conta da Meta |
| **Meta combinada** | [ex.: 80% dos 50 clientes com documentos completos até o dia 5] |
| **Investimento** | **R$ 1.900**, valor único |
| **Abatimento** | 100% abatido da implantação se vocês contratarem um plano em até 15 dias após o fim do piloto |

### Etapa 2 · Plano mensal (se o piloto fizer sentido)

| Plano | Para quem | Inclui | Implantação | Mensal |
|---|---|---|---|---|
| **Essencial** | até 300 empresas clientes | Coleta de Documentos + Atendente de 1º nível | R$ 4.900 | R$ 1.190 |
| **Profissional** | até 1.000 empresas clientes | Os 3 módulos + relatório mensal + 2 h/mês de ajustes | R$ 8.900 | R$ 2.190 |

**Recomendação para vocês:** **[plano]**, porque [motivo ligado ao diagnóstico].

> *Nota interna:* recomende **um** plano. Use "Sob medida" (a partir de R$ 14.900 + R$ 3.490/mês) apenas para mais de 1.000 clientes, várias unidades ou integração com o sistema contábil, e só depois de escopo escrito.

### Condição Fundador

**[Nome do escritório]** está entre os **3 primeiros escritórios** atendidos pela Sinete. Por isso:

- **40% de desconto na implantação** do plano escolhido.
- **Mensalidade travada por 12 meses**, sem reajuste.
- Em troca, pedimos autorização para publicar um **case com os números medidos**, aprovado por vocês antes da publicação, e um depoimento verdadeiro se fizer sentido para vocês.

> *Nota interna:* só ofereça a Condição Fundador enquanto houver vaga real. Registre no CRM quem a recebeu.

## 4. Como a implantação acontece (cerca de 10 dias úteis)

| Etapa | Prazo | Quem |
|---|---|---|
| Diagnóstico e lista de documentos por tipo de cliente | Dia 1 | Sinete + sócio ou coordenador (1 h) |
| Conta do WhatsApp oficial (verificação da empresa na Meta, nome de exibição, modelos de mensagem) | Dias 1 a 4 | Escritório autoriza; Sinete configura |
| Base de respostas e régua de cobrança | Dias 2 a 5 | Sinete redige; escritório aprova |
| Configuração e testes com a equipe | Dias 5 a 8 | Sinete |
| Ativação controlada com um grupo de clientes | Dias 8 a 10 | Sinete + equipe |
| Ativação geral e treinamento de 1 h | Dia 10 | Sinete |

*O prazo da verificação da empresa na Meta não depende de nós. Se atrasar, avisamos no mesmo dia.*

## 5. O que está e o que não está incluído

**Incluído:** hospedagem, monitoramento, suporte em horário comercial (resposta em até 4 h úteis; assistente fora do ar em até 1 h útil), atualização da base de respostas, relatório mensal e franquia de uso (até 3 lembretes por empresa cliente por mês e o consumo de IA do volume do plano).

**Não incluído:**

- Orientação tributária, contábil ou jurídica. O assistente só repete o que vocês aprovaram e encaminha o resto para a pessoa do setor.
- Geração de guias ou apurações. Enviamos guias **já geradas** pela equipe.
- WhatsApp não oficial, números pessoais e disparos de marketing em massa.
- Integração com o sistema contábil (disponível como projeto à parte quando o sistema tem API).

**Uso acima da franquia:** repassado a custo + 10%, com relatório. Nada é cobrado sem aparecer no relatório do mês.

## 6. Dados e LGPD

A Sinete atua como **operadora** dos dados pessoais tratados em nome do escritório, que é o **controlador**. O contrato inclui acordo de tratamento de dados com finalidade, dados mínimos, local de hospedagem, registro de acesso, prazo de retenção e exclusão no encerramento. Enviamos a minuta para revisão do jurídico de vocês.

## 7. Condições comerciais

- **Piloto:** 100% na assinatura do aceite.
- **Implantação:** o valor do piloto é abatido do total. O saldo é pago 50% na assinatura e 50% na ativação geral.
- **Mensalidade:** começa na ativação geral. Vencimento no dia **[10]**, por boleto ou Pix, com nota fiscal de serviço.
- **Prazo mínimo:** 6 meses. Depois, mensal com aviso de 30 dias.
- **Reajuste:** anual pelo IPCA (exceto Condição Fundador, travada por 12 meses).

## 8. Próximos passos

1. Vocês respondem **"de acordo"** a este e-mail ou mensagem.
2. Enviamos o aceite do piloto e a cobrança de R$ 1.900.
3. Marcamos o diagnóstico de 1 h. Os primeiros lembretes saem cerca de **7 dias** depois.

Qualquer dúvida, falo com você diretamente: [Seu nome] · [WhatsApp] · [e-mail].

---

<sub>Sinete · [CNPJ quando houver] · Valores de referência de [mês/ano]. Esta proposta não é contrato. As condições finais constam do contrato assinado pelas partes.</sub>
