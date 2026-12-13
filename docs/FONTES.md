# Fontes, dependências e limites

Testadas em 12/12/2026. O catálogo usado pelo painel fica em `motor/fontes/catalogo.mjs` (Configurações → Fontes).

## Automáticas (o motor coleta sozinho, sem conta e sem custo)

| Fonte | Como | Uso | Limite conhecido |
|---|---|---|---|
| Hacker News | API pública da Algolia | dores, "Ask HN", Show HN, menções por mês | sem chave |
| Stack Exchange · Software Recommendations | API v2.3 | pessoas pedindo ferramentas que não acham | 300 requisições/dia sem chave |
| GitHub | API REST de busca | pedidos de funcionalidade com muitos votos, repositórios novos, alternativas abertas | 10 buscas/min sem token (o motor espera 7 s entre buscas) |
| App Store (BR e EUA) | iTunes Search API + feed de avaliações | concorrentes, notas, avaliações de 1 e 2 estrelas | sem chave; só as avaliações mais recentes |
| Product Hunt | feed Atom público | lançamentos do dia | a API GraphQL exige token: não usada |
| Google Notícias | RSS de busca (pt-BR) | notícias recentes e matérias por mês | até 100 itens por consulta: séries que batem 100 não mostram crescimento |
| Wikipedia | API de pageviews da Wikimedia | interesse do público por mês | só termos que têm artigo próprio |
| OpenStreetMap | Nominatim + Overpass | empresas locais por segmento e cidade, com site e contato públicos | 1 req/s no Nominatim; Overpass às vezes lotado (até 4 tentativas, ~40 s por busca); **cobertura no Brasil é parcial**: muitas empresas não estão no mapa ou estão sem site |
| Sites das empresas | uma visita à página inicial | auditoria de HTTPS, celular, WhatsApp, formulário, agendamento, ano do rodapé, velocidade | respeita robots.txt; 4 sites por vez |
| BrasilAPI (CNPJ) | dados abertos da Receita | situação, porte, CNAE, abertura | sem chave; os dados de sócios são descartados |

## Com os agentes (busca web do Claude Code, sempre com link e data)

| Fonte | Por que não é automática | Alternativa gratuita para automatizar |
|---|---|---|
| Reddit | API JSON responde 403 e o RSS 404/429 sem OAuth | criar um app "script" gratuito no Reddit (precisa de conta: **pedir autorização**) e usar a API oficial |
| Google Trends | sem API oficial; endpoint interno 404 | substituído por Wikipedia + HN + GitHub + Google Notícias; consulta manual em trends.google.com |
| Google Maps | Places API é paga (exige cartão) | substituído por OpenStreetMap; o agente confere no Google pela busca web |
| Reclame Aqui | Cloudflare (403) e termos proíbem raspagem | busca web por reclamações públicas |
| Indie Hackers | Cloudflare (403) | busca web |
| LinkedIn | sem API para isso; termos proíbem raspagem | só páginas públicas de empresa via busca web |
| G2, Capterra | sem API gratuita | busca web |
| Google Play | sem API oficial de busca | busca web |
| Upwork, Fiverr, Workana | RSS do Upwork descontinuado; sem API pública | busca web por pedidos recorrentes |
| Relatórios, fóruns, comunidades | variam | busca web |

Também funcionam e podem entrar depois: Lobsters e dev.to (APIs abertas).

## O que exige autorização do Luis antes

- Criar conta ou chave (Reddit, Product Hunt GraphQL, token do GitHub para mais buscas por minuto).
- Qualquer serviço pago (Google Places, SerpAPI, bases de empresas).
- Qualquer envio de mensagem, e-mail ou formulário.

Se uma fonte falhar, a pesquisa fica "parcial" e o erro aparece no Histórico. O motor nunca preenche com dados inventados.
