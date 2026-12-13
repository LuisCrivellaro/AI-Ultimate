// Prospecção (Lead Hunter + Lead Qualifier): empresas reais do OpenStreetMap,
// auditoria do site de cada uma e qualificação 0–100 com justificativa.
// Nunca envia mensagem. A abordagem gerada é um rascunho para o Luis revisar.
import { negocios, cnpj as consultarCnpj, SEGMENTOS } from '../fontes/locais.mjs';
import { auditarSite } from './auditoria-site.mjs';
import { registrarPesquisa, gerarAlertas } from './registro.mjs';
import { normalizarLead } from '../nucleo/esquemas.mjs';
import { upsert, ler, alterar, hoje, agoraISO } from '../nucleo/armazem.mjs';
import { lerConfig } from '../nucleo/config.mjs';

export { SEGMENTOS };

async function emLotes(itens, n, fn) {
  const out = new Array(itens.length);
  let i = 0;
  await Promise.all(Array.from({ length: Math.min(n, itens.length) }, async () => {
    while (i < itens.length) { const k = i++; out[k] = await fn(itens[k], k); }
  }));
  return out;
}

/** Monta o lead a partir dos dados públicos e da auditoria. Separa FATO de HIPÓTESE. */
export function montarLead(emp, auditoria, cfg = lerConfig(), empresaPublica = null) {
  const data = hoje();
  const codigos = [];
  const evidencias = [];
  const problemas = [];
  if (!emp.site) {
    codigos.push('sem-site');
    problemas.push('HIPÓTESE: não tem site (nenhum site cadastrado no OpenStreetMap; confirmar no Google e no Instagram antes de abordar).');
  } else if (auditoria?.erro && !auditoria.problemas?.length) {
    problemas.push(`Não verificado: ${auditoria.erro}`);
  } else if (auditoria) {
    for (const p of auditoria.problemas) {
      codigos.push(p.codigo);
      evidencias.push({ texto: `FATO (visita em ${data}): ${p.texto}`, url: auditoria.url_final || emp.site, fonte: 'Auditoria do site', data });
    }
    if (!auditoria.problemas.length) problemas.push(`Site em bom estado na visita de ${data} (nota ${auditoria.nota}/100).`);
    else problemas.push(...auditoria.problemas.map((p) => `FATO: ${p.texto}.`));
  }
  const agenda = cfg.prospeccao.segmentos_agendamento.includes(emp.segmento);
  if (agenda && !auditoria?.agendamento_online) {
    codigos.push('sem-agendamento');
    problemas.push(`HIPÓTESE: o segmento (${emp.segmento.toLowerCase()}) depende de agenda${emp.site ? ' e o site não mostra agendamento online' : ''}; atendimento e marcação provavelmente são manuais. Confirmar.`);
  }
  const ofertas = cfg.ofertas.filter((o) => o.resolve.some((c) => codigos.includes(c)));
  const temCanal = emp.contatos.length > 0 || emp.redes.length > 0 || Boolean(emp.site);
  const graves = (auditoria?.problemas || []).filter((p) => p.peso >= 6);

  // Qualificação preliminar, regra fixa e explicada. Os agentes podem revisar com mais dados.
  const q = {};
  q.problema = evidencias.length
    ? { nota: Math.min(25, 8 + graves.length * 6 + (evidencias.length - graves.length) * 2), justificativa: `${evidencias.length} problema(s) observados no site, ${graves.length} grave(s): ${(auditoria.problemas || []).map((p) => p.codigo).join(', ')}.`, confianca: 'alta' }
    : !emp.site
      ? { nota: 6, justificativa: 'Sem site no OpenStreetMap. Pode ter site não cadastrado: é hipótese até confirmar.', confianca: 'baixa' }
      : { nota: 0, justificativa: 'Nenhum problema observado no site.', confianca: 'média' };
  // Sem nenhum FATO observado, o encaixe é só hipótese: no máximo 10.
  q.encaixe = { nota: Math.min(evidencias.length ? 20 : 10, ofertas.length * 6 + (agenda ? 4 : 0)), justificativa: ofertas.length ? `Ofertas que resolvem o que foi visto: ${ofertas.map((o) => o.nome).join('; ')}.` : 'Nenhuma oferta cadastrada resolve o que foi observado.', confianca: ofertas.length ? 'média' : 'baixa' };
  const canais = [...emp.contatos.map((c) => c.tipo), ...emp.redes.map((r) => r.rede), emp.site ? 'site' : ''].filter(Boolean);
  q.canal = { nota: canais.length >= 2 ? 15 : canais.length === 1 ? 9 : 0, justificativa: canais.length ? `Canais públicos: ${[...new Set(canais)].join(', ')} (fonte: OpenStreetMap${emp.site ? ' e site' : ''}).` : 'Nenhum canal público encontrado no OpenStreetMap: buscar no Google ou Instagram.', confianca: canais.length ? 'média' : 'baixa' };
  if (empresaPublica?.situacao && !/ATIVA/i.test(empresaPublica.situacao)) {
    q.capacidade = { nota: 0, justificativa: `CNPJ com situação ${empresaPublica.situacao}.`, confianca: 'alta' };
  } else if (empresaPublica?.porte) {
    const porte = String(empresaPublica.porte).toUpperCase();
    const n = /DEMAIS/.test(porte) ? 13 : /PEQUENO|EPP/.test(porte) ? 10 : 6;
    q.capacidade = { nota: n, justificativa: `Porte na Receita: ${empresaPublica.porte}; aberta em ${empresaPublica.abertura}.`, confianca: 'média' };
  } else {
    q.capacidade = { nota: 4, justificativa: 'Sem dado de porte ou faturamento. Enriquecer pelo CNPJ.', confianca: 'baixa' };
  }
  const urg = (auditoria?.problemas || []).reduce((s, p) => s + (p.peso >= 8 ? 6 : p.peso >= 6 ? 4 : 1), 0) + (!emp.site ? 4 : 0);
  q.urgencia = { nota: Math.min(15, urg), justificativa: urg ? 'Calculada pela gravidade do que foi observado (site fora do ar ou vazio pesa mais).' : 'Nada urgente observado.', confianca: evidencias.length ? 'média' : 'baixa' };
  q.confiabilidade = { nota: auditoria && !auditoria.erro ? 8 : empresaPublica ? 7 : 4, justificativa: auditoria && !auditoria.erro ? 'Dados do OpenStreetMap conferidos com uma visita ao site.' : 'Só dados do OpenStreetMap, que podem estar desatualizados.', confianca: 'média' };

  const precos = ofertas.filter((o) => o.preco).map((o) => `${o.nome}: ${o.preco}`);
  const lead = {
    chave: `lead:osm:${emp.osm}`,
    empresa: emp.empresa, segmento: emp.segmento, localizacao: emp.localizacao, site: emp.site,
    redes: emp.redes, contatos: emp.contatos,
    problema: problemas.join(' '), evidencias,
    oportunidade: ofertas.length ? `Vender: ${ofertas.map((o) => o.nome).join(' + ')}.` : 'Sem oportunidade clara com as ofertas atuais.',
    solucao: ofertas.map((o) => o.nome).join('; '),
    valor_estimado: { texto: precos.length ? precos.join(' · ') : 'A definir: preencha os preços das ofertas em Configurações.', classe: 'ESTIMATIVA' },
    abordagem: rascunhoAbordagem(emp, auditoria, ofertas),
    confianca: auditoria && !auditoria.erro ? 'média' : 'baixa',
    fonte: emp.fonte, auditoria, empresa_publica: empresaPublica,
    qualificacao: q,
    origem: { agente: 'Lead Hunter (automático)' },
  };
  return normalizarLead(lead);
}

