import { getOfficeName, el, sleep, nowHM } from './office.ts';

/**
 * Demo do Atendente de 1º nível.
 * Aqui a interpretação da pergunta é feita por palavras-chave sobre uma base fixa.
 * Na implantação, um modelo de IA interpreta a pergunta e responde SOMENTE com o
 * conteúdo aprovado da base; fora dela, encaminha para uma pessoa.
 */

interface ClienteDemo {
  id: string;
  contato: string;
  empresa: string;
  regime: 'Simples Nacional' | 'Lucro Presumido';
  analista: string;
  valorGuia: string;
  recebidos: string[];
  faltando: string[];
}

// Dados FICTÍCIOS
const CLIENTES: ClienteDemo[] = [
  { id: 'a', contato: 'Marcos', empresa: 'Padaria Grão Fino', regime: 'Simples Nacional', analista: 'Ana (Fiscal)', valorGuia: 'R$ 2.184,37', recebidos: ['Extrato bancário', 'XML das NF-e de entrada'], faltando: ['Folha de ponto'] },
  { id: 'b', contato: 'Paulo', empresa: 'Clínica Vértebra', regime: 'Lucro Presumido', analista: 'Bruno (Fiscal)', valorGuia: 'R$ 6.912,80', recebidos: ['Extrato bancário', 'Notas de serviço emitidas', 'Folha de ponto'], faltando: [] },
  { id: 'c', contato: 'Camila', empresa: 'Studio Pilates Eixo', regime: 'Simples Nacional', analista: 'Ana (Fiscal)', valorGuia: 'R$ 731,15', recebidos: [], faltando: ['Extrato bancário', 'Notas de serviço emitidas'] },
];

interface Artigo {
  id: string;
  titulo: string;
  aprovadoPor: string;
  termos: string[];
  setor: string;
}

const KB: Artigo[] = [
  { id: 'KB-01', titulo: 'Guias mensais de impostos', aprovadoPor: 'Coordenação Fiscal', setor: 'Fiscal', termos: ['guia', 'das', 'darf', 'imposto do mes', 'segunda via', '2a via', 'boleto do imposto', 'imposto', 'simples'] },
  { id: 'KB-02', titulo: 'Calendário de vencimentos', aprovadoPor: 'Coordenação Fiscal', setor: 'Fiscal', termos: ['prazo', 'vencimento', 'vence', 'quando vence', 'calendario', 'data'] },
  { id: 'KB-03', titulo: 'Documentos do mês', aprovadoPor: 'Coordenação Contábil', setor: 'Contábil', termos: ['documento', 'mandar', 'enviar', 'falta', 'faltando', 'pendente', 'recebeu', 'chegou', 'ja mandei', 'extrato'] },
  { id: 'KB-04', titulo: 'Honorários do escritório', aprovadoPor: 'Financeiro', setor: 'Financeiro', termos: ['honorario', 'boleto', 'mensalidade', 'boleto do escritorio', 'pagar voces', 'fatura do escritorio', 'cobranca'] },
  { id: 'KB-05', titulo: 'Admissão e demissão', aprovadoPor: 'Coordenação DP', setor: 'Departamento Pessoal', termos: ['admissao', 'admitir', 'contratar', 'funcionario', 'demissao', 'demitir', 'ferias', 'rescisao', 'empregado', 'carteira'] },
  { id: 'KB-06', titulo: 'Imposto de Renda Pessoa Física', aprovadoPor: 'Sócio responsável', setor: 'IRPF', termos: ['irpf', 'imposto de renda', 'declaracao', 'restituicao'] },
];

// Perguntas que exigem análise técnica: a política é nunca improvisar.
const TECNICO = ['reforma', 'ibs', 'cbs', 'mudar de regime', 'vale a pena', 'planejamento', 'economizar imposto', 'pagar menos', 'lucro real', 'compensa'];
const HUMANO = ['falar com', 'atendente', 'uma pessoa', 'alguem', 'humano', 'ligar', 'ligacao', 'reclamacao', 'insatisfeito', 'urgente'];
const SAUDACAO = ['oi', 'ola', 'bom dia', 'boa tarde', 'boa noite', 'e ai', 'tudo bem'];
const AGRADECIMENTO = ['obrigad', 'valeu', 'agradeco', 'show', 'perfeito'];

