# Relatório de Mercado — Automação com IA para empresas brasileiras

> Fase 1 · pesquisa realizada em 06/12/2026 · autor: sócio técnico (Claude) para revisão de Luis
>
> **Legenda de confiabilidade** — usada em todo o documento:
> - **[DADO]** número publicado por órgão oficial ou entidade de classe (IBGE, CFC, OAB, CFM).
> - **[FONTE]** informação encontrada em fonte secundária (imprensa, blog de fornecedor). Pode ter viés comercial.
> - **[ESTIMATIVA]** cálculo nosso a partir de premissas declaradas.
> - **[HIPÓTESE]** algo que acreditamos, mas que só a prospecção vai validar.

---

## 1. Resumo executivo

1. O mercado de "agente de IA no WhatsApp" está **saturado nos nichos óbvios** (imobiliárias, clínicas, e-commerce): existem SaaS vendendo agentes por R$ 197–1.469/mês. Competir ali é competir por preço.
2. **Escritórios de contabilidade** combinam os melhores fatores para um primeiro contrato rápido: ~100 mil organizações, processo mensal extremamente repetitivo (cobrar documentos, enviar guias, responder "cadê minha guia?"), decisor único e fácil de achar (o sócio), e uma **urgência real e datada**: a Reforma Tributária (transição 2026–2027) está aumentando o volume de trabalho sem aumentar a equipe.
3. **Nicho escolhido: escritórios contábeis de médio porte** (10–60 colaboradores, 150–1.500 empresas atendidas).
4. **Oferta**: uma central de atendimento e coleta de documentos com IA, no WhatsApp oficial, implantada em ~10 dias úteis, cobrada por implantação + mensalidade.
5. Caminho de expansão: o mesmo produto serve **escritórios de advocacia** (2º nicho do ranking) e outros "escritórios de serviços profissionais" — por isso a marca não deve ser presa à contabilidade.

---

## 2. Contexto de mercado

