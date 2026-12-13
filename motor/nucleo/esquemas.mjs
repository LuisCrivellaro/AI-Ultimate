// Estrutura obrigatória de oportunidades (25 itens) e de leads, com normalização e validação.
// Nada é inventado aqui: campo vazio fica vazio e entra na lista de pendências.
import { pontuarOportunidade, pontuarLead } from './pontuacao.mjs';
import { uid, agoraISO, hash } from './armazem.mjs';
import { slug } from './texto.mjs';

export const CLASSES = ['FATO', 'ESTIMATIVA', 'HIPÓTESE'];
export const MODELOS_NEGOCIO = ['SaaS', 'Micro-SaaS', 'Aplicativo', 'Agente de IA', 'Automação empresarial', 'Serviço digital', 'Criação de sites', 'Produto digital', 'Extensão de navegador', 'Ferramenta B2B', 'Negócio B2C', 'Assinatura', 'API', 'Solução de nicho', 'Outro'];
export const MERCADOS = ['Brasil', 'Internacional', 'Adaptar ao Brasil'];
export const STATUS_OPORTUNIDADE = ['Nova', 'Em validação', 'Validada', 'Em execução', 'Descartada'];
export const STATUS_LEAD = ['Encontrado', 'Qualificado', 'Abordar', 'Abordado', 'Respondeu', 'Reunião', 'Proposta', 'Cliente', 'Perdido', 'Não contatar'];

// Os 25 itens, na ordem pedida. [chave, rótulo]
export const CAMPOS_OPORTUNIDADE = [
  ['nome', 'Nome provisório'], ['resumo', 'Resumo executivo'], ['problema', 'Problema identificado'],
  ['evidencias', 'Evidências reais'], ['fontes', 'Fontes e links'], ['solucao', 'Solução proposta'],
  ['publico_alvo', 'Público-alvo'], ['cliente_ideal', 'Perfil do cliente ideal'], ['concorrentes', 'Concorrentes'],
  ['diferenciais', 'Diferenciais competitivos'], ['monetizacao', 'Modelo de monetização'], ['preco', 'Estimativa de preço'],
  ['potencial_receita', 'Potencial de receita'], ['investimento_inicial', 'Investimento inicial'],
  ['complexidade_tecnica', 'Complexidade técnica'], ['tempo_mvp', 'Tempo para o MVP'],
  ['tempo_primeira_venda', 'Tempo para a primeira venda'], ['aquisicao', 'Estratégia de aquisição'],
  ['primeiros_clientes', 'Potenciais primeiros clientes'], ['validacao_comercial', 'Estratégia de validação comercial'],
  ['riscos', 'Riscos e obstáculos'], ['plano_execucao', 'Plano de execução'], ['tecnologias', 'Tecnologias recomendadas'],
  ['automacao_escalabilidade', 'Automação e escalabilidade'], ['pontuacao', 'Pontuação final'],
];

const txt = (v) => (v == null ? '' : String(v).trim());
const lista = (v) => (Array.isArray(v) ? v : v ? [v] : []).map((x) => (typeof x === 'string' ? x.trim() : x)).filter((x) => x !== '' && x != null);
const listaTxt = (v) => lista(v).map((x) => (typeof x === 'string' ? x : txt(x.texto || x.passo || JSON.stringify(x))));
function classificado(v, padrao = 'ESTIMATIVA') {
  if (v == null || v === '') return { texto: '', classe: padrao };
  if (typeof v === 'string') return { texto: v.trim(), classe: padrao };
  const classe = String(v.classe || '').toUpperCase().replace('HIPOTESE', 'HIPÓTESE');
  return { texto: txt(v.texto), classe: CLASSES.includes(classe) ? classe : padrao, ...(v.fonte ? { fonte: txt(v.fonte) } : {}) };
}
function evidencias(v) {
  return lista(v).map((e) => (typeof e === 'string' ? { texto: e, url: '' } : {
    texto: txt(e.texto || e.trecho), url: txt(e.url), fonte: txt(e.fonte), data: txt(e.data), sinal_id: txt(e.sinal_id),
  })).filter((e) => e.texto || e.url);
}
function vazio(v) {
  if (v == null) return true;
  if (typeof v === 'string') return !v.trim();
  if (Array.isArray(v)) return v.length === 0;
  if (typeof v === 'object' && 'texto' in v) return !v.texto;
  return false;
}