export function rascunhoAbordagem(emp, auditoria, ofertas) {
  const achados = (auditoria?.problemas || []).slice(0, 2).map((p) => p.texto.charAt(0).toLowerCase() + p.texto.slice(1));
  const linhas = [`Olá, equipe da ${emp.empresa}.`];
  if (achados.length) linhas.push(`Visitei o site de vocês (${auditoria.url_final || emp.site}) e reparei que ${achados.join(' e ')}.`);
  else if (!emp.site) linhas.push(`Procurei a ${emp.empresa} na internet e não encontrei um site próprio.`);
  if (ofertas.length) linhas.push(`Trabalho com ${ofertas[0].nome.charAt(0).toLowerCase()}${ofertas[0].nome.slice(1)} para ${emp.segmento.toLowerCase()}. Posso mostrar em 10 minutos como ficaria para vocês, sem compromisso?`);
  linhas.push('[RASCUNHO: revise, confirme os dados e envie você mesmo pelo canal comercial público. Nada é enviado automaticamente.]');
  return linhas.join('\n');
}

export async function prospectar({ cidade, segmento, limite, auditar }, aoProgresso) {
  const cfg = lerConfig();
  const lim = Math.min(150, Number(limite) || cfg.prospeccao.limite);
  const fazerAuditoria = auditar ?? cfg.prospeccao.auditar_sites;
  if (!cidade || !segmento) throw new Error('Informe cidade e segmento.');
  return registrarPesquisa('prospeccao', { cidade, segmento, limite: lim, auditar: fazerAuditoria }, async ({ fonte, log, pesquisaId }) => {
    const r = await fonte('OpenStreetMap', () => negocios({ cidade, segmento, limite: lim }));
    if (!r) return { resumo: { empresas: 0 } };
    log(`${r.empresas.length} empresas em ${r.lugar.cidade}. ${fazerAuditoria ? 'Visitando os sites...' : ''}`);
    const auditorias = await emLotes(r.empresas, 4, async (e) => (fazerAuditoria && e.site ? auditarSite(e.site).catch((err) => ({ erro: err.message, problemas: [] })) : null));
    const audOk = auditorias.filter((a) => a && !a.erro).length;
    const leads = r.empresas.map((e, k) => { const l = montarLead(e, auditorias[k], cfg); l.origem.pesquisa = pesquisaId; return l; });
    const { novos, atualizados } = upsert('leads', leads, {
      // Lead já conhecido: guarda o trabalho feito (status, notas, histórico) e atualiza a auditoria.
      mesclar: (a, n) => ({ ...a, auditoria: n.auditoria || a.auditoria, contatos: a.contatos?.length ? a.contatos : n.contatos, atualizado_em: agoraISO() }),
    });
    const alertas = gerarAlertas({ leads: novos });
    return {
      resumo: { cidade: r.lugar.cidade, segmento, encontradas_no_mapa: r.total, analisadas: r.empresas.length, sites_auditados: audOk, sem_site_no_mapa: r.empresas.filter((e) => !e.site).length, novos: novos.length, ja_conhecidos: atualizados.length, alertas: alertas.length },
    };
  }, { aoProgresso });
}