const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^\w\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const hasAny = (t: string, list: string[]) => list.filter((w) => new RegExp(`(^|\\s)${w}`).test(t));

/** Próximo dia útil (ignora feriados nesta demo). */
function diaUtil(d: Date) {
  const x = new Date(d);
  while (x.getDay() === 0 || x.getDay() === 6) x.setDate(x.getDate() + 1);
  return x;
}
const fmt = (d: Date) => d.toLocaleDateString('pt-BR');

interface Resposta {
  texto: string;
  arquivo?: string;
  intencao: string;
  confianca: number;
  fonte: string;
  acao: string;
  encaminhar?: { setor: string; pessoa: string; resumo: string };
}

export function responder(pergunta: string, c: ClienteDemo, office: string, foraHorario: boolean, hoje = new Date()): Resposta {
  const t = norm(pergunta);
  const comp = new Date(hoje.getFullYear(), hoje.getMonth() - 1, 1);
  const competencia = comp.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
  const venc = diaUtil(new Date(hoje.getFullYear(), hoje.getMonth(), 20));
  const vencHon = diaUtil(new Date(hoje.getFullYear(), hoje.getMonth(), 10));
  const horarioNota = foraHorario ? '\nA equipe volta amanhã às 8h e já vai ver isso primeiro.' : '';

  const tec = hasAny(t, TECNICO);
  if (tec.length) {
    return {
      texto: `Boa pergunta, ${c.contato}. Esse é um tema técnico e depende da situação da ${c.empresa}, então não vou te passar uma resposta genérica. Já encaminhei para ${c.analista.split(' ')[0]} com o resumo da sua dúvida.${horarioNota}`,
      intencao: 'Pergunta técnica (fora da base)',
      confianca: 0.91,
      fonte: 'Política do escritório: consultoria tributária é sempre humana',
      acao: 'Não respondeu o mérito. Encaminhou com resumo.',
      encaminhar: { setor: 'Consultoria', pessoa: c.analista, resumo: `${c.contato} (${c.empresa}, ${c.regime}) pergunta: "${pergunta.trim()}". Tema técnico; responder com análise.` },
    };
  }

  if (hasAny(t, HUMANO).length) {
    return {
      texto: `Claro, ${c.contato}. Avisei ${c.analista.split(' ')[0]}, que cuida da ${c.empresa}, e deixei o histórico desta conversa com ela.${foraHorario ? horarioNota : ' Ela te chama por aqui em instantes.'}`,
      intencao: 'Pedido de atendimento humano',
      confianca: 0.95,
      fonte: 'Regra de encaminhamento',
      acao: 'Encaminhou para o analista responsável.',
      encaminhar: { setor: 'Atendimento', pessoa: c.analista, resumo: `${c.contato} (${c.empresa}) pediu para falar com alguém. Mensagem: "${pergunta.trim()}".` },
    };
  }

  // Pontua artigos da base
  const pontuados = KB.map((a) => ({ a, hits: hasAny(t, a.termos).reduce((n, w) => n + w.split(' ').length, 0) })).sort((x, y) => y.hits - x.hits);
  const melhor = pontuados[0];

  if (!melhor.hits) {
    if (hasAny(t, AGRADECIMENTO).length) {
      return { texto: `Por nada, ${c.contato}! Qualquer coisa é só chamar por aqui.`, intencao: 'Agradecimento', confianca: 0.97, fonte: '—', acao: 'Encerrou a conversa.' };
    }
    if (hasAny(t, SAUDACAO).length || t.length < 4) {
      return {
        texto: `Olá, ${c.contato}! Sou o assistente do ${office}.${foraHorario ? ' Estamos fora do horário, mas consigo resolver boa parte das coisas agora.' : ''} Posso te enviar guias, informar prazos, dizer quais documentos faltam ou chamar alguém da equipe. Como posso ajudar?`,
        intencao: 'Saudação',
        confianca: 0.96,
        fonte: 'Mensagem de boas-vindas aprovada',
        acao: 'Apresentou as opções.',
      };
    }
    return {
      texto: `${c.contato}, não quero te responder algo errado. Encaminhei sua mensagem para ${c.analista.split(' ')[0]} com o contexto.${horarioNota}`,
      intencao: 'Não identificada',
      confianca: 0.32,
      fonte: 'Nenhum artigo da base com confiança suficiente',
      acao: 'Encaminhou para humano (sem resposta inventada).',
      encaminhar: { setor: 'Atendimento', pessoa: c.analista, resumo: `${c.contato} (${c.empresa}) enviou: "${pergunta.trim()}". Assistente não encontrou resposta na base.` },
    };
  }

  const a = melhor.a;
  const conf = Math.min(0.98, 0.72 + melhor.hits * 0.09);
  const fonte = `${a.id} · ${a.titulo} · aprovado por ${a.aprovadoPor}`;

  switch (a.id) {
    case 'KB-01': {
      if (c.regime === 'Simples Nacional') {
        return {
          texto: `Aqui está, ${c.contato}: DAS da ${c.empresa}, competência ${competencia}.\nValor: ${c.valorGuia}\nVencimento: ${fmt(venc)}\nO pagamento pode ser feito pelo código de barras ou PIX que está na guia.`,
          arquivo: `DAS_${comp.getMonth() + 1}-${comp.getFullYear()}_${c.empresa.replace(/\s+/g, '')}.pdf`,
          intencao: 'Segunda via de guia',
          confianca: conf,
          fonte,
          acao: 'Enviou a guia gerada pela equipe fiscal.',
        };
      }
      return {
        texto: `${c.contato}, as guias da ${c.empresa} (Lucro Presumido) de ${competencia} já estão prontas: DARF de PIS/COFINS e a guia do ISS. Total: ${c.valorGuia}. Os vencimentos estão em cada guia.`,
        arquivo: `Guias_${comp.getMonth() + 1}-${comp.getFullYear()}_${c.empresa.replace(/\s+/g, '')}.pdf`,
        intencao: 'Segunda via de guia',
        confianca: conf,
        fonte,
        acao: 'Enviou as guias geradas pela equipe fiscal.',
      };
    }
    case 'KB-02':
      return {
        texto: `Os próximos vencimentos da ${c.empresa}:\n• ${c.regime === 'Simples Nacional' ? 'DAS' : 'PIS/COFINS'} (${competencia}): ${fmt(venc)}\n• Honorários do escritório: ${fmt(vencHon)}\n• Envio dos documentos do mês: até o dia 5`,
        intencao: 'Consulta de prazos',
        confianca: conf,
        fonte,
        acao: 'Consultou o calendário do cliente.',
      };
    case 'KB-03':
      return {
        texto: c.faltando.length
          ? `${c.contato}, de ${competencia} já recebemos: ${c.recebidos.length ? c.recebidos.join(', ') : 'nada ainda'}.\nFalta: ${c.faltando.join(', ')}.\nPode mandar por aqui mesmo, em PDF, foto ou XML.`
          : `Está tudo certo, ${c.contato}: recebemos todos os documentos de ${competencia} (${c.recebidos.join(', ')}). Obrigado!`,
        intencao: 'Status de documentos',
        confianca: conf,
        fonte,
        acao: 'Consultou o checklist do mês.',
      };
    case 'KB-04':
      return {
        texto: `Segue a 2ª via do boleto de honorários da ${c.empresa}, com vencimento em ${fmt(vencHon)}.`,
        arquivo: `Honorarios_${c.empresa.replace(/\s+/g, '')}.pdf`,
        intencao: 'Boleto de honorários',
        confianca: conf,
        fonte,
        acao: 'Enviou a 2ª via do boleto.',
      };
    case 'KB-05':
      return {
        texto: `Certo! Para ${/demi|resc/.test(t) ? 'o desligamento' : /feria/.test(t) ? 'as férias' : 'a admissão'}, a equipe de Departamento Pessoal vai precisar de alguns dados. Abri um pedido com o resumo desta conversa e ela te chama para concluir.${horarioNota}`,
        intencao: 'Solicitação de Departamento Pessoal',
        confianca: conf,
        fonte,
        acao: 'Abriu pedido para o DP.',
        encaminhar: { setor: 'Departamento Pessoal', pessoa: 'Carla (DP)', resumo: `${c.contato} (${c.empresa}) quer tratar de: "${pergunta.trim()}". Coletar dados e prazos.` },
      };
    case 'KB-06':
      return {
        texto: `A coleta de documentos do Imposto de Renda Pessoa Física começa em fevereiro, ${c.contato}. Vamos te avisar por aqui com a lista do que separar. Se quiser garantir sua vaga na agenda, é só responder "quero".`,
        intencao: 'Imposto de Renda PF',
        confianca: conf,
        fonte,
        acao: 'Informou a política do escritório.',
      };
  }
  throw new Error('artigo sem resposta');
}

