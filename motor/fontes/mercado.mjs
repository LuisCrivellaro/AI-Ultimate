// Fontes de mercado: App Store (busca e avaliações), Product Hunt (feed público),
// Wikipedia (audiência como sinal de interesse) e Google Notícias (volume de matérias).
import { buscar } from '../nucleo/http.mjs';
import { limparHTML, cortar, detectarDor } from '../nucleo/texto.mjs';

/** Apps na App Store por termo e país (API pública de busca da Apple). */
export async function appBuscar(termo, { pais = 'br', limite = 10 } = {}) {
  const d = await buscar(`https://itunes.apple.com/search?term=${encodeURIComponent(termo)}&entity=software&country=${pais}&limit=${limite}`);
  return (d.results || []).map((a) => ({
    id: a.trackId, nome: a.trackName, desenvolvedor: a.sellerName || a.artistName, url: a.trackViewUrl,
    preco: a.formattedPrice || (a.price ? `${a.price} ${a.currency}` : 'Grátis'), nota: a.averageUserRating ?? null,
    avaliacoes: a.userRatingCount ?? 0, genero: a.primaryGenre, atualizado: a.currentVersionReleaseDate, pais,
    descricao: cortar(a.description, 300),
  }));
}

/** Avaliações recentes de um app (feed público da Apple). Sem nome de autor. */
export async function appAvaliacoes(id, { pais = 'br' } = {}) {
  const d = await buscar(`https://itunes.apple.com/${pais}/rss/customerreviews/id=${id}/sortBy=mostRecent/json`);
  const entradas = [].concat(d.feed?.entry || []);
  return entradas.filter((e) => e['im:rating']).map((e) => ({
    nota: Number(e['im:rating'].label), titulo: e.title?.label || '', texto: e.content?.label || '',
    versao: e['im:version']?.label || '', data: e.updated?.label || '', id: e.id?.label || '',
  }));
}

/** Avaliações ruins (1–2 estrelas) dos apps mais relevantes para um nicho: dor real de usuário. */
export async function appDores(nicho, { pais = 'br', apps = 4 } = {}) {
  // Jogos e entretenimento não interessam aqui: geram ruído nas dores.
  const lista = (await appBuscar(nicho, { pais, limite: apps + 3 })).filter((a) => !/jogo|game|entreten|entertain/i.test(a.genero || '')).slice(0, apps);
  const saida = [];
  for (const app of lista) {
    let avs = [];
    try { avs = await appAvaliacoes(app.id, { pais }); } catch { continue; }
    for (const a of avs.filter((x) => x.nota <= 2)) {
      const dor = detectarDor(`${a.titulo}\n${a.texto}`, { bonus: 2 });
      saida.push({
        fonte: `App Store (${pais.toUpperCase()})`, tipo: 'avaliacao-ruim',
        titulo: cortar(`${app.nome}: ${a.titulo}`, 160), trecho: cortar(a.texto, 600),
        url: app.url, chave_extra: a.id, data_publicacao: a.data, idioma: pais === 'br' ? 'pt' : 'en', consulta: nicho,
        engajamento: { pontos: app.avaliacoes, nota_app: app.nota, estrelas: a.nota }, forca: dor.forca, termos: dor.termos,
        produto: { nome: app.nome, nota: app.nota, avaliacoes: app.avaliacoes, preco: app.preco },
      });
    }
  }
  return saida;
}

/** Lançamentos do dia no Product Hunt (feed Atom público). */
export async function phFeed() {
  const xml = await buscar('https://www.producthunt.com/feed', { tipo: 'texto' });
  const entradas = xml.split('<entry>').slice(1);
  const tag = (s, t) => (s.match(new RegExp(`<${t}[^>]*>([\\s\\S]*?)</${t}>`)) || [])[1] || '';
  return entradas.map((e) => {
    const link = (e.match(/<link[^>]*href="([^"]+)"/) || [])[1] || '';
    const conteudo = limparHTML(limparHTML(tag(e, 'content'))).replace(/\s*Discussion\s*\|\s*Link\s*$/i, '');
    return {
      fonte: 'Product Hunt', tipo: 'lancamento', titulo: cortar(limparHTML(tag(e, 'title')), 160), trecho: cortar(conteudo, 400),
      url: link, data_publicacao: tag(e, 'published'), idioma: 'en', engajamento: {}, forca: 0, termos: [],
    };
  }).filter((x) => x.url);
}

