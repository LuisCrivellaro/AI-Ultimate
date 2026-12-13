// Módulos de inteligência de mercado que rodam sem IA, só com dados reais das fontes:
// Radar de dores (Pain Finder), Negócios internacionais (Trend Hunter), Tendências,
// Validação rápida de demanda (Market Validator) e Concorrentes (Competitor Analyst).
import * as com from '../fontes/comunidades.mjs';
import * as mer from '../fontes/mercado.mjs';
import { registrarPesquisa, gravarSinais, gerarAlertas } from './registro.mjs';
import { lerConfig } from '../nucleo/config.mjs';
import { upsert, uid, agoraISO, ler } from '../nucleo/armazem.mjs';
import { temasRecorrentes } from '../nucleo/texto.mjs';

export async function rodarRadar(op = {}, aoProgresso) {
  const cfg = lerConfig().radar;
  const fontes = { ...cfg.fontes, ...(op.fontes || {}) };
  const dias = op.dias || cfg.dias;
  return registrarPesquisa('radar', { fontes, dias }, async ({ fonte, pesquisaId }) => {
    const itens = [];
    const junta = (r) => { if (Array.isArray(r)) itens.push(...r); };
    if (fontes.hn) junta(await fonte('Hacker News', () => com.hnDores({ consultas: op.consultas_hn || cfg.consultas_hn, dias, forcaMinima: cfg.forca_minima })));
    if (fontes.softwarerecs) junta(await fonte('Software Recommendations', () => com.seRecomendacoes({ dias: Math.min(dias, 30) })));
    if (fontes.appstore) {
      for (const nicho of op.nichos_app_store || cfg.nichos_app_store) junta(await fonte(`App Store: ${nicho}`, () => mer.appDores(nicho)));
    }
    if (fontes.github) junta(await fonte('GitHub Issues', () => com.ghPedidos({ dias: Math.max(dias, 60) })));
    if (fontes.noticias) {
      for (const q of op.consultas_noticias || cfg.consultas_noticias) junta(await fonte(`Notícias: ${q}`, () => mer.noticias(q, { dias })));
    }
    const { novos, atualizados } = gravarSinais(itens, pesquisaId);
    const alertas = gerarAlertas({ sinais: novos });
    return { resumo: { coletados: itens.length, novos: novos.length, ja_conhecidos: atualizados.length, alertas: alertas.length } };
  }, { aoProgresso });
}

export async function rodarInternacional(op = {}, aoProgresso) {
  const cfg = lerConfig().internacional;
  const fontes = { ...cfg.fontes, ...(op.fontes || {}) };
  return registrarPesquisa('internacional', { fontes, dias: cfg.dias }, async ({ fonte, pesquisaId }) => {
    const itens = [];
    const junta = (r) => { if (Array.isArray(r)) itens.push(...r); };
    if (fontes.producthunt) junta(await fonte('Product Hunt', () => mer.phFeed()));
    if (fontes.showhn) junta(await fonte('Show HN', () => com.hnShow({ dias: cfg.dias })));
    if (fontes.github) junta(await fonte('GitHub em alta', () => com.ghEmAlta({ dias: cfg.dias })));
    const { novos, atualizados } = gravarSinais(itens, pesquisaId);
    return { resumo: { coletados: itens.length, novos: novos.length, ja_conhecidos: atualizados.length } };
  }, { aoProgresso });
}

/** Crescimento (%) dos últimos 3 períodos contra os 3 anteriores. */
export function crescimento(serie) {
  if (!serie || serie.length < 6) return null;
  const v = serie.map((p) => p.valor || 0);
  const rec = v.slice(-3).reduce((a, b) => a + b, 0);
  const ant = v.slice(-6, -3).reduce((a, b) => a + b, 0);
  if (ant === 0) return rec > 0 ? 100 : 0;
  return Math.round(((rec - ant) / ant) * 100);
}

