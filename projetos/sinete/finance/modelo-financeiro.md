# Modelo Financeiro Inicial

> Gerado por [`modelo.py`](modelo.py) (premissas editáveis no topo do arquivo) · dados por mês em [`cenarios.csv`](cenarios.csv).
> **Cenários, não promessas.** Nenhum resultado financeiro é garantido.

## 1. Preços (detalhe em `strategy/oferta-comercial.md`)

| Plano | Implantação | Mensalidade |
|---|--:|--:|
| Piloto Fundador (30 dias, até 50 clientes) | R$ 1.900 (abatível) | — |
| Essencial (até 300 empresas clientes) | R$ 4.900 | R$ 1.190 |
| Profissional (até 1.000 empresas clientes) | R$ 8.900 | R$ 2.190 |
| Sob medida | a partir de R$ 14.900 | a partir de R$ 3.490 |

Os 3 primeiros clientes recebem 40% de desconto na implantação (Condição Fundador). O modelo já considera isso.

## 2. Premissas (todas a validar)

| Premissa | Valor | Origem |
|---|---|---|
| Câmbio | US$ 1 = R$ 5,50 | [ESTIMATIVA] conferir no dia |
| Imposto | 15,5% sobre a receita (Simples Nacional, Anexo V, faixa inicial) | [ESTIMATIVA conservadora]. Com fator R (pró-labore ≥ 28% da receita) pode cair para o Anexo III (~6%). Decidir com um contador. |
| WhatsApp (template "utility") | R$ 0,06/msg, 3 lembretes por empresa-cliente/mês | Fontes citam ~R$ 0,04; folga para reajuste. Respostas na janela de 24h: gratuitas ([Meta](https://developers.facebook.com/docs/whatsapp/pricing)). |
| IA — modelo rápido (90% dos turnos) | Claude Haiku 5.5: US$ 0,10 / 0,50 por milhão de tokens (entrada/saída) | Tabela de preços da Anthropic (cache de 03/11/2026) |
| IA — modelo maior (10% dos turnos) | Claude Sonnet 5.5: US$ 2 / 10 por milhão de tokens | idem |
| Volume de IA | 5 conversas × 8 turnos por empresa-cliente/mês; 6.000 tokens de entrada e 300 de saída por turno; **+50% de folga** | [ESTIMATIVA conservadora]: não considera cache de prompt, que reduz bastante o custo de entrada |
| Infra por cliente | R$ 60 (Essencial) / R$ 120 (Profissional) | Rateio de servidor, banco de dados e armazenamento de arquivos |
| Monitoramento + cobrança | R$ 25/cliente | |
| Custos fixos da agência | R$ 650/mês | Contador da agência (~R$ 350), e-mail e ferramentas (~R$ 100), domínio rateado, reserva |
| Capacidade | 1 pessoa ≈ 8 clientes ativos + 2 implantações/mês. A cada 8 clientes a mais, entra um apoio técnico (R$ 3.500/mês) | [ESTIMATIVA] |
| Churn | 0% em 12 meses | [HIPÓTESE otimista]: contrato mínimo de 6 meses ajuda, mas acompanhe |
| **Não incluído** | Pró-labore do Luis, custo de abrir o CNPJ, deslocamento para reuniões, tarifa Meta de marketing (não fazemos) | |

## 3. Custo variável e cenários

### Custo variável por cliente (mês)

| Plano | WhatsApp | IA (LLM) | Infra | Outros | **Total** | Mensalidade | Margem bruta |
|---|--:|--:|--:|--:|--:|--:|--:|
| essencial | R$ 54 | R$ 215 | R$ 60 | R$ 25 | **R$ 354** | R$ 1.190 | 70% |
| profissional | R$ 180 | R$ 718 | R$ 120 | R$ 25 | **R$ 1.043** | R$ 2.190 | 52% |

### Cenário conservador

| Mês | Clientes | MRR | Implantação | Receita | Custos var. | Imposto | Fixos | Apoio | Resultado | Acumulado |
|--:|--:|--:|--:|--:|--:|--:|--:|--:|--:|--:|
| 1 | 0.0 | R$ 0 | R$ 0 | R$ 0 | R$ 0 | R$ 0 | R$ 650 | R$ 0 | R$ -650 | R$ -650 |
| 2 | 1.0 | R$ 1.190 | R$ 2.940 | R$ 4.130 | R$ 354 | R$ 640 | R$ 650 | R$ 0 | R$ 2.486 | R$ 1.836 |
| 3 | 1.0 | R$ 1.190 | R$ 0 | R$ 1.190 | R$ 354 | R$ 184 | R$ 650 | R$ 0 | R$ 1 | R$ 1.837 |
| 4 | 2.0 | R$ 2.380 | R$ 2.940 | R$ 5.320 | R$ 709 | R$ 825 | R$ 650 | R$ 0 | R$ 3.137 | R$ 4.974 |
| 5 | 2.0 | R$ 2.380 | R$ 0 | R$ 2.380 | R$ 709 | R$ 369 | R$ 650 | R$ 0 | R$ 652 | R$ 5.626 |
| 6 | 3.0 | R$ 3.570 | R$ 2.940 | R$ 6.510 | R$ 1.063 | R$ 1.009 | R$ 650 | R$ 0 | R$ 3.788 | R$ 9.414 |
| 7 | 3.0 | R$ 3.570 | R$ 0 | R$ 3.570 | R$ 1.063 | R$ 553 | R$ 650 | R$ 0 | R$ 1.304 | R$ 10.718 |
| 8 | 4.0 | R$ 4.760 | R$ 4.900 | R$ 9.660 | R$ 1.417 | R$ 1.497 | R$ 650 | R$ 0 | R$ 6.095 | R$ 16.813 |
| 9 | 4.0 | R$ 4.760 | R$ 0 | R$ 4.760 | R$ 1.417 | R$ 738 | R$ 650 | R$ 0 | R$ 1.955 | R$ 18.768 |
| 10 | 5.0 | R$ 5.950 | R$ 4.900 | R$ 10.850 | R$ 1.772 | R$ 1.682 | R$ 650 | R$ 0 | R$ 6.747 | R$ 25.515 |
| 11 | 5.0 | R$ 5.950 | R$ 0 | R$ 5.950 | R$ 1.772 | R$ 922 | R$ 650 | R$ 0 | R$ 2.606 | R$ 28.121 |
| 12 | 6.0 | R$ 7.140 | R$ 4.900 | R$ 12.040 | R$ 2.126 | R$ 1.866 | R$ 650 | R$ 0 | R$ 7.398 | R$ 35.518 |

### Cenário intermediário

| Mês | Clientes | MRR | Implantação | Receita | Custos var. | Imposto | Fixos | Apoio | Resultado | Acumulado |
|--:|--:|--:|--:|--:|--:|--:|--:|--:|--:|--:|
| 1 | 1.0 | R$ 1.490 | R$ 3.660 | R$ 5.150 | R$ 561 | R$ 798 | R$ 650 | R$ 0 | R$ 3.141 | R$ 3.141 |
| 2 | 2.0 | R$ 2.980 | R$ 3.660 | R$ 6.640 | R$ 1.122 | R$ 1.029 | R$ 650 | R$ 0 | R$ 3.839 | R$ 6.980 |
| 3 | 3.0 | R$ 4.470 | R$ 3.660 | R$ 8.130 | R$ 1.683 | R$ 1.260 | R$ 650 | R$ 0 | R$ 4.537 | R$ 11.517 |
| 4 | 4.0 | R$ 5.960 | R$ 6.100 | R$ 12.060 | R$ 2.243 | R$ 1.869 | R$ 650 | R$ 0 | R$ 7.297 | R$ 18.815 |
| 5 | 5.0 | R$ 7.450 | R$ 6.100 | R$ 13.550 | R$ 2.804 | R$ 2.100 | R$ 650 | R$ 0 | R$ 7.995 | R$ 26.810 |
| 6 | 6.0 | R$ 8.940 | R$ 6.100 | R$ 15.040 | R$ 3.365 | R$ 2.331 | R$ 650 | R$ 0 | R$ 8.694 | R$ 35.504 |
| 7 | 7.0 | R$ 10.430 | R$ 6.100 | R$ 16.530 | R$ 3.926 | R$ 2.562 | R$ 650 | R$ 0 | R$ 9.392 | R$ 44.896 |
| 8 | 8.0 | R$ 11.920 | R$ 6.100 | R$ 18.020 | R$ 4.487 | R$ 2.793 | R$ 650 | R$ 0 | R$ 10.090 | R$ 54.986 |
| 9 | 9.0 | R$ 13.410 | R$ 6.100 | R$ 19.510 | R$ 5.048 | R$ 3.024 | R$ 650 | R$ 3.500 | R$ 7.288 | R$ 62.274 |
| 10 | 10.0 | R$ 14.900 | R$ 6.100 | R$ 21.000 | R$ 5.609 | R$ 3.255 | R$ 650 | R$ 3.500 | R$ 7.986 | R$ 70.260 |
| 11 | 11.0 | R$ 16.390 | R$ 6.100 | R$ 22.490 | R$ 6.169 | R$ 3.486 | R$ 650 | R$ 3.500 | R$ 8.685 | R$ 78.945 |
| 12 | 12.0 | R$ 17.880 | R$ 6.100 | R$ 23.980 | R$ 6.730 | R$ 3.717 | R$ 650 | R$ 3.500 | R$ 9.383 | R$ 88.328 |

### Cenário crescimento

| Mês | Clientes | MRR | Implantação | Receita | Custos var. | Imposto | Fixos | Apoio | Resultado | Acumulado |
|--:|--:|--:|--:|--:|--:|--:|--:|--:|--:|--:|
| 1 | 1.0 | R$ 1.490 | R$ 3.660 | R$ 5.150 | R$ 561 | R$ 798 | R$ 650 | R$ 0 | R$ 3.141 | R$ 3.141 |
| 2 | 2.0 | R$ 2.980 | R$ 3.660 | R$ 6.640 | R$ 1.122 | R$ 1.029 | R$ 650 | R$ 0 | R$ 3.839 | R$ 6.980 |
| 3 | 4.0 | R$ 5.960 | R$ 9.760 | R$ 15.720 | R$ 2.243 | R$ 2.437 | R$ 650 | R$ 0 | R$ 10.390 | R$ 17.370 |
| 4 | 6.0 | R$ 8.940 | R$ 12.200 | R$ 21.140 | R$ 3.365 | R$ 3.277 | R$ 650 | R$ 0 | R$ 13.848 | R$ 31.218 |
| 5 | 8.0 | R$ 11.920 | R$ 12.200 | R$ 24.120 | R$ 4.487 | R$ 3.739 | R$ 650 | R$ 0 | R$ 15.245 | R$ 46.463 |
| 6 | 10.0 | R$ 14.900 | R$ 12.200 | R$ 27.100 | R$ 5.609 | R$ 4.200 | R$ 650 | R$ 3.500 | R$ 13.141 | R$ 59.604 |
| 7 | 12.0 | R$ 17.880 | R$ 12.200 | R$ 30.080 | R$ 6.730 | R$ 4.662 | R$ 650 | R$ 3.500 | R$ 14.537 | R$ 74.141 |
| 8 | 14.0 | R$ 20.860 | R$ 12.200 | R$ 33.060 | R$ 7.852 | R$ 5.124 | R$ 650 | R$ 3.500 | R$ 15.934 | R$ 90.075 |
| 9 | 17.0 | R$ 25.330 | R$ 18.300 | R$ 43.630 | R$ 9.534 | R$ 6.763 | R$ 650 | R$ 7.000 | R$ 19.683 | R$ 109.758 |
| 10 | 20.0 | R$ 29.800 | R$ 18.300 | R$ 48.100 | R$ 11.217 | R$ 7.455 | R$ 650 | R$ 7.000 | R$ 21.777 | R$ 131.535 |
| 11 | 23.0 | R$ 34.270 | R$ 18.300 | R$ 52.570 | R$ 12.900 | R$ 8.148 | R$ 650 | R$ 7.000 | R$ 23.872 | R$ 155.407 |
| 12 | 26.0 | R$ 38.740 | R$ 18.300 | R$ 57.040 | R$ 14.582 | R$ 8.841 | R$ 650 | R$ 10.500 | R$ 22.467 | R$ 177.874 |


> Margem bruta = 1 − custo variável ÷ mensalidade (antes de imposto). O plano Profissional tem margem menor por causa do volume de IA. Se as medições reais confirmarem esse consumo, a mensalidade sobe para R$ 2.490 ou a franquia passa a ter limite.

## 4. Leitura dos cenários

| | Conservador | Intermediário | Crescimento |
|---|---|---|---|
| Ritmo de vendas | 1 cliente a cada 2 meses | 1 cliente/mês | 1 → 3 clientes/mês |
| Meta de **R$ 5.000 de receita recorrente** | ~mês 10 (R$ 5.950) | ~mês 4 (R$ 5.960) | ~mês 3 |
| Resultado no mês 12 | R$ 7.398 | R$ 9.383 | R$ 22.467 (exige 3 apoios) |

- **Ponto de equilíbrio**: 1 cliente Essencial cobre os custos fixos da agência (contribuição ≈ R$ 1.190 − R$ 354 − R$ 184 de imposto = **R$ 652/mês** contra R$ 650 de fixos). A partir do 2º cliente a operação gera caixa.
- Nos primeiros meses, a **implantação** pesa mais que a mensalidade no caixa. Isso é bom para financiar o início com R$ 0, mas o indicador de saúde é a receita recorrente (MRR).
- Quem limita o crescimento é a **capacidade de implantação**, não a demanda. Padronizar os módulos (régua, FAQ, painel) é o que permite passar de 2 para 4 implantações/mês sem contratar.

## 5. Stack e custos

| Necessidade | Escolha | Custo hoje | Atenção (limites do plano gratuito) |
|---|---|---|---|
| Código e versionamento | GitHub (repositório atual) | R$ 0 | Repositórios privados são gratuitos |
| Site da agência | Astro (site estático) | R$ 0 | — |
| Hospedagem do site | **Cloudflare Pages** | R$ 0 | O plano **Hobby da Vercel não permite uso comercial**, então não serve para a agência. Cloudflare Pages permite. |
| Formulário de contato | Cloudflare Pages Functions + envio de e-mail (Resend) ou Formspree | R$ 0 | Resend gratuito: ~3.000 e-mails/mês, 100/dia; Formspree gratuito: 50 envios/mês |
| Demos | Front-end estático com dados simulados, sem custo de API | R$ 0 | Demos não chamam IA real, para não gerar custo nem expor chave |
| Produção (clientes) | Meta WhatsApp Cloud API (oficial, sem intermediário) | Por mensagem | Sem mensalidade de plataforma intermediária |
| Orquestração | Backend próprio (Node/TypeScript) ou n8n auto-hospedado | VPS ~R$ 30–60/mês | n8n Community é gratuito para uso próprio; **revender o n8n como serviço** tem restrições de licença, por isso o backend próprio é o caminho preferido |
| Banco + arquivos | Supabase | R$ 0 → US$ 25/mês (Pro) | Projetos gratuitos **pausam após 7 dias sem uso**: inadequado para cliente em produção. Usar o Pro a partir do 1º cliente (custo rateado) |
| IA | Claude Haiku 5.5 / Sonnet 5.5 via API | Por uso | Custo repassado na franquia |
| Domínio | `.ia.br` / `.com.br` ~R$ 40/ano · `.ai` ~US$ 160+ (registro mínimo de 2 anos) | — | **Pendente de autorização** |
| E-mail profissional | Zoho Mail (plano gratuito) ou Google Workspace (~R$ 30/usuário/mês) | R$ 0–30 | Verificar limites atuais do plano gratuito do Zoho |
| CRM da agência | Planilha/CRM local deste repositório | R$ 0 | — |

> Limites de planos gratuitos foram levantados de memória/documentação conhecida até 2026 — **confirme na página de preços de cada ferramenta antes de contratar**.
>
> Ferramentas gratuitas **não são gratuitas para sempre**: o modelo já reserva R$ 60–120 de infra por cliente e R$ 650 de fixos para absorver a migração para planos pagos.
