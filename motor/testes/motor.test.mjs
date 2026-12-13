// Testes do motor (sem internet). Rodar: node --test motor/testes/
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';

// Armazém isolado numa pasta temporária ANTES de importar os módulos.
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'aiu-teste-'));
process.env.AIU_DADOS = TMP;

const { pontuarOportunidade, pontuarLead, tetoDemanda, classeOportunidade } = await import('../nucleo/pontuacao.mjs');
const { normalizarOportunidade, validarOportunidade, normalizarLead, CAMPOS_OPORTUNIDADE } = await import('../nucleo/esquemas.mjs');
const { detectarDor, temasRecorrentes, limparHTML } = await import('../nucleo/texto.mjs');
const { lerRobots } = await import('../nucleo/http.mjs');
const { ler, upsert } = await import('../nucleo/armazem.mjs');
const { gravarSinais } = await import('../modulos/registro.mjs');
const { salvarOportunidade, criarPedido, concluirPedido, tarefasVencidas } = await import('../modulos/rotina.mjs');
const { montarLead } = await import('../modulos/prospeccao.mjs');
const { crescimento, lerValidacao } = await import('../modulos/inteligencia.mjs');
const { configPadrao } = await import('../nucleo/config.mjs');

const ev = (n, dominios = n) => Array.from({ length: n }, (_, i) => ({ texto: `prova ${i}`, url: `https://site${i % dominios}.com/p/${i}` }));
const just = 'justificativa com mais de quinze caracteres';
const notasCheias = Object.fromEntries(['demanda', 'monetizacao', 'velocidade_venda', 'facilidade_dev', 'facilidade_aquisicao', 'baixo_investimento', 'diferenciacao', 'escalabilidade', 'automacao'].map((k) => [k, { nota: 99, justificativa: just, confianca: 'alta' }]));

test('pontuação: soma máxima é 100 com evidência suficiente', () => {
  const r = pontuarOportunidade(notasCheias, ev(4, 2));
  assert.equal(r.total, 100);
  assert.equal(r.classe, 'forte');
  assert.equal(r.confianca, 'alta');
});

test('pontuação: sem evidência, demanda vai a no máximo 4 e confiança fica baixa', () => {
  const r = pontuarOportunidade(notasCheias, []);
  assert.equal(r.criterios.demanda.nota, 4);
  assert.equal(r.total, 84);
  assert.equal(r.confianca, 'baixa');
  assert.ok(r.avisos.some((a) => a.includes('Demanda')));
});

test('pontuação: tetos de demanda por quantidade e diversidade de fontes', () => {
  assert.equal(tetoDemanda([]).teto, 4);
  assert.equal(tetoDemanda(ev(1)).teto, 10);
  assert.equal(tetoDemanda(ev(3)).teto, 15);
  assert.equal(tetoDemanda(ev(5, 1)).teto, 15, '5 provas do mesmo site não bastam');
  assert.equal(tetoDemanda(ev(4, 2)).teto, 20);
  assert.equal(tetoDemanda([{ texto: 'sem link', url: '' }]).teto, 4, 'evidência sem link não conta');
});

test('pontuação: nota sem justificativa conta zero', () => {
  const r = pontuarOportunidade({ monetizacao: { nota: 15, justificativa: 'ok' } }, ev(4, 2));
  assert.equal(r.criterios.monetizacao.nota, 0);
  assert.ok(r.avisos.length);
});

test('classes de oportunidade', () => {
  assert.equal(classeOportunidade(80), 'forte');
  assert.equal(classeOportunidade(60), 'promissora');
  assert.equal(classeOportunidade(40), 'fraca');
  assert.equal(classeOportunidade(10), 'descartar');
});

test('lead: problema sem evidência com link vai a no máximo 8', () => {
  const r = pontuarLead({ problema: { nota: 25, justificativa: just, confianca: 'alta' } }, []);
  assert.equal(r.criterios.problema.nota, 8);
});

test('oportunidade: 25 itens, pendências e estimativa sem fonte não vira FATO', () => {
  assert.equal(CAMPOS_OPORTUNIDADE.length, 25);
  const o = normalizarOportunidade({ nome: 'X', problema: 'p', solucao: 's', preco: { texto: 'R$ 99', classe: 'FATO' }, evidencias: [{ texto: 'a', url: '' }] });
  assert.equal(o.preco.classe, 'ESTIMATIVA');
  assert.ok(o.pendencias.includes('Resumo executivo'));
  assert.ok(o.pendencias.some((p) => p.includes('sem link')));
  assert.deepEqual(validarOportunidade({ nome: '', problema: '', solucao: '' }).length, 3);
});

test('salvar oportunidade: cria, atualiza pela chave e liga os sinais usados', () => {
  const { novos } = gravarSinais([{ fonte: 'Teste', tipo: 'dor', titulo: 't', url: 'https://exemplo.test/1', forca: 5 }], 'P-t');
  const sid = novos[0].id;
  const base = { nome: 'Agenda para pet shop', problema: 'marcação manual', solucao: 'agenda', evidencias: [{ texto: 'x', url: 'https://exemplo.test/1', sinal_id: sid }] };
  const a = salvarOportunidade(base);
  assert.equal(a.nova, true);
  const b = salvarOportunidade({ ...base, resumo: 'agora com resumo' });
  assert.equal(b.nova, false);
  assert.equal(b.oportunidade.id, a.oportunidade.id);
  assert.equal(ler('oportunidades').length, 1);
  const s = ler('sinais').find((x) => x.id === sid);
  assert.equal(s.status, 'usado');
  assert.deepEqual(s.oportunidades, [a.oportunidade.id]);
});

