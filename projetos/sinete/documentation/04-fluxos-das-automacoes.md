# 04 · Fluxo das automações

Os 3 módulos da "Central de Atendimento e Documentos" ([`strategy/oferta-comercial.md`](../strategy/oferta-comercial.md) §3). Para cada um: o fluxo na implantação real (desenho proposto, ainda não construído) e como a demonstração simula esse fluxo.

> **Demos são simulações.** Rodam no navegador, com dados fictícios e regras de palavras-chave no lugar da IA. Nunca diga ou sugira que estão ligadas a WhatsApp, sistema contábil ou IA real.

## Regras comuns aos três módulos

- Canal: **só a WhatsApp Cloud API oficial da Meta**, no número do escritório (D-005).
- Mensagem iniciada pelo escritório fora da janela de 24 h: só com **modelo aprovado pela Meta**.
- A IA nunca dá orientação tributária, contábil ou jurídica. Fora da base aprovada → humano, com resumo.
- Tudo registrado (quem, quando, o quê) e visível para o escritório.
- Dados mínimos, retenção definida em contrato, exclusão no encerramento (anexo LGPD de [`sales/03-contrato-modelo.md`](../sales/03-contrato-modelo.md)).

## 1. Coleta de Documentos

**Problema:** todo mês a equipe cobra extrato, nota e folha de ponto cliente a cliente.

### Fluxo real (proposto)

```
Cadastro (no onboarding)
  empresa-cliente → contato no WhatsApp → lista de documentos do mês (por regime/atividade)

Régua mensal (agendador), para cada empresa com pendência:
  D-5  modelo "lembrete inicial"        → lista do que falta
  D-2  modelo "2º lembrete"             → só para quem ainda falta
  D0   modelo "último aviso"
  D+2  tarefa para a equipe             → a pessoa responsável assume

Recebimento (webhook da Meta):
  arquivo chega → baixa e guarda no armazenamento do escritório
               → IA identifica o tipo (extrato, NF-e, NFS-e, CT-e, cartão, ponto…)
               → XML de NF-e/CT-e: lê os campos e confere
               → confiança alta: marca no checklist e responde "recebi o extrato de novembro"
               → confiança baixa: fila de revisão humana
Painel: quem está completo, quem falta, o que veio, o que está em revisão
```

### Na demo (`/demonstracoes/coleta/`)

| Real | Demo |
|---|---|
| Régua com modelos da Meta | Botão "Executar etapa" percorre D-5, D-2, D0, D+2 |
| IA lê PDF, foto e XML | Classificação pelo **nome do arquivo** (`website/src/scripts/documentos.ts`), mais leitura de XML de exemplo |
| Fila de revisão | Arquivo não reconhecido vai para "Para a equipe" |
| Painel | Métricas na tela: documentos recebidos, clientes completos, lembretes, encaminhamentos |

## 2. Atendente de 1º nível

**Problema:** a equipe passa o dia respondendo "enviou minha guia?" e "quando vence?".

### Fluxo real (proposto)

```
Mensagem do cliente (webhook)
  → identifica a empresa pelo número cadastrado
  → IA interpreta a intenção
  → busca na BASE APROVADA (guias, prazos, documentos, honorários, DP, IRPF…)
       ├── coberto pela base  → responde com o texto aprovado + dados da empresa
       │                        (guia do mês já gerada pela equipe, pendências, vencimento)
       ├── pedido de humano   → encaminha na hora
       └── técnico ou fora    → NÃO improvisa: "vou passar para a [pessoa]"
                                + resumo para o responsável do setor
  → registra: intenção, fonte da resposta, confiança, ação
```

A base de conhecimento é escrita pela Sinete e **aprovada pelo escritório** no onboarding, com revisão periódica (até 4 atualizações/mês no Essencial).

### Na demo (`/demonstracoes/atendimento/`)

| Real | Demo |
|---|---|
| IA interpreta a pergunta | Palavras-chave por item da base (KB-01 a KB-06 em `website/src/scripts/atendimento.ts`) |
| Dados reais da empresa | Clientes fictícios com guia, regime, pendências |
| Prazo de vencimento | Calculado; se cair em fim de semana, vai para o próximo dia útil (coberto por teste) |
| Encaminhamento | Mostra para quem iria e o resumo |

## 3. Triagem e Resumo (plano Profissional)

**Problema:** mensagens se perdem no celular de cada um e o sócio não vê o volume.

### Fluxo real (proposto)

```
Toda mensagem que não foi resolvida no 1º nível
  → IA classifica: setor (Comercial, Fiscal, DP, Contábil, Societário, Financeiro, Atendimento)
                   urgência (alta, média, baixa) e assunto
  → resumo de uma linha com valores, datas e o pedido
  → vai para a fila do responsável (painel, e-mail ou sistema do escritório)
  → resumo diário para o sócio: volume por setor, urgências, gargalos
Mensal: volume por setor, tempo de primeira resposta, pendências (entra no relatório de resultados)
```

### Na demo (`/demonstracoes/triagem/`)

| Real | Demo |
|---|---|
| Classificação por IA | Regras de palavras-chave por setor (`website/src/scripts/triagem.ts`) |
| Urgência | Termos de urgência; possível cliente novo (Comercial) nunca fica com urgência baixa |
| Resumo | Extrai datas e valores da mensagem |
| Fila e resumo diário | Quadro por setor com as urgências no topo |

## Métricas de cada módulo (para o relatório mensal)

| Módulo | Métricas | Onde reportar |
|---|---|---|
| Coleta | % de empresas completas até o dia X; documentos recebidos; lembretes enviados; itens em revisão | [`sales/11-relatorio-de-resultados.md`](../sales/11-relatorio-de-resultados.md) |
| Atendente | Conversas; % resolvidas sem humano; encaminhamentos por motivo | idem |
| Triagem | Volume por setor; tempo de primeira resposta; urgências | idem |

Números do cliente só a partir de medição real. A linha de base é coletada no diagnóstico, antes de ligar o assistente.
