#!/usr/bin/env node
// Linha de comando do AI-Ultimate. É por aqui que os agentes do Claude Code leem e gravam dados,
// e é o que o Agendador do Windows chama para a rotina diária.
// Uso: node motor/cli.mjs <comando> [argumentos]   ·   node motor/cli.mjs ajuda
import fs from 'node:fs';
import { ler } from './nucleo/armazem.mjs';
import { lerConfig } from './nucleo/config.mjs';
import { modeloOportunidade, modeloLead } from './nucleo/esquemas.mjs';
import { estadoGeral } from './modulos/registro.mjs';
import { rodarRadar, rodarInternacional, rodarTendencias, validarIdeia, analisarConcorrentes, temas } from './modulos/inteligencia.mjs';
import { prospectar, salvarLead, enriquecerCnpj, SEGMENTOS } from './modulos/prospeccao.mjs';
import { auditarSite } from './modulos/auditoria-site.mjs';
import { rodarRotina, salvarOportunidade, concluirPedido, criarPedido, gerarRelatorio } from './modulos/rotina.mjs';
import { FONTES } from './fontes/catalogo.mjs';
import { contexto as contextoCerebro, registrarNoCerebro } from './nucleo/cerebro.mjs';

const [cmd, ...resto] = process.argv.slice(2);
const flags = {};
const pos = [];
for (let i = 0; i < resto.length; i++) {
  if (resto[i].startsWith('--')) { const k = resto[i].slice(2); const v = resto[i + 1] && !resto[i + 1].startsWith('--') ? resto[++i] : true; flags[k] = v; } else pos.push(resto[i]);
}
const saida = (x) => console.log(typeof x === 'string' ? x : JSON.stringify(x, null, 2));
const progresso = flags.quieto ? undefined : (m) => console.error(`· ${m}`);
const lerEntrada = (arq) => JSON.parse(arq === '-' || !arq ? fs.readFileSync(0, 'utf8') : fs.readFileSync(arq, 'utf8'));
const resumoPesquisa = (p) => ({ id: p.id, tipo: p.tipo, status: p.status, resumo: p.resumo, erros: p.erros, ...(flags.completo ? { resultado: p.resultado } : {}) });

const RESUMOS = {
  sinais: (s) => ({ id: s.id, tipo: s.tipo, fonte: s.fonte, forca: s.forca, titulo: s.titulo, url: s.url, status: s.status, data: (s.data_publicacao || '').slice(0, 10), ...(flags.trecho ? { trecho: s.trecho } : {}) }),
  oportunidades: (o) => ({ id: o.id, nome: o.nome, nota: o.pontuacao.total, classe: o.pontuacao.classe, confianca: o.pontuacao.confianca, status: o.status, modelo: o.modelo_negocio, problema: o.problema.slice(0, 160), pendencias: o.pendencias.length }),
  leads: (l) => ({ id: l.id, empresa: l.empresa, segmento: l.segmento, cidade: l.localizacao?.cidade, nota: l.qualificacao?.total, status: l.status, site: l.site, problema: (l.problema || '').slice(0, 160) }),
  pedidos: (p) => p,
  pesquisas: (p) => ({ id: p.id, tipo: p.tipo, inicio: p.inicio, status: p.status, resumo: p.resumo }),
  alertas: (a) => a,
  tendencias: (t) => ({ termo: t.termo, fonte: t.fonte, crescimento: t.crescimento, total: t.total, data: t.coletado_em.slice(0, 10) }),
};

const AJUDA = `AI-Ultimate · linha de comando

Coleta (dados reais, sem IA):
  radar [--dias N]                       Dores e pedidos de ferramenta (HN, Stack Exchange, App Store, GitHub, notícias)
  internacional                          Lançamentos no exterior (Product Hunt, Show HN, GitHub)
  tendencias                             Séries dos termos monitorados (HN, GitHub, Wikipedia, Google Notícias)
  prospectar --cidade "Campinas, SP" --segmento "Dentistas" [--limite 40] [--sem-auditoria]
  auditar <url>                          Auditoria de um site
  validar "ideia" [--en "termo"] [--pt "termo"]   Sinais públicos de demanda e concorrência
  concorrentes "termo" [--en "termo"]    Apps, avaliações ruins e alternativas abertas
  cnpj <numero> [--lead ID]              Dados públicos de uma empresa (BrasilAPI)
  rotina [--forcar radar,tendencias]     Roda as tarefas vencidas da agenda (para o Agendador do Windows)
  relatorio                              Gera o relatório do dia em dados/inteligencia/relatorios/

Leitura (para os agentes):
  estado                                 Números gerais
  listar <sinais|oportunidades|leads|pedidos|pesquisas|alertas|tendencias> [--q texto] [--tipo t] [--min N] [--limite N] [--trecho]
  mostrar <colecao> <id>                 Item completo em JSON
  temas [--dias 30]                      Temas recorrentes nos sinais de dor
  config                                 Configuração atual (perfil, ofertas, nichos)
  fontes                                 Catálogo de fontes e limitações
  segmentos                              Segmentos aceitos na prospecção

Gravação (validada; nada inventado é aceito sem marcação):
  modelo <oportunidade|lead>             Modelo JSON vazio para preencher
  salvar <oportunidade|lead> <arquivo.json|->   Valida, pontua e grava (aceita um objeto ou uma lista)
  pedido <tipo> [--descricao "..."]      Cria um pedido para agente
  concluir <id-do-pedido> ["resultado"]  Marca um pedido como feito

AI Brain (memória do Luis, opcional; fora do repositório):
  cerebro contexto                       Competências, objetivos, ideias e leads já registrados no cofre
  cerebro registrar <oportunidades|leads> <id>   Guarda no cofre (ideia em hipótese, validação ou lead)
`;