export async function rodarTendencias(op = {}, aoProgresso) {
  const termos = op.termos || lerConfig().tendencias.termos;
  return registrarPesquisa('tendencias', { termos }, async ({ fonte }) => {
    const pontos = [];
    const add = (termo, idioma, nomeFonte, serie, extra = {}) => {
      if (!serie) return;
      const total = Array.isArray(serie) ? serie.reduce((a, p) => a + (p.valor || 0), 0) : (serie.recente + serie.anterior);
      const cres = Array.isArray(serie) ? crescimento(serie) : (serie.anterior ? Math.round(((serie.recente - serie.anterior) / serie.anterior) * 100) : (serie.recente ? 100 : 0));
      if (Array.isArray(serie) && nomeFonte.startsWith('Google') && serie.some((p) => p.valor >= 100)) {
        // O feed devolve no máximo 100 itens: com o teto atingido não dá para medir crescimento.
        return pontos.push({ id: uid('T'), chave: `t:${termo}:${nomeFonte}:${agoraISO().slice(0, 10)}`, termo, idioma, fonte: nomeFonte, serie, total, crescimento: null, nota: 'Teto de 100 matérias por mês atingido: volume alto, crescimento não mensurável por esta fonte.', coletado_em: agoraISO(), ...extra });
      }
      pontos.push({ id: uid('T'), chave: `t:${termo}:${nomeFonte}:${agoraISO().slice(0, 10)}`, termo, idioma, fonte: nomeFonte, serie, total, crescimento: cres, coletado_em: agoraISO(), ...extra });
    };
    for (const { termo, idioma } of termos) {
      if (idioma === 'en') {
        add(termo, idioma, 'Hacker News (menções/mês)', await fonte(`HN: ${termo}`, () => com.hnMencoes(termo)));
        add(termo, idioma, 'GitHub (repositórios novos, 90 dias)', await fonte(`GitHub: ${termo}`, () => com.ghCriados(termo)));
      } else {
        add(termo, idioma, 'Google Notícias BR (matérias/mês)', await fonte(`Notícias: ${termo}`, () => mer.noticiasVolume(`"${termo}"`)));
      }
      const artigo = await fonte(`Wikipedia (artigo): ${termo}`, () => mer.wikiArtigo(termo, idioma));
      if (artigo) add(termo, idioma, `Wikipedia ${idioma} (visitas/mês)`, await fonte(`Wikipedia: ${artigo}`, () => mer.wikiAudiencia(artigo, idioma)), { artigo });
    }
    upsert('tendencias', pontos);
    const alertas = gerarAlertas({ tendencias: pontos });
    return { resumo: { termos: termos.length, series: pontos.length, alertas: alertas.length } };
  }, { aoProgresso });
}

/** Validação rápida: procura sinais públicos de demanda e de concorrência para uma ideia. */
export async function validarIdeia({ ideia, termo_en, termo_pt }, aoProgresso) {
  const en = (termo_en || ideia || '').trim();
  const pt = (termo_pt || ideia || '').trim();
  if (!en && !pt) throw new Error('Descreva a ideia ou informe termos de busca.');
  return registrarPesquisa('validacao', { ideia, termo_en: en, termo_pt: pt }, async ({ fonte }) => {
    const r = {};
    r.hn = await fonte('Hacker News (12 meses)', () => com.hnContar(en));
    r.softwarerecs = await fonte('Software Recommendations', () => com.seBuscar(en, 'softwarerecs', 730));
    r.github = await fonte('GitHub (repositórios)', () => com.ghRepos(en, 5));
    r.app_br = await fonte('App Store BR', () => mer.appBuscar(pt, { pais: 'br', limite: 8 }));
    r.app_us = await fonte('App Store EUA', () => mer.appBuscar(en, { pais: 'us', limite: 8 }));
    r.noticias = await fonte('Notícias BR (30 dias)', () => mer.noticias(`"${pt}"`, { dias: 30, max: 50 }));
    const leitura = lerValidacao(r);
    return { resultado: { ...r, leitura }, resumo: { observacoes: leitura.length } };
  }, { aoProgresso });
}

