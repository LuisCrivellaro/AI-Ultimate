'use strict';
/* AI-Ultimate · painel de inteligência comercial.
   Conversa com o servidor local (motor/servidor.mjs). Nenhum dado de exemplo:
   tudo o que aparece veio de uma coleta real ou foi gravado por você ou pelos agentes. */
(() => {
  /* ---------- utilidades ---------- */
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const data = (iso) => { if (!iso) return ''; const d = new Date(iso); return Number.isNaN(+d) ? String(iso).slice(0, 10) : d.toLocaleDateString('pt-BR'); };
  const dataHora = (iso) => { if (!iso) return ''; const d = new Date(iso); return Number.isNaN(+d) ? '' : `${d.toLocaleDateString('pt-BR')} ${d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`; };
  const link = (url, texto) => (/^https?:\/\//i.test(url || '') ? `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(texto || url)}</a>` : esc(texto || url || ''));
  const uid = (p) => `${p}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
  const classeNota = (n, alto = 70, medio = 50) => (n >= alto ? 'n-alta' : n >= medio ? 'n-media' : 'n-baixa');
  const nota = (n, alto, medio) => `<span class="nota ${classeNota(n, alto, medio)}" title="nota de 0 a 100">${Number(n) || 0}</span>`;
  const forca = (f) => `<span class="forca ${f >= 7 ? 'f-alta' : f >= 4 ? 'f-media' : ''}" title="força do sinal de dor (0–10)">força ${f}</span>`;
  const clsTag = (c) => (c ? `<span class="cls cls-${esc(String(c).toLowerCase().replace('ó', 'o'))}">${esc(c)}</span>` : '');
  const lista = (arr, fn = (x) => esc(x)) => (arr && arr.length ? `<ul>${arr.map((x) => `<li>${fn(x)}</li>`).join('')}</ul>` : '');
  const linhas = (txt) => String(txt || '').split('\n').map((l) => l.trim()).filter(Boolean);

  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toast.t);
    toast.t = setTimeout(() => t.classList.remove('show'), 3200);
  }
  async function copiar(texto, msg = 'Copiado.') {
    try { await navigator.clipboard.writeText(texto); toast(msg); return; } catch { /* método antigo abaixo */ }
    const ta = document.createElement('textarea');
    ta.value = texto; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    let ok = false; try { ok = document.execCommand('copy'); } catch { ok = false; }
    ta.remove();
    toast(ok ? msg : 'Não consegui copiar. Selecione o texto e copie manualmente.');
  }
  document.addEventListener('click', (e) => {
    const c = e.target.closest('[data-copiar]');
    if (c) { e.preventDefault(); copiar(c.dataset.copiar, `Copiado: ${c.dataset.copiar.slice(0, 60)}`); }
    if (e.target.closest('[data-close]')) e.target.closest('dialog').close();
  });

  /* ---------- API ---------- */
  let servidorOk = true;
  async function api(caminho, { metodo = 'GET', corpo } = {}) {
    let r;
    try {
      r = await fetch(caminho, { method: metodo, headers: corpo !== undefined ? { 'Content-Type': 'application/json' } : {}, body: corpo !== undefined ? JSON.stringify(corpo) : undefined });
    } catch {
      servidorFora();
      throw new Error('Servidor local desligado.');
    }
    if (!servidorOk) { servidorOk = true; $('#banner').hidden = true; }
    const d = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(d.erro || `Erro ${r.status}`);
    return d;
  }
  function servidorFora() {
    servidorOk = false;
    const b = $('#banner');
    b.innerHTML = 'O servidor local não está respondendo. No terminal, na pasta do projeto, rode <code>node motor/servidor.mjs</code> e abra <code>http://127.0.0.1:8792/</code>.';
    b.hidden = false;
  }
  const erro = (e) => toast(e.message || String(e));

  /* ---------- diálogo genérico ---------- */
  const dlg = $('#dlg');
  function abrirDialogo({ kicker = '', titulo = '', corpo = '', pe = '', largo = true }) {
    $('#dlg-kicker').textContent = kicker;
    $('#dlg-titulo').textContent = titulo;
    $('#dlg-corpo').innerHTML = corpo;
    $('#dlg-pe').innerHTML = pe;
    dlg.style.width = largo ? '' : 'min(520px, calc(100vw - 24px))';
    if (!dlg.open) dlg.showModal();
    $('#dlg-corpo').scrollTop = 0;
    return dlg;
  }
  function confirmar(titulo, texto) {
    return new Promise((resolve) => {
      abrirDialogo({ titulo, corpo: `<p>${esc(texto)}</p>`, pe: '<span></span><span class="row"><button class="btn" value="nao">Cancelar</button><button class="btn danger" value="sim">Confirmar</button></span>', largo: false });
      dlg.returnValue = '';
      dlg.addEventListener('close', () => resolve(dlg.returnValue === 'sim'), { once: true });
    });
  }

  /* ---------- tarefas em segundo plano ---------- */
  const NOMES_TAREFA = { radar: 'Radar de dores', internacional: 'Lançamentos internacionais', tendencias: 'Tendências', prospectar: 'Prospecção', validar: 'Validação rápida', concorrentes: 'Concorrentes', rotina: 'Rotina automática' };
  const acompanhadas = new Map();
  async function rodarTarefa(nome, corpo = {}, aoFim) {
    try {
      const t = await api(`/api/acoes/${nome}`, { metodo: 'POST', corpo });
      toast(`${NOMES_TAREFA[nome] || nome}: começou. Pode continuar usando o painel.`);
      acompanhar(t.id, aoFim);
      return t;
    } catch (e) { erro(e); return null; }
  }
  function acompanhar(id, aoFim) {
    if (acompanhadas.has(id)) { if (aoFim) acompanhadas.get(id).aoFim = aoFim; return; }
    const reg = { aoFim, el: document.createElement('div') };
    reg.el.className = 'tarefa';
    $('#tarefas').prepend(reg.el);
    acompanhadas.set(id, reg);
    const passo = async () => {
      let t;
      try { t = await api(`/api/tarefas/${id}`); } catch { reg.el.remove(); acompanhadas.delete(id); return; }
      const res = t.resultado;
      const resumo = res?.resumo ? Object.entries(res.resumo).map(([k, v]) => `${k.replace(/_/g, ' ')}: ${v}`).join(' · ') : '';
      reg.el.innerHTML = `<header><b>${esc(NOMES_TAREFA[t.tipo] || t.tipo)}</b><span class="row"><span class="status st-${esc(t.status === 'ok' ? (res?.status || 'ok') : t.status)}">${esc(t.status === 'ok' ? (res?.status || 'ok') : t.status)}</span><button class="x" type="button" aria-label="Fechar">×</button></span></header>
        ${resumo ? `<div class="small">${esc(resumo)}</div>` : ''}${res?.erros?.length ? `<div class="small" style="color:var(--warn)">${esc(res.erros.length)} fonte(s) com erro. Detalhes no Histórico.</div>` : ''}
        <pre>${esc(t.log.slice(-6).join('\n'))}${t.erro ? `\n${esc(t.erro)}` : ''}</pre>`;
      $('.x', reg.el).onclick = () => { reg.el.remove(); };
      if (t.status === 'rodando') { setTimeout(passo, 1500); return; }
      acompanhadas.delete(id);
      try { reg.aoFim?.(t); } catch (e) { console.error(e); }
      atualizarEstado();
      renderAtual();
      if (t.status === 'ok') setTimeout(() => reg.el.remove(), 15000);
    };
    passo();
  }

  /* ---------- pedidos aos agentes ---------- */
  async function pedir(tipo, parametros = {}, descricao = '') {
    try {
      const p = await api('/api/pedidos', { metodo: 'POST', corpo: { tipo, parametros, descricao } });
      const cmd = `${META.comandos[tipo]?.comando || '/processar-pedidos'} ${descricao}`.trim();
      abrirDialogo({
        kicker: `Pedido ${p.id}`, titulo: 'Pedido na fila dos agentes', largo: false,
        corpo: `<p>Os agentes de IA rodam no <b>Claude Code</b>, não neste painel. O pedido ficou na fila e vai aparecer em Agentes de IA.</p>
          <p class="muted small">No Claude Code, aberto na pasta do projeto, rode um destes:</p>
          <div class="cmd"><code>${esc(cmd)}</code><button class="btn small" type="button" data-copiar="${esc(cmd)}">Copiar</button></div>
          <div class="cmd"><code>/processar-pedidos</code><button class="btn small" type="button" data-copiar="/processar-pedidos">Copiar</button></div>
          <p class="muted small">O primeiro faz só este pedido. O segundo faz todos os pendentes e marca cada um como feito.</p>`,
        pe: '<span></span><button class="btn primary" value="ok">Entendi</button>',
      });
      copiar(cmd, 'Pedido criado e comando copiado.');
      atualizarEstado();
      return p;
    } catch (e) { erro(e); return null; }
  }

  /* ---------- estado e navegação ---------- */
  let META = { comandos: {}, campos_oportunidade: [], modelos: [], status_lead: [], segmentos: [], fontes: [], criterios_oportunidade: [], criterios_lead: [] };
  let CONFIG = null;
  let ESTADO = null;
  let CEREBRO = false;
  async function atualizarEstado() {
    try {
      ESTADO = await api('/api/estado');
      $('#n-alertas').textContent = ESTADO.alertas_nao_lidos || '';
      $('#n-leads').textContent = ESTADO.leads.quentes || '';
      $('#n-pedidos').textContent = ESTADO.pedidos_pendentes || '';
      const ag = ESTADO.agenda;
      $('#side-status').innerHTML = `<span class="ok">● servidor ligado</span><br>dados em <code>${esc(ESTADO.pasta_dados)}</code><br>rotina ${ag.ativa ? 'ligada' : 'desligada'}${ag.vencidas.length ? ` · vencidas: ${esc(ag.vencidas.join(', '))}` : ''}<br>AI Brain: ${CEREBRO ? 'conectado' : 'não encontrado'}`;
      for (const t of ESTADO.tarefas_rodando) acompanhar(t.id);
    } catch { $('#side-status').innerHTML = '<span class="off">● servidor desligado</span>'; }
  }

  const MODULOS = {};
  let atual = 'dashboard';
  function abrir(mod) {
    if (!MODULOS[mod]) mod = 'dashboard';
    atual = mod;
    $$('main > section').forEach((s) => { s.hidden = s.id !== mod; });
    $$('.nav a').forEach((a) => { if (a.dataset.mod === mod) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    window.scrollTo(0, 0);
    renderAtual();
  }
  function renderAtual() { MODULOS[atual]?.().catch?.(erro); }
  window.addEventListener('hashchange', () => abrir(location.hash.slice(1)));
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-tarefa]');
    if (b) rodarTarefa(b.dataset.tarefa);
  });

  /* ---------- DASHBOARD ---------- */
  const ACOES = [
    { t: 'Descobrir novas oportunidades', d: 'Coleta sinais agora e pede aos agentes os negócios', principal: true, fn: async () => { await rodarTarefa('radar'); pedir('descobrir'); } },
    { t: 'Gerar ideias de negócios', d: 'A partir dos sinais reais coletados', fn: () => { location.hash = 'gerador'; setTimeout(() => $('#f-gerar [name="tema"]').focus(), 50); } },
    { t: 'Encontrar potenciais clientes', d: 'Empresas reais por segmento e cidade', fn: () => { location.hash = 'prospeccao'; setTimeout(() => $('#f-prospectar [name="cidade"]').focus(), 50); } },
    { t: 'Encontrar problemas de mercado', d: 'Roda o radar de dores', fn: () => { location.hash = 'radar'; rodarTarefa('radar'); } },
    { t: 'Pesquisar um nicho', d: 'Sinais públicos agora + pesquisa dos agentes', fn: dialogoNicho },
    { t: 'Validar uma ideia', d: 'Demanda, concorrência e pré-venda', fn: () => { location.hash = 'validacao'; setTimeout(() => $('#f-validar [name="ideia"]').focus(), 50); } },
    { t: 'Encontrar negócios internacionais', d: 'Product Hunt, Show HN, GitHub', fn: () => { location.hash = 'internacional'; rodarTarefa('internacional'); } },
    { t: 'Oportunidades de receita rápida', d: 'Primeira venda em até 30 dias', fn: () => pedir('receita-rapida') },
    { t: 'Vender automações', d: 'Processos manuais com evidência', fn: () => pedir('vender-automacoes') },
    { t: 'Vender sites', d: 'Empresas sem site ou com site ruim', fn: () => { location.hash = 'prospeccao'; toast('Escolha a cidade e clique em "Vender sites".'); } },
    { t: 'Vender agentes de IA', d: 'Negócios que vivem de agenda e atendimento', fn: () => { location.hash = 'prospeccao'; toast('Escolha a cidade e clique em "Vender agentes de IA".'); } },
  ];
  $('#acoes').innerHTML = ACOES.map((a, i) => `<button type="button" class="acao ${a.principal ? 'principal' : ''}" data-acao="${i}"><b>${esc(a.t)}</b><span>${esc(a.d)}</span></button>`).join('');
  $('#acoes').addEventListener('click', (e) => { const b = e.target.closest('[data-acao]'); if (b) ACOES[Number(b.dataset.acao)].fn(); });

  function dialogoNicho() {
    abrirDialogo({
      kicker: 'Pesquisar um nicho', titulo: 'Qual nicho?', largo: false,
      corpo: '<label class="f">Nicho ou público<input id="nicho-in" placeholder="ex.: clínicas de estética, oficinas, escolas de idiomas"></label><label class="f">Termo em inglês (opcional, melhora a busca)<input id="nicho-en" placeholder="ex.: med spa booking"></label><p class="muted small">Agora: sinais públicos de demanda e concorrência (automático). Depois: pesquisa a fundo pelos agentes no Claude Code.</p>',
      pe: '<button class="btn" value="">Cancelar</button><button class="btn primary" type="button" id="nicho-ok">Pesquisar</button>',
    });
    $('#nicho-in').focus();
    $('#nicho-ok').onclick = async () => {
      const n = $('#nicho-in').value.trim();
      if (!n) { $('#nicho-in').focus(); return; }
      const en = $('#nicho-en').value.trim();
      dlg.close();
      location.hash = 'validacao';
      rodarTarefa('validar', { ideia: n, termo_pt: n, termo_en: en || n }, (t) => mostrarValidacao(t.resultado));
      pedir('pesquisar-nicho', { nicho: n, termo_en: en }, n);
    };
  }

  MODULOS.dashboard = async () => {
    const h = new Date().getHours();
    $('#saudacao').textContent = `${h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite'}, Luis`;
    const [est, alertas, temas, ops, leads, dores, pesq] = await Promise.all([
      api('/api/estado'), api('/api/alertas'), api('/api/temas'), api('/api/oportunidades'), api('/api/leads'),
      api('/api/sinais?tipo=dor,pedido-ferramenta,avaliacao-ruim&ordem=forca&limite=400'), api('/api/pesquisas?limite=6'),
    ]);
    ESTADO = est;
    const stats = [
      [est.sinais.novos7d, 'sinais novos em 7 dias', '#radar'], [est.sinais.fortes, 'dores fortes (7+)', '#radar'],
      [est.oportunidades.promissoras, 'oportunidades 55+', '#gerador'], [est.leads.quentes, 'leads quentes (70+)', '#leads'],
      [est.leads.em_contato, 'leads em contato', '#leads'], [est.pedidos_pendentes, 'pedidos aos agentes', '#agentes'],
    ];
    $('#stats').innerHTML = stats.map(([v, k, href]) => `<a class="stat" href="${href}"><div class="v">${v}</div><div class="k">${esc(k)}</div></a>`).join('');
    const naoLidos = alertas.filter((a) => !a.lido).slice(0, 8);
    $('#d-alertas').innerHTML = naoLidos.map((a) => `<li><span class="tag">${esc(a.tipo)}</span><span class="grow">${a.ref?.url ? link(a.ref.url, a.titulo) : `<b>${esc(a.titulo)}</b>`}<br><span class="muted small">${esc(a.texto)} · ${esc(dataHora(a.criado_em))}</span></span></li>`).join('')
      || '<li class="empty">Nenhum alerta novo. Alertas aparecem quando uma coleta acha dor forte, lead quente, oportunidade 70+ ou tendência subindo.</li>';
    $('#d-temas').innerHTML = temas.slice(0, 14).map((t) => `<button type="button" class="chip" data-tema="${esc(t.tema)}">${esc(t.tema)}<b>${t.total}</b></button>`).join('') || '<p class="empty">Rode o radar para ver os temas.</p>';
    $('#d-ops').innerHTML = ops.slice(0, 6).map((o) => `<li>${nota(o.pontuacao.total, 75, 55)}<button type="button" class="link grow" data-op="${esc(o.id)}"><b>${esc(o.nome)}</b><br><span class="muted small">${esc(o.pontuacao.classe)} · confiança ${esc(o.pontuacao.confianca)} · ${esc(o.status)}</span></button></li>`).join('')
      || '<li class="empty">Nenhuma oportunidade gravada ainda. Use "Descobrir novas oportunidades": os agentes transformam os sinais em negócios.</li>';
    $('#d-leads').innerHTML = leads.slice(0, 6).map((l) => `<li>${nota(l.qualificacao.total)}<button type="button" class="link grow" data-lead="${esc(l.id)}"><b>${esc(l.empresa)}</b><br><span class="muted small">${esc(l.segmento)} · ${esc(l.localizacao?.cidade)} · ${esc(l.status)}</span></button></li>`).join('')
      || '<li class="empty">Nenhum lead ainda. Use "Encontrar potenciais clientes".</li>';
    const semana = new Date(Date.now() - 7 * 86400000).toISOString();
    $('#d-dores').innerHTML = dores.itens.filter((s) => s.coletado_em >= semana).slice(0, 7).map((s) => `<li>${forca(s.forca)}<span class="grow">${link(s.url, s.titulo)}<br><span class="muted small">${esc(s.fonte)}</span></span></li>`).join('')
      || '<li class="empty">Nenhuma dor nova nesta semana. Rode o radar.</li>';
    const ag = est.agenda;
    $('#d-agenda').innerHTML = `<p class="muted small">Rotina ${ag.ativa ? '<b>ligada</b>' : '<b>desligada</b>'} enquanto o servidor estiver aberto. Últimas execuções: ${Object.entries(ag.ultima).map(([k, v]) => `${esc(k)} ${esc(dataHora(v))}`).join(' · ') || 'nenhuma'}. ${ag.vencidas.length ? `Vencidas: ${esc(ag.vencidas.join(', '))}.` : 'Nada vencido.'}</p>`;
    $('#d-pesquisas').innerHTML = pesq.map((p) => `<li><span class="status st-${esc(p.status)}">${esc(p.status)}</span><span class="grow">${esc(p.tipo)} · ${esc(dataHora(p.inicio))}<br><span class="muted small">${esc(resumoTexto(p.resumo))}</span></span></li>`).join('') || '<li class="empty">Nenhuma coleta ainda.</li>';
  };
  const resumoTexto = (r) => Object.entries(r || {}).map(([k, v]) => `${k.replace(/_/g, ' ')}: ${v}`).join(' · ');
  $('#btn-alertas-lidos').addEventListener('click', async () => { await api('/api/alertas/lidos', { metodo: 'POST', corpo: {} }).catch(erro); atualizarEstado(); renderAtual(); });
  $('#btn-rotina').addEventListener('click', () => rodarTarefa('rotina', { forcar: ['radar', 'internacional', 'relatorio'] }));
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-tema]');
    if (t) { filtroRadar.tema = t.dataset.tema; $('#r-q').value = t.dataset.tema; location.hash = 'radar'; renderAtual(); }
    const o = e.target.closest('[data-op]');
    if (o) abrirOportunidade(o.dataset.op);
    const l = e.target.closest('[data-lead]');
    if (l) abrirLead(l.dataset.lead);
  });

  /* ---------- RADAR ---------- */
  const filtroRadar = { tema: '' };
  const selecionados = new Set();
  let cacheSinais = [];
  MODULOS.radar = async () => {
    const q = new URLSearchParams({ tipo: $('#r-tipo').value, forca: $('#r-forca').value, ordem: $('#r-ordem').value, limite: '150' });
    if ($('#r-status').value) q.set('status', $('#r-status').value);
    if ($('#r-q').value.trim()) q.set('q', $('#r-q').value.trim());
    if (!$('#r-tipo').value) q.delete('tipo');
    const [r, temas] = await Promise.all([api(`/api/sinais?${q}`), api('/api/temas')]);
    cacheSinais = r.itens;
    $('#r-temas').innerHTML = temas.slice(0, 18).map((t) => `<button type="button" class="chip" aria-pressed="${t.tema === $('#r-q').value.trim()}" data-tema="${esc(t.tema)}">${esc(t.tema)}<b>${t.total}</b></button>`).join('');
    $('#r-total').textContent = `${r.total} sinais com esses filtros${r.total > r.itens.length ? ` (mostrando ${r.itens.length})` : ''}.`;
    $('#r-lista').innerHTML = r.itens.map(cartaoSinal).join('') || '<p class="empty">Nenhum sinal com esses filtros. Rode o radar ou baixe a força mínima.</p>';
    atualizarSel();
  };
  function cartaoSinal(s, { internacional = false } = {}) {
    const eng = s.engajamento || {};
    const engTxt = [eng.pontos ? `${eng.pontos} ${s.fonte.startsWith('App Store') ? 'avaliações do app' : s.fonte === 'GitHub' ? 'estrelas' : 'pontos'}` : '', eng.comentarios ? `${eng.comentarios} comentários` : '', eng.estrelas ? `${eng.estrelas}★` : ''].filter(Boolean).join(' · ');
    const dor = ['dor', 'pedido-ferramenta', 'avaliacao-ruim'].includes(s.tipo);
    return `<article class="sinal ${s.status === 'descartado' ? 'descartado' : ''}">
      ${dor ? `<input type="checkbox" data-sel="${esc(s.id)}" ${selecionados.has(s.id) ? 'checked' : ''} aria-label="Selecionar sinal">` : '<span></span>'}
      <div class="topo">${dor ? forca(s.forca) : ''}<span class="tag">${esc(s.tipo)}</span><span>${esc(s.fonte)}</span><span>${esc(data(s.data_publicacao))}</span>${engTxt ? `<span>${esc(engTxt)}</span>` : ''}${s.status === 'usado' ? '<span class="tag">usado em oportunidade</span>' : ''}</div>
      <h3>${link(s.url, s.titulo)}</h3>
      ${s.trecho ? `<p>${esc(s.trecho)}</p>` : ''}
      ${s.link_produto ? `<p>Produto: ${link(s.link_produto)}</p>` : ''}
      ${s.termos?.length ? `<p class="small">Padrões: ${esc(s.termos.join(', '))}${s.consulta ? ` · busca: ${esc(s.consulta)}` : ''}</p>` : ''}
      <div class="acoes-sinal">
        ${internacional ? `<button class="btn small" type="button" data-adaptar="${esc(s.id)}">Adaptar ao Brasil (agentes)</button><button class="btn small" type="button" data-conc="${esc(s.titulo.split(':')[0])}">Concorrentes no Brasil</button>`
          : `<button class="btn small" type="button" data-gerar="${esc(s.id)}">Gerar negócio</button>`}
        ${s.status !== 'descartado' ? `<button class="btn ghost small" type="button" data-sinal-status="descartado" data-id="${esc(s.id)}">Descartar</button>` : `<button class="btn ghost small" type="button" data-sinal-status="novo" data-id="${esc(s.id)}">Restaurar</button>`}
      </div>
    </article>`;
  }
  ['#r-tipo', '#r-forca', '#r-ordem', '#r-status'].forEach((s) => $(s).addEventListener('change', renderAtual));
  let tq; $('#r-q').addEventListener('input', () => { clearTimeout(tq); tq = setTimeout(renderAtual, 300); });
  function atualizarSel() { $('#r-selbar').hidden = !selecionados.size; $('#r-nsel').textContent = `${selecionados.size} sinal(is) selecionado(s)`; }
  document.addEventListener('change', (e) => {
    const c = e.target.closest('[data-sel]');
    if (c) { if (c.checked) selecionados.add(c.dataset.sel); else selecionados.delete(c.dataset.sel); atualizarSel(); }
  });
  $('#btn-limpar-sel').addEventListener('click', () => { selecionados.clear(); $$('[data-sel]').forEach((c) => { c.checked = false; }); atualizarSel(); });
  $('#btn-gerar-sel').addEventListener('click', async () => {
    const ids = [...selecionados];
    if (await pedir('gerar-negocios', { sinais: ids }, ids.join(' '))) { selecionados.clear(); atualizarSel(); }
  });
  document.addEventListener('click', async (e) => {
    const g = e.target.closest('[data-gerar]');
    if (g) pedir('gerar-negocios', { sinais: [g.dataset.gerar] }, g.dataset.gerar);
    const st = e.target.closest('[data-sinal-status]');
    if (st) { await api(`/api/sinais/${st.dataset.id}`, { metodo: 'PATCH', corpo: { status: st.dataset.sinalStatus } }).catch(erro); renderAtual(); }
    const ad = e.target.closest('[data-adaptar]');
    if (ad) pedir('internacional', { sinais: [ad.dataset.adaptar] }, ad.dataset.adaptar);
    const cc = e.target.closest('[data-conc]');
    if (cc) { location.hash = 'concorrentes'; setTimeout(() => { $('#f-concorrentes [name="termo_en"]').value = cc.dataset.conc; $('#f-concorrentes [name="termo"]').focus(); }, 50); }
  });

  /* ---------- GERADOR ---------- */
  MODULOS.gerador = async () => {
    const q = new URLSearchParams();
    if ($('#g-q').value.trim()) q.set('q', $('#g-q').value.trim());
    if ($('#g-fmodelo').value) q.set('modelo', $('#g-fmodelo').value);
    if ($('#g-fmercado').value) q.set('mercado', $('#g-fmercado').value);
    if ($('#g-fstatus').value) q.set('status', $('#g-fstatus').value);
    const ops = await api(`/api/oportunidades?${q}`);
    $('#g-lista').innerHTML = ops.map((o) => `
      <button type="button" class="card ${o.status === 'Descartada' ? 'dim' : ''}" data-op="${esc(o.id)}">
        <span class="cab"><h3>${esc(o.nome)}</h3>${nota(o.pontuacao.total, 75, 55)}</span>
        <p>${esc(o.resumo || o.problema)}</p>
        <span class="meta"><span class="tag">${esc(o.pontuacao.classe)}</span><span class="tag">confiança ${esc(o.pontuacao.confianca)}</span>${o.modelo_negocio ? `<span class="tag">${esc(o.modelo_negocio)}</span>` : ''}<span class="tag">${esc(o.mercado)}</span><span class="status">${esc(o.status)}</span>${o.pendencias.length ? `<span class="tag" title="${esc(o.pendencias.join(', '))}">${o.pendencias.length} pendência(s)</span>` : ''}</span>
      </button>`).join('') || '<p class="empty">Nenhuma oportunidade gravada. Elas são criadas pelos agentes (Business Generator) a partir dos sinais reais. Crie um pedido acima ou use "Gerar negócio" no Radar.</p>';
  };
  ['#g-fmodelo', '#g-fmercado', '#g-fstatus'].forEach((s) => $(s).addEventListener('change', renderAtual));
  let tg; $('#g-q').addEventListener('input', () => { clearTimeout(tg); tg = setTimeout(renderAtual, 300); });
  $('#f-gerar').addEventListener('submit', (e) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.target));
    const desc = [f.tema, f.modelo && `formato: ${f.modelo}`, f.mercado && `mercado: ${f.mercado}`, f.restricao].filter(Boolean).join(' · ');
    pedir('gerar-negocios', f, desc);
  });

  function campoValor(chave, v) {
    if (v == null || v === '' || (Array.isArray(v) && !v.length)) return '';
    switch (chave) {
      case 'evidencias': return lista(v, (e) => `${esc(e.texto)}${e.url ? ` · ${link(e.url, 'fonte')}` : ' <span class="cls cls-hipotese">SEM LINK</span>'}${e.fonte ? ` <span class="muted small">(${esc(e.fonte)}${e.data ? `, ${esc(e.data)}` : ''})</span>` : ''}`);
      case 'fontes': return lista(v, (u) => link(u));
      case 'concorrentes': return lista(v, (c) => `${c.url ? link(c.url, c.nome) : esc(c.nome)}${c.observacao ? ` · ${esc(c.observacao)}` : ''}`);
      case 'primeiros_clientes': return lista(v, (c) => `${esc(c.descricao)}${c.onde ? ` <span class="muted">· onde: ${esc(c.onde)}</span>` : ''}${c.lead_id ? ` <button type="button" class="btn ghost small" data-lead="${esc(c.lead_id)}">lead</button>` : ''}`);
      case 'complexidade_tecnica': return v.nivel ? `<b>${esc(v.nivel)}</b>${v.justificativa ? ` · ${esc(v.justificativa)}` : ''}` : '';
      case 'pontuacao': return tabelaCriterios(v, META.criterios_oportunidade);
      default:
        if (Array.isArray(v)) return lista(v);
        if (typeof v === 'object' && 'texto' in v) return v.texto ? `${esc(v.texto)} ${clsTag(v.classe)}${v.fonte ? ` · ${link(v.fonte, 'fonte')}` : ''}` : '';
        return esc(v).replace(/\n/g, '<br>');
    }
  }
  function tabelaCriterios(p, criterios) {
    return `<p><b>${p.total}/100</b> · ${esc(p.classe)} · confiança geral ${esc(p.confianca)}</p>
      <table class="criterios"><thead><tr><th>Critério</th><th>Nota</th><th></th><th>Justificativa</th><th>Confiança</th></tr></thead><tbody>
      ${criterios.map((c) => { const x = p.criterios[c.id] || { nota: 0, max: c.max }; return `<tr><td>${esc(c.nome)}</td><td class="num">${x.nota}/${c.max}</td><td><div class="barra"><i style="width:${(x.nota / c.max) * 100}%"></i></div></td><td>${esc(x.justificativa || '—')}</td><td>${esc(x.confianca || '')}</td></tr>`; }).join('')}
      </tbody></table>
      ${p.avisos?.length ? `<div class="avisos"><b>Notas cortadas pelo motor:</b><ul>${p.avisos.map((a) => `<li>${esc(a)}</li>`).join('')}</ul></div>` : ''}`;
  }

  async function abrirOportunidade(id) {
    const o = (await api('/api/oportunidades?status=Nova,Em validação,Validada,Em execução,Descartada')).find((x) => x.id === id);
    if (!o) { toast('Oportunidade não encontrada.'); return; }
    const campos = META.campos_oportunidade.map(([k, rot], i) => {
      const v = campoValor(k, o[k]);
      return `<div class="campo ${v ? '' : 'vazio'}"><span class="n">${i + 1}</span><dt>${esc(rot)}</dt><dd>${v || 'não preenchido'}</dd></div>`;
    }).join('');
    abrirDialogo({
      kicker: `Oportunidade · ${o.modelo_negocio || 'formato não definido'} · ${o.mercado} · criada ${data(o.criado_em)}${o.origem?.agente ? ` por ${o.origem.agente}` : ''}`,
      titulo: o.nome,
      corpo: `${o.pendencias.length ? `<div class="avisos"><b>${o.pendencias.length} pendência(s):</b> ${esc(o.pendencias.join(' · '))}</div>` : ''}
        <dl class="campos">${campos}</dl>
        <div class="fields"><label class="f">Status<select id="op-status">${['Nova', 'Em validação', 'Validada', 'Em execução', 'Descartada'].map((s) => `<option ${s === o.status ? 'selected' : ''}>${s}</option>`).join('')}</select></label>
        <label class="f wide">Notas<textarea id="op-notas" rows="3">${esc(o.notas)}</textarea></label></div>`,
      pe: `<span class="row"><button type="button" class="btn small" id="op-validar">Validar com agentes</button><button type="button" class="btn small" id="op-prospectar">Achar clientes</button><button type="button" class="btn small" id="op-projeto">Virar projeto</button>${CEREBRO ? '<button type="button" class="btn small" id="op-cerebro">Guardar no AI Brain</button>' : ''}</span>
        <span class="row"><button class="btn" value="">Fechar</button><button type="button" class="btn primary" id="op-salvar">Salvar</button></span>`,
    });
    $('#op-salvar').onclick = async () => {
      try { await api(`/api/oportunidades/${o.id}`, { metodo: 'PATCH', corpo: { status: $('#op-status').value, notas: $('#op-notas').value } }); toast('Oportunidade salva.'); dlg.close(); renderAtual(); } catch (e) { erro(e); }
    };
    $('#op-validar').onclick = () => pedir('validar', { oportunidade_id: o.id }, o.id);
    $('#op-prospectar').onclick = () => pedir('prospectar', { oportunidade_id: o.id }, `para ${o.id}`);
    $('#op-projeto').onclick = () => virarProjeto(o);
    if ($('#op-cerebro')) $('#op-cerebro').onclick = () => guardarCerebro('oportunidades', o.id);
  }
  async function guardarCerebro(colecao, id) {
    try { const r = await api('/api/cerebro/registrar', { metodo: 'POST', corpo: { colecao, id } }); toast(`Guardado no AI Brain: ${r.caminho}`); } catch (e) { erro(e); }
  }

  /* ---------- PROSPECÇÃO ---------- */
  MODULOS.prospeccao = async () => {
    const pesq = await api('/api/pesquisas?tipo=prospeccao&limite=12');
    $('#p-historico').innerHTML = pesq.map((p) => `<li><span class="status st-${esc(p.status)}">${esc(p.status)}</span><span class="grow"><b>${esc(p.parametros.segmento)}</b> em ${esc(p.parametros.cidade)} · ${esc(dataHora(p.inicio))}<br><span class="muted small">${esc(resumoTexto(p.resumo))}${p.erros.length ? ` · erro: ${esc(p.erros.join('; '))}` : ''}</span></span></li>`).join('') || '<li class="empty">Nenhuma busca ainda.</li>';
  };
  $('#f-prospectar').addEventListener('submit', (e) => {
    e.preventDefault();
    const f = e.target;
    rodarTarefa('prospectar', { cidade: f.cidade.value.trim(), segmento: f.segmento.value, limite: Number(f.limite.value) || 40, auditar: f.auditar.checked });
  });
  async function filaProspeccao(segmentos) {
    const f = $('#f-prospectar');
    const cidade = f.cidade.value.trim();
    if (!cidade) { toast('Escolha a cidade primeiro.'); f.cidade.focus(); return; }
    toast(`Buscando ${segmentos.length} segmentos em ${cidade}, um de cada vez.`);
    for (const seg of segmentos) {
      // eslint-disable-next-line no-await-in-loop
      await new Promise((resolve) => { rodarTarefa('prospectar', { cidade, segmento: seg, limite: Number(f.limite.value) || 40, auditar: f.auditar.checked }, resolve).then((t) => { if (!t) resolve(); }); });
    }
    toast('Atalho de prospecção terminado. Veja os Leads.');
  }
  document.addEventListener('click', (e) => {
    const p = e.target.closest('[data-preset]');
    if (!p) return;
    if (p.dataset.preset === 'sites') filaProspeccao(CONFIG.prospeccao.segmentos_favoritos.filter((s) => META.segmentos.includes(s)));
    if (p.dataset.preset === 'agentes') { filaProspeccao(CONFIG.prospeccao.segmentos_agendamento.filter((s) => META.segmentos.includes(s)).slice(0, 6)); pedir('vender-agentes', { cidade: $('#f-prospectar').cidade.value }, $('#f-prospectar').cidade.value); }
    if (p.dataset.preset === 'automacoes') pedir('vender-automacoes', { cidade: $('#f-prospectar').cidade.value }, $('#f-prospectar').cidade.value);
  });
  $('#f-auditar').addEventListener('submit', async (e) => {
    e.preventDefault();
    const url = e.target.url.value.trim();
    if (!url) return;
    $('#p-auditoria').innerHTML = '<p class="muted small">Visitando o site...</p>';
    try { $('#p-auditoria').innerHTML = htmlAuditoria(await api('/api/acoes/auditar-site', { metodo: 'POST', corpo: { url } })); } catch (er) { $('#p-auditoria').innerHTML = ''; erro(er); }
  });
  function htmlAuditoria(a) {
    if (!a) return '<p class="muted">Sem auditoria (empresa sem site no mapa ou auditoria desligada).</p>';
    if (a.erro && !a.problemas?.length) return `<p class="muted">${esc(a.erro)}</p>`;
    const sim = (b) => (b ? 'sim' : 'não');
    return `<p><b>${a.nota}/100</b> · ${link(a.url_final || a.url)} · visitado em ${esc(dataHora(a.verificado_em))}</p>
      <p class="muted small">HTTPS: ${sim(a.https)} · adaptado ao celular: ${sim(a.mobile)} · WhatsApp: ${sim(a.whatsapp)} · formulário: ${sim(a.formulario)} · chat: ${sim(a.chat)} · agendamento online: ${sim(a.agendamento_online)} · ano no rodapé: ${esc(a.ano_copyright ?? '—')} · ${a.ms} ms${a.gerador ? ` · feito com ${esc(a.gerador)}` : ''}</p>
      ${a.problemas.length ? `<ul>${a.problemas.map((p) => `<li><span class="cls cls-fato">FATO</span> ${esc(p.texto)}</li>`).join('')}</ul>` : '<p>Nenhum problema encontrado na página inicial.</p>'}`;
  }

  /* ---------- LEADS ---------- */
  let cacheLeads = [];
  MODULOS.leads = async () => {
    const q = new URLSearchParams({ min: $('#l-min').value });
    if ($('#l-q').value.trim()) q.set('q', $('#l-q').value.trim());
    if ($('#l-status').value) q.set('status', $('#l-status').value);
    if ($('#l-segmento').value) q.set('segmento', $('#l-segmento').value);
    if ($('#l-cidade').value) q.set('cidade', $('#l-cidade').value);
    if ($('#l-status').value === 'Não contatar') q.set('contatar', 'todos');
    const todos = await api('/api/leads?contatar=todos');
    const segs = [...new Set(todos.map((l) => l.segmento).filter(Boolean))].sort();
    const cids = [...new Set(todos.map((l) => l.localizacao?.cidade).filter(Boolean))].sort();
    const manter = (sel, opts, rotulo) => { const v = sel.value; sel.innerHTML = `<option value="">${rotulo}</option>${opts.map((o) => `<option ${o === v ? 'selected' : ''}>${esc(o)}</option>`).join('')}`; };
    manter($('#l-segmento'), segs, 'Todos os segmentos');
    manter($('#l-cidade'), cids, 'Todas as cidades');
    cacheLeads = await api(`/api/leads?${q}`);
    $('#l-total').textContent = `${cacheLeads.length} lead(s) com esses filtros, de ${todos.filter((l) => !l.nao_contatar).length} ativos.`;
    $('#l-tabela tbody').innerHTML = cacheLeads.map((l) => `<tr class="clicavel" data-lead="${esc(l.id)}"><td>${nota(l.qualificacao.total)}</td><td><b>${esc(l.empresa)}</b>${l.site ? `<br><span class="muted small">${esc(l.site.replace(/^https?:\/\//, '').replace(/\/$/, ''))}</span>` : ''}</td><td>${esc(l.segmento)}<br><span class="muted small">${esc(l.localizacao?.cidade)} ${esc(l.localizacao?.uf)}</span></td><td class="small">${esc((l.problema || '').slice(0, 170))}</td><td><span class="status">${esc(l.status)}</span></td></tr>`).join('')
      || '<tr><td colspan="5" class="empty">Nenhum lead com esses filtros. Encontre empresas em Prospecção.</td></tr>';
  };
  ['#l-status', '#l-segmento', '#l-cidade', '#l-min'].forEach((s) => $(s).addEventListener('change', renderAtual));
  let tl; $('#l-q').addEventListener('input', () => { clearTimeout(tl); tl = setTimeout(renderAtual, 300); });

  async function abrirLead(id) {
    const l = (await api('/api/leads?contatar=todos')).find((x) => x.id === id);
    if (!l) { toast('Lead não encontrado.'); return; }
    const linha = (rot, v) => `<div class="campo ${v ? '' : 'vazio'}"><span class="n"></span><dt>${esc(rot)}</dt><dd>${v || 'não encontrado'}</dd></div>`;
    const ep = l.empresa_publica;
    abrirDialogo({
      kicker: `Lead · ${l.segmento} · coletado em ${data(l.coletado_em)} · confiança ${l.confianca}`,
      titulo: l.empresa,
      corpo: `<dl class="campos">
        ${linha('Empresa', esc(l.empresa))}
        ${linha('Segmento', esc(l.segmento))}
        ${linha('Localização', esc([l.localizacao?.endereco, l.localizacao?.cidade, l.localizacao?.uf].filter(Boolean).join(' · ')))}
        ${linha('Site', l.site ? link(l.site) : '')}
        ${linha('Redes sociais', lista(l.redes, (r) => link(r.url, `${r.rede}: ${r.url}`)))}
        ${linha('Canais públicos de contato', lista(l.contatos, (c) => `${esc(c.tipo)}: ${esc(c.valor)} ${c.fonte ? `<span class="muted small">(${link(c.fonte, 'fonte')})</span>` : ''}`))}
        ${linha('Problema identificado', esc(l.problema))}
        ${linha('Evidências', lista(l.evidencias, (e) => `${esc(e.texto)} ${e.url ? link(e.url, 'link') : ''}`))}
        ${linha('Oportunidade comercial', esc(l.oportunidade))}
        ${linha('Solução que posso oferecer', esc(l.solucao))}
        ${linha('Estimativa de valor', l.valor_estimado?.texto ? `${esc(l.valor_estimado.texto)} ${clsTag(l.valor_estimado.classe)}` : '')}
        ${linha('Nível de confiança', esc(l.confianca))}
        ${linha('Qualificação', tabelaCriterios(l.qualificacao, META.criterios_lead))}
        ${linha('Auditoria do site', htmlAuditoria(l.auditoria))}
        ${linha('Dados públicos (CNPJ)', ep ? `${esc(ep.razao_social)} · ${esc(ep.situacao)} · porte ${esc(ep.porte)} · aberta em ${esc(ep.abertura)} · ${esc(ep.cnae)} · ${link(ep.fonte, 'fonte')}` : '')}
        ${linha('Fonte', link(l.fonte))}
        ${linha('Histórico', lista(l.historico, (h) => `${esc(dataHora(h.em))}: ${esc(h.de)} → ${esc(h.para)} ${esc(h.nota || '')}`))}
      </dl>
      <label class="f wide">Abordagem personalizada (rascunho: nada é enviado daqui)<textarea id="ld-abordagem" rows="6">${esc(l.abordagem)}</textarea></label>
      <div class="fields">
        <label class="f">Status<select id="ld-status">${META.status_lead.map((s) => `<option ${s === l.status ? 'selected' : ''}>${s}</option>`).join('')}</select></label>
        <label class="f">CNPJ (dados abertos da Receita)<span class="row"><input id="ld-cnpj" class="grow" placeholder="00.000.000/0000-00" value="${esc(ep?.cnpj || '')}"><button type="button" class="btn small" id="ld-cnpj-ok">Consultar</button></span></label>
        <label class="f wide">Notas<textarea id="ld-notas" rows="2">${esc(l.notas)}</textarea></label>
      </div>`,
      pe: `<span class="row"><button type="button" class="btn small" id="ld-copiar">Copiar abordagem</button><button type="button" class="btn small" id="ld-agente">Abordagem com agente</button>${l.site ? '<button type="button" class="btn small" id="ld-reauditar">Reauditar site</button>' : ''}${CEREBRO ? '<button type="button" class="btn small" id="ld-cerebro">Guardar no AI Brain</button>' : ''}<button type="button" class="btn danger small" id="ld-excluir">Excluir (LGPD)</button></span>
        <span class="row"><button class="btn" value="">Fechar</button><button type="button" class="btn primary" id="ld-salvar">Salvar</button></span>`,
    });
    $('#ld-salvar').onclick = async () => {
      try { await api(`/api/leads/${l.id}`, { metodo: 'PATCH', corpo: { status: $('#ld-status').value, notas: $('#ld-notas').value, abordagem: $('#ld-abordagem').value, nao_contatar: $('#ld-status').value === 'Não contatar' } }); toast('Lead salvo.'); dlg.close(); renderAtual(); atualizarEstado(); } catch (e) { erro(e); }
    };
    $('#ld-copiar').onclick = () => copiar($('#ld-abordagem').value, 'Abordagem copiada. Revise antes de enviar.');
    $('#ld-agente').onclick = () => pedir('abordagem', { lead_id: l.id }, l.id);
    if ($('#ld-cerebro')) $('#ld-cerebro').onclick = () => guardarCerebro('leads', l.id);
    if ($('#ld-reauditar')) $('#ld-reauditar').onclick = async () => { toast('Visitando o site...'); try { await api(`/api/leads/${l.id}/reauditar`, { metodo: 'POST', corpo: {} }); abrirLead(l.id); renderAtual(); } catch (e) { erro(e); } };
    $('#ld-cnpj-ok').onclick = async () => { try { await api(`/api/leads/${l.id}/cnpj`, { metodo: 'POST', corpo: { cnpj: $('#ld-cnpj').value } }); toast('Dados do CNPJ adicionados.'); abrirLead(l.id); renderAtual(); } catch (e) { erro(e); } };
    $('#ld-excluir').onclick = async () => {
      if (!(await confirmar('Excluir este lead?', `Os dados de "${l.empresa}" serão apagados. Fica só um registro mínimo para a empresa não voltar numa próxima coleta. Use para pedidos de exclusão (LGPD). Venda perdida: use o status "Perdido".`))) return;
      try { await api(`/api/leads/${l.id}`, { metodo: 'DELETE' }); toast('Lead excluído.'); renderAtual(); } catch (e) { erro(e); }
    };
  }
  $('#btn-csv-leads').addEventListener('click', async () => {
    const ls = await api('/api/leads?contatar=todos');
    const cols = [['id', (l) => l.id], ['nota', (l) => l.qualificacao.total], ['empresa', (l) => l.empresa], ['segmento', (l) => l.segmento], ['cidade', (l) => l.localizacao?.cidade], ['uf', (l) => l.localizacao?.uf], ['site', (l) => l.site], ['contatos', (l) => (l.contatos || []).map((c) => `${c.tipo}: ${c.valor}`).join(' | ')], ['redes', (l) => (l.redes || []).map((r) => r.url).join(' | ')], ['problema', (l) => l.problema], ['oportunidade', (l) => l.oportunidade], ['status', (l) => l.status], ['confianca', (l) => l.confianca], ['fonte', (l) => l.fonte]];
    const csv = [cols.map((c) => c[0]).join(';'), ...ls.map((l) => cols.map(([, f]) => `"${String(f(l) ?? '').replace(/"/g, '""').replace(/\n/g, ' ')}"`).join(';'))].join('\n');
    baixar(`leads-${new Date().toLocaleDateString('sv-SE')}.csv`, `﻿${csv}`, 'text/csv');
  });
  function baixar(nome, conteudo, tipo) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([conteudo], { type: tipo }));
    a.download = nome;
    document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }

  /* ---------- VALIDAÇÃO ---------- */
  MODULOS.validacao = async () => {
    const h = await api('/api/pesquisas?tipo=validacao&limite=20');
    $('#v-historico').innerHTML = h.map((p) => `<li><span class="status st-${esc(p.status)}">${esc(p.status)}</span><button type="button" class="link grow" data-validacao="${esc(p.id)}"><b>${esc(p.parametros.ideia || p.parametros.termo_pt)}</b><br><span class="muted small">${esc(dataHora(p.inicio))}</span></button></li>`).join('') || '<li class="empty">Nenhuma validação ainda.</li>';
  };
  $('#f-validar').addEventListener('submit', (e) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.target));
    $('#v-resultado').innerHTML = '<article class="panel"><p class="muted">Consultando as fontes... (cerca de 30 segundos)</p></article>';
    rodarTarefa('validar', f, (t) => mostrarValidacao(t.resultado));
  });
  $('#btn-validar-agente').addEventListener('click', () => {
    const ideia = $('#f-validar [name="ideia"]').value.trim();
    if (!ideia) { $('#f-validar [name="ideia"]').focus(); toast('Descreva a ideia.'); return; }
    pedir('validar', { ideia }, ideia);
  });
  document.addEventListener('click', async (e) => {
    const v = e.target.closest('[data-validacao]');
    if (v) { mostrarValidacao(await api(`/api/pesquisas/${v.dataset.validacao}`)); window.scrollTo({ top: $('#v-resultado').offsetTop - 20, behavior: 'smooth' }); }
  });
  function tabelaApps(apps, titulo) {
    if (!apps) return '';
    return `<h3>${esc(titulo)}</h3>${apps.length ? `<div class="tabela-wrap"><table class="tabela"><thead><tr><th>App</th><th>Desenvolvedor</th><th class="num">Nota</th><th class="num">Avaliações</th><th>Preço</th><th>Atualizado</th></tr></thead><tbody>${apps.map((a) => `<tr><td>${link(a.url, a.nome)}</td><td>${esc(a.desenvolvedor)}</td><td class="num">${a.nota != null ? a.nota.toFixed(1) : '—'}</td><td class="num">${esc(a.avaliacoes)}</td><td>${esc(a.preco)}</td><td>${esc(data(a.atualizado))}</td></tr>`).join('')}</tbody></table></div>` : '<p class="muted">Nenhum app encontrado.</p>'}`;
  }
  function mostrarValidacao(p) {
    if (!p?.resultado) { $('#v-resultado').innerHTML = `<article class="panel"><p class="muted">Sem resultado. ${esc((p?.erros || []).join('; '))}</p></article>`; return; }
    const r = p.resultado;
    const exemplos = (x) => (x?.exemplos?.length ? lista(x.exemplos, (e) => link(e.url, e.titulo)) : '');
    $('#v-resultado').innerHTML = `<article class="panel">
      <header class="panel-head"><h2>${esc(p.parametros.ideia || p.parametros.termo_pt)}</h2><span class="muted small">${esc(dataHora(p.inicio))} · busca: "${esc(p.parametros.termo_pt)}" / "${esc(p.parametros.termo_en)}"</span></header>
      <ul>${r.leitura.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
      ${p.erros?.length ? `<div class="avisos">Fontes com erro: ${esc(p.erros.join('; '))}</div>` : ''}
      ${r.hn ? `<h3>Hacker News (${r.hn.total})</h3>${exemplos(r.hn)}` : ''}
      ${r.softwarerecs ? `<h3>Pedidos de ferramenta (${r.softwarerecs.total})</h3>${exemplos(r.softwarerecs)}` : ''}
      ${tabelaApps(r.app_br, 'App Store Brasil')}${tabelaApps(r.app_us, 'App Store EUA')}
      ${r.github ? `<h3>GitHub (${r.github.total} repositórios)</h3>${lista(r.github.itens, (g) => `${link(g.url, g.nome)} · ${esc(g.estrelas)} estrelas · ${esc(g.descricao)}`)}` : ''}
      ${r.noticias?.length ? `<h3>Notícias (30 dias)</h3>${lista(r.noticias.slice(0, 10), (n) => `${link(n.url, n.titulo)} <span class="muted small">${esc(n.fonte)} · ${esc(data(n.data_publicacao))}</span>`)}` : ''}
      <div class="row"><button type="button" class="btn primary" id="v-agente">Validação profunda com agentes</button></div>
    </article>`;
    $('#v-agente').onclick = () => pedir('validar', { ideia: p.parametros.ideia, pesquisa: p.id }, p.parametros.ideia || p.parametros.termo_pt);
  }

  /* ---------- TENDÊNCIAS ---------- */
  function spark(serie) {
    if (!Array.isArray(serie) || serie.length < 2) return '';
    const v = serie.map((p) => p.valor || 0);
    const max = Math.max(...v, 1);
    const pts = v.map((x, i) => `${(i / (v.length - 1)) * 118 + 1},${29 - (x / max) * 27}`);
    return `<svg class="spark" viewBox="0 0 120 30" role="img" aria-label="série de ${v.length} meses: ${v.join(', ')}"><path d="M${pts.join(' L')}"/></svg>`;
  }
  MODULOS.tendencias = async () => {
    const ts = await api('/api/tendencias');
    const porTermo = new Map();
    for (const t of ts) { if (!porTermo.has(t.termo)) porTermo.set(t.termo, []); porTermo.get(t.termo).push(t); }
    $('#t-lista').innerHTML = porTermo.size ? `<div class="tabela-wrap"><table class="tabela"><thead><tr><th>Termo</th><th>Fonte</th><th>Série</th><th class="num">Crescimento</th><th class="num">Total</th><th>Coletado</th></tr></thead><tbody>
      ${[...porTermo.entries()].map(([termo, lst]) => lst.map((t, i) => `<tr>${i === 0 ? `<td rowspan="${lst.length}"><b>${esc(termo)}</b><br><span class="muted small">${esc(t.idioma)}</span></td>` : ''}<td>${esc(t.fonte)}${t.artigo ? `<br><span class="muted small">artigo: ${esc(t.artigo)}</span>` : ''}</td><td>${Array.isArray(t.serie) ? spark(t.serie) : `<span class="small">90 dias antes: ${esc(t.serie.anterior)} → últimos 90: ${esc(t.serie.recente)}</span>`}</td><td class="num">${t.crescimento == null ? `<span class="muted small" title="${esc(t.nota || '')}">n/d</span>` : `<span class="cres ${t.crescimento > 0 ? 'sobe' : t.crescimento < 0 ? 'desce' : ''}">${t.crescimento > 0 ? '+' : ''}${t.crescimento}%</span>`}</td><td class="num">${esc(t.total)}</td><td>${esc(data(t.coletado_em))}</td></tr>`).join('')).join('')}
      </tbody></table></div><p class="hint">Volume alto com crescimento parado pode ser mercado maduro; volume baixo crescendo rápido pode ser começo de onda. Sempre confira o que está por trás do número.</p>`
      : '<p class="empty">Nenhuma tendência coletada. Clique em "Atualizar tendências" (leva alguns minutos por causa dos limites das APIs).</p>';
  };

  /* ---------- CONCORRENTES ---------- */
  MODULOS.concorrentes = async () => {
    const h = await api('/api/pesquisas?tipo=concorrentes&limite=20');
    $('#c-historico').innerHTML = h.map((p) => `<li><span class="status st-${esc(p.status)}">${esc(p.status)}</span><button type="button" class="link grow" data-concorrencia="${esc(p.id)}"><b>${esc(p.parametros.termo)}</b><br><span class="muted small">${esc(dataHora(p.inicio))} · ${esc(resumoTexto(p.resumo))}</span></button></li>`).join('') || '<li class="empty">Nenhuma análise ainda.</li>';
  };
  $('#f-concorrentes').addEventListener('submit', (e) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.target));
    $('#c-resultado').innerHTML = '<article class="panel"><p class="muted">Consultando App Store e GitHub...</p></article>';
    rodarTarefa('concorrentes', f, (t) => mostrarConcorrentes(t.resultado));
  });
  document.addEventListener('click', async (e) => {
    const c = e.target.closest('[data-concorrencia]');
    if (c) mostrarConcorrentes(await api(`/api/pesquisas/${c.dataset.concorrencia}`));
  });
  function mostrarConcorrentes(p) {
    if (!p?.resultado) { $('#c-resultado').innerHTML = `<article class="panel"><p class="muted">Sem resultado. ${esc((p?.erros || []).join('; '))}</p></article>`; return; }
    const r = p.resultado;
    $('#c-resultado').innerHTML = `<article class="panel">
      <header class="panel-head"><h2>${esc(p.parametros.termo)}</h2><span class="muted small">${esc(dataHora(p.inicio))}</span></header>
      ${p.erros?.length ? `<div class="avisos">Fontes com erro: ${esc(p.erros.join('; '))}</div>` : ''}
      ${tabelaApps(r.app_br, 'App Store Brasil')}
      <h3>Pontos fracos (avaliações de 1 e 2 estrelas dos maiores apps no Brasil)</h3>
      ${r.fraquezas.length ? lista(r.fraquezas, (f) => `<b>${esc(f.app)}</b> · ${esc(f.estrelas)}★ · ${esc(data(f.data))}<br>${esc(f.titulo)}: ${esc(f.texto)}`) : '<p class="muted">Nenhuma avaliação ruim recente nos feeds públicos.</p>'}
      ${tabelaApps(r.app_us, 'App Store EUA')}
      ${r.github ? `<h3>Alternativas abertas no GitHub (${r.github.total})</h3>${lista(r.github.itens, (g) => `${link(g.url, g.nome)} · ${esc(g.estrelas)} estrelas · ${esc(g.descricao)}`)}` : ''}
      ${r.product_hunt?.length ? `<h3>No Product Hunt (já coletados)</h3>${lista(r.product_hunt, (x) => link(x.url, x.titulo))}` : ''}
      <div class="row"><button type="button" class="btn" id="c-agente">Análise completa com agentes (preços, G2, Reclame Aqui)</button></div>
    </article>`;
    $('#c-agente').onclick = () => pedir('pesquisar-nicho', { termo: p.parametros.termo, pesquisa: p.id }, p.parametros.termo);
  }

  /* ---------- INTERNACIONAL ---------- */
  MODULOS.internacional = async () => {
    const r = await api('/api/sinais?tipo=lancamento&ordem=engajamento&limite=400');
    const fonte = $('#i-fonte').value;
    const q = $('#i-q').value.trim().toLowerCase();
    const itens = r.itens.filter((s) => (!fonte || s.fonte.startsWith(fonte)) && (!q || `${s.titulo} ${s.trecho}`.toLowerCase().includes(q)));
    $('#i-lista').innerHTML = itens.slice(0, 120).map((s) => cartaoSinal(s, { internacional: true })).join('') || '<p class="empty">Nenhum lançamento coletado. Clique em "Coletar lançamentos".</p>';
  };
  $('#i-fonte').addEventListener('change', renderAtual);
  let ti; $('#i-q').addEventListener('input', () => { clearTimeout(ti); ti = setTimeout(renderAtual, 300); });

  /* ---------- AGENTES ---------- */
  MODULOS.agentes = async () => {
    const [ag, pedidos] = await Promise.all([api('/api/agentes'), api('/api/pedidos')]);
    $('#a-pedidos').innerHTML = pedidos.slice(0, 40).map((p) => {
      const cmd = `${META.comandos[p.tipo]?.comando || '/processar-pedidos'} ${p.descricao || ''}`.trim();
      return `<li><span class="status ${p.status === 'feito' ? 'st-ok' : 'st-rodando'}">${esc(p.status)}</span><span class="grow"><b>${esc(META.comandos[p.tipo]?.descricao || p.tipo)}</b>${p.descricao ? ` · ${esc(p.descricao)}` : ''}<br><span class="muted small">${esc(p.id)} · criado ${esc(dataHora(p.criado_em))}${p.resultado ? ` · ${esc(p.resultado)}` : ''}</span></span>${p.status === 'pendente' ? `<button type="button" class="btn small" data-copiar="${esc(cmd)}">Copiar comando</button>` : ''}<button type="button" class="btn ghost small" data-apagar-pedido="${esc(p.id)}" aria-label="Remover pedido">×</button></li>`;
    }).join('') || '<li class="empty">Fila vazia. Os botões que dependem de IA criam pedidos aqui.</li>';
    $('#a-agentes').innerHTML = ag.agentes.map((a) => `<article class="card estatico"><span class="cab"><h3>${esc(a.name)}</h3></span><p><b>${esc(a.papel || '')}</b></p><p>${esc(a.description)}</p><span class="meta"><code class="small">${esc(a.arquivo)}</code></span></article>`).join('') || '<p class="empty">Nenhum agente em .claude/agents/.</p>';
    $('#a-comandos').innerHTML = ag.comandos.map((c) => { const nome = `/${c.arquivo.split('/').pop().replace('.md', '')}`; return `<li><code>${esc(nome)}</code><span class="grow">${esc(c.description)}${c['argument-hint'] ? ` <span class="muted small">${esc(c['argument-hint'])}</span>` : ''}</span><button type="button" class="btn small" data-copiar="${esc(nome)}">Copiar</button></li>`; }).join('');
  };
  document.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-apagar-pedido]');
    if (b) { await api(`/api/pedidos/${b.dataset.apagarPedido}`, { metodo: 'DELETE' }).catch(erro); renderAtual(); atualizarEstado(); }
  });

  /* ---------- PROJETOS (e caixa de ideias complementar) ---------- */
  const PROJ_STATUS = ['Planejando', 'Ativo', 'Pausado', 'Concluído', 'Arquivado'];
  let LAB = null;
  async function carregarLab() {
    LAB = await api('/api/laboratorio');
    if (LAB) return LAB;
    // Primeira vez com o servidor: copia os dados do Laboratório antigo (localStorage), sem apagá-los de lá.
    let antigo = null;
    try { antigo = JSON.parse(localStorage.getItem('ai-ultimate-lab:v1') || 'null'); } catch { antigo = null; }
    LAB = antigo && Array.isArray(antigo.ideias) && Array.isArray(antigo.projetos)
      ? { ideias: antigo.ideias, projetos: antigo.projetos, migrado_de: 'localStorage ai-ultimate-lab:v1', migrado_em: new Date().toISOString() }
      : { ideias: [], projetos: [{ id: 'J-sinete', nome: 'Sinete (estudo de agência de automação)', resumo: 'Estudo arquivado: pesquisa, oferta, site com demos, kit comercial e CRM para escritórios contábeis. Serve de referência para prospecção (método, LGPD, régua de prioridade).', status: 'Arquivado', pasta: 'projetos/sinete', link: '', proximo: '', proximo_data: '', notas: '', oportunidade_id: '', criado_em: '2026-12-06', atualizado_em: '2026-12-07' }] };
    await api('/api/laboratorio', { metodo: 'PUT', corpo: LAB });
    if (antigo) toast(`Dados do Laboratório antigo copiados: ${antigo.ideias.length} ideias e ${antigo.projetos.length} projetos.`);
    return LAB;
  }
  const salvarLab = () => api('/api/laboratorio', { metodo: 'PUT', corpo: LAB });
  MODULOS.projetos = async () => {
    await carregarLab();
    const ordem = (s) => PROJ_STATUS.indexOf(s);
    const ps = [...LAB.projetos].sort((a, b) => ordem(a.status) - ordem(b.status));
    $('#j-lista').innerHTML = ps.map((p) => `<button type="button" class="card ${['Arquivado', 'Concluído'].includes(p.status) ? 'dim' : ''}" data-projeto="${esc(p.id)}"><span class="cab"><h3>${esc(p.nome)}</h3><span class="status">${esc(p.status)}</span></span>${p.resumo ? `<p>${esc(p.resumo)}</p>` : ''}${p.proximo && !['Arquivado', 'Concluído'].includes(p.status) ? `<span class="small">→ ${esc(p.proximo)}${p.proximo_data ? ` · ${esc(data(p.proximo_data))}` : ''}</span>` : ''}<span class="meta">${p.pasta ? `<code class="small">${esc(p.pasta)}</code>` : ''}${p.oportunidade_id ? '<span class="tag">da oportunidade</span>' : ''}</span></button>`).join('') || '<p class="empty">Nenhum projeto.</p>';
    $('#j-ideias').innerHTML = LAB.ideias.map((i) => `<li><span class="grow"><b>${esc(i.titulo)}</b>${i.descricao ? `<br><span class="muted small">${esc(i.descricao)}</span>` : ''}<br><span class="muted small">${esc(i.status || '')} · ${esc(i.criada_em || '')}</span></span><button type="button" class="btn small" data-validar-ideia="${esc(i.id)}">Validar</button><button type="button" class="btn ghost small" data-apagar-ideia="${esc(i.id)}" aria-label="Excluir ideia">×</button></li>`).join('') || '<li class="empty">Nenhuma ideia guardada.</li>';
  };
  $('#f-ideia').addEventListener('submit', async (e) => {
    e.preventDefault();
    const t = e.target.titulo.value.trim();
    if (!t) return;
    await carregarLab();
    LAB.ideias.unshift({ id: uid('I'), titulo: t, descricao: '', status: 'Nova', tags: [], origem: 'Caixa de ideias', notas: '', criada_em: new Date().toLocaleDateString('sv-SE'), atualizada_em: new Date().toLocaleDateString('sv-SE') });
    await salvarLab().catch(erro);
    e.target.reset(); toast('Ideia guardada.'); renderAtual();
  });
  document.addEventListener('click', async (e) => {
    const v = e.target.closest('[data-validar-ideia]');
    if (v) { const i = LAB.ideias.find((x) => x.id === v.dataset.validarIdeia); location.hash = 'validacao'; setTimeout(() => { $('#f-validar [name="ideia"]').value = i.titulo; $('#f-validar [name="termo_pt"]').focus(); }, 50); }
    const a = e.target.closest('[data-apagar-ideia]');
    if (a) {
      const i = LAB.ideias.find((x) => x.id === a.dataset.apagarIdeia);
      if (await confirmar('Excluir esta ideia?', `"${i.titulo}" será apagada.`)) { LAB.ideias = LAB.ideias.filter((x) => x.id !== i.id); await salvarLab().catch(erro); renderAtual(); }
    }
    const p = e.target.closest('[data-projeto]');
    if (p) abrirProjeto(p.dataset.projeto);
  });
  $('#btn-novo-projeto').addEventListener('click', () => abrirProjeto(null));
  async function abrirProjeto(id, base = {}) {
    await carregarLab();
    const p = LAB.projetos.find((x) => x.id === id) || { id: uid('J'), nome: '', resumo: '', status: 'Planejando', pasta: '', link: '', proximo: '', proximo_data: '', notas: '', oportunidade_id: '', criado_em: new Date().toLocaleDateString('sv-SE'), ...base };
    const existe = LAB.projetos.some((x) => x.id === p.id);
    abrirDialogo({
      kicker: existe ? `Projeto · desde ${p.criado_em}` : 'Novo projeto', titulo: p.nome || 'Novo projeto',
      corpo: `<div class="fields">
        <label class="f wide">Nome<input id="pj-nome" value="${esc(p.nome)}"></label>
        <label class="f wide">Resumo<textarea id="pj-resumo" rows="2">${esc(p.resumo)}</textarea></label>
        <label class="f">Status<select id="pj-status">${PROJ_STATUS.map((s) => `<option ${s === p.status ? 'selected' : ''}>${s}</option>`).join('')}</select></label>
        <label class="f">Pasta no repositório<input id="pj-pasta" value="${esc(p.pasta)}" placeholder="projetos/nome"></label>
        <label class="f wide">Próximo passo<input id="pj-proximo" value="${esc(p.proximo)}"></label>
        <label class="f">Data do próximo passo<input id="pj-data" type="date" value="${esc(p.proximo_data)}"></label>
        <label class="f">Link<input id="pj-link" value="${esc(p.link)}" placeholder="https://"></label>
        <label class="f wide">Notas<textarea id="pj-notas" rows="4">${esc(p.notas)}</textarea></label>
        ${p.oportunidade_id ? `<p class="f wide">Veio da oportunidade <button type="button" class="btn ghost small" data-op="${esc(p.oportunidade_id)}">${esc(p.oportunidade_id)}</button></p>` : ''}
        <p class="f wide muted small">Para criar a pasta: <code>python scripts/novo-projeto.py "${esc(p.nome || 'Nome')}"</code></p>
      </div>`,
      pe: `${existe ? '<button type="button" class="btn danger" id="pj-excluir">Excluir</button>' : '<span></span>'}<span class="row"><button class="btn" value="">Cancelar</button><button type="button" class="btn primary" id="pj-salvar">Salvar</button></span>`,
    });
    $('#pj-salvar').onclick = async () => {
      const novo = { ...p, nome: $('#pj-nome').value.trim(), resumo: $('#pj-resumo').value.trim(), status: $('#pj-status').value, pasta: $('#pj-pasta').value.trim(), proximo: $('#pj-proximo').value.trim(), proximo_data: $('#pj-data').value, link: $('#pj-link').value.trim(), notas: $('#pj-notas').value.trim(), atualizado_em: new Date().toLocaleDateString('sv-SE') };
      if (!novo.nome) { toast('Dê um nome ao projeto.'); return; }
      const k = LAB.projetos.findIndex((x) => x.id === p.id);
      if (k >= 0) LAB.projetos[k] = novo; else LAB.projetos.unshift(novo);
      try { await salvarLab(); toast('Projeto salvo.'); dlg.close(); renderAtual(); } catch (e) { erro(e); }
    };
    if ($('#pj-excluir')) $('#pj-excluir').onclick = async () => {
      if (!(await confirmar('Excluir este projeto?', `"${p.nome}" sai da lista. A pasta no repositório não é apagada.`))) return;
      LAB.projetos = LAB.projetos.filter((x) => x.id !== p.id);
      await salvarLab().catch(erro); renderAtual();
    };
  }
  async function virarProjeto(o) {
    await carregarLab();
    const ja = LAB.projetos.find((p) => p.oportunidade_id === o.id);
    if (ja) { abrirProjeto(ja.id); return; }
    const slug = o.nome.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);
    const p = { id: uid('J'), nome: o.nome, resumo: o.resumo || o.problema, status: 'Ativo', pasta: `projetos/${slug}`, link: '', proximo: o.plano_execucao[0] || o.validacao_comercial[0] || 'Definir o teste de pré-venda', proximo_data: new Date().toLocaleDateString('sv-SE'), notas: [o.validacao_comercial.length ? `Validação comercial:\n- ${o.validacao_comercial.join('\n- ')}` : '', o.plano_execucao.length ? `Plano:\n- ${o.plano_execucao.join('\n- ')}` : ''].filter(Boolean).join('\n\n'), oportunidade_id: o.id, criado_em: new Date().toLocaleDateString('sv-SE') };
    LAB.projetos.unshift(p);
    try {
      await salvarLab();
      await api(`/api/oportunidades/${o.id}`, { metodo: 'PATCH', corpo: { status: 'Em execução' } });
      toast('Projeto criado a partir da oportunidade.');
      abrirProjeto(p.id);
    } catch (e) { erro(e); }
  }

  /* ---------- HISTÓRICO ---------- */
  MODULOS.historico = async () => {
    const tipo = $('#h-tipo').value;
    const [ps, rels] = await Promise.all([api(`/api/pesquisas?limite=150${tipo ? `&tipo=${tipo}` : ''}`), api('/api/relatorios')]);
    $('#h-tabela tbody').innerHTML = ps.map((p) => `<tr class="clicavel" data-pesquisa="${esc(p.id)}"><td>${esc(dataHora(p.inicio))}</td><td>${esc(p.tipo)}</td><td class="small">${esc(Object.entries(p.parametros || {}).filter(([, v]) => typeof v !== 'object').map(([k, v]) => `${k}: ${v}`).join(' · '))}</td><td class="small">${esc(resumoTexto(p.resumo))}</td><td><span class="status st-${esc(p.status)}">${esc(p.status)}</span></td></tr>`).join('') || '<tr><td colspan="5" class="empty">Nenhuma pesquisa ainda.</td></tr>';
    $('#h-relatorios').innerHTML = rels.map((r) => `<li><button type="button" class="link grow" data-relatorio="${esc(r)}"><b>${esc(r.replace('.md', ''))}</b></button></li>`).join('') || '<li class="empty">Nenhum relatório. A rotina gera um por dia, ou clique em "Gerar relatório agora".</li>';
  };
  $('#h-tipo').addEventListener('change', renderAtual);
  $('#btn-relatorio').addEventListener('click', async () => { try { const r = await api('/api/acoes/relatorio', { metodo: 'POST', corpo: {} }); toast(`Relatório gerado: ${r.arquivo}`); renderAtual(); } catch (e) { erro(e); } });
  document.addEventListener('click', async (e) => {
    const p = e.target.closest('[data-pesquisa]');
    if (p) {
      const x = await api(`/api/pesquisas/${p.dataset.pesquisa}`);
      abrirDialogo({
        kicker: `${x.tipo} · ${dataHora(x.inicio)} → ${dataHora(x.fim)}`, titulo: `Pesquisa ${x.id}`,
        corpo: `<p><span class="status st-${esc(x.status)}">${esc(x.status)}</span> ${esc(resumoTexto(x.resumo))}</p>
          <h3>Parâmetros</h3><pre class="bloco">${esc(JSON.stringify(x.parametros, null, 2))}</pre>
          <h3>Fontes</h3><div class="tabela-wrap"><table class="tabela"><thead><tr><th>Fonte</th><th>OK</th><th class="num">Itens</th><th class="num">Tempo</th><th>Erro</th></tr></thead><tbody>${Object.entries(x.fontes).map(([n, f]) => `<tr><td>${esc(n)}</td><td>${f.ok ? 'sim' : 'não'}</td><td class="num">${esc(f.itens ?? '')}</td><td class="num">${(f.ms / 1000).toFixed(1)} s</td><td class="small">${esc(f.erro || '')}</td></tr>`).join('')}</tbody></table></div>
          ${x.tipo === 'validacao' ? '<button type="button" class="btn" id="hp-ver">Ver resultado na Validação</button>' : ''}${x.tipo === 'concorrentes' ? '<button type="button" class="btn" id="hp-ver">Ver resultado em Concorrentes</button>' : ''}`,
        pe: '<span></span><button class="btn" value="">Fechar</button>',
      });
      if ($('#hp-ver')) $('#hp-ver').onclick = () => { dlg.close(); if (x.tipo === 'validacao') { location.hash = 'validacao'; mostrarValidacao(x); } else { location.hash = 'concorrentes'; mostrarConcorrentes(x); } };
    }
    const r = e.target.closest('[data-relatorio]');
    if (r) { const t = await api(`/api/relatorios/${encodeURIComponent(r.dataset.relatorio)}`); abrirDialogo({ kicker: 'Relatório', titulo: t.nome, corpo: `<pre class="bloco">${esc(t.texto)}</pre>`, pe: `<span></span><span class="row"><button type="button" class="btn" data-copiar="${esc(t.texto)}">Copiar</button><button class="btn" value="">Fechar</button></span>` }); }
  });

  /* ---------- CONFIGURAÇÕES ---------- */
  const caminho = (o, p) => p.split('.').reduce((x, k) => x?.[k], o);
  const definir = (o, p, v) => { const ks = p.split('.'); let x = o; ks.slice(0, -1).forEach((k) => { x[k] = x[k] ?? {}; x = x[k]; }); x[ks.at(-1)] = v; };
  const ROTULOS_FONTES_RADAR = { hn: 'Hacker News', softwarerecs: 'Software Recommendations', github: 'GitHub Issues', appstore: 'App Store BR', noticias: 'Google Notícias' };
  MODULOS.config = async () => {
    CONFIG = await api('/api/config');
    const f = $('#f-config');
    for (const el of $$('[name]', f)) {
      const v = caminho(CONFIG, el.name);
      if (el.type === 'checkbox') el.checked = Boolean(v);
      else if (el.name === 'tendencias.termos') el.value = (v || []).map((t) => `${t.termo} | ${t.idioma}`).join('\n');
      else if (Array.isArray(v)) el.value = v.join('\n');
      else el.value = v ?? '';
    }
    $('#cfg-fontes-radar').innerHTML = Object.entries(CONFIG.radar.fontes).map(([k, v]) => `<label class="f check"><input type="checkbox" data-fonte-radar="${esc(k)}" ${v ? 'checked' : ''}> ${esc(ROTULOS_FONTES_RADAR[k] || k)}</label>`).join('');
    renderOfertas();
    $('#cfg-fontes tbody').innerHTML = META.fontes.map((x) => `<tr><td><b>${esc(x.nome)}</b>${x.nova ? ' <span class="tag">nova</span>' : ''}<br><span class="muted small">${esc(x.como)}</span></td><td><span class="status ${x.modo === 'automática' ? 'st-ok' : 'st-parcial'}">${esc(x.modo)}</span></td><td class="small">${esc(x.uso)}</td><td class="small">${esc(x.limite)}</td></tr>`).join('');
    $('#cfg-pasta').textContent = `${ESTADO?.pasta_dados || 'dados/inteligencia'}/config.json`;
  };
  function renderOfertas() {
    $('#cfg-ofertas').innerHTML = CONFIG.ofertas.map((o, i) => `<div class="oferta" data-oferta="${i}"><input data-k="nome" value="${esc(o.nome)}" placeholder="Oferta" aria-label="Nome da oferta"><input data-k="preco" value="${esc(o.preco)}" placeholder="Preço (vazio = não definido)" aria-label="Preço"><input data-k="resolve" value="${esc(o.resolve.join(', '))}" placeholder="problemas que resolve" aria-label="Códigos de problema que resolve" title="Códigos: sem-site, fora-do-ar, erro-http, pagina-vazia, em-construcao, nao-responsivo, sem-https, desatualizado, lento, sem-captura, sem-agendamento, sem-seo-basico, sem-titulo"><button type="button" class="btn ghost small" data-rm-oferta="${i}" aria-label="Remover oferta">×</button></div>`).join('');
  }
  function lerOfertas() {
    return $$('[data-oferta]').map((d) => {
      const base = CONFIG.ofertas[Number(d.dataset.oferta)] || {};
      return { ...base, id: base.id || uid('of'), nome: $('[data-k="nome"]', d).value.trim(), preco: $('[data-k="preco"]', d).value.trim(), resolve: $('[data-k="resolve"]', d).value.split(',').map((s) => s.trim()).filter(Boolean) };
    }).filter((o) => o.nome);
  }
  $('#btn-add-oferta').addEventListener('click', () => { CONFIG.ofertas = lerOfertas(); CONFIG.ofertas.push({ id: uid('of'), nome: '', tipo: '', preco: '', resolve: [] }); renderOfertas(); });
  document.addEventListener('click', (e) => { const b = e.target.closest('[data-rm-oferta]'); if (b) { CONFIG.ofertas = lerOfertas().filter((_, i) => i !== Number(b.dataset.rmOferta)); renderOfertas(); } });
  $('#btn-salvar-config').addEventListener('click', async () => {
    const novo = structuredClone(CONFIG);
    for (const el of $$('#f-config [name]')) {
      let v;
      if (el.type === 'checkbox') v = el.checked;
      else if (el.type === 'number') v = el.value === '' ? 0 : Number(el.value);
      else if (el.name === 'tendencias.termos') v = linhas(el.value).map((l) => { const [termo, idioma] = l.split('|').map((s) => s.trim()); return { termo, idioma: idioma === 'en' ? 'en' : 'pt' }; }).filter((t) => t.termo);
      else if (el.tagName === 'TEXTAREA' && Array.isArray(caminho(CONFIG, el.name))) v = linhas(el.value);
      else v = el.value.trim();
      definir(novo, el.name, v);
    }
    for (const c of $$('[data-fonte-radar]')) novo.radar.fontes[c.dataset.fonteRadar] = c.checked;
    novo.ofertas = lerOfertas();
    try { CONFIG = await api('/api/config', { metodo: 'PUT', corpo: novo }); preencherListas(); toast('Configurações salvas.'); atualizarEstado(); } catch (e) { erro(e); }
  });
  $('#btn-exportar').addEventListener('click', async () => {
    try { const d = await api('/api/exportar'); baixar(`ai-ultimate-${new Date().toLocaleDateString('sv-SE')}.json`, JSON.stringify(d, null, 1), 'application/json'); toast('Exportado. Guarde em local privado.'); } catch (e) { erro(e); }
  });

  /* ---------- listas que dependem da configuração ---------- */
  function preencherListas() {
    $('#g-modelo').innerHTML = `<option value="">Qualquer formato</option>${META.modelos.map((m) => `<option>${esc(m)}</option>`).join('')}`;
    $('#g-fmodelo').innerHTML = `<option value="">Todos os formatos</option>${META.modelos.map((m) => `<option>${esc(m)}</option>`).join('')}`;
    $('#p-segmento').innerHTML = META.segmentos.map((s) => `<option>${esc(s)}</option>`).join('');
    $('#l-status').innerHTML = `<option value="">Ativos (exceto não contatar)</option>${META.status_lead.map((s) => `<option>${esc(s)}</option>`).join('')}`;
    const cidades = [...new Set([CONFIG.perfil.cidade_base, ...CONFIG.perfil.cidades_prospeccao].filter(Boolean))];
    $('#dl-cidades').innerHTML = cidades.map((c) => `<option value="${esc(c)}">`).join('');
    if (!$('#f-prospectar').cidade.value && cidades[0]) $('#f-prospectar').cidade.value = cidades[0];
    $('#f-prospectar').limite.value = CONFIG.prospeccao.limite;
    $('#f-prospectar').auditar.checked = CONFIG.prospeccao.auditar_sites;
  }

  /* ---------- início ---------- */
  async function iniciar() {
    if (location.protocol === 'file:') {
      const b = $('#banner');
      b.innerHTML = 'Esta página precisa do servidor local. No terminal, na pasta do projeto, rode <code>node motor/servidor.mjs</code> e abra <code>http://127.0.0.1:8792/</code>.';
      b.hidden = false;
      return;
    }
    try {
      [META, CONFIG] = await Promise.all([api('/api/meta'), api('/api/config')]);
      CEREBRO = (await api('/api/cerebro').catch(() => ({}))).disponivel || false;
    } catch { return; }
    preencherListas();
    await atualizarEstado();
    try { for (const t of (await api('/api/tarefas')).filter((x) => x.status === 'rodando')) acompanhar(t.id); } catch { /* sem tarefas */ }
    carregarLab().catch(() => {});
    abrir(location.hash.slice(1) || 'dashboard');
    setInterval(atualizarEstado, 60000);
  }
  iniciar();
})();
