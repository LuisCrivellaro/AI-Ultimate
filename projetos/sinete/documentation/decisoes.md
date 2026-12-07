# Registro de decisões

Formato: data · decisão · por quê · como reverter. Decisões novas entram no topo.

---

### D-009 · 06/12/2026 · CRM em arquivo único com localStorage
**Por quê:** custo zero, funciona offline abrindo do disco, nenhum dado pessoal sai do computador do Luis. Exportação e importação em CSV e JSON evitam dependência do navegador. **Limite:** sem sincronização entre aparelhos e backup manual. **Reverter:** importar o CSV exportado em qualquer CRM (HubSpot gratuito, planilha); os nomes das colunas são os mesmos de `prospecting/dados/prospects.csv`.

### D-008 · 06/12/2026 · Dados de prospecção e CRM fora do git
**Por quê:** o repositório no GitHub é público (respondeu HTTP 200 sem login) e a lista traz nomes de sócios e diretores. `prospecting/dados/` e `crm/dados/` estão no `.gitignore`; só o método e os scripts são versionados. **Reverter:** só se o repositório virar privado, e mesmo assim avaliar a LGPD antes.

### D-007 · 06/12/2026 · Hospedagem do site: Cloudflare Pages (não Vercel Hobby)
**Por quê:** o plano Hobby da Vercel proíbe uso comercial; Cloudflare Pages é gratuito e permite. **Reverter:** o site é estático, então migra para qualquer host em minutos.

### D-006 · 06/12/2026 · Demos com dados simulados, sem chamar IA real
**Por quê:** custo zero, nenhuma chave exposta no navegador e comportamento previsível em reunião. Todas as telas mostram o selo "Demonstração · dados fictícios". **Reverter:** criar um endpoint de backend com chave em variável de ambiente.

### D-005 · 06/12/2026 · Produção somente com a WhatsApp Cloud API oficial da Meta
**Por quê:** bibliotecas não oficiais (Baileys, Evolution e similares) violam os termos do WhatsApp e arriscam o banimento do número do cliente. Esse é um risco reputacional inaceitável para quem vende confiança. **Reverter:** não reverter.

### D-004 · 06/12/2026 · Nome definitivo "Sinete"
**Por quê:** escolhido pelo Luis entre as 5 opções de [`branding/01-opcoes-de-nome.md`](../branding/01-opcoes-de-nome.md). Selo que autentica documento: conversa com a rotina contábil, é curto e tem domínios `.ia.br` e `.tec.br` livres na checagem de 06/12/2026. **Pendente:** busca no INPI (classes 35, 42, 9) antes de material impresso; registro de domínio só com autorização. **Reverter:** trocar o nome em `website/src/data/site.ts`, nos SVGs de `branding/assets/` e buscar "Sinete" no repositório.

### D-003 · 06/12/2026 · Preço: implantação + mensalidade com franquia de uso
**Por quê:** a implantação financia o início com R$ 0 de investimento; a mensalidade gera receita recorrente; a franquia protege a margem contra reajustes da Meta e dos provedores de IA. Valores a validar nas 5 primeiras reuniões. **Reverter:** ajustar em `finance/modelo.py` e `strategy/oferta-comercial.md`.

### D-002 · 06/12/2026 · Oferta: Central de Atendimento e Documentos (3 módulos)
**Por quê:** a cobrança de documentos é a dor mensal e mensurável que gera ROI fácil de demonstrar; atendimento de rotina e triagem completam a solução. Entrada via Piloto Fundador de R$ 1.900, abatível. **Reverter:** os módulos são independentes; dá para vender só um.

### D-001 · 06/12/2026 · Nicho: escritórios contábeis de médio porte
**Por quê:** maior nota no ranking (62/70): urgência datada (Reforma Tributária), decisor acessível, processo mensal padronizável. Advocacia fica como 2º nicho (mesmo produto). Detalhes em `research/01-relatorio-de-mercado.md`. **Reverter:** se 20 abordagens bem-feitas não gerarem 2 reuniões, reavaliar contra advocacia.
