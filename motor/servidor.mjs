// Servidor local do AI-Ultimate: serve a interface (app/) e a API (/api/*).
// Só escuta em 127.0.0.1. Sem dependências: Node 18+.
// Uso: node motor/servidor.mjs   (porta: variável PORT, padrão 8792)
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { RAIZ_REPO, ler, gravar, alterar, agoraISO, PASTA } from './nucleo/armazem.mjs';
import { lerConfig, gravarConfig } from './nucleo/config.mjs';
import { CAMPOS_OPORTUNIDADE, MODELOS_NEGOCIO, MERCADOS, STATUS_OPORTUNIDADE, STATUS_LEAD } from './nucleo/esquemas.mjs';
import { CRITERIOS_OPORTUNIDADE, CRITERIOS_LEAD } from './nucleo/pontuacao.mjs';
import { estadoGeral } from './modulos/registro.mjs';
import { rodarRadar, rodarInternacional, rodarTendencias, validarIdeia, analisarConcorrentes, temas } from './modulos/inteligencia.mjs';
import { prospectar, reauditarLead, enriquecerCnpj, salvarLead, SEGMENTOS } from './modulos/prospeccao.mjs';
import { auditarSite } from './modulos/auditoria-site.mjs';
import { rodarRotina, tarefasVencidas, salvarOportunidade, criarPedido, concluirPedido, gerarRelatorio, listarRelatorios, lerRelatorio } from './modulos/rotina.mjs';
import { FONTES } from './fontes/catalogo.mjs';
import { listarAgentes, COMANDOS } from './agentes.mjs';
import { disponivel as cerebroDisponivel, registrarNoCerebro } from './nucleo/cerebro.mjs';

const PORTA = Number(process.env.PORT) || 8792;
const APP = path.join(RAIZ_REPO, 'app');
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.svg': 'image/svg+xml', '.md': 'text/plain; charset=utf-8', '.ico': 'image/x-icon' };

/* ---------- tarefas em segundo plano ---------- */
const tarefas = new Map();
let seq = 0;
function iniciarTarefa(tipo, fn) {
  const emAndamento = [...tarefas.values()].find((t) => t.tipo === tipo && t.status === 'rodando');
  if (emAndamento) return emAndamento;
  const t = { id: `J${++seq}`, tipo, status: 'rodando', inicio: agoraISO(), fim: null, log: [], resultado: null, erro: '' };
  tarefas.set(t.id, t);
  const progresso = (m) => { t.log.push(`${new Date().toLocaleTimeString('pt-BR')} ${m}`); if (t.log.length > 200) t.log.shift(); };
  Promise.resolve().then(() => fn(progresso)).then((r) => { t.resultado = r; t.status = 'ok'; }).catch((e) => { t.erro = e.message; t.status = 'erro'; progresso(`Erro: ${e.message}`); })
    .finally(() => { t.fim = agoraISO(); });
  return t;
}

/* ---------- utilidades HTTP ---------- */
function json(res, status, dados) {
  const corpo = JSON.stringify(dados);
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(corpo);
}
async function lerCorpo(req) {
  let tam = 0;
  const partes = [];
  for await (const p of req) { tam += p.length; if (tam > 5_000_000) throw Object.assign(new Error('Corpo grande demais.'), { status: 413 }); partes.push(p); }
  if (!partes.length) return {};
  try { return JSON.parse(Buffer.concat(partes).toString('utf8')); } catch { throw Object.assign(new Error('JSON inválido.'), { status: 400 }); }
}
function hostLocal(req) {
  const h = String(req.headers.host || '').replace(/:\d+$/, '');
  return ['127.0.0.1', 'localhost', '[::1]'].includes(h);
}

function filtrar(lista, q, campos) {
  if (!q) return lista;
  const t = q.toLowerCase();
  return lista.filter((x) => campos.map((c) => JSON.stringify(x[c] ?? '')).join(' ').toLowerCase().includes(t));
}

/* ---------- rotas ---------- */
const rotas = [];
const rota = (metodo, padrao, fn) => rotas.push({ metodo, re: new RegExp(`^${padrao.replace(/:(\w+)/g, '(?<$1>[^/]+)')}$`), fn });

