import { el, sleep } from './office.ts';

/**
 * Demo de Triagem e Resumo. Classificação por regras (palavras-chave) nesta demo;
 * na implantação, um modelo de IA classifica e resume, com as mesmas categorias.
 */

export type Setor = 'Comercial' | 'Fiscal' | 'Departamento Pessoal' | 'Contábil' | 'Societário' | 'Financeiro' | 'Atendimento';
export type Urgencia = 'alta' | 'média' | 'baixa';

export interface Triado {
  setor: Setor;
  urgencia: Urgencia;
  assunto: string;
  resumo: string;
  responsavel: string;
  sinais: string[];
}

const SETORES: { setor: Setor; resp: string; termos: [string, string][] }[] = [
  {
    setor: 'Comercial',
    resp: 'Sócio',
    termos: [['orcamento', 'Novo cliente (orçamento)'], ['proposta', 'Novo cliente (proposta)'], ['trocar de contador', 'Novo cliente'], ['mudar de contador', 'Novo cliente'], ['contratar a contabilidade', 'Novo cliente']],
  },
  {
    setor: 'Departamento Pessoal',
    resp: 'Carla',
    termos: [['admiss', 'Admissão'], ['admit', 'Admissão'], ['demiss', 'Desligamento'], ['demitir', 'Desligamento'], ['rescis', 'Rescisão'], ['ferias', 'Férias'], ['folha de pagamento', 'Folha de pagamento'], ['salario', 'Folha de pagamento'], ['funcionari', 'Funcionários'], ['esocial', 'eSocial'], ['13', '13º salário'], ['atestado', 'Afastamento'], ['vale transporte', 'Benefícios'], ['fgts', 'FGTS']],
  },
  {
    setor: 'Societário',
    resp: 'Rafael',
    termos: [['contrato social', 'Alteração contratual'], ['alteracao', 'Alteração contratual'], ['novo socio', 'Entrada de sócio'], ['socio', 'Quadro societário'], ['abrir', 'Abertura de empresa'], ['abertura', 'Abertura de empresa'], ['filial', 'Abertura de filial'], ['encerrar', 'Encerramento'], ['baixa do cnpj', 'Encerramento'], ['alvara', 'Alvará'], ['endereco', 'Mudança de endereço'], ['cnae', 'Atividade (CNAE)']],
  },
  {
    setor: 'Fiscal',
    resp: 'Ana',
    termos: [['notificacao', 'Notificação fiscal'], ['intimacao', 'Intimação fiscal'], ['malha', 'Malha fiscal'], ['certidao', 'Certidão negativa'], ['cnd', 'Certidão negativa'], ['reforma', 'Reforma Tributária'], ['ibs', 'Reforma Tributária'], ['cbs', 'Reforma Tributária'], ['nota fiscal', 'Nota fiscal'], ['nf', 'Nota fiscal'], ['nota', 'Nota fiscal'], ['das', 'Guia do Simples'], ['guia', 'Guia de imposto'], ['imposto', 'Impostos'], ['icms', 'ICMS'], ['iss', 'ISS'], ['simples', 'Simples Nacional'], ['parcelamento', 'Parcelamento']],
  },
  {
    setor: 'Contábil',
    resp: 'Diego',
    termos: [['balanco', 'Balanço'], ['balancete', 'Balancete'], ['dre', 'DRE'], ['extrato', 'Extrato bancário'], ['conciliac', 'Conciliação'], ['lancamento', 'Lançamentos'], ['emprestimo', 'Empréstimo'], ['financiamento', 'Financiamento'], ['pro labore', 'Pró-labore'], ['distribuicao de lucro', 'Distribuição de lucros'], ['faturamento', 'Relatório de faturamento']],
  },
  {
    setor: 'Financeiro',
    resp: 'Júlia',
    termos: [['honorario', 'Honorários'], ['boleto do escritorio', 'Honorários'], ['mensalidade', 'Honorários'], ['reajuste', 'Reajuste de honorários'], ['cancelar', 'Cancelamento de contrato'], ['cobranca indevida', 'Cobrança']],
  },
];