/** Acha o artigo da Wikipedia mais próximo de um termo. */
export async function wikiArtigo(termo, idioma = 'pt') {
  const d = await buscar(`https://${idioma}.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(termo)}&format=json&srlimit=5`);
  // Só aceita artigo cujo título contenha uma palavra relevante do termo; senão a série mediria outra coisa.
  const norm = (x) => x.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const palavras = norm(termo).split(/\W+/).filter((w) => w.length > 2 && !['para', 'com', 'the', 'and'].includes(w));
  const ok = (d.query?.search || []).find((r) => palavras.some((w) => norm(r.title).split(/\W+/).includes(w)));
  return ok?.title || null;
}

/** Visualizações mensais de um artigo nos últimos 12 meses completos. */
export async function wikiAudiencia(artigo, idioma = 'pt') {
  const fim = new Date(); fim.setDate(1);
  const ini = new Date(fim); ini.setMonth(ini.getMonth() - 12);
  const f = (d) => d.toISOString().slice(0, 10).replace(/-/g, '');
  const titulo = encodeURIComponent(artigo.replace(/ /g, '_'));
  const d = await buscar(`https://wikimedia.org/api/rest_v1/metrics/pageviews/per-article/${idioma}.wikipedia/all-access/user/${titulo}/monthly/${f(ini)}/${f(fim)}`);
  return (d.items || []).map((i) => ({ inicio: `${i.timestamp.slice(0, 4)}-${i.timestamp.slice(4, 6)}-01`, valor: i.views }));
}

/** Notícias recentes (RSS público do Google Notícias, Brasil). */
export async function noticias(consulta, { dias = 30, max = 20 } = {}) {
  const q = `${consulta} when:${dias}d`;
  const xml = await buscar(`https://news.google.com/rss/search?q=${encodeURIComponent(q)}&hl=pt-BR&gl=BR&ceid=BR:pt-419`, { tipo: 'texto' });
  return lerItensRss(xml).slice(0, max).map((a) => ({
    fonte: `Notícias · ${a.veiculo || 'Google Notícias'}`, tipo: 'noticia', titulo: cortar(a.titulo.replace(/\s+-\s+[^-]+$/, ''), 180), trecho: '',
    url: a.link, data_publicacao: a.data ? new Date(a.data).toISOString() : '', idioma: 'pt', consulta, engajamento: {}, forca: 0, termos: [],
  }));
}

/** Quantas matérias por mês citam o termo (últimos 6 meses; o feed devolve no máximo 100 por consulta). */
export async function noticiasVolume(consulta, { meses = 6 } = {}) {
  const serie = [];
  const hoje = new Date();
  for (let k = meses; k >= 1; k--) {
    const ini = new Date(hoje.getFullYear(), hoje.getMonth() - k + 1, 1);
    const fim = new Date(hoje.getFullYear(), hoje.getMonth() - k + 2, 1);
    const f = (d) => d.toLocaleDateString('sv-SE');
    const xml = await buscar(`https://news.google.com/rss/search?q=${encodeURIComponent(`${consulta} after:${f(ini)} before:${f(fim)}`)}&hl=pt-BR&gl=BR&ceid=BR:pt-419`, { tipo: 'texto' });
    serie.push({ inicio: f(ini), valor: lerItensRss(xml).length });
  }
  return serie;
}

export function lerItensRss(xml) {
  const tag = (s, t) => ((s.match(new RegExp(`<${t}[^>]*>([\\s\\S]*?)</${t}>`)) || [])[1] || '').replace(/<!\[CDATA\[|\]\]>/g, '').trim();
  return String(xml).split('<item>').slice(1).map((it) => ({
    titulo: limparHTML(tag(it, 'title')), link: tag(it, 'link'), data: tag(it, 'pubDate'), veiculo: limparHTML(tag(it, 'source')),
  })).filter((x) => x.link);
}
