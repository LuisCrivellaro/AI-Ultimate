// Registro comum: histórico de pesquisas, gravação de sinais sem duplicar e alertas.
import { ler, alterar, upsert, uid, agoraISO, hash } from '../nucleo/armazem.mjs';
import { lerConfig } from '../nucleo/config.mjs';

/**
 * Roda uma pesquisa e guarda no histórico o que foi pedido, o que cada fonte devolveu e os erros.
 * @param {string} tipo
 * @param {object} parametros
 * @param {(ctx: {fonte: Function, log: Function}) => Promise<object>} fn
 */
export async function registrarPesquisa(tipo, parametros, fn, { aoProgresso } = {}) {
  const p = { id: uid('P'), tipo, parametros, inicio: agoraISO(), fim: null, status: 'rodando', fontes: {}, resumo: {}, resultado: null, erros: [] };
  const log = (msg) => { aoProgresso?.(msg); };
  /** Roda uma fonte isolada: erro numa fonte não derruba as outras. */
  const fonte = async (nome, f) => {
    const t0 = Date.now();
    log(`Consultando ${nome}...`);
    try {
      const r = await f();
      const n = Array.isArray(r) ? r.length : (r?.total ?? r?.itens?.length ?? null);
      p.fontes[nome] = { ok: true, itens: n, ms: Date.now() - t0 };
      log(`${nome}: ${n ?? 'ok'}`);
      return r;
    } catch (e) {
      p.fontes[nome] = { ok: false, erro: e.message, ms: Date.now() - t0 };
      p.erros.push(`${nome}: ${e.message}`);
      log(`${nome}: erro (${e.message})`);
      return null;
    }
  };
  try {
    const out = await fn({ fonte, log, pesquisaId: p.id });
    p.resumo = out?.resumo || {};
    p.resultado = out?.resultado ?? null;
    p.status = p.erros.length && Object.values(p.fontes).every((f) => !f.ok) ? 'falhou' : p.erros.length ? 'parcial' : 'ok';
  } catch (e) {
    p.status = 'falhou';
    p.erros.push(e.message);
  }
  p.fim = agoraISO();
  alterar('pesquisas', (l) => [p, ...l]);
  // Coleta feita à mão também conta para a agenda: evita repetir a mesma coleta logo depois.
  if (['radar', 'internacional', 'tendencias'].includes(tipo) && p.status !== 'falhou') alterar('agenda', (a) => ({ ...a, [tipo]: p.fim }));
  return p;
}

/** Converte itens brutos das fontes em sinais e grava sem duplicar (chave = URL). */
export function gravarSinais(itens, pesquisaId) {
  const agora = agoraISO();
  const sinais = itens.filter(Boolean).map((x) => ({
    id: uid('S'),
    chave: `sinal:${hash(`${x.url}#${x.chave_extra || ''}`)}`,
    fonte: x.fonte, tipo: x.tipo, titulo: x.titulo, trecho: x.trecho || '', url: x.url,
    link_produto: x.link_produto || '', data_publicacao: x.data_publicacao || '', idioma: x.idioma || '',
    consulta: x.consulta || '', engajamento: x.engajamento || {}, forca: x.forca || 0, termos: x.termos || [],
    tags: x.tags || [], produto: x.produto || null,
    status: 'novo', oportunidades: [], pesquisa: pesquisaId, coletado_em: agora,
  }));
  return upsert('sinais', sinais, {
    // Já visto: mantém status e vínculos, atualiza só o engajamento.
    mesclar: (a, n) => ({ ...a, engajamento: n.engajamento, forca: Math.max(a.forca || 0, n.forca || 0), atualizado_em: agora }),
  });
}

/** Cria alertas a partir do que acabou de chegar. Não duplica (chave por item). */
export function gerarAlertas({ sinais = [], leads = [], oportunidades = [], tendencias = [] }) {
  const c = lerConfig().alertas;
  const novos = [];
  const add = (chave, tipo, titulo, texto, ref) => novos.push({ id: uid('A'), chave, tipo, titulo, texto, ref, lido: false, criado_em: agoraISO() });
  for (const s of sinais) if ((s.forca || 0) >= c.forca_sinal) add(`a:${s.chave}`, 'sinal', `Dor forte: ${s.titulo}`, `${s.fonte} · força ${s.forca}/10 · ${s.termos.join(', ')}`, { colecao: 'sinais', id: s.id, url: s.url });
  for (const l of leads) if ((l.qualificacao?.total || 0) >= c.lead) add(`a:${l.chave}`, 'lead', `Lead quente: ${l.empresa}`, `${l.segmento} · ${l.localizacao?.cidade} · ${l.qualificacao.total}/100`, { colecao: 'leads', id: l.id });
  for (const o of oportunidades) if ((o.pontuacao?.total || 0) >= c.oportunidade) add(`a:${o.chave}`, 'oportunidade', `Oportunidade forte: ${o.nome}`, `${o.pontuacao.total}/100 · confiança ${o.pontuacao.confianca}`, { colecao: 'oportunidades', id: o.id });
  for (const t of tendencias) if (t.crescimento != null && t.crescimento >= c.crescimento_tendencia && t.total >= 20) add(`a:t:${t.termo}:${t.fonte}:${t.coletado_em.slice(0, 7)}`, 'tendencia', `Em alta: ${t.termo}`, `${t.fonte}: +${t.crescimento}% nos últimos 3 meses`, { colecao: 'tendencias', id: t.id });
  if (!novos.length) return [];
  return upsert('alertas', novos, { mesclar: (a) => a }).novos;
}

export function estadoGeral() {
  const sinais = ler('sinais');
  const ops = ler('oportunidades');
  const leads = ler('leads');
  const pesquisas = ler('pesquisas');
  const semana = new Date(Date.now() - 7 * 86400000).toISOString();
  return {
    sinais: { total: sinais.length, novos7d: sinais.filter((s) => s.coletado_em >= semana).length, nao_vistos: sinais.filter((s) => s.status === 'novo').length, fortes: sinais.filter((s) => s.forca >= 7 && s.status !== 'descartado').length },
    oportunidades: { total: ops.length, fortes: ops.filter((o) => o.pontuacao?.total >= 75).length, promissoras: ops.filter((o) => o.pontuacao?.total >= 55).length, em_validacao: ops.filter((o) => o.status === 'Em validação').length },
    leads: { total: leads.length, quentes: leads.filter((l) => l.qualificacao?.total >= 70 && !l.nao_contatar).length, qualificados: leads.filter((l) => l.qualificacao?.total >= 50 && !l.nao_contatar).length, em_contato: leads.filter((l) => ['Abordado', 'Respondeu', 'Reunião', 'Proposta'].includes(l.status)).length },
    alertas_nao_lidos: ler('alertas').filter((a) => !a.lido).length,
    pedidos_pendentes: ler('pedidos').filter((p) => p.status === 'pendente').length,
    ultima_pesquisa: pesquisas[0] ? { tipo: pesquisas[0].tipo, fim: pesquisas[0].fim, status: pesquisas[0].status } : null,
  };
}