rota('GET', '/api/estado', () => ({
  ...estadoGeral(), tarefas_rodando: [...tarefas.values()].filter((t) => t.status === 'rodando').map((t) => ({ id: t.id, tipo: t.tipo })),
  agenda: { ativa: lerConfig().agenda.ativa, vencidas: tarefasVencidas(), ultima: ler('agenda') }, pasta_dados: path.relative(RAIZ_REPO, PASTA).replace(/\\/g, '/'),
}));
rota('GET', '/api/meta', () => ({ campos_oportunidade: CAMPOS_OPORTUNIDADE, modelos: MODELOS_NEGOCIO, mercados: MERCADOS, status_oportunidade: STATUS_OPORTUNIDADE, status_lead: STATUS_LEAD, criterios_oportunidade: CRITERIOS_OPORTUNIDADE, criterios_lead: CRITERIOS_LEAD, segmentos: Object.keys(SEGMENTOS), fontes: FONTES, comandos: COMANDOS }));
rota('GET', '/api/agentes', () => listarAgentes());

rota('GET', '/api/sinais', (_, q) => {
  let l = ler('sinais');
  if (q.tipo) l = l.filter((s) => q.tipo.split(',').includes(s.tipo));
  if (q.status) l = l.filter((s) => q.status.split(',').includes(s.status));
  else l = l.filter((s) => s.status !== 'descartado');
  if (q.fonte) l = l.filter((s) => s.fonte.startsWith(q.fonte));
  if (q.forca) l = l.filter((s) => s.forca >= Number(q.forca));
  l = filtrar(l, q.q, ['titulo', 'trecho', 'fonte', 'consulta']);
  if (q.ordem === 'forca') l = [...l].sort((a, b) => b.forca - a.forca || b.coletado_em.localeCompare(a.coletado_em));
  if (q.ordem === 'engajamento') l = [...l].sort((a, b) => (b.engajamento?.pontos || 0) - (a.engajamento?.pontos || 0));
  return { total: l.length, itens: l.slice(0, Number(q.limite) || 200) };
});
rota('PATCH', '/api/sinais/:id', async ({ id }, _, req) => {
  const b = await lerCorpo(req);
  let s;
  alterar('sinais', (l) => l.map((x) => (x.id === id ? (s = { ...x, status: ['novo', 'visto', 'usado', 'descartado'].includes(b.status) ? b.status : x.status }) : x)));
  if (!s) throw Object.assign(new Error('Sinal não encontrado.'), { status: 404 });
  return s;
});
rota('GET', '/api/temas', (_, q) => temas({ dias: Number(q.dias) || 30 }));

rota('GET', '/api/oportunidades', (_, q) => {
  let l = ler('oportunidades');
  if (q.status) l = l.filter((o) => q.status.split(',').includes(o.status)); else l = l.filter((o) => o.status !== 'Descartada');
  if (q.modelo) l = l.filter((o) => o.modelo_negocio === q.modelo);
  if (q.mercado) l = l.filter((o) => o.mercado === q.mercado);
  l = filtrar(l, q.q, ['nome', 'resumo', 'problema', 'nicho', 'solucao']);
  return [...l].sort((a, b) => b.pontuacao.total - a.pontuacao.total);
});
rota('POST', '/api/oportunidades', async (_, __, req) => salvarOportunidade(await lerCorpo(req)));
rota('PATCH', '/api/oportunidades/:id', async ({ id }, _, req) => {
  const b = await lerCorpo(req);
  const atual = ler('oportunidades').find((o) => o.id === id);
  if (!atual) throw Object.assign(new Error('Oportunidade não encontrada.'), { status: 404 });
  return salvarOportunidade({ ...atual, ...b, id });
});

