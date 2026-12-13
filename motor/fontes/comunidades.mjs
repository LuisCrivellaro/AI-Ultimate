// Fontes de comunidades e desenvolvedores: Hacker News (Algolia), Stack Exchange, GitHub.
// Todas são APIs públicas e gratuitas, usadas dentro dos limites de cada uma.
import { buscar, desde } from '../nucleo/http.mjs';
import { limparHTML, cortar, detectarDor } from '../nucleo/texto.mjs';

const HN = 'https://hn.algolia.com/api/v1';

/** Comentários e posts do HN com frases de dor. */
export async function hnDores({ consultas, dias = 30, porConsulta = 40, forcaMinima = 3 }) {
  const ts = desde(dias);
  const saida = [];
  for (const q of consultas) {
    const url = `${HN}/search_by_date?query=${encodeURIComponent(q)}&tags=(comment,story,ask_hn)&numericFilters=created_at_i>${ts}&hitsPerPage=${porConsulta}`;
    const d = await buscar(url);
    for (const h of d.hits || []) {
      const texto = limparHTML(h.comment_text || h.story_text || '');
      const titulo = h.title || h.story_title || '';
      const dor = detectarDor(`${titulo}\n${texto}`, { bonus: (h.points || 0) > 50 ? 1 : 0 });
      if (dor.forca < forcaMinima) continue;
      saida.push({
        fonte: 'Hacker News', tipo: h.comment_text ? 'dor' : 'pedido-ferramenta',
        titulo: cortar(titulo || texto, 140), trecho: cortar(texto || titulo, 600),
        url: `https://news.ycombinator.com/item?id=${h.objectID}`,
        data_publicacao: h.created_at, idioma: 'en', consulta: q,
        engajamento: { pontos: h.points || 0, comentarios: h.num_comments || 0 },
        forca: dor.forca, termos: dor.termos,
      });
    }
  }
  return saida;
}

/** Lançamentos "Show HN" recentes com tração. */
export async function hnShow({ dias = 14, minPontos = 30 } = {}) {
  const url = `${HN}/search?tags=show_hn&numericFilters=created_at_i>${desde(dias)},points>${minPontos}&hitsPerPage=50`;
  const d = await buscar(url);
  return (d.hits || []).map((h) => ({
    fonte: 'Show HN', tipo: 'lancamento', titulo: cortar(String(h.title || '').replace(/^Show HN:\s*/i, ''), 160),
    trecho: cortar(limparHTML(h.story_text || ''), 500), url: `https://news.ycombinator.com/item?id=${h.objectID}`,
    link_produto: h.url || '', data_publicacao: h.created_at, idioma: 'en',
    engajamento: { pontos: h.points || 0, comentarios: h.num_comments || 0 }, forca: 0, termos: [],
  }));
}

/** Quantas vezes um termo apareceu no HN em cada janela de 30 dias (mais antiga primeiro). */
export async function hnMencoes(termo, janelas = 6) {
  const serie = [];
  const agora = Math.floor(Date.now() / 1000);
  for (let k = janelas; k >= 1; k--) {
    const ini = agora - k * 30 * 86400;
    const fim = ini + 30 * 86400;
    const d = await buscar(`${HN}/search?query=${encodeURIComponent(`"${termo}"`)}&numericFilters=created_at_i>${ini},created_at_i<=${fim}&hitsPerPage=0`);
    serie.push({ inicio: new Date(ini * 1000).toISOString().slice(0, 10), valor: d.nbHits || 0 });
  }
  return serie;
}

export async function hnContar(termo, dias = 365) {
  const d = await buscar(`${HN}/search?query=${encodeURIComponent(`"${termo}"`)}&numericFilters=created_at_i>${desde(dias)}&hitsPerPage=5`);
  return { total: d.nbHits || 0, exemplos: (d.hits || []).map((h) => ({ titulo: h.title || h.story_title || cortar(limparHTML(h.comment_text), 100), url: `https://news.ycombinator.com/item?id=${h.objectID}` })) };
}

const SE = 'https://api.stackexchange.com/2.3';

/** Perguntas recentes do Software Recommendations: cada uma é alguém pedindo uma ferramenta. */
export async function seRecomendacoes({ dias = 14, max = 60 } = {}) {
  const d = await buscar(`${SE}/questions?order=desc&sort=creation&site=softwarerecs&pagesize=${Math.min(100, max)}&fromdate=${desde(dias)}&filter=withbody`);
  return (d.items || []).map((q) => {
    const texto = limparHTML(q.body);
    const dor = detectarDor(`${q.title}\n${texto}`, { bonus: 3 });
    return {
      fonte: 'Stack Exchange · Software Recommendations', tipo: 'pedido-ferramenta',
      titulo: cortar(limparHTML(q.title), 160), trecho: cortar(texto, 600), url: q.link,
      data_publicacao: new Date(q.creation_date * 1000).toISOString(), idioma: 'en',
      engajamento: { pontos: q.score || 0, comentarios: q.answer_count || 0, visualizacoes: q.view_count || 0 },
      forca: dor.forca, termos: dor.termos, tags: q.tags || [],
    };
  });
}

