/** Validação e envio do formulário de contato (POST /api/contato). */

export interface Contato {
  nome: string;
  escritorio: string;
  email: string;
  telefone: string;
  clientes: string;
  assunto: string;
  mensagem: string;
  consent: boolean;
  website: string; // honeypot
}

export function validar(d: Contato): Record<string, string> {
  const e: Record<string, string> = {};
  if (d.nome.trim().length < 2) e.nome = 'Informe seu nome.';
  if (d.escritorio.trim().length < 2) e.escritorio = 'Informe o nome do escritório.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.email.trim())) e.email = 'Informe um e-mail válido.';
  const tel = d.telefone.replace(/\D/g, '');
  if (d.telefone.trim() && (tel.length < 10 || tel.length > 13)) e.telefone = 'Use DDD + número, ex.: (11) 90000-0000.';
  if (d.mensagem.length > 2000) e.mensagem = 'Mensagem muito longa (máx. 2.000 caracteres).';
  if (!d.consent) e.consent = 'Precisamos do seu consentimento para responder.';
  return e;
}

export function initContato() {
  const form = document.getElementById('contato') as HTMLFormElement | null;
  if (!form) return;
  const status = document.getElementById('status')!;
  const btn = form.querySelector<HTMLButtonElement>('.submit')!;
  const lbl = btn.querySelector('.lbl')!;

  // Pré-seleciona o assunto vindo da URL (?assunto=piloto)
  const pre = new URLSearchParams(location.search).get('assunto');
  const sel = form.querySelector<HTMLSelectElement>('#assunto');
  if (pre && sel && [...sel.options].some((o) => o.value === pre)) sel.value = pre;

  const ler = (): Contato => {
    const f = new FormData(form);
    const s = (k: string) => String(f.get(k) ?? '');
    return {
      nome: s('nome'),
      escritorio: s('escritorio'),
      email: s('email'),
      telefone: s('telefone'),
      clientes: s('clientes'),
      assunto: s('assunto'),
      mensagem: s('mensagem'),
      consent: f.get('consent') === 'on',
      website: s('website'),
    };
  };

  const mostrarErros = (erros: Record<string, string>) => {
    form.querySelectorAll<HTMLElement>('.err').forEach((el) => {
      const k = el.dataset.for!;
      el.textContent = erros[k] ?? '';
      const input = form.querySelector<HTMLInputElement>(`#${k}`);
      if (input) {
        if (erros[k]) {
          input.setAttribute('aria-invalid', 'true');
          input.setAttribute('aria-describedby', `err-${k}`);
          el.id = `err-${k}`;
        } else input.removeAttribute('aria-invalid');
      }
    });
  };

  const setStatus = (kind: 'ok' | 'erro' | '', msg: string) => {
    status.dataset.kind = kind;
    status.textContent = msg;
  };

  form.addEventListener('input', (ev) => {
    const t = ev.target as HTMLInputElement;
    if (t.getAttribute('aria-invalid') === 'true') mostrarErros(validar(ler()));
  });

  form.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    setStatus('', '');
    const dados = ler();
    const erros = validar(dados);
    mostrarErros(erros);
    if (Object.keys(erros).length) {
      form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
      return;
    }
    btn.disabled = true;
    btn.setAttribute('aria-busy', 'true');
    lbl.textContent = 'Enviando…';
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 15000);
      const res = await fetch('/api/contato', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(dados),
        signal: ctrl.signal,
      });
      clearTimeout(timer);
      const body = await res.json().catch(() => ({}) as Record<string, unknown>);
      if (res.ok && (body as { ok?: boolean }).ok) {
        form.reset();
        setStatus('ok', 'Recebido! Respondemos em até 1 dia útil. Obrigado pelo interesse na Sinete.');
      } else if (res.status === 404) {
        setStatus('erro', 'O envio do formulário não está ativo neste ambiente de desenvolvimento. Rode "npm run preview" para testar o envio completo.');
      } else if (res.status === 422 && (body as { erros?: Record<string, string> }).erros) {
        mostrarErros((body as { erros: Record<string, string> }).erros);
        setStatus('erro', 'Revise os campos destacados.');
      } else {
        setStatus('erro', (body as { erro?: string }).erro ?? 'Não conseguimos enviar agora. Tente novamente em alguns minutos.');
      }
    } catch {
      setStatus('erro', 'Falha de conexão. Verifique sua internet e tente novamente.');
    } finally {
      btn.disabled = false;
      btn.removeAttribute('aria-busy');
      lbl.textContent = 'Enviar';
    }
  });
}