async function main() {
  switch (cmd) {
    case 'radar': { const p = await rodarRadar({ dias: Number(flags.dias) || undefined }, progresso); return saida(resumoPesquisa(p)); }
    case 'internacional': return saida(resumoPesquisa(await rodarInternacional({}, progresso)));
    case 'tendencias': return saida(resumoPesquisa(await rodarTendencias({}, progresso)));
    case 'prospectar': return saida(resumoPesquisa(await prospectar({ cidade: flags.cidade, segmento: flags.segmento, limite: Number(flags.limite) || undefined, auditar: flags['sem-auditoria'] ? false : undefined }, progresso)));
    case 'auditar': return saida(await auditarSite(pos[0]));
    case 'validar': return saida(resumoPesquisa(await validarIdeia({ ideia: pos.join(' '), termo_en: flags.en, termo_pt: flags.pt }, progresso)));
    case 'concorrentes': return saida(resumoPesquisa(await analisarConcorrentes({ termo: pos.join(' '), termo_en: flags.en }, progresso)));
    case 'cnpj': return saida(await enriquecerCnpj(flags.lead || '', pos[0]));
    case 'rotina': return saida(await rodarRotina({ forcar: flags.forcar ? String(flags.forcar).split(',') : [], aoProgresso: progresso }));
    case 'relatorio': return saida({ arquivo: gerarRelatorio() });
    case 'estado': return saida(estadoGeral());
    case 'listar': {
      const col = pos[0];
      if (!RESUMOS[col]) throw new Error('Coleção: sinais, oportunidades, leads, pedidos, pesquisas, alertas ou tendencias.');
      let l = ler(col);
      if (flags.tipo) l = l.filter((x) => String(flags.tipo).split(',').includes(x.tipo));
      if (flags.status) l = l.filter((x) => String(flags.status).split(',').includes(x.status));
      if (flags.min) l = l.filter((x) => (x.forca ?? x.pontuacao?.total ?? x.qualificacao?.total ?? 0) >= Number(flags.min));
      if (flags.q) { const t = String(flags.q).toLowerCase(); l = l.filter((x) => JSON.stringify(x).toLowerCase().includes(t)); }
      if (col === 'sinais' && flags.ordem === 'forca') l.sort((a, b) => b.forca - a.forca);
      return saida(l.slice(0, Number(flags.limite) || 50).map(RESUMOS[col]));
    }
    case 'mostrar': { const x = ler(pos[0]).find((i) => i.id === pos[1]); if (!x) throw new Error('Não encontrado.'); return saida(x); }
    case 'temas': return saida(temas({ dias: Number(flags.dias) || 30 }).map((t) => ({ tema: t.tema, total: t.total, sinais: t.sinais.slice(0, 10) })));
    case 'config': return saida(lerConfig());
    case 'fontes': return saida(FONTES);
    case 'segmentos': return saida(Object.keys(SEGMENTOS));
    case 'modelo': return saida(pos[0] === 'lead' ? modeloLead() : modeloOportunidade());
    case 'salvar': {
      const dados = lerEntrada(pos[1]);
      const itens = Array.isArray(dados) ? dados : [dados];
      const out = [];
      for (const d of itens) {
        if (pos[0] === 'oportunidade') {
          const { oportunidade: o, nova } = salvarOportunidade(d);
          out.push({ id: o.id, nome: o.nome, nova, nota: o.pontuacao.total, classe: o.pontuacao.classe, confianca: o.pontuacao.confianca, avisos: o.pontuacao.avisos, pendencias: o.pendencias });
        } else if (pos[0] === 'lead') {
          if (!d.empresa) throw new Error('Lead sem empresa.');
          if (!d.fonte && !(d.evidencias || []).some((e) => /^https?:/.test(e.url || ''))) throw new Error(`Lead "${d.empresa}" sem fonte (URL).`);
          const l = salvarLead(d);
          out.push({ id: l.id, empresa: l.empresa, nota: l.qualificacao.total, avisos: l.qualificacao.avisos });
        } else throw new Error('Use: salvar oportunidade|lead <arquivo>');
      }
      return saida(out);
    }
    case 'pedido': return saida(criarPedido({ tipo: pos[0], descricao: flags.descricao || '', parametros: flags.parametros ? JSON.parse(flags.parametros) : {} }));
    case 'concluir': return saida(concluirPedido(pos[0], pos.slice(1).join(' ')));
    case 'cerebro': {
      if (pos[0] === 'contexto') return saida(await contextoCerebro());
      if (pos[0] === 'registrar') { const x = ler(pos[1]).find((i) => i.id === pos[2]); if (!x) throw new Error('Não encontrado.'); return saida(await registrarNoCerebro(x, pos[1])); }
      throw new Error('Use: cerebro contexto | cerebro registrar <oportunidades|leads> <id>');
    }
    default: return saida(AJUDA);
  }
}

main().catch((e) => { console.error(`Erro: ${e.message}`); process.exit(1); });
