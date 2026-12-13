# Fluxos de uso

Sempre com o servidor ligado: `node motor/servidor.mjs` → `http://127.0.0.1:8792/`.

## 1. Descobrir oportunidades (diário)

1. Dashboard → **Descobrir novas oportunidades**. O motor coleta dores (HN, Stack Exchange, GitHub, App Store, notícias) e cria um pedido.
2. No Claude Code: `/descobrir` (ou `/processar-pedidos`). O Opportunity Hunter cruza os sinais, o Pain Finder confere as dores, o Business Generator escreve os negócios com os 25 itens e o Feasibility Analyst ajusta prazo e custo.
3. Gerador de Negócios: abra cada oportunidade, leia as pendências e as notas cortadas, mude o status.

Atalho: no Radar, marque vários sinais e clique em **Gerar negócio com os selecionados**.

## 2. Validar antes de construir

1. Validação de Negócios → descreva a ideia → **Validar agora**: sinais públicos em ~30 s (HN, pedidos de ferramenta, App Store BR/EUA, GitHub, notícias).
2. **Validação profunda com agentes** (`/validar`): concorrentes com preço, tamanho de mercado com a conta, e um teste de pré-venda de 7 a 14 dias.
3. Se passar: na oportunidade, **Virar projeto** (cria em Projetos em Execução e marca "Em execução"). Para a pasta: `python scripts/novo-projeto.py "Nome"`.

## 3. Prospectar clientes

1. Configurações: cidades de prospecção e **preço de cada oferta** (sem preço, o valor fica "a definir").
2. Prospecção → cidade + segmento → **Buscar e analisar**. O motor busca no OpenStreetMap, visita os sites e pré-qualifica.
   - Atalhos: **Vender sites** (segmentos favoritos), **Vender agentes de IA** (negócios de agenda), **Vender automações** (pedido aos agentes).
3. Leads Qualificados: ordene pela nota. No lead: confira os FATOS, consulte o CNPJ se quiser, ajuste a abordagem, **Copiar abordagem**.
4. **Você** envia pelo canal publicado pela empresa e muda o status (Abordado → Respondeu → Reunião → Proposta → Cliente/Perdido).
5. Para uma abordagem mais cuidadosa: **Abordagem com agente** (`/abordagem <id>`).

Regras: só canais comerciais publicados; pedido de exclusão → **Excluir (LGPD)**; "não tenho interesse" → status **Não contatar**.

## 4. Tendências e negócios internacionais (semanal)

1. Tendências → **Atualizar tendências** (alguns minutos). Termos em Configurações (`termo | en` ou `termo | pt`).
2. Negócios Internacionais → **Coletar lançamentos** (Product Hunt, Show HN, GitHub em alta). Em cada um: **Adaptar ao Brasil** (pedido) ou **Concorrentes no Brasil**.
3. `/internacional` faz os dois e propõe adaptações com evidência.

## 5. Rotina automática

- Com o servidor aberto, ele confere a agenda a cada 30 min (Configurações → Rotina).
- Sem o servidor aberto: Agendador de Tarefas do Windows rodando `node motor/cli.mjs rotina` na pasta do projeto, uma vez por dia. Ver `scripts/agendar-rotina.ps1` (não é criado sozinho: rode você, se quiser).
- O relatório diário vai para `dados/inteligencia/relatorios/AAAA-MM-DD.md` e aparece em Histórico.

## 6. Ideias soltas e projetos

Projetos em Execução guarda os projetos (inclusive os que vieram de oportunidades) e uma caixa de ideias rápida. Cada ideia tem **Validar**, que leva para a Validação.
