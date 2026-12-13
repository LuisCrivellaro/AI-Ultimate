// Armazém em arquivos JSON dentro de dados/inteligencia/ (fora do git: o repositório é público).
// Escrita atômica (arquivo temporário + rename). Servidor e CLI leem e gravam os mesmos arquivos.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
export const RAIZ_REPO = path.resolve(AQUI, '..', '..');
export const PASTA = process.env.AIU_DADOS ? path.resolve(process.env.AIU_DADOS) : path.join(RAIZ_REPO, 'dados', 'inteligencia');

const PADROES = {
  sinais: [], oportunidades: [], leads: [], pesquisas: [], alertas: [], pedidos: [], tendencias: [],
  laboratorio: null, config: null, agenda: {},
};
const LIMITES = { sinais: 8000, pesquisas: 1500, alertas: 1000, tendencias: 3000 };

function garantirPasta() { fs.mkdirSync(PASTA, { recursive: true }); }
const arquivo = (colecao) => path.join(PASTA, `${colecao}.json`);

export function ler(colecao) {
  if (!(colecao in PADROES)) throw new Error(`Coleção desconhecida: ${colecao}`);
  try {
    return JSON.parse(fs.readFileSync(arquivo(colecao), 'utf8'));
  } catch (e) {
    if (e.code === 'ENOENT') return structuredClone(PADROES[colecao]);
    // Arquivo corrompido: não sobrescreve. Guarda uma cópia e para.
    const copia = `${arquivo(colecao)}.corrompido-${Date.now()}`;
    try { fs.copyFileSync(arquivo(colecao), copia); } catch { /* ignore */ }
    throw new Error(`Não consegui ler ${colecao}.json (${e.message}). Cópia guardada em ${copia}. Nada foi apagado.`);
  }
}

export function gravar(colecao, dados) {
  garantirPasta();
  let d = dados;
  if (Array.isArray(d) && LIMITES[colecao] && d.length > LIMITES[colecao]) d = d.slice(0, LIMITES[colecao]);
  const tmp = `${arquivo(colecao)}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(d, null, 1), 'utf8');
  fs.renameSync(tmp, arquivo(colecao));
  return d;
}

/** Altera uma coleção lendo o estado atual do disco logo antes de gravar. */
export function alterar(colecao, fn) {
  const atual = ler(colecao);
  const novo = fn(atual) ?? atual;
  return gravar(colecao, novo);
}

/**
 * Insere ou mescla itens por chave. Itens novos entram no topo.
 * @returns {{novos: object[], atualizados: object[]}}
 */
export function upsert(colecao, itens, { mesclar = (antigo, novo) => ({ ...antigo, ...novo, id: antigo.id, criado_em: antigo.criado_em }) } = {}) {
  const novos = [];
  const atualizados = [];
  alterar(colecao, (lista) => {
    const porChave = new Map(lista.map((x, i) => [x.chave, i]));
    for (const item of itens) {
      const i = porChave.get(item.chave);
      if (i === undefined) {
        novos.push(item);
      } else {
        lista[i] = mesclar(lista[i], item);
        atualizados.push(lista[i]);
      }
    }
    return [...novos, ...lista];
  });
  return { novos, atualizados };
}

export const uid = (p) => `${p}-${Date.now().toString(36)}${crypto.randomBytes(3).toString('hex')}`;
export const hash = (s) => crypto.createHash('sha1').update(String(s)).digest('hex').slice(0, 16);
export const agoraISO = () => new Date().toISOString();
export const hoje = () => new Date().toLocaleDateString('sv-SE');