test('sinais não duplicam pela URL e preservam o status', () => {
  const item = { fonte: 'T', tipo: 'dor', titulo: 'a', url: 'https://exemplo.test/dup', forca: 3 };
  gravarSinais([item], 'P1');
  const antes = ler('sinais').length;
  upsert('sinais', [], {});
  const r = gravarSinais([{ ...item, forca: 6 }], 'P2');
  assert.equal(r.novos.length, 0);
  assert.equal(ler('sinais').length, antes);
  assert.equal(ler('sinais').find((x) => x.url === item.url).forca, 6);
});

test('pedidos: criar e concluir', () => {
  const p = criarPedido({ tipo: 'validar', descricao: 'teste' });
  assert.equal(p.status, 'pendente');
  assert.equal(concluirPedido(p.id, 'feito').status, 'feito');
});

test('agenda: sem execução anterior, as tarefas estão vencidas', () => {
  assert.ok(tarefasVencidas().includes('radar'));
});

test('detecção de dor em inglês e português', () => {
  assert.ok(detectarDor('Is there a tool for this? I would pay for it').forca >= 7);
  assert.ok(detectarDor('Alguém conhece um sistema para isso? Hoje faço tudo na planilha, manualmente').forca >= 5);
  assert.equal(detectarDor('Ótimo dia, tudo certo').forca, 0);
});

test('temas recorrentes exigem sinais diferentes', () => {
  const s = ['a', 'b', 'c'].map((id) => ({ id, titulo: '', trecho: 'nota fiscal atrasada de novo' }));
  const t = temasRecorrentes(s, { minimo: 3 });
  assert.ok(t.some((x) => x.tema === 'nota fiscal' && x.total === 3));
});

test('limpeza de HTML e robots.txt', () => {
  assert.equal(limparHTML('<p>a &amp; b</p>'), 'a & b');
  assert.deepEqual(lerRobots('User-agent: Googlebot\nDisallow: /x\n\nUser-agent: *\nDisallow: /privado\n'), ['/privado']);
  assert.deepEqual(lerRobots('User-agent: *\nDisallow:\n'), []);
});

test('crescimento e leitura da validação', () => {
  assert.equal(crescimento([1, 1, 1, 2, 2, 2].map((valor) => ({ valor }))), 100);
  assert.equal(crescimento([{ valor: 1 }]), null);
  const obs = lerValidacao({ hn: { total: 3 }, app_br: [] });
  assert.ok(obs.some((o) => o.includes('nenhum app')));
});

test('lead montado separa FATO e HIPÓTESE', () => {
  const cfg = configPadrao();
  const semSite = montarLead({ osm: 'node/1', empresa: 'Clínica X', segmento: 'Dentistas', site: '', localizacao: { cidade: 'C', uf: 'SP' }, contatos: [], redes: [], fonte: 'https://www.openstreetmap.org/node/1' }, null, cfg);
  assert.match(semSite.problema, /HIPÓTESE/);
  assert.equal(semSite.evidencias.length, 0);
  assert.ok(semSite.qualificacao.criterios.encaixe.nota <= 10, 'sem fato, encaixe no máximo 10');
  assert.match(semSite.abordagem, /RASCUNHO/);
  const aud = { url: 'http://x.test', url_final: 'http://x.test/', problemas: [{ codigo: 'sem-https', texto: 'Site sem HTTPS', peso: 6 }], nota: 82, erro: '' };
  const comSite = montarLead({ osm: 'node/2', empresa: 'Clínica Y', segmento: 'Dentistas', site: 'http://x.test', localizacao: { cidade: 'C', uf: 'SP' }, contatos: [{ tipo: 'e-mail comercial', valor: 'a@x.test', fonte: 'f' }], redes: [], fonte: 'https://www.openstreetmap.org/node/2' }, aud, cfg);
  assert.equal(comSite.evidencias.length, 1);
  assert.match(comSite.evidencias[0].texto, /^FATO/);
  assert.ok(comSite.qualificacao.criterios.problema.nota > semSite.qualificacao.criterios.problema.nota);
});

test('lead normalizado: não contatar força o status', () => {
  const l = normalizarLead({ empresa: 'A', nao_contatar: true, fonte: 'https://x.test' });
  assert.equal(l.status, 'Não contatar');
});

test('auditoria de site contra servidor local', async () => {
  const { auditarSite } = await import('../modulos/auditoria-site.mjs');
  const html = `<html><head><title>Oficina</title></head><body>${'x'.repeat(2000)}<footer>© 2019 Oficina</footer></body></html>`;
  const srv = http.createServer((req, res) => {
    if (req.url === '/robots.txt') { res.writeHead(200); res.end('User-agent: *\nDisallow: /bloqueado'); return; }
    res.writeHead(200, { 'Content-Type': 'text/html' }); res.end(html);
  });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const { port } = srv.address();
  try {
    const a = await auditarSite(`http://127.0.0.1:${port}/`);
    const codigos = a.problemas.map((p) => p.codigo);
    for (const c of ['sem-https', 'nao-responsivo', 'desatualizado', 'sem-captura', 'sem-seo-basico']) assert.ok(codigos.includes(c), c);
    assert.equal(a.ano_copyright, 2019);
    const b = await auditarSite(`http://127.0.0.1:${port}/bloqueado`);
    assert.match(b.erro, /robots/);
  } finally { srv.close(); }
});

test.after(() => fs.rmSync(TMP, { recursive: true, force: true }));