rota('GET', '/api/leads', (_, q) => {
  let l = ler('leads');
  if (q.status) l = l.filter((x) => q.status.split(',').includes(x.status));
  if (q.segmento) l = l.filter((x) => x.segmento === q.segmento);
  if (q.cidade) l = l.filter((x) => (x.localizacao?.cidade || '').toLowerCase() === q.cidade.toLowerCase());
  if (q.min) l = l.filter((x) => x.qualificacao.total >= Number(q.min));
  if (q.contatar !== 'todos') l = l.filter((x) => !x.nao_contatar);
  l = filtrar(l, q.q, ['empresa', 'segmento', 'problema', 'localizacao', 'site']);
  return [...l].sort((a, b) => b.qualificacao.total - a.qualificacao.total);
});
rota('POST', '/api/leads', async (_, __, req) => salvarLead(await lerCorpo(req)));
rota('PATCH', '/api/leads/:id', async ({ id }, _, req) => {
  const b = await lerCorpo(req);
  const atual = ler('leads').find((l) => l.id === id);
  if (!atual) throw Object.assign(new Error('Lead não encontrado.'), { status: 404 });
  const historico = [...(atual.historico || [])];
  if (b.status && b.status !== atual.status) historico.push({ em: agoraISO(), de: atual.status, para: b.status, nota: b.nota_historico || '' });
  return salvarLead({ ...atual, ...b, id, historico });
});
rota('DELETE', '/api/leads/:id', ({ id }) => {
  // Exclusão a pedido (LGPD). Mantém só a chave para não voltar numa próxima coleta.
  let achou = false;
  alterar('leads', (l) => l.map((x) => (x.id === id ? (achou = true, { id: x.id, chave: x.chave, empresa: '(excluído a pedido)', segmento: '', localizacao: {}, nao_contatar: true, status: 'Não contatar', qualificacao: { total: 0, criterios: {} }, contatos: [], redes: [], evidencias: [], excluido_em: agoraISO() }) : x)));
  if (!achou) throw Object.assign(new Error('Lead não encontrado.'), { status: 404 });
  return { ok: true };
});
rota('POST', '/api/leads/:id/reauditar', async ({ id }) => reauditarLead(id));
rota('POST', '/api/leads/:id/cnpj', async ({ id }, _, req) => enriquecerCnpj(id, (await lerCorpo(req)).cnpj));

// Ações demoradas: rodam em segundo plano. A interface acompanha por /api/tarefas/:id.
const acao = (nome, fn) => rota('POST', `/api/acoes/${nome}`, async (_, __, req) => { const b = await lerCorpo(req); return iniciarTarefa(nome, (p) => fn(b, p)); });
acao('radar', (b, p) => rodarRadar(b, p));
acao('internacional', (b, p) => rodarInternacional(b, p));
acao('tendencias', (b, p) => rodarTendencias(b, p));
acao('prospectar', (b, p) => prospectar(b, p));
acao('validar', (b, p) => validarIdeia(b, p));
acao('concorrentes', (b, p) => analisarConcorrentes(b, p));
acao('rotina', (b, p) => rodarRotina({ forcar: b.forcar || [], aoProgresso: p }));
rota('POST', '/api/acoes/auditar-site', async (_, __, req) => auditarSite((await lerCorpo(req)).url));
rota('POST', '/api/acoes/relatorio', () => ({ arquivo: gerarRelatorio() }));
rota('GET', '/api/tarefas/:id', ({ id }) => { const t = tarefas.get(id); if (!t) throw Object.assign(new Error('Tarefa não encontrada (o servidor pode ter reiniciado).'), { status: 404 }); return t; });
rota('GET', '/api/tarefas', () => [...tarefas.values()].slice(-20).reverse());

rota('GET', '/api/pesquisas', (_, q) => {
  let l = ler('pesquisas');
  if (q.tipo) l = l.filter((p) => p.tipo === q.tipo);
  return l.slice(0, Number(q.limite) || 100);
});
rota('GET', '/api/pesquisas/:id', ({ id }) => { const p = ler('pesquisas').find((x) => x.id === id); if (!p) throw Object.assign(new Error('Pesquisa não encontrada.'), { status: 404 }); return p; });
rota('GET', '/api/tendencias', () => {
  const ult = new Map();
  for (const t of ler('tendencias')) if (!ult.has(`${t.termo}|${t.fonte}`)) ult.set(`${t.termo}|${t.fonte}`, t);
  return [...ult.values()];
});
rota('GET', '/api/alertas', () => ler('alertas').slice(0, 100));
rota('POST', '/api/alertas/lidos', async (_, __, req) => { const { ids } = await lerCorpo(req); alterar('alertas', (l) => l.map((a) => (!ids || ids.includes(a.id) ? { ...a, lido: true } : a))); return { ok: true }; });

rota('GET', '/api/pedidos', () => ler('pedidos'));
rota('POST', '/api/pedidos', async (_, __, req) => criarPedido(await lerCorpo(req)));
rota('POST', '/api/pedidos/:id/concluir', async ({ id }, _, req) => concluirPedido(id, (await lerCorpo(req)).resultado || ''));
rota('DELETE', '/api/pedidos/:id', ({ id }) => { alterar('pedidos', (l) => l.filter((p) => p.id !== id)); return { ok: true }; });

