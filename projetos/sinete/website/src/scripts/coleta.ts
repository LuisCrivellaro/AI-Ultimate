import { getOfficeName, el, sleep, nowHM } from './office.ts';
import { classificar, DOC_LABEL, XML_EXEMPLO, type DocTipo, type Classificacao } from './documentos.ts';

type Estado = 'pend' | 'ok' | 'rev';
interface Msg {
  de: 'bot' | 'cli' | 'sys';
  texto: string;
  arquivo?: string;
  hora: string;
}
interface Cliente {
  id: string;
  nome: string;
  contato: string;
  regime: string;
  docs: Partial<Record<DocTipo, Estado>>;
  chat: Msg[];
}

// Empresas, pessoas e arquivos FICTÍCIOS.
const BASE: Omit<Cliente, 'chat'>[] = [
  { id: 'c1', nome: 'Padaria Grão Fino', contato: 'Marcos', regime: 'Simples Nacional', docs: { extrato: 'pend', nfe_entrada: 'pend', ponto: 'pend' } },
  { id: 'c2', nome: 'Oficina Torque Sul', contato: 'Débora', regime: 'Simples Nacional', docs: { extrato: 'pend', nfe_entrada: 'pend', cartao: 'pend' } },
  { id: 'c3', nome: 'Clínica Vértebra', contato: 'Paulo', regime: 'Lucro Presumido', docs: { extrato: 'pend', ponto: 'pend', nfse: 'pend' } },
  { id: 'c4', nome: 'Ateliê Linha & Cor', contato: 'Renata', regime: 'Simples Nacional', docs: { extrato: 'ok', cartao: 'pend' } },
  { id: 'c5', nome: 'Transportes Rota 9', contato: 'Sérgio', regime: 'Lucro Presumido', docs: { extrato: 'pend', nfe_entrada: 'pend', ponto: 'pend', cte: 'pend' } },
  { id: 'c6', nome: 'Mercadinho Bom Preço', contato: 'Lúcia', regime: 'Simples Nacional', docs: { extrato: 'pend', nfe_entrada: 'pend' } },
  { id: 'c7', nome: 'Studio Pilates Eixo', contato: 'Camila', regime: 'Simples Nacional', docs: { extrato: 'pend', nfse: 'pend' } },
  { id: 'c8', nome: 'Agro Vale Insumos', contato: 'Rogério', regime: 'Lucro Real', docs: { extrato: 'pend', nfe_entrada: 'pend', ponto: 'pend', cartao: 'pend' } },
];

// Respostas roteirizadas dos clientes em cada etapa (nomes de arquivo fictícios).
const RESPOSTAS: Record<number, [string, string[]][]> = {
  0: [
    ['c1', ['extrato_bb_novembro.pdf', 'folha_ponto_nov.pdf']],
    ['c2', ['Extrato Sicredi 11-2026.pdf']],
    ['c6', ['extrato_caixa.ofx', 'notas_compras_nov.zip']],
    ['c3', ['boleto_aluguel_dez.pdf']],
  ],
  1: [
    ['c2', ['xml_nfe_pecas.zip', 'fatura_cartao_nubank.pdf']],
    ['c3', ['extrato_itau_PJ.pdf', 'ponto_equipe.xlsx', 'nfse_novembro.pdf']],
    ['c5', ['extrato_bradesco.pdf', 'NF-e entrada diesel.xml']],
    ['c8', ['extrato_santander_nov.pdf', 'folha de ponto.pdf']],
  ],
  2: [
    ['c1', ['DANFE fornecedores.pdf']],
    ['c5', ['controle_jornada_motoristas.pdf']],
    ['c8', ['notas_entrada_insumos.zip', 'fatura cartão corporativo.pdf']],
    ['c4', ['fatura_cartao_inter.pdf']],
  ],
};

const ETAPAS = ['D-5 · lembrete inicial', 'D-2 · 2º lembrete', 'D0 · último aviso', 'D+2 · equipe assume'];