const URGENTE = ['urgente', 'hoje', 'agora', 'multa', 'notificacao', 'fiscalizacao', 'bloque', 'bloqueado', 'vence amanha', 'vence hoje', 'intimacao', 'prazo final', 'malha', 'licitacao'];
const MEDIA = ['?', 'prazo', 'semana', 'quando', 'preciso', 'pode', 'consegue'];

const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[º°]/g, '')
    .replace(/\s+/g, ' ');

const wordStart = (t: string, w: string) => new RegExp(`(^|[^a-z0-9])${w.replace(/[?]/g, '\\?')}`).test(t);

function resumir(texto: string): string {
  const limpo = texto.replace(/\s+/g, ' ').trim();
  // Primeira frase útil, sem saudação
  const frases = limpo.split(/(?<=[.!?])\s+/).filter((f) => !/^(oi|ola|olá|bom dia|boa tarde|boa noite|tudo bem)[\s,!.]*$/i.test(f));
  let base = (frases.find((f) => f.length > 25) ?? frases[0] ?? limpo).replace(/^(oi|olá|ola|bom dia|boa tarde|boa noite)[,!\s]+/i, '');
  if (base.length > 150) base = base.slice(0, 147).replace(/\s\S*$/, '') + '…';
  const valores = limpo.match(/R\$\s?[\d.]+(,\d{2})?/g) ?? [];
  const datas = limpo.match(/\b\d{1,2}\/\d{1,2}(\/\d{2,4})?\b/g) ?? [];
  const extras = [...valores.map((v) => `valor ${v}`), ...datas.map((d) => `data ${d}`)];
  return extras.length ? `${base} (${extras.join('; ')})` : base;
}

export function triar(texto: string): Triado {
  const t = norm(texto);
  if (/^(obrigad|valeu|agradec)/.test(t.trim()) && t.length < 80) {
    return { setor: 'Atendimento', urgencia: 'baixa', assunto: 'Agradecimento', resumo: resumir(texto), responsavel: 'Recepção', sinais: ['agradecimento'] };
  }
  let melhor: { setor: Setor; resp: string; hits: string[]; assunto: string } | null = null;
  for (const s of SETORES) {
    const hits = s.termos.filter(([w]) => wordStart(t, w));
    if (hits.length && (!melhor || hits.length > melhor.hits.length)) {
      melhor = { setor: s.setor, resp: s.resp, hits: hits.map(([w]) => w), assunto: hits[0][1] };
    }
  }
  const urg = URGENTE.filter((w) => wordStart(t, w));
  const med = MEDIA.filter((w) => (w === '?' ? t.includes('?') : wordStart(t, w)));
  let urgencia: Urgencia = urg.length ? 'alta' : med.length ? 'média' : 'baixa';
  if (melhor?.setor === 'Comercial' && urgencia === 'baixa') urgencia = 'média'; // possível cliente novo não espera
  return {
    setor: melhor?.setor ?? 'Atendimento',
    urgencia,
    assunto: melhor?.assunto ?? 'Assunto geral',
    resumo: resumir(texto),
    responsavel: melhor?.resp ?? 'Recepção',
    sinais: [...(melhor?.hits ?? []), ...urg.map((u) => `urgência: ${u}`)],
  };
}