rota('GET', '/api/cerebro', async () => ({ disponivel: await cerebroDisponivel() }));
rota('POST', '/api/cerebro/registrar', async (_, __, req) => {
  const { colecao, id } = await lerCorpo(req);
  if (!['oportunidades', 'leads'].includes(colecao)) throw Object.assign(new Error('Coleção inválida.'), { status: 400 });
  const item = ler(colecao).find((x) => x.id === id);
  if (!item) throw Object.assign(new Error('Item não encontrado.'), { status: 404 });
  try { return await registrarNoCerebro(item, colecao); } catch (e) { throw Object.assign(e, { status: e.duplicatas ? 409 : 400 }); }
});
rota('GET', '/api/config', () => lerConfig());
rota('PUT', '/api/config', async (_, __, req) => gravarConfig(await lerCorpo(req)));

rota('GET', '/api/relatorios', () => listarRelatorios());
rota('GET', '/api/relatorios/:nome', ({ nome }) => ({ nome, texto: lerRelatorio(decodeURIComponent(nome)) }));

// Laboratório antigo (ideias e projetos): função complementar.
rota('GET', '/api/laboratorio', () => ler('laboratorio'));
rota('PUT', '/api/laboratorio', async (_, __, req) => {
  const b = await lerCorpo(req);
  if (!b || !Array.isArray(b.ideias) || !Array.isArray(b.projetos)) throw Object.assign(new Error('Formato inválido: precisa de ideias e projetos.'), { status: 400 });
  return gravar('laboratorio', { ...b, salvo_em: agoraISO() });
});

rota('GET', '/api/exportar', () => Object.fromEntries(['config', 'sinais', 'oportunidades', 'leads', 'pesquisas', 'alertas', 'pedidos', 'tendencias', 'laboratorio', 'agenda'].map((c) => [c, ler(c)])));

/* ---------- servidor ---------- */
const servidor = http.createServer(async (req, res) => {
  if (!hostLocal(req)) { res.writeHead(403); res.end('Só acesso local.'); return; }
  const u = new URL(req.url, 'http://127.0.0.1');
  if (u.pathname.startsWith('/api/')) {
    // Bloqueia chamadas de outros sites abertos no navegador (escrita exige JSON e mesma origem).
    if (req.method !== 'GET') {
      const origem = req.headers.origin;
      if (origem && !/^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/.test(origem)) return json(res, 403, { erro: 'Origem não permitida.' });
      if (req.method !== 'DELETE' && !String(req.headers['content-type'] || '').includes('application/json')) return json(res, 415, { erro: 'Use Content-Type: application/json.' });
    }
    const r = rotas.find((x) => x.metodo === req.method && x.re.test(u.pathname));
    if (!r) return json(res, 404, { erro: 'Rota não encontrada.' });
    try {
      const params = u.pathname.match(r.re).groups || {};
      const dados = await r.fn(params, Object.fromEntries(u.searchParams), req);
      return json(res, 200, dados);
    } catch (e) {
      return json(res, e.status || 500, { erro: e.message });
    }
  }
  let p = decodeURIComponent(u.pathname);
  if (p.endsWith('/')) p += 'index.html';
  const arq = path.join(APP, p);
  if (!arq.startsWith(APP)) { res.writeHead(403); res.end(); return; }
  fs.readFile(arq, (e, b) => {
    if (e) { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); res.end('Não encontrado'); return; }
    res.writeHead(200, { 'Content-Type': TIPOS[path.extname(arq)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
    res.end(b);
  });
});

/* ---------- agenda automática ---------- */
function verificarAgenda() {
  try {
    if (!lerConfig().agenda.ativa) return;
    if ([...tarefas.values()].some((t) => t.tipo === 'rotina' && t.status === 'rodando')) return;
    if (tarefasVencidas().length) iniciarTarefa('rotina', (p) => rodarRotina({ aoProgresso: p }));
  } catch (e) { console.error('Agenda:', e.message); }
}

servidor.listen(PORTA, '127.0.0.1', () => {
  console.log(`AI-Ultimate em http://127.0.0.1:${PORTA}/  (dados em ${path.relative(RAIZ_REPO, PASTA)})`);
  if (process.env.AIU_SEM_AGENDA !== '1') {
    setTimeout(verificarAgenda, 60_000);
    setInterval(verificarAgenda, 30 * 60_000);
  }
});