export function initColeta() {
  const office = getOfficeName();
  const mes = new Date(new Date().getFullYear(), new Date().getMonth() - 1, 1).toLocaleDateString('pt-BR', { month: 'long' });
  const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;

  let clientes: Cliente[] = [];
  let etapa = 0;
  let selecionado = 'c1';
  let enviados = 0;
  let paraEquipe = 0;
  let eventos = 0;
  let ocupado = false;

  $('mes').textContent = mes;

  function reset() {
    clientes = BASE.map((c) => ({ ...c, docs: { ...c.docs }, chat: [] }));
    etapa = 0;
    enviados = 0;
    paraEquipe = 0;
    eventos = 0;
    selecionado = 'c1';
    $('log').replaceChildren();
    $('log-empty').hidden = false;
    $<HTMLElement>('nota').hidden = true;
    clientes.forEach((c) =>
      c.chat.push({ de: 'sys', texto: `Régua de ${mes} configurada para ${c.nome}`, hora: '' }),
    );
    renderAll();
  }

  const pendentes = (c: Cliente) => (Object.keys(c.docs) as DocTipo[]).filter((d) => c.docs[d] !== 'ok');
  const listaDocs = (ds: DocTipo[]) => ds.map((d) => `• ${DOC_LABEL[d]}`).join('\n');

  function log(texto: string, cls: '' | 'ok' | 'warn' | 'rev' = '') {
    $('log-empty').hidden = true;
    const li = el('li');
    li.append(el('time', {}, nowHM()), el('span', cls ? { class: cls } : {}, texto));
    $('log').prepend(li);
    eventos++;
    $('log-count').textContent = `${eventos} evento${eventos === 1 ? '' : 's'}`;
  }

  function renderClients() {
    const ul = $('clients');
    ul.replaceChildren(
      ...clientes.map((c) => {
        const li = el('li', { role: 'button', tabindex: '0', 'aria-selected': String(c.id === selecionado), 'data-id': c.id });
        if (!pendentes(c).length) li.classList.add('full');
        const nm = el('div', { class: 'nm' });
        nm.append(el('strong', {}, c.nome), el('span', {}, `${c.contato} · ${c.regime}`));
        const chips = el('div', { class: 'chips' });
        (Object.keys(c.docs) as DocTipo[]).forEach((d) => {
          const st = c.docs[d]!;
          const chip = el('span', { class: 'chip', 'data-state': st, 'data-doc': `${c.id}-${d}`, title: st === 'ok' ? 'Recebido' : st === 'rev' ? 'Em revisão' : 'Pendente' }, DOC_LABEL[d]);
          chips.append(chip);
        });
        li.append(nm, chips);
        const pick = () => {
          selecionado = c.id;
          renderClients();
          renderChat();
        };
        li.addEventListener('click', pick);
        li.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            pick();
          }
        });
        return li;
      }),
    );
  }

  function renderChat() {
    const c = clientes.find((x) => x.id === selecionado)!;
    $('chat-with').textContent = `conversa com ${c.contato} · ${c.nome}`;
    const chat = $('chat');
    chat.replaceChildren(
      ...c.chat.map((m) => {
        const cls = m.de === 'bot' ? 'msg msg--out' : m.de === 'cli' ? 'msg msg--in' : 'msg msg--sys';
        const div = el('div', { class: cls });
        if (m.arquivo) div.append(el('span', { class: 'file' }, m.arquivo));
        div.append(document.createTextNode(m.texto));
        if (m.hora) div.append(el('span', { class: 't' }, m.hora));
        return div;
      }),
    );
    chat.scrollTop = chat.scrollHeight;
  }

  function renderMetrics() {
    let total = 0;
    let ok = 0;
    clientes.forEach((c) =>
      Object.values(c.docs).forEach((s) => {
        total++;
        if (s === 'ok') ok++;
      }),
    );
    $('m-docs').textContent = `${ok}/${total}`;
    $<HTMLElement>('m-meter').style.width = `${(ok / total) * 100}%`;
    $('m-full').textContent = String(clientes.filter((c) => !pendentes(c).length).length);
    $('m-sent').textContent = String(enviados);
    $('m-human').textContent = String(paraEquipe);
  }

  function renderRegua() {
    document.querySelectorAll<HTMLElement>('.regua li').forEach((li) => {
      const s = Number(li.dataset.step);
      li.dataset.status = s < etapa ? 'done' : s === etapa ? 'current' : '';
    });
    const btn = $<HTMLButtonElement>('run');
    if (etapa >= ETAPAS.length) {
      btn.disabled = true;
      btn.firstChild!.textContent = 'Régua concluída ';
    } else {
      btn.disabled = ocupado;
      btn.firstChild!.textContent = `Executar etapa ${ETAPAS[etapa].split(' · ')[0]} `;
    }
  }

  function renderAll() {
    renderClients();
    renderChat();
    renderMetrics();
    renderRegua();
  }

  function push(c: Cliente, m: Omit<Msg, 'hora'>) {
    c.chat.push({ ...m, hora: m.de === 'sys' ? '' : nowHM() });
    if (c.id === selecionado) renderChat();
  }

  function receber(c: Cliente, arquivo: string, r: Classificacao) {
    push(c, { de: 'cli', texto: '', arquivo });
    if (r.tipo && c.docs[r.tipo] !== undefined) {
      c.docs[r.tipo] = 'ok';
      log(`${c.nome}: "${arquivo}" → ${DOC_LABEL[r.tipo]} (confiança ${r.confianca.toFixed(2)})`, 'ok');
      const faltam = pendentes(c);
      push(c, {
        de: 'bot',
        texto: faltam.length
          ? `Recebido: ${DOC_LABEL[r.tipo]}. Obrigado, ${c.contato}! Ainda falta:\n${listaDocs(faltam)}`
          : `Recebido: ${DOC_LABEL[r.tipo]}. Pronto, ${c.contato}: está tudo certo para fecharmos ${mes}. Obrigado!`,
      });
    } else if (r.tipo) {
      log(`${c.nome}: "${arquivo}" → ${DOC_LABEL[r.tipo]}, que não estava na lista do mês. Guardado para a equipe.`, 'warn');
      push(c, { de: 'bot', texto: `Recebi o arquivo (${DOC_LABEL[r.tipo]}). Ele não estava na lista deste mês; deixei registrado para a equipe.` });
    } else {
      paraEquipe++;
      log(`${c.nome}: "${arquivo}" não reconhecido → revisão humana`, 'rev');
      push(c, { de: 'bot', texto: 'Recebi o arquivo, mas não consegui identificar o tipo. Encaminhei para a equipe conferir.' });
      push(c, { de: 'sys', texto: 'Tarefa criada para a equipe: conferir arquivo' });
    }
    renderClients();
    renderMetrics();
    // Destaque visual do chip atualizado
    if (r.tipo) document.querySelector(`[data-doc="${c.id}-${r.tipo}"]`)?.classList.add('flash');
  }

  async function executar() {
    if (ocupado || etapa >= ETAPAS.length) return;
    ocupado = true;
    renderRegua();
    log(`Etapa ${ETAPAS[etapa]} iniciada`);

    const alvo = clientes.filter((c) => pendentes(c).length);
    if (etapa < 3) {
      for (const c of alvo) {
        const faltam = pendentes(c);
        const texto =
          etapa === 0
            ? `Olá, ${c.contato}! Aqui é o assistente do ${office}. Para fecharmos ${mes} da ${c.nome}, precisamos de:\n${listaDocs(faltam)}\nPode enviar por aqui mesmo, em PDF, foto ou XML.`
            : etapa === 1
              ? `${c.contato}, passando para lembrar: ainda faltam\n${listaDocs(faltam)}\nO prazo do escritório para ${mes} é daqui a 2 dias.`
              : `${c.contato}, hoje é o último dia para recebermos os documentos de ${mes} sem atrasar o fechamento. Falta:\n${listaDocs(faltam)}`;
        push(c, { de: 'bot', texto });
        enviados++;
        renderMetrics();
        await sleep(120);
      }
      log(`${alvo.length} lembrete${alvo.length === 1 ? '' : 's'} enviado${alvo.length === 1 ? '' : 's'} (modelo "utility" aprovado)`);

      for (const [id, arquivos] of RESPOSTAS[etapa] ?? []) {
        const c = clientes.find((x) => x.id === id)!;
        await sleep(650);
        for (const arq of arquivos) {
          receber(c, arq, classificar(arq));
          await sleep(320);
        }
      }
    } else {
      for (const c of alvo) {
        paraEquipe++;
        const faltam = pendentes(c);
        faltam.forEach((d) => (c.docs[d] = 'rev'));
        push(c, { de: 'sys', texto: `Tarefa para a equipe: ligar para ${c.contato}. Faltam: ${faltam.map((d) => DOC_LABEL[d]).join(', ')}` });
        log(`${c.nome}: ${faltam.length} documento(s) pendente(s) → tarefa criada para a equipe`, 'rev');
        await sleep(200);
      }
      if (!alvo.length) log('Nenhuma pendência: nada para a equipe.', 'ok');
      renderClients();
      renderMetrics();
    }
    etapa++;
    ocupado = false;
    renderRegua();
  }

  // Upload de arquivo do visitante (local, sem servidor)
  const sel = $<HTMLSelectElement>('up-client');
  sel.replaceChildren(...BASE.map((c) => el('option', { value: c.id }, `Enviar como ${c.contato} · ${c.nome}`)));

  function mostrarNota(r: Classificacao) {
    const box = $('nota');
    if (!r.nota) {
      box.hidden = true;
      return;
    }
    const n = r.nota;
    const dl = el('dl');
    (
      [
        ['Modelo', n.modelo],
        ['Emitente', n.emitente],
        ['CNPJ', n.cnpj || '—'],
        ['Número', n.numero || '—'],
        ['Emissão', n.emissao],
        ['Valor', n.valor],
        ['Chave', n.chave || '—'],
      ] as const
    ).forEach(([k, v]) => dl.append(el('dt', {}, k), el('dd', {}, v)));
    box.replaceChildren(el('span', { class: 'stamp stamp--verde' }, 'XML lido no navegador'), dl);
    box.hidden = false;
  }

  async function processarArquivo(nome: string, conteudo?: string) {
    const c = clientes.find((x) => x.id === sel.value)!;
    selecionado = c.id;
    renderClients();
    renderChat();
    const r = classificar(nome, conteudo);
    receber(c, nome, r);
    mostrarNota(r);
  }

  async function lerArquivos(files: FileList | null) {
    if (!files) return;
    for (const f of Array.from(files).slice(0, 5)) {
      let conteudo: string | undefined;
      if (/\.xml$/i.test(f.name) && f.size < 2_000_000) conteudo = await f.text();
      await processarArquivo(f.name, conteudo);
      await sleep(250);
    }
  }

  $<HTMLInputElement>('up-file').addEventListener('change', (e) => {
    const input = e.target as HTMLInputElement;
    lerArquivos(input.files).finally(() => (input.value = ''));
  });
  const drop = $('drop');
  drop.addEventListener('dragover', (e) => {
    e.preventDefault();
    drop.classList.add('over');
  });
  drop.addEventListener('dragleave', () => drop.classList.remove('over'));
  drop.addEventListener('drop', (e) => {
    e.preventDefault();
    drop.classList.remove('over');
    lerArquivos(e.dataTransfer?.files ?? null);
  });
  $('sample').addEventListener('click', () => {
    sel.value = 'c1';
    processarArquivo('NFe_12345_distribuidora_exemplo.xml', XML_EXEMPLO);
  });

  $('run').addEventListener('click', executar);
  $('reset').addEventListener('click', () => {
    if (!ocupado) reset();
  });

  reset();
}
