'use strict';
/* Laboratório pessoal: ideias, faíscas e biblioteca de projetos.
   Tudo roda no navegador. Dados no localStorage; backup em JSON. */
(() => {
  const KEY = 'ai-ultimate-lab:v1';
  const IDEIA_STATUS = ['Nova', 'Explorando', 'Virou projeto', 'Arquivada'];
  const PROJ_STATUS = ['Planejando', 'Ativo', 'Pausado', 'Concluído', 'Arquivado'];
  const ESFORCO = { 1: 'Pequeno', 2: 'Médio', 3: 'Grande' };
  const CHECKLIST_INICIAL = [
    'Escrever em uma frase o que é e por que me interessa',
    'Definir o menor resultado que prova a ideia (cabe em um fim de semana)',
    'Listar o que fica de fora desta primeira versão',
    'Criar a pasta do projeto (comando abaixo)',
    'Marcar o primeiro passo de 1 hora',
    'Escolher uma data para revisar: continuar, pausar ou arquivar',
  ];
  const PROJETOS_INICIAIS = [{
    id: 'J-sinete',
    nome: 'Sinete (agência de automação)',
    resumo: 'Estudo de uma agência de automação com IA para escritórios contábeis: pesquisa, oferta, marca, site com demos, kit comercial e CRM. Arquivado: não é para vender.',
    status: 'Arquivado',
    tags: ['astro', 'ia', 'whatsapp', 'estudo'],
    pasta: 'projetos/sinete',
    link: '',
    proximo: '',
    proximo_data: '',
    checklist: [],
    notas: 'Arquivado em 07/12/2026, quando o AI-Ultimate virou sistema de uso pessoal. Serve de referência: site em Astro com demos interativas, CRM em arquivo único e modelo financeiro em Python.',
    ideia_id: '',
    criado_em: '2026-12-06',
    atualizado_em: '2026-12-07',
  }];

  /* ---------- utilidades ---------- */
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const hoje = () => new Date().toLocaleDateString('sv-SE');
  const diasAtras = (n) => { const d = new Date(); d.setDate(d.getDate() - n); return d.toLocaleDateString('sv-SE'); };
  const fmt = (iso) => (iso && /^\d{4}-\d{2}-\d{2}/.test(iso) ? `${iso.slice(8, 10)}/${iso.slice(5, 7)}` : '');
  const uid = (p) => `${p}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
  const slug = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'projeto';
  const cls = (s) => 's-' + (s === 'Virou projeto' ? 'projeto' : slug(s));
  const tagsDe = (s) => String(s || '').split(',').map((t) => t.trim().toLowerCase()).filter(Boolean).slice(0, 8);
  const nota = (i) => (Number(i.interesse) || 3) * 2 - (Number(i.esforco) || 2);

  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toast.t);
    toast.t = setTimeout(() => t.classList.remove('show'), 2600);
  }

  /* ---------- armazenamento ---------- */
  let podeSalvar = true;
  try { localStorage.setItem('__t', '1'); localStorage.removeItem('__t'); } catch { podeSalvar = false; }

  let db = novoDb();
  function novoDb() {
    return { versao: 1, ideias: [], projetos: JSON.parse(JSON.stringify(PROJETOS_INICIAIS)), config: { interesses: '', tempo: '5 horas' }, ultimo_backup: null };
  }
  function carregar() {
    if (!podeSalvar) return;
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return;
      const d = JSON.parse(raw);
      db = { ...novoDb(), ...d, config: { ...novoDb().config, ...(d.config || {}) } };
      db.ideias = (d.ideias || []).map(normIdeia);
      db.projetos = (d.projetos || []).map(normProjeto);
    } catch (e) {
      console.error(e);
      aviso('Não consegui ler os dados salvos. Nada foi apagado. Importe um backup na aba Backup.');
    }
  }
  function salvar() {
    if (!podeSalvar) return;
    try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) { console.error(e); aviso('Não deu para salvar neste navegador. Exporte um backup agora.'); }
  }
  function aviso(msg) { const b = $('#banner'); b.textContent = msg; b.hidden = false; }

  function normIdeia(r) {
    return {
      id: r.id || uid('I'), titulo: String(r.titulo || '').trim(), descricao: String(r.descricao || ''),
      status: IDEIA_STATUS.includes(r.status) ? r.status : 'Nova',
      tags: Array.isArray(r.tags) ? r.tags : tagsDe(r.tags),
      interesse: Math.min(5, Math.max(1, Number(r.interesse) || 3)), esforco: Math.min(3, Math.max(1, Number(r.esforco) || 2)),
      origem: String(r.origem || ''), notas: String(r.notas || ''), projeto_id: r.projeto_id || '',
      criada_em: r.criada_em || hoje(), atualizada_em: r.atualizada_em || r.criada_em || hoje(),
    };
  }
  function normProjeto(r) {
    return {
      id: r.id || uid('J'), nome: String(r.nome || '').trim(), resumo: String(r.resumo || ''),
      status: PROJ_STATUS.includes(r.status) ? r.status : 'Planejando',
      tags: Array.isArray(r.tags) ? r.tags : tagsDe(r.tags),
      pasta: String(r.pasta || ''), link: String(r.link || ''), proximo: String(r.proximo || ''),
      proximo_data: /^\d{4}-\d{2}-\d{2}$/.test(r.proximo_data || '') ? r.proximo_data : '',
      checklist: Array.isArray(r.checklist) ? r.checklist.map((c) => ({ t: String(c.t || ''), ok: !!c.ok })) : [],
      notas: String(r.notas || ''), ideia_id: r.ideia_id || '',
      criado_em: r.criado_em || hoje(), atualizado_em: r.atualizado_em || r.criado_em || hoje(),
    };
  }

  /* ---------- abas ---------- */
  const ABAS = ['inicio', 'ideias', 'faiscas', 'projetos', 'ajustes'];
  function abrirAba(id) {
    if (!ABAS.includes(id)) id = 'inicio';
    $$('.tabs [role="tab"]').forEach((b) => b.setAttribute('aria-selected', String(b.getAttribute('aria-controls') === id)));
    $$('main > section').forEach((s) => { s.hidden = s.id !== id; });
    try { history.replaceState(null, '', '#' + id); } catch { /* file:// */ }
    window.scrollTo(0, 0);
  }
  $$('.tabs [role="tab"]').forEach((b) => b.addEventListener('click', () => abrirAba(b.getAttribute('aria-controls'))));
  document.addEventListener('click', (e) => {
    const g = e.target.closest('[data-goto]');
    if (g) abrirAba(g.dataset.goto);
    const c = e.target.closest('[data-close]');
    if (c) c.closest('dialog').close();
  });
  window.addEventListener('hashchange', () => abrirAba(location.hash.slice(1)));

  /* ---------- render ---------- */
  function render() {
    renderInicio();
    renderIdeias();
    renderProjetos();
    const ativos = db.ideias.filter((i) => i.status === 'Nova' || i.status === 'Explorando').length;
    $('#n-ideias').textContent = ativos || '';
    $('#n-projetos').textContent = db.projetos.length || '';
    $('#ultimo-backup').textContent = db.ultimo_backup ? `último backup em ${fmt(db.ultimo_backup)}` : 'nenhum backup ainda';
    $('#info-backup').textContent = `${db.ideias.length} ideias e ${db.projetos.length} projetos neste navegador. ${db.ultimo_backup ? 'Último backup: ' + fmt(db.ultimo_backup) + '.' : 'Nenhum backup feito.'}`;
  }

  function renderInicio() {
    const h = new Date().getHours();
    $('#saudacao').textContent = h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite';
    const semana = diasAtras(6);
    const stats = [
      [db.ideias.length, 'ideias guardadas'],
      [db.ideias.filter((i) => i.criada_em >= semana).length, 'novas nos últimos 7 dias'],
      [db.ideias.filter((i) => i.status === 'Explorando').length, 'em exploração'],
      [db.projetos.filter((p) => p.status === 'Ativo').length, 'projetos ativos'],
      [db.projetos.filter((p) => p.status === 'Concluído').length, 'concluídos'],
    ];
    $('#stats').innerHTML = stats.map(([v, k]) => `<div class="stat"><div class="v">${v}</div><div class="k">${esc(k)}</div></div>`).join('');

    const t = hoje();
    const passos = db.projetos.filter((p) => !['Arquivado', 'Concluído'].includes(p.status) && p.proximo)
      .sort((a, b) => (a.proximo_data || '9').localeCompare(b.proximo_data || '9')).slice(0, 6);
    $('#proximos').innerHTML = passos.map((p) => `<li><span class="d ${p.proximo_data && p.proximo_data < t ? 'late' : ''}">${p.proximo_data ? fmt(p.proximo_data) : 'sem data'}</span><button type="button" data-projeto="${esc(p.id)}"><b>${esc(p.nome)}</b><br><span class="muted">${esc(p.proximo)}</span></button></li>`).join('')
      || '<li class="empty">Nenhum projeto em andamento com próximo passo. Transforme uma ideia em projeto.</li>';

    const top = db.ideias.filter((i) => i.status === 'Nova' || i.status === 'Explorando').sort((a, b) => nota(b) - nota(a) || b.criada_em.localeCompare(a.criada_em)).slice(0, 5);
    $('#top-ideias').innerHTML = top.map((i) => `<li><span class="score">${nota(i)}</span><button type="button" data-ideia="${esc(i.id)}"><b>${esc(i.titulo)}</b> <span class="muted">· ${esc(i.status.toLowerCase())} · esforço ${esc(ESFORCO[i.esforco].toLowerCase())}</span></button></li>`).join('')
      || '<li class="empty">Nenhuma ideia ainda. Anote a primeira no campo acima.</li>';
  }

  let filtroIdeia = 'Ativas';
  function renderIdeias() {
    const opts = ['Ativas', ...IDEIA_STATUS, 'Todas'];
    $('#f-status-ideias').innerHTML = opts.map((o) => `<button type="button" aria-pressed="${o === filtroIdeia}" data-f="${esc(o)}">${esc(o)}</button>`).join('');
    const q = $('#q-ideias').value.trim().toLowerCase();
    let lista = db.ideias.filter((i) => filtroIdeia === 'Todas' || (filtroIdeia === 'Ativas' ? ['Nova', 'Explorando'].includes(i.status) : i.status === filtroIdeia));
    if (q) lista = lista.filter((i) => [i.titulo, i.descricao, i.tags.join(' '), i.notas, i.origem].join(' ').toLowerCase().includes(q));
    lista.sort((a, b) => nota(b) - nota(a) || b.criada_em.localeCompare(a.criada_em));
    $('#lista-ideias').innerHTML = lista.map((i) => `
      <button type="button" class="card ${['Arquivada', 'Virou projeto'].includes(i.status) ? 'dim' : ''}" data-ideia="${esc(i.id)}">
        <span class="score" title="interesse × 2 − esforço">${nota(i)}</span>
        <h3>${esc(i.titulo)}</h3>
        ${i.descricao ? `<p>${esc(i.descricao)}</p>` : ''}
        <span class="meta"><span class="status ${cls(i.status)}">${esc(i.status)}</span><span class="tag">esforço ${esc(ESFORCO[i.esforco].toLowerCase())}</span>${i.tags.map((t) => `<span class="tag">${esc(t)}</span>`).join('')}</span>
      </button>`).join('') || `<p class="empty">${db.ideias.length ? 'Nada com esse filtro.' : 'Sua caixa está vazia. Use o campo do Início ou a aba Faíscas.'}</p>`;
  }

  let filtroProj = 'Em andamento';
  function renderProjetos() {
    const opts = ['Em andamento', ...PROJ_STATUS, 'Todos'];
    $('#f-status-projetos').innerHTML = opts.map((o) => `<button type="button" aria-pressed="${o === filtroProj}" data-f="${esc(o)}">${esc(o)}</button>`).join('');
    const q = $('#q-projetos').value.trim().toLowerCase();
    let lista = db.projetos.filter((p) => filtroProj === 'Todos' || (filtroProj === 'Em andamento' ? ['Planejando', 'Ativo', 'Pausado'].includes(p.status) : p.status === filtroProj));
    if (q) lista = lista.filter((p) => [p.nome, p.resumo, p.tags.join(' '), p.pasta, p.notas].join(' ').toLowerCase().includes(q));
    const ordem = (s) => PROJ_STATUS.indexOf(s);
    lista.sort((a, b) => ordem(a.status) - ordem(b.status) || b.atualizado_em.localeCompare(a.atualizado_em));
    const t = hoje();
    $('#lista-projetos').innerHTML = lista.map((p) => {
      const feitos = p.checklist.filter((c) => c.ok).length;
      return `
      <button type="button" class="card ${p.status === 'Arquivado' ? 'dim' : ''}" data-projeto="${esc(p.id)}">
        <h3>${esc(p.nome)}</h3>
        ${p.resumo ? `<p>${esc(p.resumo)}</p>` : ''}
        ${p.pasta ? `<span class="pasta">${esc(p.pasta)}/</span>` : ''}
        ${p.proximo && !['Arquivado', 'Concluído'].includes(p.status) ? `<span class="next ${p.proximo_data && p.proximo_data < t ? 'late' : ''}">→ ${esc(p.proximo)}${p.proximo_data ? ' · ' + fmt(p.proximo_data) : ''}</span>` : ''}
        ${p.checklist.length ? `<span class="bar" role="img" aria-label="${feitos} de ${p.checklist.length} itens do checklist"><i style="width:${(feitos / p.checklist.length * 100).toFixed(0)}%"></i></span>` : ''}
        <span class="meta"><span class="status ${cls(p.status)}">${esc(p.status)}</span>${p.tags.map((x) => `<span class="tag">${esc(x)}</span>`).join('')}</span>
      </button>`;
    }).join('') || `<p class="empty">Nada com esse filtro. ${filtroProj === 'Em andamento' ? 'Veja "Todos" para a biblioteca completa.' : ''}</p>`;
  }

  $('#f-status-ideias').addEventListener('click', (e) => { const b = e.target.closest('[data-f]'); if (b) { filtroIdeia = b.dataset.f; renderIdeias(); } });
  $('#f-status-projetos').addEventListener('click', (e) => { const b = e.target.closest('[data-f]'); if (b) { filtroProj = b.dataset.f; renderProjetos(); } });
  $('#q-ideias').addEventListener('input', renderIdeias);
  $('#q-projetos').addEventListener('input', renderProjetos);
  document.addEventListener('click', (e) => {
    const i = e.target.closest('[data-ideia]'); if (i) abrirIdeia(i.dataset.ideia);
    const p = e.target.closest('[data-projeto]'); if (p) abrirProjeto(p.dataset.projeto);
  });

  /* ---------- captura rápida ---------- */
  $('#form-captura').addEventListener('submit', (e) => {
    e.preventDefault();
    const v = $('#captura').value.trim();
    if (!v) { $('#captura').focus(); return; }
    db.ideias.unshift(normIdeia({ titulo: v, origem: 'Captura rápida' }));
    salvar(); render();
    $('#captura').value = '';
    toast('Ideia guardada.');
  });

  /* ---------- editor de ideia ---------- */
  const dI = $('#dlg-ideia'), fI = $('#form-ideia');
  fI.elements.status.innerHTML = IDEIA_STATUS.map((s) => `<option>${esc(s)}</option>`).join('');
  let ideiaAtual = null;
  function abrirIdeia(id, base = {}) {
    const existente = id && db.ideias.find((i) => i.id === id);
    ideiaAtual = existente ? { ...existente } : normIdeia(base);
    fI.elements.titulo.value = ideiaAtual.titulo;
    fI.elements.descricao.value = ideiaAtual.descricao;
    fI.elements.status.value = ideiaAtual.status;
    fI.elements.tags.value = ideiaAtual.tags.join(', ');
    fI.elements.interesse.value = String(ideiaAtual.interesse);
    fI.elements.esforco.value = String(ideiaAtual.esforco);
    fI.elements.origem.value = ideiaAtual.origem;
    fI.elements.notas.value = ideiaAtual.notas;
    $('#ideia-titulo').textContent = existente ? ideiaAtual.titulo : 'Nova ideia';
    $('#ideia-meta').textContent = existente ? `Ideia · guardada em ${fmt(ideiaAtual.criada_em)}` : 'Ideia';
    $('#btn-excluir-ideia').hidden = !existente;
    const proj = ideiaAtual.projeto_id && db.projetos.find((p) => p.id === ideiaAtual.projeto_id);
    $('#btn-virar-projeto').textContent = proj ? 'Abrir o projeto' : 'Virar projeto';
    dI.showModal();
    fI.elements.titulo.focus();
  }
  function lerIdeia() {
    Object.assign(ideiaAtual, {
      titulo: fI.elements.titulo.value.trim(), descricao: fI.elements.descricao.value.trim(), status: fI.elements.status.value,
      tags: tagsDe(fI.elements.tags.value), interesse: Number(fI.elements.interesse.value), esforco: Number(fI.elements.esforco.value),
      origem: fI.elements.origem.value.trim(), notas: fI.elements.notas.value.trim(), atualizada_em: hoje(),
    });
  }
  function gravarIdeia() {
    const k = db.ideias.findIndex((i) => i.id === ideiaAtual.id);
    if (k >= 0) db.ideias[k] = ideiaAtual; else db.ideias.unshift(ideiaAtual);
    salvar(); render();
  }
  fI.addEventListener('submit', (e) => {
    e.preventDefault();
    lerIdeia();
    if (!ideiaAtual.titulo) { toast('Dê um título para a ideia.'); fI.elements.titulo.focus(); return; }
    gravarIdeia(); dI.close(); toast('Ideia salva.');
  });
  $('#btn-nova-ideia').addEventListener('click', () => abrirIdeia(null));
  $('#btn-excluir-ideia').addEventListener('click', async () => {
    if (!(await confirmar('Excluir esta ideia?', `"${ideiaAtual.titulo}" será apagada deste navegador. Para guardar sem ver mais, use o status Arquivada.`))) return;
    db.ideias = db.ideias.filter((i) => i.id !== ideiaAtual.id);
    salvar(); render(); dI.close(); toast('Ideia excluída.');
  });
  $('#btn-virar-projeto').addEventListener('click', () => {
    lerIdeia();
    if (!ideiaAtual.titulo) { toast('Dê um título para a ideia.'); return; }
    const existente = ideiaAtual.projeto_id && db.projetos.find((p) => p.id === ideiaAtual.projeto_id);
    if (existente) { gravarIdeia(); dI.close(); abrirProjeto(existente.id); return; }
    const p = normProjeto({
      nome: ideiaAtual.titulo, resumo: ideiaAtual.descricao, tags: ideiaAtual.tags, status: 'Planejando',
      pasta: 'projetos/' + slug(ideiaAtual.titulo), checklist: CHECKLIST_INICIAL.map((t) => ({ t, ok: false })),
      proximo: 'Escrever em uma frase o que é e por que me interessa', proximo_data: hoje(), ideia_id: ideiaAtual.id,
      notas: ideiaAtual.notas ? `Da ideia: ${ideiaAtual.notas}` : '',
    });
    db.projetos.unshift(p);
    ideiaAtual.status = 'Virou projeto';
    ideiaAtual.projeto_id = p.id;
    gravarIdeia(); dI.close();
    toast('Projeto criado com o checklist de início.');
    abrirProjeto(p.id);
  });

  /* ---------- editor de projeto ---------- */
  const dP = $('#dlg-projeto'), fP = $('#form-projeto');
  fP.elements.status.innerHTML = PROJ_STATUS.map((s) => `<option>${esc(s)}</option>`).join('');
  let projAtual = null;
  function abrirProjeto(id) {
    const existente = id && db.projetos.find((p) => p.id === id);
    projAtual = existente ? JSON.parse(JSON.stringify(existente)) : normProjeto({ checklist: CHECKLIST_INICIAL.map((t) => ({ t, ok: false })) });
    for (const n of ['nome', 'resumo', 'status', 'pasta', 'link', 'proximo', 'proximo_data', 'notas']) fP.elements[n].value = projAtual[n] || '';
    fP.elements.tags.value = projAtual.tags.join(', ');
    fP.elements.pasta.dataset.auto = existente ? '0' : '1';
    $('#projeto-titulo').textContent = existente ? projAtual.nome : 'Novo projeto';
    $('#projeto-meta').textContent = existente ? `Projeto · desde ${fmt(projAtual.criado_em)}` : 'Projeto';
    $('#btn-excluir-projeto').hidden = !existente;
    renderChecklist();
    atualizarCmd();
    dP.showModal();
    fP.elements.nome.focus();
  }
  function renderChecklist() {
    $('#checklist').innerHTML = projAtual.checklist.map((c, k) => `<li class="${c.ok ? 'done' : ''}"><input type="checkbox" data-k="${k}" ${c.ok ? 'checked' : ''} aria-label="Concluído: ${esc(c.t)}"><span>${esc(c.t)}</span><button type="button" class="rm" data-rm="${k}" aria-label="Remover item">×</button></li>`).join('')
      || '<li class="empty">Sem itens.</li>';
  }
  $('#checklist').addEventListener('change', (e) => { const k = e.target.dataset.k; if (k != null) { projAtual.checklist[k].ok = e.target.checked; renderChecklist(); } });
  $('#checklist').addEventListener('click', (e) => { const b = e.target.closest('[data-rm]'); if (b) { projAtual.checklist.splice(Number(b.dataset.rm), 1); renderChecklist(); } });
  function addItem() { const v = $('#novo-item').value.trim(); if (!v) return; projAtual.checklist.push({ t: v, ok: false }); $('#novo-item').value = ''; renderChecklist(); }
  $('#btn-add-item').addEventListener('click', addItem);
  $('#novo-item').addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); addItem(); } });
  function atualizarCmd() {
    const nome = fP.elements.nome.value.trim();
    $('#cmd-wrap').hidden = !nome || fP.elements.status.value === 'Arquivado';
    $('#cmd-novo').textContent = `python3 scripts/novo-projeto.py "${nome.replace(/["\\$`]/g, '')}"`;
    if (nome && (!fP.elements.pasta.value || fP.elements.pasta.dataset.auto === '1')) { fP.elements.pasta.value = 'projetos/' + slug(nome); fP.elements.pasta.dataset.auto = '1'; }
  }
  fP.elements.nome.addEventListener('input', atualizarCmd);
  fP.elements.status.addEventListener('change', atualizarCmd);
  fP.elements.pasta.addEventListener('input', () => { fP.elements.pasta.dataset.auto = '0'; });
  $('#btn-copiar-cmd').addEventListener('click', () => copiar($('#cmd-novo').textContent, 'Comando copiado. Cole no terminal, na raiz do repositório.'));

  fP.addEventListener('submit', (e) => {
    e.preventDefault();
    const nome = fP.elements.nome.value.trim();
    if (!nome) { toast('Dê um nome ao projeto.'); fP.elements.nome.focus(); return; }
    Object.assign(projAtual, {
      nome, resumo: fP.elements.resumo.value.trim(), status: fP.elements.status.value, tags: tagsDe(fP.elements.tags.value),
      pasta: fP.elements.pasta.value.trim(), link: fP.elements.link.value.trim(), proximo: fP.elements.proximo.value.trim(),
      proximo_data: fP.elements.proximo_data.value, notas: fP.elements.notas.value.trim(), atualizado_em: hoje(),
    });
    const k = db.projetos.findIndex((p) => p.id === projAtual.id);
    if (k >= 0) db.projetos[k] = projAtual; else db.projetos.unshift(projAtual);
    salvar(); render(); dP.close(); toast('Projeto salvo.');
  });
  $('#btn-novo-projeto').addEventListener('click', () => abrirProjeto(null));
  $('#btn-excluir-projeto').addEventListener('click', async () => {
    if (!(await confirmar('Excluir este projeto da biblioteca?', `"${projAtual.nome}" sai da biblioteca deste navegador. A pasta no repositório não é apagada. Para guardar sem ver mais, use o status Arquivado.`))) return;
    db.projetos = db.projetos.filter((p) => p.id !== projAtual.id);
    db.ideias.forEach((i) => { if (i.projeto_id === projAtual.id) { i.projeto_id = ''; if (i.status === 'Virou projeto') i.status = 'Explorando'; } });
    salvar(); render(); dP.close(); toast('Projeto removido da biblioteca.');
  });

  /* ---------- faíscas ---------- */
  const FAISCAS = Array.isArray(window.FAISCAS) ? window.FAISCAS : [];
  const LENTES = ['Todas', ...new Set(FAISCAS.map((f) => f.lente))];
  let lente = 'Todas', atual = null;
  function sortear() {
    const pool = FAISCAS.filter((f) => lente === 'Todas' || f.lente === lente);
    if (!pool.length) return null;
    let f;
    do { f = pool[Math.floor(Math.random() * pool.length)]; } while (pool.length > 1 && f === atual);
    return f;
  }
  function mostrarFaisca(f) {
    atual = f;
    $('#f-lente').textContent = f ? f.lente : '';
    $('#f-pergunta').textContent = f ? f.pergunta : 'Nenhuma pergunta cadastrada em faiscas.js.';
  }
  function renderLentes() {
    $('#lentes').innerHTML = LENTES.map((l) => `<button type="button" aria-pressed="${l === lente}" data-l="${esc(l)}">${esc(l)}</button>`).join('');
  }
  $('#lentes').addEventListener('click', (e) => { const b = e.target.closest('[data-l]'); if (b) { lente = b.dataset.l; renderLentes(); mostrarFaisca(sortear()); } });
  $('#btn-outra').addEventListener('click', () => mostrarFaisca(sortear()));
  $('#form-faisca').addEventListener('submit', (e) => {
    e.preventDefault();
    const v = $('#f-resposta').value.trim();
    if (!v) { $('#f-resposta').focus(); return; }
    const [titulo, ...resto] = v.split('\n');
    db.ideias.unshift(normIdeia({ titulo: titulo.slice(0, 160), descricao: resto.join('\n').trim(), origem: atual ? `Faísca (${atual.lente}): ${atual.pergunta}` : 'Faísca' }));
    salvar(); render();
    $('#f-resposta').value = '';
    toast('Guardada na caixa de ideias.');
    mostrarFaisca(sortear());
  });
  function faiscaDoDia() {
    if (!FAISCAS.length) return;
    const n = Math.floor(Date.now() / 86400000);
    let f = FAISCAS[n % FAISCAS.length];
    const mostrar = (x) => { $('#inicio-lente').textContent = x.lente; $('#inicio-pergunta').textContent = x.pergunta; f = x; };
    mostrar(f);
    $('#btn-outra-inicio').addEventListener('click', () => { let x; do { x = FAISCAS[Math.floor(Math.random() * FAISCAS.length)]; } while (FAISCAS.length > 1 && x === f); mostrar(x); });
  }

  /* ---------- prompt para IA ---------- */
  function montarPrompt() {
    const interesses = $('#interesses').value.trim() || '(preencha seus interesses)';
    const tempo = $('#tempo').value;
    const ja = db.ideias.filter((i) => i.status !== 'Arquivada').slice(0, 25).map((i) => `- ${i.titulo}`);
    const projs = db.projetos.filter((p) => p.status !== 'Arquivado').map((p) => `- ${p.nome} (${p.status.toLowerCase()})`);
    return [
      'Quero ideias de projetos pessoais, para eu construir sozinho e usar ou aprender. Não são para vender.',
      '',
      `Meus interesses e habilidades: ${interesses}`,
      `Tempo disponível: ${tempo} por semana.`,
      '',
      ja.length ? 'Ideias que já anotei (não repita, mas pode combinar ou melhorar):\n' + ja.join('\n') : 'Ainda não tenho ideias anotadas.',
      projs.length ? '\nProjetos em andamento:\n' + projs.join('\n') : '',
      '',
      'Me dê 10 ideias. Para cada uma:',
      '1. Nome curto',
      '2. Que problema ou vontade minha ela atende',
      '3. A menor versão que dá para fazer em um fim de semana',
      '4. O que eu aprenderia fazendo',
      '',
      'Prefira ideias simples de começar e que eu usaria de verdade. No fim, diga quais 3 você começaria primeiro e por quê.',
    ].filter((l, k, a) => !(l === '' && a[k - 1] === '')).join('\n');
  }
  function atualizarPrompt() {
    $('#prompt-texto').textContent = montarPrompt();
    db.config.interesses = $('#interesses').value;
    db.config.tempo = $('#tempo').value;
    salvar();
  }
  $('#interesses').addEventListener('input', atualizarPrompt);
  $('#tempo').addEventListener('change', atualizarPrompt);
  $('#btn-prompt').addEventListener('click', () => { atualizarPrompt(); copiar(montarPrompt(), 'Prompt copiado. Cole no Claude e traga as melhores ideias para a caixa.'); });

  async function copiar(texto, msg) {
    try { await navigator.clipboard.writeText(texto); toast(msg); return; } catch { /* tenta o método antigo */ }
    const ta = document.createElement('textarea');
    ta.value = texto; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch { ok = false; }
    ta.remove();
    toast(ok ? msg : 'Não consegui copiar. Selecione o texto e copie manualmente.');
  }

  /* ---------- confirmação ---------- */
  function confirmar(titulo, texto) {
    return new Promise((resolve) => {
      const d = $('#dlg-confirm');
      $('#confirm-titulo').textContent = titulo;
      $('#confirm-texto').textContent = texto;
      d.returnValue = '';
      d.addEventListener('close', () => resolve(d.returnValue === 'sim'), { once: true });
      d.showModal();
    });
  }

  /* ---------- backup ---------- */
  $('#btn-exportar').addEventListener('click', () => {
    db.ultimo_backup = hoje(); salvar();
    const blob = new Blob([JSON.stringify({ ...db, exportado_em: new Date().toISOString() }, null, 1)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `laboratorio-backup-${hoje()}.json`;
    document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
    render(); toast('Backup exportado. Guarde em app/dados/ (fora do git).');
  });
  $('#btn-importar').addEventListener('click', () => $('#file-in').click());
  $('#file-in').addEventListener('change', async (e) => {
    const f = e.target.files[0]; e.target.value = '';
    if (!f) return;
    let d;
    try { d = JSON.parse(await f.text()); } catch { toast('Arquivo inválido: precisa ser um backup JSON do Laboratório.'); return; }
    if (!d || !Array.isArray(d.ideias) || !Array.isArray(d.projetos)) { toast('Esse JSON não parece um backup do Laboratório.'); return; }
    if (!(await confirmar('Restaurar este backup?', `${d.ideias.length} ideias e ${d.projetos.length} projetos vão substituir o que está neste navegador agora (${db.ideias.length} ideias, ${db.projetos.length} projetos).`))) return;
    db = { ...novoDb(), ...d, config: { ...novoDb().config, ...(d.config || {}) } };
    db.ideias = d.ideias.map(normIdeia);
    db.projetos = d.projetos.map(normProjeto);
    salvar(); carregarConfig(); render(); toast('Backup restaurado.');
  });
  $('#btn-zerar').addEventListener('click', async () => {
    if (!(await confirmar('Apagar tudo?', `As ${db.ideias.length} ideias e os ${db.projetos.length} projetos deste navegador serão apagados. Sem backup, não dá para desfazer.`))) return;
    db = novoDb(); salvar(); carregarConfig(); render(); toast('Tudo apagado.');
  });

  function carregarConfig() {
    $('#interesses').value = db.config.interesses || '';
    $('#tempo').value = db.config.tempo || '5 horas';
    $('#prompt-texto').textContent = montarPrompt();
  }

  /* ---------- início ---------- */
  if (!podeSalvar) aviso('Este navegador não deixa salvar dados para arquivos abertos do disco. Tudo funciona, mas some ao fechar. Use o Chrome ou o Edge, ou exporte um backup antes de sair.');
  carregar();
  carregarConfig();
  renderLentes();
  mostrarFaisca(sortear());
  faiscaDoDia();
  render();
  abrirAba(location.hash.slice(1) || 'inicio');
  window.addEventListener('focus', render);
})();