| Fato | Tipo | Fonte |
|---|---|---|
| Uso de IA em indústrias com 100+ pessoas subiu de 16,9% (2022) para 41,9% (2024). Administração é a área com mais uso (87,9%). 78,6% citam **custo** como barreira. | [DADO] | [IBGE — PINTEC 2024](https://agenciadenoticias.ibge.gov.br/agencia-noticias/2012-agencia-noticias/noticias/44551-de-2022-a-2024-percentual-de-empresas-industriais-utilizando-inteligencia-artificial-subiu-de-16-9-para-41-9) |
| O recorte acima é **só indústria com 100+ pessoas**. Não há dado oficial de adoção de IA em PMEs de serviços. | — | idem |
| WhatsApp Business Platform cobra **por mensagem entregue** desde 01/07/2025, com preço por país e categoria. Respostas de atendimento dentro da janela de 24h são gratuitas; templates "utility" e "marketing" são pagos. | [FONTE oficial] | [Meta — Pricing](https://developers.facebook.com/docs/whatsapp/pricing) |
| Valores para o Brasil citados por terceiros: utility ≈ R$ 0,04/msg; marketing ≈ R$ 0,32/msg. **Divergem entre fontes — conferir no rate card oficial antes de cotar.** | [FONTE] | [Message Central](https://www.messagecentral.com/blog/whatsapp-business-api-pricing-brazil), [Whautomate](https://whautomate.com/whatsapp-business-api-pricing-brazil) |

---

## 3. Nichos avaliados

Avaliamos 10 setores. Cinco foram descartados na triagem:

| Descartado | Motivo |
|---|---|
| E-commerce | Saturado por plataformas (chatbots nativos de Shopify/Nuvemshop/VTEX); ticket de serviço baixo para PMEs. |
| Logística | Valor alto, mas integração com TMS/ERP é pesada para uma demo em 7 dias. |
| Indústria | Ciclo de venda longo, decisores difíceis (compras/TI), projetos grandes. |
| Educação | Sazonal (captação concentrada em jan/fev e jun/jul); dezembro é fim de ciclo. |
| Serviços B2B genéricos | Dor difusa — difícil fazer abordagem específica. |

### 3.1 Escritórios de contabilidade

- **Tamanho**: 101.880 organizações contábeis registradas **[FONTE — benchmark Escola Exchange 2025–2026, via [Utilitários Contábeis](https://sitecontabil.com.br/noticias_empresariais/ler/brasil-soma-mais-de-100-mil-escritorios-contabeis--mas-79--ainda-nao-tem-area-comercial-estruturada)]**; o CFC já citou 97.836 organizações **[DADO — [CFC](https://cfc.org.br/noticias/contabilidade-mais-do-que-numeros-um-pilar-para-a-economia-e-a-sociedade/)]**.
- **Urgência**: 68% dos contadores já foram procurados por clientes sobre a Reforma Tributária; 56% estão em estágio inicial de preparação **[FONTE — [Sondagem Omie Contábil 1S2026](https://www.omie.com.br/assets/docs/report_sondagem_omie_contabil_1S2026.pdf), fornecedor de software]**. 58% não se consideram preparados e 82% esperam aumento de demanda **[FONTE — pesquisa IOB 2025, 347 contadores]**. Artigos do setor alertam para "sobrecarga operacional" até 2027 ([Contábeis](https://www.contabeis.com.br/noticias/78467/5-desafios-dos-escritorios-contabeis-antes-de-2027/)).
- **Dores principais**:
  1. Cobrar documentos dos clientes todo mês (extratos, notas, folha) — trabalho manual, repetitivo, que atrasa o fechamento.
  2. WhatsApp como canal principal e desorganizado: mensagens em celulares pessoais, sem histórico nem dono ([CNT — "WhatsApp nos escritórios contábeis: solução improvisada ou risco operacional"](https://contadores.cnt.br/projetos/54/noticias/tecnicas/2026/05/06/whatsapp-nos-escritorios-contabeis-solucao-improvisada-ou-risco-operacional.html)).
  3. Perguntas repetitivas ("enviou minha guia?", "qual o prazo?"). Um fornecedor estima que ~80% das mensagens são rotineiras **[FONTE com viés — metodologia não divulgada]**.
  4. Equipe que não cresce na mesma proporção da carteira.
- **Concorrentes / serviços existentes**: plataformas de atendimento genéricas (Digisac, SleekFlow, Zenvia, Chatsac, SocialHub a partir de R$ 299/mês [FONTE]); sistemas de gestão de escritório com portal do cliente (Gestta, Acessórias, Omie — preços não públicos). Um case de fornecedor relata +50% de capacidade de atendimento em um escritório contábil ([SleekFlow](https://sleekflow.io/customer-stories/sao-caetano-assessoria-contabil)) **[FONTE de fornecedor]**.
- **Brecha**: as plataformas entregam *a ferramenta*; quase ninguém entrega *a implantação feita sob medida* (base de conhecimento do escritório, régua de cobrança de documentos, triagem por setor). 79% dos escritórios não têm área comercial estruturada **[FONTE]** — sinal de que também não têm "time de operações/TI" para configurar sozinhos **[HIPÓTESE]**.
- **Capacidade de pagamento**: honorário médio de uma prestadora no Simples gira em torno de R$ 490/mês, faixa R$ 250–1.050 **[FONTE — [Toexceed](https://toexceed.com.br/blog/2026/09/23/tabela-de-precos-para-contadores-valores-e-como-calcular-honorarios-contabeis/)]**. Um escritório com 300 clientes fatura na ordem de **R$ 150 mil/mês [ESTIMATIVA: 300 × R$ 490]**. Uma mensalidade de ~R$ 1.200 equivale a <1% do faturamento e a menos que o custo de um auxiliar.

### 3.2 Escritórios de advocacia

- **Tamanho**: ~1,5 milhão de advogados inscritos **[DADO — Quadro OAB, citado por [ADVBOX](https://advbox.com.br/blog/mercado-juridico-perfis-advocacia/)]**; 72% são autônomos **[DADO — [Perfil ADV, OAB/FGV](https://www.oab.org.br/noticia/62213/perfil-adv-maioria-dos-advogados-brasileiros-sao-autonomos)]**; ~72 mil escritórios, 54 mil pequenos **[ESTIMATIVA de fornecedor]**.
- **Dores**: triagem de novos contatos, "como está meu processo?", agendamento, coleta de documentos.
- **Restrições**: Código de Ética e Provimento 205/2021 vedam captação ativa e indiscriminada; a automação deve atender quem **já procurou** o escritório ([Estado de Minas, 2026](https://www.em.com.br/mundo-corporativo/2026/07/7469453-ia-no-whatsapp-muda-o-atendimento-na-advocacia.html)). Bloqueios de número no WhatsApp são uma dor citada na imprensa.
- **Concorrentes**: EasyJur Talk (add-on por usuário + implantação; Signal a R$ 197/mês por número [FONTE]), Projuris, ADVBOX, Astrea — os sistemas jurídicos estão incorporando WhatsApp nativamente.
- **Leitura**: bom segundo nicho (mesmo produto), porém a base é majoritariamente de autônomos com orçamento menor e os softwares jurídicos já ocupam o espaço.

### 3.3 Imobiliárias

- **Dores**: qualificação de leads de portais, agendamento de visitas, follow-up.
- **Concorrência**: altíssima. Há agente de IA + CRM por **R$ 197/mês** em checkout público ([Asaas](https://www.asaas.com/c/8fm14i8w3a2zdi2l)), além de Wati, SleekFlow, Eazybe e o Domi do QuintoAndar. Tutoriais "faça você mesmo" com n8n abundam ([Hora de Codar](https://horadecodar.com.br/agente-qualificacao-imobiliaria-whatsapp-n8n/)).
- **Leitura**: demo fácil, mas preço comprimido e cliente já assediado por ofertas iguais.

### 3.4 Distribuidoras B2B

- **Dores**: pedidos chegam pelo WhatsApp e são redigitados no ERP; cotações lentas; pedidos perdidos por falta de resposta ([Exame](https://exame.com/bussola/opiniao-o-e-commerce-atacado-ainda-depende-do-whatsapp-para-vender/), [Gironews](https://gironews.com/opinioes/atacado-brasileiro-organiza-o-estoque-mas-ainda-vende-no-improviso/)).
- **Concorrentes**: Zydon (IA Zoe), Pedido Rápido, Agendor (Ava), integrações Omie ([TI Inside](https://tiinside.com.br/06/01/2026/gimba-automatiza-cotacoes-com-ia-generativa-e-processa-pedidos-em-menos-de-1-minuto/)).
- **Leitura**: maior valor por cliente, mas exige integração com ERP (tempo e risco técnico) e decisor menos acessível. **Ótimo nicho para o mês 3+**, não para os primeiros 7 dias.

### 3.5 Clínicas e saúde

- **Regulação**: a Resolução CFM nº 2.454/2026 normatiza IA na medicina; publicidade via IA deve seguir as regras de publicidade médica; dados de saúde são **sensíveis** pela LGPD e exigem padrões de segurança compatíveis ([CFM](https://portal.cfm.org.br/noticias/cfm-normatiza-uso-da-ia-na-medicina), [Mattos Filho](https://www.mattosfilho.com.br/unico/cfm-ia-medicina/)).
- **Concorrência**: muito alta (secretárias virtuais e agentes de agendamento por toda parte).
- **Leitura**: risco regulatório e de dados alto para uma agência começando sem estrutura jurídica.

---

## 4. Ranking comparativo

Notas de 1 a 5 (5 = mais favorável para nós). **Todas as notas são [ESTIMATIVA] — julgamento fundamentado nas fontes acima**, não medição.

| Critério | Contábil | Advocacia | Imobiliárias | Distribuidoras | Clínicas |
|---|:-:|:-:|:-:|:-:|:-:|
| 1. Capacidade financeira | 4 | 4 | 3 | 5 | 4 |
| 2. Urgência do problema | **5** | 3 | 4 | 4 | 4 |
| 3. Valor econômico gerado | 4 | 4 | 4 | 5 | 4 |
| 4. Facilidade de achar o decisor | **5** | 4 | 4 | 3 | 3 |
| 5. Prospecção personalizada | **5** | 4 | 4 | 3 | 4 |
| 6. Concorrência (5 = baixa) | 3 | 3 | 1 | 4 | 1 |
| 7. Dificuldade técnica (5 = fácil) | 4 | 4 | 4 | 2 | 3 |
| 8. Tempo para demo (5 = rápido) | 5 | 5 | 5 | 2 | 4 |
| 9. Prob. do 1º contrato | **4** | 3 | 3 | 2 | 3 |
| 10. Potencial de implantação | 4 | 4 | 3 | 5 | 3 |
| 11. Potencial de recorrência | **5** | 4 | 3 | 4 | 4 |
| 12. Padronização | **5** | 4 | 4 | 3 | 4 |
| 13. Custos de API/infra (5 = baixo) | 4 | 4 | 4 | 4 | 3 |
| 14. Escala da agência | 5 | 4 | 4 | 4 | 4 |
| **Total (máx. 70)** | **62** | **52** | **50** | **50** | **48** |

---

## 5. Decisão: escritórios contábeis de médio porte

**Por quê:**

1. **Dor mensal, previsível e mensurável.** Todo mês o escritório precisa coletar documentos de cada cliente. Isso permite vender com uma conta simples: horas de cobrança economizadas × custo-hora da equipe.
2. **Urgência datada.** A transição da Reforma Tributária aumenta o volume de trabalho em 2026–2027. "Liberar a equipe para a Reforma" é um argumento que o sócio entende na hora.
3. **Decisor acessível.** Escritórios médios são liderados por 1–3 sócios com perfil público (site, LinkedIn, Instagram, CRC). A abordagem personalizada é viável.
4. **Recorrência natural.** O processo é mensal, então a mensalidade é justificável e o churn tende a ser baixo **[HIPÓTESE]**.
5. **Padronizável.** 80% da solução é igual entre escritórios (régua de cobrança, FAQ fiscal, triagem por setor); 20% é personalização. Isso dá margem e velocidade.
6. **Multiplicador.** Cada escritório atende centenas de PMEs — no futuro pode virar canal de revenda de automações para os próprios clientes dele **[HIPÓTESE]**.
7. **Menor risco regulatório** que saúde e advocacia (não há vedação ética para automatizar atendimento de clientes já existentes). Ainda assim há LGPD: dados de folha e CPFs exigem contrato de operador e cuidados de segurança.

**Perfil-alvo (ICP):**

- Escritório contábil com **10 a 60 colaboradores** e **150 a 1.500 empresas clientes**.
- Usa WhatsApp como canal principal com clientes.
- Tem pelo menos um sinal público de crescimento ou sobrecarga: vagas abertas para atendimento/fiscal/DP, depoimentos de clientes reclamando de demora, site com "fale pelo WhatsApp" como único canal, conteúdo sobre Reforma Tributária.
- Excluídos: contadores autônomos (orçamento) e grandes redes com TI própria (ciclo de venda longo).

**Riscos e como mitigamos:**

| Risco | Mitigação |
|---|---|
| Escritório já usa plataforma de atendimento (Digisac etc.) | Nos posicionamos como **implantação + inteligência** sobre o canal; podemos integrar via API em vez de substituir. |
| Medo de IA errar informação fiscal | IA só responde a partir da base aprovada pelo escritório; tudo fora dela vai para humano com resumo. Nunca dá orientação tributária nova. |
| Banimento de número no WhatsApp | Só usamos a **API oficial (Meta Cloud API)**. Nada de bibliotecas não oficiais. |
| LGPD | Contrato de operador de dados, mínimo de dados retidos, logs, criptografia, hospedagem com região informada. |
| Dezembro/janeiro são meses de pico (fechamento anual, IRPF à vista) | Argumento de venda *e* risco de agenda cheia. Oferecer reuniões de 20 min e piloto que exige pouco tempo do escritório. |

---

## 6. Faixas de preço praticáveis

| Referência | Valor | Tipo |
|---|---|---|
| Plataformas de atendimento WhatsApp (SaaS, sem implantação sob medida) | R$ 299 a R$ 1.469+/mês | [FONTE] |
| Agente de IA genérico "self-service" | ~R$ 197/mês | [FONTE] |
| Custo de um auxiliar administrativo com encargos | R$ 4.000–6.000/mês | [ESTIMATIVA — a validar com tabela salarial regional] |
| **Nossa faixa proposta** | **Implantação R$ 4.900–8.900 + mensalidade R$ 1.190–2.190** | [ESTIMATIVA — detalhada em `strategy/oferta-comercial.md`] |

Justificativa: ficamos acima do SaaS (porque entregamos implantação, base de conhecimento, régua de cobrança e acompanhamento) e bem abaixo do custo de contratar alguém. O preço exato será validado nas primeiras 5 conversas.

## 7. Custos estimados de operação (por cliente/mês)

Detalhados em [`finance/modelo-financeiro.md`](../finance/modelo-financeiro.md). Resumo [ESTIMATIVA conservadora]: **≈ R$ 354/mês** por cliente Essencial (margem bruta ~70%) e **≈ R$ 1.043/mês** por cliente Profissional (~52%), somando WhatsApp API, IA, hospedagem e monitoramento.

## 8. O que ainda precisa de validação (lista de hipóteses)

- [ ] Escritórios médios pagam R$ 1.000+/mês por isso (validar nas 5 primeiras reuniões).
- [ ] A cobrança de documentos é a dor nº 1 (vs. atendimento de dúvidas). Perguntar na descoberta.
- [ ] Quanto tempo/semana a equipe gasta cobrando documentos (pedir número ao cliente — vira a base do ROI).
- [ ] Quais sistemas usam (Domínio/Thomson Reuters, Questor, Alterdata, Gestta, Acessórias) — define integrações futuras.
- [ ] Tarifas oficiais da Meta para o Brasil em 2026/2027.