// Mensagens FICTÍCIAS recebidas no WhatsApp do escritório
const CAIXA: { de: string; empresa: string; hora: string; texto: string }[] = [
  { de: 'Rogério', empresa: 'Agro Vale Insumos', hora: '08:02', texto: 'Bom dia! Recebi uma notificação da SEFAZ sobre divergência de ICMS de agosto. Diz que tenho 10 dias para responder. Urgente, por favor.' },
  { de: 'Camila', empresa: 'Studio Pilates Eixo', hora: '08:15', texto: 'Oi! Vou admitir uma recepcionista dia 15/12. Quais documentos vocês precisam dela?' },
  { de: 'Marcos', empresa: 'Padaria Grão Fino', hora: '08:21', texto: 'Segue o extrato de novembro. Faltou alguma coisa?' },
  { de: 'Paulo', empresa: 'Clínica Vértebra', hora: '08:40', texto: 'Quero incluir minha sócia no contrato social a partir de janeiro. Como funciona e quanto tempo leva?' },
  { de: 'Débora', empresa: 'Oficina Torque Sul', hora: '09:03', texto: 'O boleto do escritório veio com valor diferente, R$ 980,00. Teve reajuste?' },
  { de: 'Sérgio', empresa: 'Transportes Rota 9', hora: '09:10', texto: 'Preciso da certidão negativa hoje para uma licitação, a CND está vencida.' },
  { de: 'Lúcia', empresa: 'Mercadinho Bom Preço', hora: '09:26', texto: 'Boa tarde. Com a reforma tributária, vou ter que mudar alguma coisa nas notas do mercadinho em 2027?' },
  { de: 'Renata', empresa: 'Ateliê Linha & Cor', hora: '09:31', texto: 'Uma funcionária pediu férias em janeiro, de 05/01 a 19/01. Pode programar?' },
  { de: 'Rogério', empresa: 'Agro Vale Insumos', hora: '09:48', texto: 'O banco pediu o balanço de 2025 e o DRE para liberar um financiamento. Conseguem enviar até sexta?' },
  { de: 'Henrique', empresa: 'Construtora Prumo Alto', hora: '10:05', texto: 'Olá, gostaria de um orçamento de contabilidade para minha construtora. Somos 12 funcionários.' },
  { de: 'Paulo', empresa: 'Clínica Vértebra', hora: '10:12', texto: 'A nota de serviço do convênio foi emitida com o ISS errado. Dá para cancelar e emitir de novo?' },
  { de: 'Camila', empresa: 'Studio Pilates Eixo', hora: '10:30', texto: 'Obrigada pelo envio da guia!' },
];

