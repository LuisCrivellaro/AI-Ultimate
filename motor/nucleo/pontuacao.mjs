// Pontuação de oportunidades (0–100) e qualificação de leads (0–100).
// Regra central: nota alta exige evidência. O servidor aplica tetos quando faltam provas
// e avisa o que foi cortado, em vez de aceitar a nota que veio.

export const CRITERIOS_OPORTUNIDADE = [
  { id: 'demanda', nome: 'Demanda comprovada', max: 20 },
  { id: 'monetizacao', nome: 'Potencial de monetização', max: 15 },
  { id: 'velocidade_venda', nome: 'Velocidade para primeira venda', max: 15 },
  { id: 'facilidade_dev', nome: 'Facilidade de desenvolvimento', max: 10 },
  { id: 'facilidade_aquisicao', nome: 'Facilidade de aquisição de clientes', max: 10 },
  { id: 'baixo_investimento', nome: 'Baixo investimento inicial', max: 10 },
  { id: 'diferenciacao', nome: 'Diferenciação competitiva', max: 10 },
  { id: 'escalabilidade', nome: 'Escalabilidade', max: 5 },
  { id: 'automacao', nome: 'Potencial de automação', max: 5 },
];

export const CRITERIOS_LEAD = [
  { id: 'problema', nome: 'Problema evidenciado', max: 25 },
  { id: 'encaixe', nome: 'Encaixe com o que posso oferecer', max: 20 },
  { id: 'canal', nome: 'Canal público de contato', max: 15 },
  { id: 'capacidade', nome: 'Sinais de capacidade de pagar', max: 15 },
  { id: 'urgencia', nome: 'Urgência e impacto', max: 15 },
  { id: 'confiabilidade', nome: 'Confiabilidade dos dados', max: 10 },
];

export const CONFIANCAS = ['baixa', 'média', 'alta'];
const normConf = (c) => {
  const v = String(c || '').toLowerCase().replace('media', 'média');
  return CONFIANCAS.includes(v) ? v : 'baixa';
};

/** Quantas evidências têm URL e de quantos domínios distintos. */
export function contarEvidencias(evidencias = []) {
  const validas = (evidencias || []).filter((e) => /^https?:\/\//i.test(e?.url || ''));
  const dominios = new Set(validas.map((e) => { try { return new URL(e.url).host.replace(/^www\./, ''); } catch { return ''; } }));
  return { total: validas.length, dominios: dominios.size };
}

/** Teto da nota de demanda conforme as evidências com link. */
export function tetoDemanda(evidencias) {
  const { total, dominios } = contarEvidencias(evidencias);
  if (total === 0) return { teto: 4, motivo: 'sem evidência com link: demanda no máximo 4' };
  if (total === 1) return { teto: 10, motivo: '1 evidência com link: demanda no máximo 10' };
  if (total < 4 || dominios < 2) return { teto: 15, motivo: 'menos de 4 evidências ou de 2 fontes diferentes: demanda no máximo 15' };
  return { teto: 20, motivo: '' };
}

function pontuar(criterios, entrada = {}, tetos = {}) {
  const avisos = [];
  const itens = {};
  let total = 0;
  for (const c of criterios) {
    const e = entrada[c.id] || {};
    let nota = Math.round(Number(e.nota));
    if (!Number.isFinite(nota)) nota = 0;
    nota = Math.max(0, Math.min(c.max, nota));
    const justificativa = String(e.justificativa || '').trim();
    let confianca = normConf(e.confianca);
    if (nota > 0 && justificativa.length < 15) {
      avisos.push(`${c.nome}: nota ${nota} sem justificativa suficiente, contada como 0`);
      nota = 0;
    }
    if (tetos[c.id] && nota > tetos[c.id].teto) {
      avisos.push(`${c.nome}: ${tetos[c.id].motivo} (veio ${nota})`);
      nota = tetos[c.id].teto;
      confianca = 'baixa';
    }
    itens[c.id] = { nota, max: c.max, justificativa, confianca };
    total += nota;
  }
  // Confiança geral: a menor entre os critérios de peso >= 10.
  const pesados = criterios.filter((c) => c.max >= 10).map((c) => CONFIANCAS.indexOf(itens[c.id].confianca));
  const confianca = CONFIANCAS[Math.min(...pesados)];
  return { criterios: itens, total, confianca, avisos };
}

export function classeOportunidade(total) {
  if (total >= 75) return 'forte';
  if (total >= 55) return 'promissora';
  if (total >= 35) return 'fraca';
  return 'descartar';
}

export function pontuarOportunidade(entrada, evidencias) {
  const r = pontuar(CRITERIOS_OPORTUNIDADE, entrada, { demanda: tetoDemanda(evidencias) });
  const { total } = contarEvidencias(evidencias);
  if (total === 0) r.confianca = 'baixa';
  return { ...r, classe: classeOportunidade(r.total) };
}

export function pontuarLead(entrada, evidencias) {
  const { total } = contarEvidencias(evidencias);
  const tetos = total === 0 ? { problema: { teto: 8, motivo: 'problema sem evidência com link: no máximo 8' } } : {};
  const r = pontuar(CRITERIOS_LEAD, entrada, tetos);
  const classe = r.total >= 70 ? 'quente' : r.total >= 50 ? 'morno' : 'frio';
  return { ...r, classe };
}
