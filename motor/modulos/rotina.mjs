// Rotina automática (agenda), relatórios periódicos, pedidos aos agentes e gravação de oportunidades.
import fs from 'node:fs';
import path from 'node:path';
import { ler, gravar, alterar, uid, agoraISO, hoje, PASTA } from '../nucleo/armazem.mjs';
import { lerConfig } from '../nucleo/config.mjs';
import { normalizarOportunidade, validarOportunidade } from '../nucleo/esquemas.mjs';
import { rodarRadar, rodarInternacional, rodarTendencias, temas } from './inteligencia.mjs';
import { gerarAlertas } from './registro.mjs';

export const TAREFAS = {
  radar: (p) => rodarRadar({}, p),
  internacional: (p) => rodarInternacional({}, p),
  tendencias: (p) => rodarTendencias({}, p),
  relatorio: async () => ({ id: '', tipo: 'relatorio', status: 'ok', resumo: { arquivo: gerarRelatorio() } }),
};

/** Quais tarefas estão vencidas, conforme config.agenda.horas e a última execução. */
export function tarefasVencidas(agora = Date.now()) {
  const cfg = lerConfig().agenda;
  const ultima = ler('agenda');
  return Object.entries(cfg.horas).filter(([t, h]) => TAREFAS[t] && h > 0 && (!ultima[t] || agora - Date.parse(ultima[t]) >= h * 3600000)).map(([t]) => t);
}

export async function rodarRotina({ forcar = [], aoProgresso } = {}) {
  const lista = [...new Set([...tarefasVencidas(), ...forcar])].sort((a, b) => (a === 'relatorio') - (b === 'relatorio'));
  const feitos = [];
  for (const t of lista) {
    aoProgresso?.(`Rotina: ${t}`);
    const r = await TAREFAS[t](aoProgresso);
    alterar('agenda', (a) => ({ ...a, [t]: agoraISO() }));
    feitos.push({ tarefa: t, status: r.status, resumo: r.resumo });
  }
  return feitos;
}

export function salvarOportunidade(dados) {
  const erros = validarOportunidade(dados);
  if (erros.length) { const e = new Error(`Oportunidade inválida: ${erros.join('; ')}`); e.status = 400; throw e; }
  let salvo;
  let nova = false;
  alterar('oportunidades', (lista) => {
    let i = dados.id ? lista.findIndex((o) => o.id === dados.id) : -1;
    if (i < 0) {
      const tmp = normalizarOportunidade(dados);
      i = lista.findIndex((o) => o.chave === tmp.chave);
    }
    const anterior = i >= 0 ? lista[i] : null;
    salvo = normalizarOportunidade(dados, anterior);
    if (anterior) {
      salvo.historico = [...(anterior.historico || []), { em: agoraISO(), pontuacao: anterior.pontuacao?.total, status: anterior.status }].slice(-30);
      lista[i] = salvo;
    } else { nova = true; lista.unshift(salvo); }
    return lista;
  });
  // Liga os sinais usados à oportunidade.
  const ids = new Set([...(salvo.origem.sinais || []), ...salvo.evidencias.map((e) => e.sinal_id).filter(Boolean)]);
  if (ids.size) alterar('sinais', (l) => l.map((s) => (ids.has(s.id) ? { ...s, status: 'usado', oportunidades: [...new Set([...(s.oportunidades || []), salvo.id])] } : s)));
  if (nova) gerarAlertas({ oportunidades: [salvo] });
  return { oportunidade: salvo, nova };
}

/** Pedido para um agente de IA (Claude Code). A interface cria; o agente executa e marca como feito. */
export function criarPedido({ tipo, parametros = {}, descricao = '' }) {
  const p = { id: uid('Q'), tipo, parametros, descricao, status: 'pendente', criado_em: agoraISO(), concluido_em: null, resultado: '' };
  alterar('pedidos', (l) => [p, ...l]);
  return p;
}
export function concluirPedido(id, resultado = '') {
  let achado;
  alterar('pedidos', (l) => l.map((p) => (p.id === id ? (achado = { ...p, status: 'feito', concluido_em: agoraISO(), resultado }) : p)));
  if (!achado) throw new Error('Pedido não encontrado.');
  return achado;
}

