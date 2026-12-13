// Auditoria de site: uma única visita à página inicial, como um visitante faria.
// Respeita robots.txt. Cada problema encontrado é um FATO observado, com data.
import { UA, robotsPermite } from '../nucleo/http.mjs';
import { agoraISO } from '../nucleo/armazem.mjs';

const ANO = new Date().getFullYear();

export async function auditarSite(urlEntrada) {
  let url = String(urlEntrada || '').trim();
  if (!url) throw new Error('Informe a URL do site.');
  if (!/^https?:\/\//i.test(url)) url = `http://${url}`;
  const r = { url, url_final: '', status: 0, ms: 0, bytes: 0, https: false, mobile: false, titulo: '', descricao: false, ano_copyright: null, whatsapp: false, formulario: false, chat: false, agendamento_online: false, gerador: '', problemas: [], nota: 0, verificado_em: agoraISO(), erro: '' };
  if (!(await robotsPermite(url))) {
    r.erro = 'robots.txt do site pede para robôs não acessarem a página inicial. Não visitei.';
    return r;
  }
  const t0 = Date.now();
  let html = '';
  try {
    const resp = await fetch(url, { headers: { 'User-Agent': UA, Accept: 'text/html' }, redirect: 'follow', signal: AbortSignal.timeout(20000) });
    r.ms = Date.now() - t0;
    r.status = resp.status;
    r.url_final = resp.url;
    html = (await resp.text()).slice(0, 1_500_000);
    r.bytes = html.length;
  } catch (e) {
    r.ms = Date.now() - t0;
    const codigo = e.cause?.code || e.name;
    r.erro = codigo === 'TimeoutError' ? 'não respondeu em 20 segundos' : `não abriu (${codigo})`;
    r.problemas.push({ codigo: 'fora-do-ar', texto: `Site ${r.erro}`, peso: 10 });
    return finalizar(r);
  }
  r.https = r.url_final.startsWith('https://');
  const h = html.toLowerCase();
  r.mobile = /<meta[^>]+name=["']?viewport/i.test(html);
  r.titulo = ((html.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1] || '').replace(/\s+/g, ' ').trim().slice(0, 140);
  r.descricao = /<meta[^>]+name=["']?description["']?[^>]+content=["'][^"']{20,}/i.test(html);
  const anos = [...html.matchAll(/(?:©|&copy;|copyright)\s*(?:\d{4}\s*[-–]\s*)?((?:19|20)\d{2})/gi)].map((m) => Number(m[1])).filter((a) => a <= ANO);
  r.ano_copyright = anos.length ? Math.max(...anos) : null;
  r.whatsapp = /wa\.me\/|api\.whatsapp\.com|whatsapp:\/\/|web\.whatsapp\.com\/send/.test(h);
  r.formulario = /<form[\s>]/i.test(html) && /(type=["']?email|name=["']?(e-?mail|nome|name|telefone|phone|mensagem|message))/i.test(html);
  r.chat = /(tawk\.to|jivosite|zendesk|intercom|crisp\.chat|tidio|hubspot|manychat|blip\.ai|octadesk|chatbot)/i.test(h);
  r.agendamento_online = /(agend(e|ar|amento)[^<]{0,40}online|calendly|doctoralia|simplesagenda|trinks|booksy|agendor|appointment)/i.test(h);
  const gen = html.match(/<meta[^>]+name=["']?generator["']?[^>]+content=["']([^"']+)/i);
  r.gerador = gen ? gen[1].slice(0, 60) : (/wix\.com|wixstatic/.test(h) ? 'Wix' : /wp-content/.test(h) ? 'WordPress' : '');

  const p = (codigo, texto, peso) => r.problemas.push({ codigo, texto, peso });
  if (r.status >= 400) p('erro-http', `A página inicial respondeu com erro ${r.status}`, 10);
  if (!r.https) p('sem-https', 'Site sem HTTPS (navegadores marcam como "não seguro")', 6);
  if (!r.mobile) p('nao-responsivo', 'Sem meta viewport: provavelmente não se adapta ao celular', 6);
  if (r.ms > 5000) p('lento', `Página demorou ${(r.ms / 1000).toFixed(1)} s para carregar o HTML`, 4);
  if (r.ano_copyright && r.ano_copyright <= ANO - 3) p('desatualizado', `Rodapé com ano ${r.ano_copyright}: sinal de site sem manutenção`, 4);
  if (!r.whatsapp && !r.formulario) p('sem-captura', 'Sem botão de WhatsApp nem formulário de contato na página inicial', 5);
  if (!r.descricao) p('sem-seo-basico', 'Sem meta description (aparece mal no Google)', 2);
  if (!r.titulo) p('sem-titulo', 'Página sem título', 2);
  if (r.bytes < 1500 && r.status < 400) p('pagina-vazia', 'Página inicial quase vazia (domínio estacionado ou em construção)', 8);
  if (/(em constru[cç][aã]o|under construction|coming soon|dom[ií]nio (est[aá] )?(à|a) venda|this domain is for sale)/i.test(h)) p('em-construcao', 'Site "em construção" ou domínio à venda', 8);
  return finalizar(r);
}

function finalizar(r) {
  const perda = r.problemas.reduce((s, x) => s + x.peso * 3, 0);
  r.nota = Math.max(0, 100 - perda);
  return r;
}
