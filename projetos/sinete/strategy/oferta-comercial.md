# Oferta Comercial

> Fase 2 · baseada em [`research/01-relatorio-de-mercado.md`](../research/01-relatorio-de-mercado.md)
> Preços são **proposta inicial** — validar nas primeiras 5 reuniões e ajustar (registro em `documentation/decisoes.md`).

## 1. A oferta em uma frase

> **Seu escritório para de correr atrás de documento e de responder a mesma pergunta 40 vezes por dia. Um assistente no WhatsApp oficial do escritório cobra, recebe e organiza os documentos do mês, responde as dúvidas de rotina e entrega o resto para a pessoa certa, já resumido.**

Não vendemos "inteligência artificial". Vendemos **fechamento mensal no prazo, com a mesma equipe**.

## 2. Público-alvo

Sócios de escritórios contábeis com 10–60 colaboradores e 150–1.500 empresas clientes, que usam WhatsApp como canal principal (ICP completo no relatório de mercado, §5).

## 3. Problema → solução → benefício

| Problema (como o sócio fala) | O que entregamos | Benefício de negócio |
|---|---|---|
| "Todo mês é a mesma novela pra conseguir extrato e nota." | **Coleta de Documentos**: régua automática de lembretes por cliente, recebimento no próprio WhatsApp, identificação do tipo de arquivo, checklist do mês e painel de pendências. | Fechamento no prazo; equipe para de cobrar manualmente. |
| "Minha equipe passa o dia respondendo 'enviou minha guia?'." | **Atendente de 1º nível**: responde dúvidas de rotina a partir de uma base aprovada pelo escritório (prazos, status, segunda via de guia já gerada, documentos necessários). | Menos interrupção; resposta fora do horário. |
| "As mensagens se perdem no celular de cada um." | **Triagem e Resumo**: cada conversa é classificada por setor (fiscal, DP, contábil, societário), urgência e assunto, e chega à pessoa certa com um resumo de 3 linhas. | Nada se perde; o sócio enxerga o volume e os gargalos. |

## 4. Estrutura comercial

### 4.1 Oferta principal — "Central de Atendimento e Documentos"

| Plano | Para quem | Inclui | Implantação | Mensalidade |
|---|---|---|---|---|
| **Essencial** | até 300 empresas clientes | Coleta de Documentos + Atendente de 1º nível | R$ 4.900 | R$ 1.190 |
| **Profissional** | até 1.000 empresas clientes | Essencial + Triagem e Resumo + relatório mensal de atendimento + 2 h/mês de ajustes | R$ 8.900 | R$ 2.190 |
| **Sob medida** | 1.000+ clientes, várias unidades ou integração com sistema contábil | Escopo próprio | a partir de R$ 14.900 | a partir de R$ 3.490 |

**Franquia de uso inclusa** (todos os planos): mensagens de modelo do WhatsApp (lembretes) até 3 por cliente/mês e consumo de IA dentro do volume do plano. Excedente repassado **a custo + 10%**, com relatório. Isso nos protege de mudanças de preço da Meta e dos provedores de IA.

### 4.2 Oferta de entrada — "Piloto Fundador" (para fechar o 1º contrato em 7 dias)

- **30 dias**, módulo **Coleta de Documentos**, para **até 50 clientes** do escritório escolhidos por ele.
- **R$ 1.900**, valor **100% abatido** da implantação se o escritório contratar um plano em até 15 dias após o piloto.
- Meta combinada antes de começar (ex.: "% de clientes do piloto com documentos completos até o dia X").
- Baixo risco para o cliente, valor suficiente para filtrar curiosos.

### 4.3 Condição Fundador (somente os 3 primeiros clientes)

- 40% de desconto na implantação **e** mensalidade travada por 12 meses.
- Em troca: autorização para publicar um **case real** (números medidos, com aprovação do cliente) e um depoimento verdadeiro.
- É o mecanismo para construir prova social sem inventar nada.

### 4.4 Ofertas complementares (upsell após 60 dias)

1. **Onboarding de novos clientes do escritório** — coleta de documentos de abertura/transferência, checklist e contrato.
2. **Relatório mensal automático para os clientes do escritório** — resumo do mês (impostos pagos, pendências), enviado pelo WhatsApp.
3. **Integração com o sistema contábil** (Domínio, Questor, Alterdata, Gestta, Acessórias — conforme API disponível).
4. **Campanhas utilitárias** (ex.: avisos de prazos da Reforma Tributária) — cobradas por envio.

### 4.5 Plano de manutenção (incluso na mensalidade)

- Hospedagem, monitoramento e correções.
- Atualização da base de conhecimento (até 4 atualizações/mês no Essencial; ilimitadas no Profissional, dentro do razoável).
- Suporte em horário comercial: resposta em até 4 h úteis; incidente crítico (assistente fora do ar) em até 1 h útil.
- Relatório mensal: volume de conversas, % resolvidas sem humano, documentos recebidos, pendências.

### 4.6 Modelo de implantação (≈10 dias úteis)

| Etapa | Dias | O que acontece | Quem faz |
|---|---|---|---|
| 1. Kickoff e diagnóstico | 1 | Mapeia setores, perguntas frequentes, lista de documentos por tipo de cliente | Nós + sócio/coordenador (1 h) |
| 2. Conta WhatsApp oficial | 1–4 | Configuração da Meta Cloud API no número do escritório (verificação do negócio, nome de exibição, templates) | Escritório autoriza; nós configuramos |
| 3. Base de conhecimento | 2–5 | Redação das respostas aprovadas e da régua de cobrança | Nós redigimos; escritório aprova |
| 4. Configuração e testes | 5–8 | Fluxos, painel, testes com a equipe interna | Nós |
| 5. Piloto controlado | 8–10 | Liga para um grupo de clientes, ajustes | Nós + equipe |
| 6. Go-live e treinamento | 10 | Ativação geral, treinamento de 1 h | Nós |