/** Reaudita o site de um lead e recalcula a qualificação automática. */
export async function reauditarLead(id) {
  const lead = ler('leads').find((l) => l.id === id);
  if (!lead) throw new Error('Lead não encontrado.');
  if (!lead.site) throw new Error('Lead sem site para auditar.');
  const aud = await auditarSite(lead.site);
  const novo = montarLead({ osm: '', empresa: lead.empresa, segmento: lead.segmento, site: lead.site, localizacao: lead.localizacao, contatos: lead.contatos, redes: lead.redes, fonte: lead.fonte }, aud, lerConfig(), lead.empresa_publica);
  return salvarLead({ ...lead, auditoria: aud, problema: novo.problema, evidencias: novo.evidencias, oportunidade: novo.oportunidade, solucao: novo.solucao, qualificacao: novo.qualificacao.criterios, abordagem: lead.abordagem || novo.abordagem });
}

export async function enriquecerCnpj(id, numero) {
  const dados = await consultarCnpj(numero);
  const lead = ler('leads').find((l) => l.id === id);
  if (!lead) return { dados };
  const q = { ...lead.qualificacao.criterios };
  const novo = montarLead({ osm: '', empresa: lead.empresa, segmento: lead.segmento, site: lead.site, localizacao: lead.localizacao, contatos: lead.contatos, redes: lead.redes, fonte: lead.fonte }, lead.auditoria, lerConfig(), dados);
  q.capacidade = novo.qualificacao.criterios.capacidade;
  return { dados, lead: salvarLead({ ...lead, empresa_publica: dados, qualificacao: q }) };
}

export function salvarLead(dados) {
  let salvo;
  alterar('leads', (lista) => {
    const i = lista.findIndex((l) => l.id === dados.id);
    const anterior = i >= 0 ? lista[i] : null;
    salvo = normalizarLead(dados, anterior);
    if (i >= 0) lista[i] = salvo; else lista.unshift(salvo);
    return lista;
  });
  return salvo;
}
