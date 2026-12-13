// Ponte opcional com o AI Brain (cofre Obsidian do Luis, fora deste repositório).
// O AI-Ultimate DESCOBRE; o AI Brain GUARDA o que foi aprendido e validado.
// Se o cofre não existir neste computador, tudo aqui devolve "indisponível" e o resto segue funcionando.
// Nunca copie notas do cofre para dentro do repositório: ele é público.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const PADRAO = process.platform === 'win32' ? 'C:/Users/Pichau/AI Brain' : path.join(process.env.HOME || '', 'AI Brain');
const COFRE = process.env.AI_BRAIN_DIR || PADRAO;
const MODULO = path.join(COFRE, '.brain', 'brain.mjs');

let cache;
export async function cerebro() {
  if (cache !== undefined) return cache;
  cache = fs.existsSync(MODULO) ? await import(pathToFileURL(MODULO).href).catch(() => null) : null;
  return cache;
}

export async function disponivel() { return Boolean(await cerebro()); }

/** Contexto do Luis para os agentes: competências, objetivos, ideias e leads já vistos. */
export async function contexto() {
  const b = await cerebro();
  if (!b) return { disponivel: false, motivo: `AI Brain não encontrado em ${COFRE} (defina AI_BRAIN_DIR)` };
  return { disponivel: true, ...b.contextoNegocios() };
}

export async function existe(tipo, titulo) {
  const b = await cerebro();
  return b ? b.existe(tipo, titulo) : [];
}

/** Registra no cofre uma oportunidade (como ideia em hipótese, ou validação) ou um lead qualificado. */
export async function registrarNoCerebro(item, colecao) {
  const b = await cerebro();
  if (!b) throw new Error(`AI Brain não encontrado em ${COFRE}.`);
  if (colecao === 'oportunidades') {
    const validada = item.status === 'Validada';
    const linhas = [
      `Resumo: ${item.resumo}`, `Problema: ${item.problema}`, `Solução: ${item.solucao}`,
      `Nota AI-Ultimate: ${item.pontuacao.total}/100 (${item.pontuacao.classe}, confiança ${item.pontuacao.confianca})`,
      `Modelo: ${item.modelo_negocio || '-'} · mercado: ${item.mercado}`,
      'Evidências:', ...item.evidencias.filter((e) => e.url).slice(0, 8).map((e) => `- ${e.texto} (${e.url})`),
      `Origem: AI-Ultimate, id ${item.id}`,
    ];
    return b.registrar({ tipo: validada ? 'validacao' : 'ideia', titulo: item.nome, conteudo: linhas.join('\n'), fonte: 'AI-Ultimate motor', confianca: item.pontuacao.confianca === 'alta' ? 'alta' : item.pontuacao.confianca === 'média' ? 'media' : 'baixa', status: validada ? 'ativo' : 'hipotese', projeto: 'AI-Ultimate' });
  }
  if (colecao === 'leads') {
    let chave = item.site;
    try { chave = new URL(item.site).host.replace(/^www\./, ''); } catch { chave = `${item.empresa} ${item.localizacao?.cidade || ''}`.trim(); }
    // Só dados públicos do estabelecimento.
    const linhas = [`Segmento: ${item.segmento}`, `Cidade: ${item.localizacao?.cidade || '-'} ${item.localizacao?.uf || ''}`, `Site: ${item.site || '-'}`, `Problema: ${item.problema}`, `Oportunidade: ${item.oportunidade}`, `Nota AI-Ultimate: ${item.qualificacao.total}/100`, `Status: ${item.status}`, `Fonte: ${item.fonte}`, `Origem: AI-Ultimate, id ${item.id}`];
    return b.registrar({ tipo: 'lead', titulo: item.empresa, chave, conteudo: linhas.join('\n'), fonte: 'AI-Ultimate motor', confianca: item.confianca === 'alta' ? 'alta' : item.confianca === 'média' ? 'media' : 'baixa', projeto: 'AI-Ultimate' });
  }
  throw new Error('Só oportunidades e leads vão para o AI Brain.');
}
