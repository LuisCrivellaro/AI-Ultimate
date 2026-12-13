// Configuração do AI-Ultimate. Fica em dados/inteligencia/config.json (fora do git).
// Os valores abaixo são só o ponto de partida: tudo é editável na tela Configurações.
import { ler, gravar } from './armazem.mjs';

export function configPadrao() {
  return {
    perfil: {
      competencias: ['Desenvolvimento frontend', 'Desenvolvimento backend', 'Bancos de dados', 'Infraestrutura', 'Inteligência artificial', 'Agentes de IA', 'Automações', 'Prospecção comercial', 'Gestão de negócios', 'Desenvolvimento de produtos digitais', 'Claude Code', 'Low-code e no-code'],
      cidade_base: '',
      cidades_prospeccao: [],
      horas_semana: '',
      investimento_maximo: '',
      observacoes: 'Priorizar o que dá para executar sozinho ou com equipe pequena, com IA reduzindo custo, baixo investimento e receita rápida, sem perder de vista oportunidades maiores.',
    },
    radar: {
      dias: 30,
      forca_minima: 3,
      fontes: { hn: true, softwarerecs: true, github: true, appstore: true, noticias: true },
      consultas_hn: ['"I would pay"', '"is there a tool"', '"looking for a tool"', '"wish there was"', '"so tedious"', '"spreadsheets" manually', '"too expensive" alternative', '"hours a week"'],
      nichos_app_store: ['agendamento', 'gestão de clínica', 'nota fiscal', 'controle financeiro empresa', 'delivery restaurante', 'gestão de obras', 'salão de beleza', 'imobiliária', 'CRM vendas', 'ordem de serviço'],
      consultas_noticias: ['"pequenas empresas" automação', '"inteligência artificial" "pequenas empresas"', 'MEI dificuldade', '"falta de mão de obra"'],
    },
    tendencias: {
      termos: [
        { termo: 'AI agent', idioma: 'en' }, { termo: 'vertical SaaS', idioma: 'en' }, { termo: 'n8n', idioma: 'en' },
        { termo: 'MCP server', idioma: 'en' }, { termo: 'voice agent', idioma: 'en' },
        { termo: 'agente de IA', idioma: 'pt' }, { termo: 'automação WhatsApp', idioma: 'pt' }, { termo: 'reforma tributária', idioma: 'pt' },
      ],
    },
    internacional: { fontes: { producthunt: true, showhn: true, github: true }, dias: 14 },
    prospeccao: {
      limite: 40,
      auditar_sites: true,
      segmentos_favoritos: ['Dentistas', 'Clínicas médicas', 'Salões de beleza', 'Estética', 'Imobiliárias', 'Academias', 'Oficinas mecânicas', 'Contabilidade'],
      segmentos_agendamento: ['Dentistas', 'Clínicas médicas', 'Fisioterapia', 'Psicólogos', 'Veterinários', 'Salões de beleza', 'Estética', 'Academias', 'Autoescolas', 'Escolas de idiomas', 'Hotéis e pousadas', 'Oficinas mecânicas'],
    },
    // O que o Luis pode vender. Preço vazio = ainda não definido (não inventamos preço).
    ofertas: [
      { id: 'site', nome: 'Site profissional com botão de WhatsApp', tipo: 'Criação de sites', resolve: ['sem-site', 'fora-do-ar', 'erro-http', 'pagina-vazia', 'em-construcao', 'nao-responsivo', 'sem-https', 'desatualizado', 'lento'], preco: '' },
      { id: 'captura', nome: 'Captura de contatos e respostas automáticas no WhatsApp', tipo: 'Automação empresarial', resolve: ['sem-captura'], preco: '' },
      { id: 'agente', nome: 'Agente de IA para atendimento e agendamento', tipo: 'Agente de IA', resolve: ['sem-agendamento'], preco: '' },
      { id: 'seo', nome: 'SEO local e Perfil da Empresa no Google', tipo: 'Serviço digital', resolve: ['sem-seo-basico', 'sem-titulo'], preco: '' },
    ],
    agenda: { ativa: true, horas: { radar: 24, internacional: 24, tendencias: 168, relatorio: 24 } },
    alertas: { forca_sinal: 7, oportunidade: 70, lead: 70, crescimento_tendencia: 50 },
  };
}

function mesclarProfundo(base, extra) {
  if (Array.isArray(base) || typeof base !== 'object' || base === null) return extra === undefined ? base : extra;
  const out = { ...base };
  for (const k of Object.keys(extra || {})) out[k] = k in base ? mesclarProfundo(base[k], extra[k]) : extra[k];
  return out;
}

export function lerConfig() {
  return mesclarProfundo(configPadrao(), ler('config') || {});
}
export function gravarConfig(nova) {
  return gravar('config', mesclarProfundo(configPadrao(), nova || {}));
}