export function initTriagem() {
  const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
  let processado = false;
  let ocupado = false;
  const resultados: (Triado & { de: string; empresa: string; hora: string })[] = [];

  function renderCaixa() {
    $('caixa').replaceChildren(
      ...CAIXA.map((m, i) => {
        const li = el('li', { 'data-i': String(i) });
        const top = el('div', { class: 'top' });
        top.append(el('strong', {}, `${m.de} · ${m.empresa}`), el('time', { class: 'mono' }, m.hora));
        li.append(top, el('p', { class: 'txt' }, m.texto), el('div', { class: 'tags' }));
        return li;
      }),
    );
  }

  function tagsDe(r: Triado) {
    const frag = el('div', { class: 'tags' });
    const u = r.urgencia === 'alta' ? 'lacre' : r.urgencia === 'média' ? 'ambar' : 'verde';
    frag.append(el('span', { class: `stamp stamp--${u}` }, `Urgência ${r.urgencia}`), el('span', { class: 'stamp' }, r.setor), el('span', { class: 'mono resp' }, `→ ${r.responsavel}`));
    return frag;
  }

  function renderQuadro() {
    const ordem: Setor[] = ['Comercial', 'Fiscal', 'Departamento Pessoal', 'Contábil', 'Societário', 'Financeiro', 'Atendimento'];
    const peso = { alta: 0, média: 1, baixa: 2 };
    $('quadro').replaceChildren(
      ...ordem.map((s) => {
        const itens = resultados.filter((r) => r.setor === s).sort((a, b) => peso[a.urgencia] - peso[b.urgencia]);
        const col = el('section', { class: 'col' });
        const h = el('header', {});
        h.append(el('span', {}, s), el('span', { class: 'n' }, String(itens.length)));
        col.append(h);
        if (!itens.length) col.append(el('p', { class: 'vazio' }, '—'));
        itens.forEach((r) => {
          const card = el('article', { class: `card u-${r.urgencia === 'média' ? 'media' : r.urgencia}` });
          card.append(el('p', { class: 'assunto' }, r.assunto), el('p', { class: 'res' }, r.resumo), el('p', { class: 'mono meta' }, `${r.empresa} · ${r.hora} · ${r.responsavel}`));
          col.append(card);
        });
        return col;
      }),
    );
  }

  function renderResumo() {
    const altas = resultados.filter((r) => r.urgencia === 'alta');
    const porSetor = new Map<string, number>();
    resultados.forEach((r) => porSetor.set(r.setor, (porSetor.get(r.setor) ?? 0) + 1));
    const linhas = [...porSetor.entries()].sort((a, b) => b[1] - a[1]).map(([s, n]) => `${s}: ${n}`);
    const box = $('resumo');
    box.replaceChildren(
      el('p', { class: 'serif big' }, `${resultados.length} mensagens triadas, ${altas.length} urgentes.`),
      el('p', { class: 'muted' }, linhas.join(' · ')),
      el('p', { class: 'mono label' }, 'Prioridades da manhã'),
      (() => {
        const ol = el('ol');
        altas.forEach((r) => ol.append(el('li', {}, `${r.empresa}: ${r.assunto.toLowerCase()} (${r.responsavel})`)));
        if (!altas.length) ol.append(el('li', {}, 'Nenhuma urgência.'));
        return ol;
      })(),
      el('p', { class: 'muted small' }, 'Na implantação, este resumo pode chegar ao sócio todo dia às 8h, por WhatsApp ou e-mail.'),
    );
    box.hidden = false;
  }

  async function processar() {
    if (processado || ocupado) return;
    ocupado = true;
    const btn = $<HTMLButtonElement>('processar');
    btn.disabled = true;
    const itens = document.querySelectorAll<HTMLLIElement>('#caixa li');
    for (let i = 0; i < CAIXA.length; i++) {
      const li = itens[i];
      li.classList.add('lendo');
      await sleep(260);
      const r = triar(CAIXA[i].texto);
      resultados.push({ ...r, ...CAIXA[i] });
      li.classList.remove('lendo');
      li.classList.add('feito');
      li.querySelector('.tags')!.replaceWith(tagsDe(r));
      $('m-count').textContent = String(resultados.length);
      $('m-alta').textContent = String(resultados.filter((x) => x.urgencia === 'alta').length);
      renderQuadro();
    }
    $('m-setores').textContent = String(new Set(resultados.map((r) => r.setor)).size);
    $('m-tempo').textContent = '< 1 s';
    renderResumo();
    processado = true;
    ocupado = false;
    btn.firstChild!.textContent = 'Fila processada ';
  }

  $('processar').addEventListener('click', processar);
  $('reiniciar').addEventListener('click', () => {
    if (ocupado) return;
    processado = false;
    resultados.length = 0;
    renderCaixa();
    renderQuadro();
    $('resumo').hidden = true;
    ['m-count', 'm-alta', 'm-setores'].forEach((id) => ($(id).textContent = '0'));
    $('m-tempo').textContent = '—';
    const btn = $<HTMLButtonElement>('processar');
    btn.disabled = false;
    btn.firstChild!.textContent = 'Processar a fila da manhã ';
  });

  // Teste livre
  $('teste-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const txt = $<HTMLTextAreaElement>('teste-txt').value.trim().slice(0, 600);
    const out = $('teste-out');
    if (!txt) {
      out.replaceChildren(el('p', { class: 'muted' }, 'Escreva uma mensagem para classificar.'));
      return;
    }
    const r = triar(txt);
    const dl = el('dl');
    (
      [
        ['Setor', r.setor],
        ['Urgência', r.urgencia],
        ['Assunto', r.assunto],
        ['Para', r.responsavel],
        ['Resumo', r.resumo],
        ['Sinais', r.sinais.length ? r.sinais.join(', ') : 'nenhum termo específico: vai para a recepção'],
      ] as const
    ).forEach(([k, v]) => dl.append(el('dt', {}, k), el('dd', {}, v)));
    out.replaceChildren(dl);
  });

  renderCaixa();
  renderQuadro();
}