export function normalizarOportunidade(r, anterior = null) {
  const ev = evidencias(r.evidencias);
  // Uma estimativa só pode ser FATO se trouxer a URL de onde veio.
  const est = (v) => { const c = classificado(v); if (c.classe === 'FATO' && !/^https?:/i.test(c.fonte || '')) c.classe = 'ESTIMATIVA'; return c; };
  const fontes = [...new Set([...lista(r.fontes).map(txt), ...ev.map((e) => e.url)].filter((u) => /^https?:\/\//i.test(u)))];
  const o = {
    id: anterior?.id || r.id || uid('O'),
    nome: txt(r.nome),
    resumo: txt(r.resumo),
    problema: txt(r.problema),
    evidencias: ev,
    fontes,
    solucao: txt(r.solucao),
    publico_alvo: txt(r.publico_alvo),
    cliente_ideal: txt(r.cliente_ideal),
    concorrentes: lista(r.concorrentes).map((c) => (typeof c === 'string' ? { nome: c, url: '', observacao: '' } : { nome: txt(c.nome), url: txt(c.url), observacao: txt(c.observacao || c.obs || c.preco) })),
    diferenciais: listaTxt(r.diferenciais),
    monetizacao: txt(r.monetizacao),
    preco: est(r.preco),
    potencial_receita: est(r.potencial_receita),
    investimento_inicial: est(r.investimento_inicial),
    complexidade_tecnica: { nivel: ['baixa', 'média', 'alta'].includes(r.complexidade_tecnica?.nivel) ? r.complexidade_tecnica.nivel : (typeof r.complexidade_tecnica === 'string' ? r.complexidade_tecnica : ''), justificativa: txt(r.complexidade_tecnica?.justificativa) },
    tempo_mvp: est(r.tempo_mvp),
    tempo_primeira_venda: est(r.tempo_primeira_venda),
    aquisicao: txt(r.aquisicao),
    primeiros_clientes: lista(r.primeiros_clientes).map((c) => (typeof c === 'string' ? { descricao: c, onde: '', lead_id: '' } : { descricao: txt(c.descricao), onde: txt(c.onde), lead_id: txt(c.lead_id) })),
    validacao_comercial: listaTxt(r.validacao_comercial),
    riscos: listaTxt(r.riscos),
    plano_execucao: listaTxt(r.plano_execucao),
    tecnologias: listaTxt(r.tecnologias),
    automacao_escalabilidade: txt(r.automacao_escalabilidade),
    pontuacao: null,
    // metadados
    modelo_negocio: MODELOS_NEGOCIO.includes(r.modelo_negocio) ? r.modelo_negocio : (r.modelo_negocio ? 'Outro' : ''),
    mercado: MERCADOS.includes(r.mercado) ? r.mercado : 'Brasil',
    nicho: txt(r.nicho),
    origem: { agente: txt(r.origem?.agente || r.agente), sinais: lista(r.origem?.sinais).map(txt), pedido_id: txt(r.origem?.pedido_id), pesquisa: txt(r.origem?.pesquisa) },
    status: STATUS_OPORTUNIDADE.includes(r.status) ? r.status : (anterior?.status || 'Nova'),
    notas: txt(r.notas ?? anterior?.notas),
    criado_em: anterior?.criado_em || r.criado_em || agoraISO(),
    atualizado_em: agoraISO(),
  };
  o.chave = anterior?.chave || r.chave || `op:${slug(o.nome, 50)}:${hash(o.problema.toLowerCase()).slice(0, 8)}`;
  o.pontuacao = pontuarOportunidade(r.pontuacao?.criterios || r.pontuacao || {}, o.evidencias);
  o.pendencias = CAMPOS_OPORTUNIDADE.filter(([k]) => k !== 'pontuacao' && vazio(o[k])).map(([, rot]) => rot);
  if (o.evidencias.some((e) => !e.url)) o.pendencias.push('Evidências sem link (não contam para a demanda)');
  return o;
}

export function validarOportunidade(r) {
  const erros = [];
  if (!txt(r.nome)) erros.push('nome é obrigatório');
  if (!txt(r.problema)) erros.push('problema é obrigatório');
  if (!txt(r.solucao)) erros.push('solucao é obrigatória');
  return erros;
}

export function normalizarLead(r, anterior = null) {
  const ev = evidencias(r.evidencias);
  const l = {
    id: anterior?.id || r.id || uid('L'),
    empresa: txt(r.empresa),
    segmento: txt(r.segmento),
    localizacao: { cidade: txt(r.localizacao?.cidade ?? r.cidade), uf: txt(r.localizacao?.uf ?? r.uf), endereco: txt(r.localizacao?.endereco ?? r.endereco) },
    site: txt(r.site),
    redes: lista(r.redes).map((x) => (typeof x === 'string' ? { rede: '', url: x } : { rede: txt(x.rede), url: txt(x.url) })),
    contatos: lista(r.contatos).map((x) => ({ tipo: txt(x.tipo), valor: txt(x.valor), fonte: txt(x.fonte) })).filter((x) => x.valor),
    problema: txt(r.problema),
    evidencias: ev,
    oportunidade: txt(r.oportunidade),
    solucao: txt(r.solucao),
    valor_estimado: classificado(r.valor_estimado),
    abordagem: txt(r.abordagem),
    confianca: ['baixa', 'média', 'alta'].includes(r.confianca) ? r.confianca : 'baixa',
    qualificacao: null,
    auditoria: r.auditoria || anterior?.auditoria || null,
    empresa_publica: r.empresa_publica || anterior?.empresa_publica || null,
    fonte: txt(r.fonte),
    status: STATUS_LEAD.includes(r.status) ? r.status : (anterior?.status || 'Encontrado'),
    nao_contatar: Boolean(r.nao_contatar ?? anterior?.nao_contatar),
    oportunidade_id: txt(r.oportunidade_id ?? anterior?.oportunidade_id),
    historico: Array.isArray(r.historico) ? r.historico : (anterior?.historico || []),
    notas: txt(r.notas ?? anterior?.notas),
    origem: { agente: txt(r.origem?.agente || r.agente), pesquisa: txt(r.origem?.pesquisa), pedido_id: txt(r.origem?.pedido_id) },
    coletado_em: anterior?.coletado_em || r.coletado_em || agoraISO(),
    atualizado_em: agoraISO(),
  };
  if (l.nao_contatar) l.status = 'Não contatar';
  l.chave = anterior?.chave || r.chave || `lead:${slug(l.empresa, 50)}:${slug(l.localizacao.cidade, 30)}`;
  l.qualificacao = pontuarLead(r.qualificacao?.criterios || r.qualificacao || {}, l.evidencias);
  return l;
}

export function validarLead(r) {
  const erros = [];
  if (!txt(r.empresa)) erros.push('empresa é obrigatória');
  if (!txt(r.fonte) && !evidencias(r.evidencias).some((e) => e.url)) erros.push('lead precisa de fonte (URL de onde os dados foram lidos)');
  return erros;
}

/** Modelos vazios para os agentes preencherem. */
export function modeloOportunidade() {
  return {
    nome: '', resumo: '', problema: '',
    evidencias: [{ texto: 'trecho ou dado observado', url: 'https://...', fonte: 'Hacker News | App Store | ...', data: 'AAAA-MM-DD', sinal_id: '' }],
    fontes: [], solucao: '', publico_alvo: '', cliente_ideal: '',
    concorrentes: [{ nome: '', url: '', observacao: 'preço público, nota, ponto fraco (com fonte)' }],
    diferenciais: [], monetizacao: '',
    preco: { texto: '', classe: 'ESTIMATIVA' }, potencial_receita: { texto: '', classe: 'ESTIMATIVA' },
    investimento_inicial: { texto: '', classe: 'ESTIMATIVA' },
    complexidade_tecnica: { nivel: 'baixa | média | alta', justificativa: '' },
    tempo_mvp: { texto: '', classe: 'ESTIMATIVA' }, tempo_primeira_venda: { texto: '', classe: 'ESTIMATIVA' },
    aquisicao: '', primeiros_clientes: [{ descricao: '', onde: '', lead_id: '' }],
    validacao_comercial: [], riscos: [], plano_execucao: [], tecnologias: [], automacao_escalabilidade: '',
    pontuacao: Object.fromEntries(['demanda', 'monetizacao', 'velocidade_venda', 'facilidade_dev', 'facilidade_aquisicao', 'baixo_investimento', 'diferenciacao', 'escalabilidade', 'automacao'].map((k) => [k, { nota: 0, justificativa: '', confianca: 'baixa' }])),
    modelo_negocio: MODELOS_NEGOCIO.join(' | '), mercado: MERCADOS.join(' | '), nicho: '',
    origem: { agente: '', sinais: [], pedido_id: '', pesquisa: '' },
  };
}

export function modeloLead() {
  return {
    empresa: '', segmento: '', localizacao: { cidade: '', uf: '', endereco: '' }, site: '',
    redes: [{ rede: 'instagram', url: '' }], contatos: [{ tipo: 'e-mail comercial | formulário | WhatsApp do site', valor: '', fonte: 'https://...' }],
    problema: '', evidencias: [{ texto: '', url: 'https://...', data: 'AAAA-MM-DD' }],
    oportunidade: '', solucao: '', valor_estimado: { texto: '', classe: 'ESTIMATIVA' }, abordagem: '',
    confianca: 'baixa | média | alta', fonte: 'https://...',
    qualificacao: Object.fromEntries(['problema', 'encaixe', 'canal', 'capacidade', 'urgencia', 'confiabilidade'].map((k) => [k, { nota: 0, justificativa: '', confianca: 'baixa' }])),
    origem: { agente: '', pesquisa: '', pedido_id: '' },
  };
}