/** Observações factuais (sem nota): o que os números dizem e o que não dizem. */
export function lerValidacao(r) {
  const obs = [];
  if (r.hn) obs.push(`Hacker News: ${r.hn.total} menções em 12 meses${r.hn.total === 0 ? ' (nenhum debate em inglês com esse termo)' : ''}.`);
  if (r.softwarerecs) obs.push(`Software Recommendations: ${r.softwarerecs.total} pedidos de ferramenta em 2 anos com esse termo.`);
  if (r.github) obs.push(`GitHub: ${r.github.total} repositórios. ${r.github.total > 50 ? 'Existem alternativas abertas: diferenciação precisa ser clara.' : ''}`);
  for (const [k, nome] of [['app_br', 'App Store BR'], ['app_us', 'App Store EUA']]) {
    const apps = r[k];
    if (!apps) continue;
    if (!apps.length) { obs.push(`${nome}: nenhum app encontrado (pode ser espaço vazio ou termo ruim).`); continue; }
    const comNota = apps.filter((a) => a.nota != null && a.avaliacoes > 20);
    const media = comNota.length ? (comNota.reduce((s, a) => s + a.nota, 0) / comNota.length).toFixed(1) : null;
    const maior = [...apps].sort((a, b) => b.avaliacoes - a.avaliacoes)[0];
    obs.push(`${nome}: ${apps.length} apps; o mais avaliado é "${maior.nome}" (${maior.avaliacoes} avaliações${maior.nota ? `, nota ${maior.nota.toFixed(1)}` : ''})${media ? `; nota média ${media}` : ''}. Apps com muitas avaliações = mercado que já paga; nota baixa = espaço para fazer melhor.`);
  }
  if (r.noticias) obs.push(`Notícias BR (30 dias): ${r.noticias.length} matérias citando o termo.`);
  obs.push('Isto mede sinais públicos, não intenção de compra. A prova de demanda é alguém aceitar pagar (pré-venda, carta de intenção, lista de espera com sinal).');
  return obs;
}

export async function analisarConcorrentes({ termo, termo_en }, aoProgresso) {
  const pt = (termo || '').trim();
  const en = (termo_en || termo || '').trim();
  if (!pt) throw new Error('Informe o mercado ou produto.');
  return registrarPesquisa('concorrentes', { termo: pt, termo_en: en }, async ({ fonte }) => {
    const r = {};
    r.app_br = await fonte('App Store BR', () => mer.appBuscar(pt, { pais: 'br', limite: 10 })) || [];
    r.app_us = await fonte('App Store EUA', () => mer.appBuscar(en, { pais: 'us', limite: 10 })) || [];
    r.github = await fonte('GitHub', () => com.ghRepos(en, 8));
    // Pontos fracos: avaliações 1–2 estrelas dos 3 apps BR mais avaliados.
    r.fraquezas = [];
    for (const app of [...r.app_br].sort((a, b) => b.avaliacoes - a.avaliacoes).slice(0, 3)) {
      const avs = await fonte(`Avaliações: ${app.nome}`, () => mer.appAvaliacoes(app.id));
      for (const a of (avs || []).filter((x) => x.nota <= 2).slice(0, 6)) r.fraquezas.push({ app: app.nome, url: app.url, estrelas: a.nota, titulo: a.titulo, texto: a.texto.slice(0, 400), data: a.data });
    }
    const ph = ler('sinais').filter((s) => s.fonte === 'Product Hunt' && `${s.titulo} ${s.trecho}`.toLowerCase().includes(en.toLowerCase()));
    r.product_hunt = ph.slice(0, 10).map((s) => ({ titulo: s.titulo, url: s.url, data: s.data_publicacao }));
    return { resultado: r, resumo: { apps: r.app_br.length + r.app_us.length, fraquezas: r.fraquezas.length } };
  }, { aoProgresso });
}

export function temas({ dias = 30, tipos = ['dor', 'pedido-ferramenta', 'avaliacao-ruim'] } = {}) {
  const corte = new Date(Date.now() - dias * 86400000).toISOString();
  const sinais = ler('sinais').filter((s) => tipos.includes(s.tipo) && s.status !== 'descartado' && s.coletado_em >= corte);
  return temasRecorrentes(sinais, { minimo: 3, max: 25 });
}
