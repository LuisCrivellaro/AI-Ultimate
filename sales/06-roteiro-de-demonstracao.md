# Roteiro de demonstração (7 minutos)

> As demonstrações rodam no navegador, com **dados fictícios**, e **não estão ligadas a WhatsApp, IA ou sistema real**. Diga isso uma vez, sem pedir desculpas: é exatamente o que a página informa.
> Personalize sempre: acrescente `?escritorio=Nome%20do%20Escritório` ao link. O nome aparece no cabeçalho do assistente e passa de uma demo para a outra.
> Site local: `http://localhost:4321` (veja [`documentation/`](../documentation/)). Depois de publicado, use o domínio.

## Abertura (20 s)

> "Vou mostrar com o nome de vocês. Os clientes e os números são fictícios. No escritório, isso roda no WhatsApp oficial, com as mensagens que vocês aprovarem."

## 1. Coleta de Documentos · 3 min (o módulo principal)

**Link:** `/demonstracoes/coleta/?escritorio=[Nome]`

| Passo | Clique | O que dizer |
|---|---|---|
| 1 | Mostrar o painel com 8 clientes e o checklist | "Cada cliente tem a lista do que precisa mandar no mês. Isso vem do diagnóstico." |
| 2 | **Executar etapa D-5** | "Cinco dias antes do prazo, o assistente lembra só quem ainda não mandou. Ninguém da equipe precisou lembrar de lembrar." |
| 3 | Mostrar as respostas chegando e os documentos ficando verdes | "O cliente responde no próprio WhatsApp. O assistente identifica o que é extrato, nota, ponto e marca no checklist." |
| 4 | **Usar uma NF-e de exemplo** (ou soltar um XML de NF-e) | "Aqui ele leu de verdade um XML de nota: emitente, número, valor. No piloto, é assim com os arquivos dos clientes de vocês." |
| 5 | Executar as etapas seguintes até **D+2** | "Quem não mandou depois do último lembrete vira tarefa para a equipe. A equipe só entra onde precisa de gente." |
| 6 | Apontar as métricas | "Isso aqui é o que vocês veriam no fim do mês: quantos completos, quantos lembretes, quantos precisaram de pessoa." |

**Pergunta de checagem:** "Esse D+2 é o momento em que hoje alguém começa a ligar para o cliente?"

## 2. Atendente de 1º nível · 2 min

**Link:** `/demonstracoes/atendimento/?escritorio=[Nome]`

| Passo | Clique | O que dizer |
|---|---|---|
| 1 | Chip **"Me manda a guia do imposto deste mês?"** | "Pergunta de rotina: responde na hora, com a guia que a equipe já gerou." |
| 2 | Abrir o painel **Por dentro** | "Vocês veem por que ele respondeu: qual resposta aprovada usou e com que confiança." |
| 3 | Chip **"Vale a pena mudar de regime com a reforma tributária?"** | "Pergunta técnica: ele **não** responde. Passa para a pessoa do fiscal com o resumo. Essa é a regra mais importante." |
| 4 | Ligar a opção **22h (fora do horário)** | "Fora do horário, a rotina continua sendo respondida, e o resto fica na fila para a manhã seguinte." |

**Pergunta de checagem:** "Quais seriam as 3 primeiras perguntas que vocês colocariam aí?"

## 3. Triagem e Resumo · 1 min 30 s

**Link:** `/demonstracoes/triagem/?escritorio=[Nome]`

| Passo | Clique | O que dizer |
|---|---|---|
| 1 | **Processar a fila da manhã** | "Doze mensagens misturadas viram filas por setor, com urgência e resumo de uma linha." |
| 2 | Apontar a notificação fiscal marcada como urgente | "O que tem prazo sobe. O 'obrigado' não ocupa ninguém." |
| 3 | Mostrar o **resumo do dia para o sócio** | "Isso aqui chega para você no fim do dia." |
| 4 | (Se houver tempo) digitar no campo de teste uma mensagem que o sócio ditar e clicar em **Classificar** | Deixe o sócio testar. Se errar, diga: "Na implantação, a classificação é feita por IA treinada com os setores de vocês. Aqui é uma versão simplificada por palavras-chave." |

## Encerramento da demo (10 s)

> "É isso. Do que você viu, o que mais pesaria no dia a dia de vocês?"

Ouça a resposta e vá para a proposta ([`04-roteiro-de-reuniao.md`](04-roteiro-de-reuniao.md), 16:00).

## Se algo der errado

| Problema | Saída |
|---|---|
| Página não carrega | Ter as 3 abas abertas antes. Plano B: apresentação da oferta, slide 4, com os links. |
| O sócio digita algo que a demo classifica mal | "Boa, esse é o tipo de caso que entra na base no diagnóstico. A demo usa regras simples; a versão real usa IA restrita ao que vocês aprovarem." Nunca diga que a demo usa IA. |
| Perguntam se "já está ligado no WhatsApp" | "Não, isso é a demonstração. Ligar no WhatsApp oficial de vocês é a primeira semana do piloto." |
| Pedem para usar com os próprios clientes já | "É exatamente o piloto: 30 dias, 50 clientes." |