Pagamento: **50% na assinatura, 50% no go-live**. Mensalidade começa no go-live. Contrato mínimo de **6 meses**, depois mensal com aviso de 30 dias.

### 4.7 Escopo e limitações (o que **não** fazemos)

- Não damos orientação tributária, contábil ou jurídica: a IA só repete o que o escritório aprovou. Fora disso, encaminha para humano.
- Não geramos guias nem fazemos apurações — enviamos guias **já geradas** pelo escritório (quando houver integração ou upload).
- Não usamos WhatsApp não oficial nem números pessoais.
- Não fazemos disparos de marketing em massa.
- Não substituímos o sistema contábil do escritório.

## 5. Proposta de valor

> **Mais capacidade sem contratar.** A mesma equipe atende mais clientes, fecha o mês no prazo e chega preparada à Reforma Tributária.

Conta de ROI que usamos na reunião (preenchida com os números **do cliente**, nunca inventados):

```
horas/semana cobrando documentos e respondendo rotina  = H   (perguntar)
custo/hora médio da equipe (salário + encargos ÷ 176)   = C   (perguntar ou estimar com o cliente)
% que a automação absorve (premissa conservadora)      = 40%
economia mensal ≈ H × 4,3 × C × 40%
```

Ex.: 25 h/semana × 4,3 × R$ 35/h × 40% ≈ **R$ 1.500/mês** de capacidade liberada — já paga o plano Essencial. (Exemplo ilustrativo, não promessa.)

## 6. Diferenciais

1. **Especialistas em escritório contábil**, não "chatbot para qualquer empresa": régua de cobrança, setores e vocabulário já vêm prontos.
2. **Implantação feita por nós** — o escritório não precisa configurar nada.
3. **WhatsApp oficial** e **IA com rédea curta** (só responde o que foi aprovado; tudo registrado).
4. **Preço com franquia transparente** e excedente repassado a custo.
5. **LGPD desde o contrato**: acordo de operador de dados, retenção mínima, registro de acesso.
6. **Piloto pago e abatível** — o sócio testa com 50 clientes antes de decidir.

## 7. Objeções e respostas

| Objeção | Resposta |
|---|---|
| "Já usamos [Digisac/outra plataforma]." | "Ótimo, então o canal já existe. O que falta normalmente é a inteligência e a régua de cobrança configuradas para contabilidade. Podemos trabalhar em cima do que vocês têm quando a plataforma tem API — ou mostrar a diferença no piloto." |
| "E se a IA falar besteira para o meu cliente?" | "Ela só responde o que vocês aprovarem, palavra por palavra no conteúdo. Se a pergunta sair da base, ela não improvisa: passa para a pessoa do setor com resumo. Vocês veem todas as conversas." |
| "Meus clientes não gostam de robô." | "O cliente continua falando com o número do escritório. A rotina (lembrete, 'recebi seu extrato', 'sua guia é esta') fica automática; quem quer gente é atendido por gente, mais rápido, porque a equipe não está presa na rotina." |
| "Está caro." | "Vamos fazer a conta com os números de vocês [ROI]. Se não pagar menos que as horas que libera, não faz sentido contratar. Por isso existe o piloto de 30 dias." |
| "Agora não, dezembro é caótico." | "Justamente por isso: o piloto exige 1 h de vocês. A gente prepara em dezembro e vocês entram em janeiro com a cobrança de documentos rodando sozinha." |
| "E a LGPD?" | "Contrato de operador de dados, dados mínimos, hospedagem identificada, registro de acesso e exclusão no encerramento. Mandamos a minuta para o jurídico de vocês." |
| "Vocês são novos, não têm case." | "Verdade, e é por isso que existe a Condição Fundador: desconto em troca de construir o case com vocês, com números medidos. E o piloto reduz o risco a 30 dias." |
| "Dá pra fazer com ChatGPT." | "Dá para conversar com ChatGPT. O que entregamos é integração com o WhatsApp oficial do escritório, régua de cobrança, painel de pendências, base aprovada, monitoramento e suporte. É a diferença entre ter um motor e ter o carro." |
| "E se o WhatsApp bloquear o número?" | "Usamos só a API oficial da Meta, que é o caminho previsto pela própria Meta para empresas. O risco de bloqueio vem de ferramentas não oficiais, que não usamos." |

## 8. Estratégia para fechar o primeiro contrato

1. **Lista curta e quente**: 40 escritórios do ICP, priorizando a cidade/região do Luis (reunião presencial converte melhor) e escritórios com sinais públicos de sobrecarga.
2. **Demo personalizada**: cada abordagem leva um link da demo com o **nome do escritório** já aplicado (parâmetro na URL). O sócio vê o "assistente do escritório dele" antes da reunião.
3. **Mensagem curta, específica e humana** (scripts em `sales/`), por canal comercial público (LinkedIn do sócio, e-mail comercial do site, WhatsApp comercial divulgado no site).
4. **Reunião de 20 min**: 8 min de diagnóstico, 7 min de demo, 5 min de proposta de piloto.
5. **Proposta no mesmo dia** com piloto de R$ 1.900 abatível e Condição Fundador.
6. **Follow-up** em D+2 e D+5 com algo útil (ex.: modelo de régua de cobrança de documentos), não "e aí?".
7. Meta realista da semana: **15–25 abordagens → 3–5 reuniões → 1–2 propostas → 1 piloto**. Fechar em 7 dias é possível, não garantido.
