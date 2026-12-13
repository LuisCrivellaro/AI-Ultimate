// Lista os agentes especializados (.claude/agents/*.md) e os comandos (.claude/commands/*.md).
import fs from 'node:fs';
import path from 'node:path';
import { RAIZ_REPO } from './nucleo/armazem.mjs';

function frontmatter(txt) {
  const m = txt.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!m) return {};
  const out = {};
  for (const l of m[1].split(/\r?\n/)) { const k = l.indexOf(':'); if (k > 0) out[l.slice(0, k).trim()] = l.slice(k + 1).trim(); }
  return out;
}

function lerPasta(sub) {
  const pasta = path.join(RAIZ_REPO, '.claude', sub);
  try {
    return fs.readdirSync(pasta).filter((f) => f.endsWith('.md')).map((f) => ({ arquivo: `.claude/${sub}/${f}`, ...frontmatter(fs.readFileSync(path.join(pasta, f), 'utf8')) }));
  } catch { return []; }
}

export function listarAgentes() {
  return { agentes: lerPasta('agents'), comandos: lerPasta('commands') };
}

// Ações que dependem de IA: a interface cria um pedido e mostra o comando para rodar no Claude Code.
export const COMANDOS = {
  'gerar-negocios': { comando: '/gerar-negocios', descricao: 'Gerar ideias de negócios a partir dos sinais reais coletados' },
  'descobrir': { comando: '/descobrir', descricao: 'Descobrir novas oportunidades (radar + pesquisa web + geração)' },
  'pesquisar-nicho': { comando: '/pesquisar-nicho', descricao: 'Pesquisar um nicho a fundo' },
  'validar': { comando: '/validar', descricao: 'Validar uma ideia com evidências e plano de pré-venda' },
  'internacional': { comando: '/internacional', descricao: 'Encontrar negócios do exterior para adaptar ao Brasil' },
  'receita-rapida': { comando: '/receita-rapida', descricao: 'Oportunidades de receita rápida (primeira venda em até 30 dias)' },
  'prospectar': { comando: '/prospectar', descricao: 'Encontrar e qualificar potenciais clientes' },
  'vender-automacoes': { comando: '/vender-automacoes', descricao: 'Oportunidades para vender automações' },
  'vender-sites': { comando: '/vender-sites', descricao: 'Oportunidades para vender sites' },
  'vender-agentes': { comando: '/vender-agentes', descricao: 'Oportunidades para vender agentes de IA' },
  'abordagem': { comando: '/abordagem', descricao: 'Estratégia de venda e mensagem personalizada para um lead' },
  'processar-pedidos': { comando: '/processar-pedidos', descricao: 'Executar todos os pedidos pendentes feitos pela interface' },
};
