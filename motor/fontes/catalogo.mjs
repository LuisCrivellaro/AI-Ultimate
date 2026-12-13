// Catálogo honesto das fontes: o que roda sozinho, o que só os agentes alcançam
// (busca web no Claude Code) e o que está indisponível, com o motivo e a alternativa.
// Situação verificada em 12/12/2026 a partir deste computador.

export const FONTES = [
  { nome: 'Hacker News', modo: 'automática', como: 'API pública da Algolia', uso: 'dores, pedidos de ferramenta, Show HN, menções ao longo do tempo', limite: 'sem chave' },
  { nome: 'Stack Exchange · Software Recommendations', modo: 'automática', como: 'API pública v2.3', uso: 'pessoas pedindo ferramentas que não acham', limite: '300 requisições/dia sem chave', nova: true },
  { nome: 'GitHub', modo: 'automática', como: 'API REST de busca', uso: 'pedidos de funcionalidade muito apoiados, repositórios em alta, alternativas abertas', limite: '10 buscas/min sem token' },
  { nome: 'App Store', modo: 'automática', como: 'iTunes Search API e feed público de avaliações', uso: 'concorrentes, notas, avaliações de 1 e 2 estrelas (BR e EUA)', limite: 'sem chave' },
  { nome: 'Product Hunt', modo: 'automática', como: 'feed Atom público', uso: 'lançamentos do dia no exterior', limite: 'a API GraphQL exige token (gratuito, precisa de conta): não usada' },
  { nome: 'Google Notícias', modo: 'automática', como: 'RSS público de busca (Brasil, pt-BR)', uso: 'notícias recentes e matérias por mês sobre um termo', limite: 'até 100 itens por consulta; o GDELT foi testado e recusou por limite de uso', nova: true },
  { nome: 'Wikipedia (audiência)', modo: 'automática', como: 'API de pageviews da Wikimedia', uso: 'interesse do público num tema, mês a mês (substitui parte do Google Trends)', limite: 'sem chave', nova: true },
  { nome: 'OpenStreetMap', modo: 'automática', como: 'Nominatim + Overpass', uso: 'empresas locais por segmento e cidade, com site e contatos públicos (substitui o Google Maps)', limite: '1 req/s no Nominatim; Overpass às vezes lotado (o motor tenta de novo)', nova: true },
  { nome: 'Sites das empresas', modo: 'automática', como: 'uma visita à página inicial, respeitando robots.txt', uso: 'auditoria: HTTPS, celular, WhatsApp, formulário, ano do rodapé, velocidade', limite: '4 sites por vez' },
  { nome: 'CNPJ (BrasilAPI)', modo: 'automática', como: 'BrasilAPI (dados abertos da Receita)', uso: 'situação, porte, CNAE e data de abertura de um lead (sem dados de sócios)', limite: 'sem chave', nova: true },
  { nome: 'Reddit', modo: 'agente', como: 'busca web do Claude Code', uso: 'reclamações e pedidos em subreddits', limite: 'API JSON respondeu 403 sem OAuth. Alternativa gratuita: criar um app "script" no Reddit (precisa de conta) e integrar depois' },
  { nome: 'Indie Hackers', modo: 'agente', como: 'busca web', uso: 'receitas e histórias de negócios pequenos', limite: 'site protegido por Cloudflare (403): não acessamos direto' },
  { nome: 'Reclame Aqui', modo: 'agente', como: 'busca web', uso: 'reclamações recorrentes de empresas e setores no Brasil', limite: 'protegido por Cloudflare (403) e termos proíbem raspagem' },
  { nome: 'Google Trends', modo: 'agente', como: 'busca web / consulta manual', uso: 'interesse de busca', limite: 'sem API oficial; endpoint interno respondeu 404. Substituído por Wikipedia, HN, GitHub e Google Notícias' },
  { nome: 'Google Maps', modo: 'agente', como: 'busca web', uso: 'conferir se um lead tem site, avaliações e horário', limite: 'Places API é paga (crédito mensal, exige cartão): não contratada. Substituído por OpenStreetMap' },
  { nome: 'LinkedIn', modo: 'agente', como: 'páginas públicas de empresa via busca web', uso: 'porte e área da empresa', limite: 'sem API para isso; termos proíbem raspagem. Nada automático' },
  { nome: 'G2 e Capterra', modo: 'agente', como: 'busca web', uso: 'avaliações de softwares B2B e preços públicos', limite: 'sem API gratuita' },
  { nome: 'Google Play', modo: 'agente', como: 'busca web', uso: 'apps e avaliações no Android', limite: 'sem API oficial de busca; raspagem não implementada' },
  { nome: 'Upwork, Fiverr e Workana', modo: 'agente', como: 'busca web', uso: 'o que empresas estão contratando (demanda de serviço)', limite: 'RSS do Upwork foi descontinuado; sem API pública' },
  { nome: 'Relatórios de mercado e fóruns especializados', modo: 'agente', como: 'busca web', uso: 'tamanho de mercado e contexto', limite: 'citar sempre o link e a data' },
];
