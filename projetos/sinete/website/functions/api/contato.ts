/**
 * Cloudflare Pages Function: POST /api/contato
 *
 * Variáveis (Cloudflare Pages > Settings > Variables and Secrets, ou .dev.vars local):
 *   RESEND_API_KEY      chave da Resend (secreta)
 *   CONTACT_TO_EMAIL    caixa que recebe os contatos
 *   CONTACT_FROM_EMAIL  remetente verificado na Resend (ex.: site@sinete.ia.br)
 *   CONTACT_DEV_LOG=1   (apenas local) registra o envio no terminal em vez de mandar e-mail
 */

interface Env {
  RESEND_API_KEY?: string;
  CONTACT_TO_EMAIL?: string;
  CONTACT_FROM_EMAIL?: string;
  CONTACT_DEV_LOG?: string;
}

interface Ctx {
  request: Request;
  env: Env;
}

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
  });

const str = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

export const onRequestPost = async ({ request, env }: Ctx) => {
  // Mesma origem apenas
  const origin = request.headers.get('Origin');
  if (origin && new URL(origin).host !== new URL(request.url).host) {
    return json({ ok: false, erro: 'Origem não permitida.' }, 403);
  }
  if (!(request.headers.get('Content-Type') ?? '').includes('application/json')) {
    return json({ ok: false, erro: 'Formato inválido.' }, 415);
  }
  const len = Number(request.headers.get('Content-Length') ?? 0);
  if (len > 10_000) return json({ ok: false, erro: 'Mensagem muito grande.' }, 413);

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return json({ ok: false, erro: 'Formato inválido.' }, 400);
  }

  // Honeypot: robôs preenchem o campo oculto. Fingimos sucesso.
  if (str(body.website, 200)) return json({ ok: true });

  const d = {
    nome: str(body.nome, 80),
    escritorio: str(body.escritorio, 100),
    email: str(body.email, 120),
    telefone: str(body.telefone, 20),
    clientes: str(body.clientes, 40),
    assunto: str(body.assunto, 40),
    mensagem: str(body.mensagem, 2000),
    consent: body.consent === true,
  };

  const erros: Record<string, string> = {};
  if (d.nome.length < 2) erros.nome = 'Informe seu nome.';
  if (d.escritorio.length < 2) erros.escritorio = 'Informe o nome do escritório.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.email)) erros.email = 'Informe um e-mail válido.';
  if (!d.consent) erros.consent = 'Precisamos do seu consentimento para responder.';
  if (Object.keys(erros).length) return json({ ok: false, erros }, 422);

  const texto = [
    `Novo contato pelo site da Sinete`,
    ``,
    `Nome: ${d.nome}`,
    `Escritório: ${d.escritorio}`,
    `E-mail: ${d.email}`,
    `WhatsApp: ${d.telefone || '—'}`,
    `Empresas atendidas: ${d.clientes || '—'}`,
    `Assunto: ${d.assunto || '—'}`,
    ``,
    `Mensagem:`,
    d.mensagem || '—',
    ``,
    `Consentimento LGPD: sim · ${new Date().toISOString()}`,
  ].join('\n');

  if (!env.RESEND_API_KEY || !env.CONTACT_TO_EMAIL || !env.CONTACT_FROM_EMAIL) {
    if (env.CONTACT_DEV_LOG === '1') {
      console.log('[contato:dev]\n' + texto);
      return json({ ok: true, dev: true });
    }
    return json({ ok: false, erro: 'O envio ainda não está configurado. Tente novamente mais tarde.' }, 503);
  }

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: `Site Sinete <${env.CONTACT_FROM_EMAIL}>`,
      to: [env.CONTACT_TO_EMAIL],
      reply_to: d.email,
      subject: `Contato: ${d.escritorio} (${d.assunto || 'conversa'})`,
      text: texto,
    }),
  });

  if (!res.ok) {
    console.error('[contato] falha no envio', res.status, await res.text().catch(() => ''));
    return json({ ok: false, erro: 'Não conseguimos enviar agora. Tente novamente em alguns minutos.' }, 502);
  }
  return json({ ok: true });
};

export const onRequest = async () => json({ ok: false, erro: 'Método não permitido.' }, 405);
