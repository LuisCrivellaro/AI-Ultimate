# 07 · Manual de prospecção e CRM

O método completo (fontes, critérios A/B/C, LGPD) está em [`prospecting/README.md`](../prospecting/README.md). Este manual é o passo a passo do dia a dia.

## Ciclo semanal

```
pesquisar (fim de semana) → CSV → gerar-seed.py → Mesclar seed no CRM → abordar (dias úteis) → registrar → follow-up
```

1. **Pesquisar** 10 a 15 escritórios (fontes públicas: site do escritório, diretório Conta Azul, LinkedIn da empresa, Google Maps, CRC).
2. **Registrar** em `prospecting/dados/prospects.csv`, com `fonte` (URL) e `data_pesquisa`. Campo não confirmado = `a verificar`. Sem telefones.
3. **Gerar a seed:** `python3 crm/gerar-seed.py`.
4. **No CRM:** botão **Mesclar seed**. Só os ids novos entram; o que você já registrou não é alterado.
5. **Abordar** os A primeiro, depois os B. Os C precisam ser enriquecidos antes.

## Usando o CRM (`crm/index.html`)

| Aba | Para quê |
|---|---|
| **Painel** | Métricas do funil, receita de implantação, MRR, custos, margem e follow-ups do dia |
| **Funil** | Quadro por etapa. Arraste o card para mudar a etapa, ou abra e troque o status |
| **Lista** | Busca e filtros (status, prioridade); clique no título da coluna para ordenar |
| **Follow-ups** | Vencidos, hoje, próximos 7 dias e leads ativos sem próxima ação |

### No card do lead

- **Registrar contato:** data, canal, código da mensagem (1a, 2a… de `sales/08-mensagens.md`) e um resumo. Se o lead estava em "Encontrado", vai para "Abordado" e o follow-up D+3 úteis é sugerido.
- **Próxima ação + data:** todo lead ativo deve ter. É o que alimenta a aba Follow-ups.
- **Não contatar:** marque se a pessoa pediu para parar. O lead sai de todas as listas de ação.
- **Negócio:** escolher o plano preenche implantação, mensalidade e custo variável (**ESTIMATIVA** do modelo financeiro). "Condição Fundador" aplica 40% de desconto na implantação. Os valores só contam no painel quando o status é "Cliente".
- **Excluir lead:** para pedidos de exclusão (LGPD). Venda perdida vai para "Perdido", não é excluída.

### Como as métricas são calculadas

- Cada lead guarda a **etapa mais avançada** que já alcançou. Um lead que fez reunião e depois foi perdido continua contando em "Reuniões feitas". Assim a conversão entre etapas não some quando alguém desiste.
- **Custos mensais** = custo variável dos clientes + custos fixos (Ajustes; padrão R$ 650, **ESTIMATIVA**).
- **Margem** = MRR − custos, antes de impostos.
- **Abordados nos últimos 7 dias** usa a data em que o lead chegou a "Abordado".

### Dados e backup

- Os dados ficam no `localStorage` do navegador, ligados àquele arquivo. Outro navegador = CRM vazio.
- **Backup JSON** toda semana, salvo em `crm/dados/` (fora do git) e numa cópia privada.
- **Exportar CSV** para abrir em planilha. O CSV traz todas as colunas, inclusive histórico (em JSON), e pode ser reimportado sem perda.
- **Importar** aceita CSV (`,` ou `;`) e JSON. *Mesclar* atualiza por id e adiciona novos; *Substituir tudo* restaura um backup.

## Cuidados

- O repositório é **público**: nada com nome de pessoa fora de `prospecting/dados/` e `crm/dados/`. Confira `git status` antes de qualquer commit.
- Só canais comerciais públicos. Sem listas compradas, sem raspagem em massa, sem disparo automático.
- Revalide dados com mais de 90 dias antes de abordar.
- A cada 6 meses, apague prospects sem interação.

## Pendência

Quando o Luis informar a cidade, refazer a priorização local (seção 7 de `prospecting/README.md`).