/** Busca em qualquer site Stack Exchange (validação de demanda). */
export async function seBuscar(termo, site = 'stackoverflow', dias = 365) {
  const d = await buscar(`${SE}/search/advanced?order=desc&sort=relevance&q=${encodeURIComponent(termo)}&site=${site}&pagesize=5&fromdate=${desde(dias)}&filter=total`);
  const lista = await buscar(`${SE}/search/advanced?order=desc&sort=relevance&q=${encodeURIComponent(termo)}&site=${site}&pagesize=5&fromdate=${desde(dias)}`);
  return { total: d.total || 0, exemplos: (lista.items || []).map((q) => ({ titulo: limparHTML(q.title), url: q.link })) };
}

const GH = 'https://api.github.com';

/** Pedidos de funcionalidade muito apoiados (reações) em projetos abertos. */
export async function ghPedidos({ dias = 60, minReacoes = 50 } = {}) {
  const dataMin = new Date(Date.now() - dias * 86400000).toISOString().slice(0, 10);
  const q = `is:issue is:open label:enhancement,feature,"feature request" reactions:>${minReacoes} created:>${dataMin}`;
  const d = await buscar(`${GH}/search/issues?q=${encodeURIComponent(q)}&sort=reactions&order=desc&per_page=30`, { cabecalhos: { Accept: 'application/vnd.github+json' } });
  return (d.items || []).map((i) => {
    const repo = (i.repository_url || '').split('/repos/')[1] || '';
    return {
      fonte: 'GitHub Issues', tipo: 'pedido-ferramenta', titulo: cortar(`${repo}: ${i.title}`, 160),
      trecho: cortar(limparHTML(i.body || ''), 500), url: i.html_url, data_publicacao: i.created_at, idioma: 'en',
      engajamento: { pontos: i.reactions?.total_count || 0, comentarios: i.comments || 0 }, forca: 3, termos: ['pedido muito apoiado'],
    };
  });
}

/** Repositórios novos que ganharam estrelas rápido. */
export async function ghEmAlta({ dias = 14, minEstrelas = 150 } = {}) {
  const dataMin = new Date(Date.now() - dias * 86400000).toISOString().slice(0, 10);
  const d = await buscar(`${GH}/search/repositories?q=${encodeURIComponent(`created:>${dataMin} stars:>${minEstrelas}`)}&sort=stars&order=desc&per_page=30`, { cabecalhos: { Accept: 'application/vnd.github+json' } });
  return (d.items || []).map((r) => ({
    fonte: 'GitHub', tipo: 'lancamento', titulo: cortar(`${r.full_name}: ${r.description || ''}`, 160), trecho: cortar(r.description || '', 400),
    url: r.html_url, link_produto: r.homepage || '', data_publicacao: r.created_at, idioma: 'en',
    engajamento: { pontos: r.stargazers_count || 0, comentarios: r.forks_count || 0 }, forca: 0, termos: [], tags: r.topics || [],
  }));
}

/** Repositórios por termo (concorrentes e alternativas abertas). */
export async function ghRepos(termo, max = 8) {
  const d = await buscar(`${GH}/search/repositories?q=${encodeURIComponent(termo)}&sort=stars&order=desc&per_page=${max}`, { cabecalhos: { Accept: 'application/vnd.github+json' } });
  return { total: d.total_count || 0, itens: (d.items || []).map((r) => ({ nome: r.full_name, url: r.html_url, descricao: r.description || '', estrelas: r.stargazers_count, atualizado: r.pushed_at, site: r.homepage || '' })) };
}

/** Repositórios criados com o termo em duas janelas de 90 dias (crescimento). */
export async function ghCriados(termo) {
  const dia = (n) => new Date(Date.now() - n * 86400000).toISOString().slice(0, 10);
  const conta = async (a, b) => (await buscar(`${GH}/search/repositories?q=${encodeURIComponent(`${termo} created:${a}..${b}`)}&per_page=1`, { cabecalhos: { Accept: 'application/vnd.github+json' } })).total_count || 0;
  return { anterior: await conta(dia(180), dia(91)), recente: await conta(dia(90), dia(0)) };
}
