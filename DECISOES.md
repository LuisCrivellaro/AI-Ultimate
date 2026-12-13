# Decisões

Formato: data · decisão · por quê · como reverter. Novas no topo. As decisões antigas da agência estão em `projetos/sinete/documentation/decisoes.md`.

---

### L-008 · 12/12/2026 · Leads: só dados públicos da empresa, abordagem sempre rascunho
**Decisão:** o motor guarda nome, segmento, endereço, site, redes e canais **comerciais** publicados pela própria empresa (OpenStreetMap e o site dela). Não guarda CPF, sócios (o QSA da Receita é descartado), telefone ou e-mail pessoal. Nada é enviado: a abordagem é um rascunho que o Luis revisa e envia por conta própria. "Excluir (LGPD)" apaga os dados e deixa só um registro mínimo para a empresa não voltar numa coleta futura. **Por quê:** LGPD (interesse legítimo exige mínimo necessário e direito de oposição) e o pedido explícito do Luis de não haver disparos automáticos. **Reverter:** não reverter sem análise jurídica.

### L-007 · 12/12/2026 · Fontes: só APIs oficiais e feeds públicos; o resto fica com os agentes
**Decisão:** coleta automática apenas onde há API ou feed aberto que funcionou no teste de 12/12/2026 (HN/Algolia, Stack Exchange, GitHub, App Store, Product Hunt RSS, Google Notícias RSS, Wikimedia, OpenStreetMap, BrasilAPI, sites das empresas respeitando robots.txt). Reddit (403 sem OAuth), Google Trends (sem API), Google Maps (Places é paga), Reclame Aqui e Indie Hackers (Cloudflare), LinkedIn, G2, Capterra, Google Play e plataformas de freela ficam com os agentes, via busca web, com link e data. GDELT foi testado e trocado por Google Notícias (recusou por limite de uso). **Por quê:** respeitar termos de uso e não simular integração que não funciona. **Reverter:** cada fonte nova entra em `motor/fontes/` e no catálogo (`motor/fontes/catalogo.mjs`) só depois de testada; as que pedem conta ou chave só com autorização (ver `docs/FONTES.md`).

### L-006 · 12/12/2026 · Arquitetura: motor Node local + armazém JSON + agentes do Claude Code
**Decisão:** `motor/` (Node, sem dependências) coleta, deduplica, pontua e serve o painel e a API em `127.0.0.1:8792`. Dados em `dados/inteligencia/` (JSON, fora do git). O raciocínio (gerar negócios, validar, qualificar, escrever abordagem) roda nos 10 agentes de `.claude/agents/`, que leem e gravam pelo `motor/cli.mjs`. O painel cria "pedidos" que o Luis executa com `/processar-pedidos`. **Por quê:** custo zero (sem API paga de IA), nada sai do computador, cada parte testável separada, e o motor continua útil sem IA. Substitui L-003 (HTML puro com localStorage). **Limite:** o painel não chama a IA sozinho; a rotina automática só coleta. **Reverter:** os dados são JSON simples; `Configurações → Exportar tudo` gera um backup completo.

### L-005 · 12/12/2026 · AI-Ultimate vira sistema de inteligência comercial
**Decisão:** o foco deixa de ser guardar ideias e passa a ser descobrir oportunidades de mercado, gerar e validar negócios, pesquisar mercado e prospectar clientes. Sugerir negócios, preços, clientes e abordagens faz parte do trabalho. Continua **de uso pessoal** (não é produto para vender). A caixa de ideias e a lista de projetos ficam como função complementar, em "Projetos em Execução". **Por quê:** pedido explícito do Luis em 12/12/2026 ("Reestruturação estratégica"): quer um sistema que descubra o que ele ainda não sabe e gere dinheiro. **Substitui:** L-001. **Reverter:** só por decisão explícita do Luis.

### L-004 · 07/12/2026 · Publicação na Cloudflare cancelada
**Por quê:** o sistema é de uso pessoal e roda no computador do Luis; não precisa estar na internet. O login na Cloudflare não foi concluído e nada foi publicado. **Reverter:** se um dia quiser usar do celular, publicar com acesso protegido por login, com autorização.

### L-003 · 07/12/2026 · Laboratório em HTML puro com localStorage *(substituída por L-006)*
**Por quê:** abria com dois cliques, sem servidor. Os dados antigos são copiados para o servidor na primeira abertura de Projetos; a cópia no navegador não é apagada.

### L-002 · 07/12/2026 · Material da agência Sinete arquivado em `projetos/sinete/`
**Por quê:** foi feito sob a premissa errada de que o projeto era para vender. Nada foi apagado: virou o primeiro projeto (arquivado) da biblioteca. Hoje serve de referência de método de prospecção. **Reverter:** reativar só com decisão explícita do Luis.

### L-001 · 07/12/2026 · AI-Ultimate é de uso pessoal, não comercial *(substituída por L-005)*
O sistema continua de uso pessoal, mas o objetivo agora inclui gerar negócios e clientes.