export function gerarRelatorio() {
  const desde = new Date(Date.now() - 86400000 * 1.05).toISOString();
  const sinais = ler('sinais').filter((s) => s.coletado_em >= desde);
  const dores = sinais.filter((s) => ['dor', 'pedido-ferramenta', 'avaliacao-ruim'].includes(s.tipo)).sort((a, b) => b.forca - a.forca);
  const lancs = sinais.filter((s) => s.tipo === 'lancamento').sort((a, b) => (b.engajamento?.pontos || 0) - (a.engajamento?.pontos || 0));
  const ops = ler('oportunidades').filter((o) => o.status !== 'Descartada').sort((a, b) => b.pontuacao.total - a.pontuacao.total);
  const leads = ler('leads').filter((l) => !l.nao_contatar).sort((a, b) => b.qualificacao.total - a.qualificacao.total);
  const pesquisas = ler('pesquisas').filter((p) => p.inicio >= desde);
  const alertas = ler('alertas').filter((a) => !a.lido);
  const tend = ler('tendencias');
  const ultimaTend = new Map();
  for (const t of tend) if (!ultimaTend.has(`${t.termo}|${t.fonte}`)) ultimaTend.set(`${t.termo}|${t.fonte}`, t);
  const linha = (s) => `- [${s.titulo.replace(/[[\]]/g, '')}](${s.url}) · ${s.fonte}${s.forca ? ` · força ${s.forca}` : ''}`;
  const md = [
    `# Relatório AI-Ultimate · ${hoje()}`,
    '',
    'Gerado automaticamente a partir das coletas das últimas 24 horas. Tudo com link para a fonte. Nada aqui é recomendação de investimento.',
    '',
    `## Resumo`,
    `- Pesquisas rodadas: ${pesquisas.length} (${pesquisas.filter((p) => p.status !== 'ok').length} com erro em alguma fonte)`,
    `- Sinais novos: ${sinais.length} (${dores.length} de dor ou pedido de ferramenta, ${lancs.length} lançamentos)`,
    `- Alertas não lidos: ${alertas.length}`,
    '',
    '## Dores mais fortes',
    ...(dores.slice(0, 12).map(linha)),
    dores.length ? '' : '_Nenhuma nova._',
    '## Temas recorrentes (30 dias)',
    ...temas().slice(0, 10).map((t) => `- **${t.tema}**: ${t.total} sinais`),
    '',
    '## Lançamentos no exterior',
    ...(lancs.slice(0, 10).map(linha)),
    lancs.length ? '' : '_Nenhum novo._',
    '## Oportunidades (melhores notas)',
    ...(ops.slice(0, 8).map((o) => `- **${o.nome}** · ${o.pontuacao.total}/100 (${o.pontuacao.classe}, confiança ${o.pontuacao.confianca}) · ${o.status}`)),
    ops.length ? '' : '_Nenhuma oportunidade registrada ainda. Rode /gerar-negocios no Claude Code._',
    '## Leads mais qualificados',
    ...(leads.slice(0, 8).map((l) => `- **${l.empresa}** (${l.segmento}, ${l.localizacao.cidade}) · ${l.qualificacao.total}/100 · ${l.status}`)),
    leads.length ? '' : '_Nenhum lead ainda._',
    '## Tendências',
    ...[...ultimaTend.values()].filter((t) => t.crescimento != null).sort((a, b) => b.crescimento - a.crescimento).slice(0, 10).map((t) => `- ${t.termo} · ${t.fonte}: ${t.crescimento > 0 ? '+' : ''}${t.crescimento}%`),
    '',
    '## Erros de coleta',
    ...pesquisas.flatMap((p) => p.erros.map((e) => `- ${p.tipo}: ${e}`)),
  ].join('\n');
  const pasta = path.join(PASTA, 'relatorios');
  fs.mkdirSync(pasta, { recursive: true });
  const arq = path.join(pasta, `${hoje()}.md`);
  fs.writeFileSync(arq, md, 'utf8');
  return path.relative(path.resolve(PASTA, '..', '..'), arq).replace(/\\/g, '/');
}

export function listarRelatorios() {
  const pasta = path.join(PASTA, 'relatorios');
  try { return fs.readdirSync(pasta).filter((f) => f.endsWith('.md')).sort().reverse(); } catch { return []; }
}
export function lerRelatorio(nome) {
  if (!/^\d{4}-\d{2}-\d{2}\.md$/.test(nome)) throw new Error('Nome de relatório inválido.');
  return fs.readFileSync(path.join(PASTA, 'relatorios', nome), 'utf8');
}

export { gravar };