export function initAtendimento() {
  const office = getOfficeName();
  const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
  const chat = $('chat');
  const sel = $<HTMLSelectElement>('cliente');
  const input = $<HTMLInputElement>('pergunta');
  const fora = $<HTMLInputElement>('fora');
  let ocupado = false;
  let respostas = 0;
  let resolvidas = 0;

  sel.replaceChildren(...CLIENTES.map((c) => el('option', { value: c.id }, `${c.contato} · ${c.empresa}`)));
  const cliente = () => CLIENTES.find((c) => c.id === sel.value)!;

  function bolha(cls: string, texto: string, arquivo?: string) {
    const d = el('div', { class: cls });
    if (arquivo) d.append(el('span', { class: 'file' }, arquivo));
    d.append(document.createTextNode(texto), el('span', { class: 't' }, fora.checked ? '22:14' : nowHM()));
    chat.append(d);
    chat.scrollTop = chat.scrollHeight;
  }

  function painel(r: Resposta, ms: number) {
    const dl = $('inside');
    const linhas: [string, string][] = [
      ['Intenção', r.intencao],
      ['Confiança', `${Math.round(r.confianca * 100)}%`],
      ['Fonte', r.fonte],
      ['Ação', r.acao],
      ['Tempo', `${(ms / 1000).toFixed(1)} s`],
    ];
    dl.replaceChildren(...linhas.flatMap(([k, v]) => [el('dt', {}, k), el('dd', {}, v)]));
    const bar = $('conf-bar');
    bar.style.width = `${Math.round(r.confianca * 100)}%`;
    bar.dataset.low = String(r.confianca < 0.6);
  }

  function fila(r: Resposta) {
    if (!r.encaminhar) return;
    $('fila-vazia').hidden = true;
    const li = el('li');
    li.append(
      el('span', { class: 'stamp stamp--lacre' }, r.encaminhar.setor),
      el('strong', {}, `Para: ${r.encaminhar.pessoa}`),
      el('p', {}, r.encaminhar.resumo),
      el('span', { class: 'mono t' }, fora.checked ? 'Na fila para amanhã, 8h' : `Recebido às ${nowHM()}`),
    );
    $('fila').prepend(li);
  }

  async function enviar(texto: string) {
    const q = texto.trim().slice(0, 400);
    if (!q || ocupado) return;
    ocupado = true;
    input.value = '';
    bolha('msg msg--in', q);
    const typing = el('div', { class: 'typing', 'aria-label': 'digitando' });
    typing.append(el('i'), el('i'), el('i'));
    await sleep(350);
    chat.append(typing);
    chat.scrollTop = chat.scrollHeight;
    const t0 = performance.now();
    const r = responder(q, cliente(), office, fora.checked);
    const espera = 900 + Math.min(r.texto.length * 6, 900);
    await sleep(espera);
    typing.remove();
    bolha('msg msg--out', r.texto, r.arquivo);
    painel(r, performance.now() - t0 + 350);
    fila(r);
    respostas++;
    if (!r.encaminhar) resolvidas++;
    $('m-res').textContent = `${resolvidas}/${respostas}`;
    ocupado = false;
    input.focus();
  }

  $('form').addEventListener('submit', (e) => {
    e.preventDefault();
    enviar(input.value);
  });
  document.querySelectorAll<HTMLButtonElement>('[data-q]').forEach((b) => b.addEventListener('click', () => enviar(b.dataset.q!)));

  function reiniciar() {
    chat.replaceChildren(el('div', { class: 'msg msg--sys' }, `Conversa simulada com ${cliente().contato}, da ${cliente().empresa} (${cliente().regime})`));
  }
  sel.addEventListener('change', reiniciar);
  fora.addEventListener('change', () => {
    chat.append(el('div', { class: 'msg msg--sys' }, fora.checked ? 'Agora são 22h14: escritório fechado' : 'Horário comercial'));
  });
  reiniciar();
}
