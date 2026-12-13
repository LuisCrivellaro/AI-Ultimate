// Acesso HTTP às fontes: User-Agent identificado, limite de ritmo por host,
// timeout, novas tentativas com espera crescente e checagem de robots.txt.
// Nada aqui contorna bloqueio (Cloudflare, login, CAPTCHA): se a fonte recusar, o erro sobe.

export const UA = 'AI-Ultimate/1.0 (uso pessoal; pesquisa de mercado; github.com/LuisCrivellaro/AI-Ultimate)';

// Intervalo mínimo entre requisições ao mesmo host (ms), conforme a política de cada fonte.
const INTERVALO = {
  'news.google.com': 1500,
  'nominatim.openstreetmap.org': 1100, // política: no máximo 1 req/s
  'overpass-api.de': 3000,
  'api.github.com': 7000, // busca sem token: 10 req/min
  'itunes.apple.com': 1200,
  'api.stackexchange.com': 400,
  'hn.algolia.com': 300,
  'wikimedia.org': 200,
  'pt.wikipedia.org': 200,
  'en.wikipedia.org': 200,
};
const PADRAO = 1000;
const proximoHorario = new Map();

export class ErroFonte extends Error {
  constructor(msg, { status = 0, url = '' } = {}) { super(msg); this.status = status; this.url = url; }
}

const dormir = (ms) => new Promise((r) => setTimeout(r, ms));

async function esperarVez(host) {
  const agora = Date.now();
  const livre = proximoHorario.get(host) || 0;
  const minimo = INTERVALO[host] ?? PADRAO;
  const inicio = Math.max(agora, livre);
  proximoHorario.set(host, inicio + minimo);
  if (inicio > agora) await dormir(inicio - agora);
}

/**
 * Busca uma URL.
 * @param {string} url
 * @param {{tipo?: 'json'|'texto', metodo?: string, corpo?: string, cabecalhos?: object, timeout?: number, tentativas?: number, cru?: boolean}} op
 */
export async function buscar(url, op = {}) {
  const { tipo = 'json', metodo = 'GET', corpo, cabecalhos = {}, timeout = 30000, tentativas = 3, cru = false } = op;
  const host = new URL(url).host;
  let ultimoErro;
  for (let k = 0; k < tentativas; k++) {
    await esperarVez(host);
    try {
      const r = await fetch(url, {
        method: metodo,
        body: corpo,
        headers: { 'User-Agent': UA, Accept: tipo === 'json' ? 'application/json' : '*/*', ...cabecalhos },
        signal: AbortSignal.timeout(timeout),
        redirect: 'follow',
      });
      if (cru) return r;
      if ([429, 500, 502, 503, 504].includes(r.status)) {
        ultimoErro = new ErroFonte(`${host} respondeu ${r.status} (ocupado ou limite de uso)`, { status: r.status, url });
        await dormir(2000 * 2 ** k);
        continue;
      }
      if (!r.ok) throw new ErroFonte(`${host} respondeu ${r.status}`, { status: r.status, url });
      const texto = await r.text();
      if (tipo === 'texto') return texto;
      try { return JSON.parse(texto); } catch { throw new ErroFonte(`${host} não devolveu JSON válido`, { status: r.status, url }); }
    } catch (e) {
      if (e instanceof ErroFonte && e.status && ![429, 500, 502, 503, 504].includes(e.status)) throw e;
      ultimoErro = e instanceof ErroFonte ? e : new ErroFonte(`${host}: ${e.cause?.code || e.message}`, { url });
      if (k < tentativas - 1) await dormir(1500 * 2 ** k);
    }
  }
  throw ultimoErro;
}

const robotsCache = new Map();
/** true se o robots.txt do site não proíbe o caminho para qualquer agente (User-agent: *). */
export async function robotsPermite(url) {
  const u = new URL(url);
  const base = `${u.protocol}//${u.host}`;
  if (!robotsCache.has(base)) {
    let regras = [];
    try {
      const r = await fetch(`${base}/robots.txt`, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(8000) });
      if (r.ok) regras = lerRobots(await r.text());
    } catch { /* sem robots.txt acessível: tudo permitido */ }
    robotsCache.set(base, regras);
  }
  const caminho = u.pathname || '/';
  return !robotsCache.get(base).some((d) => d && caminho.startsWith(d));
}

export function lerRobots(txt) {
  const proibidos = [];
  let valeParaTodos = false;
  let emGrupo = false;
  for (const linha of String(txt).split(/\r?\n/)) {
    const l = linha.replace(/#.*/, '').trim();
    if (!l) continue;
    const [chave, ...resto] = l.split(':');
    const valor = resto.join(':').trim();
    const c = chave.trim().toLowerCase();
    if (c === 'user-agent') {
      if (!emGrupo) valeParaTodos = false;
      emGrupo = true;
      if (valor === '*') valeParaTodos = true;
    } else {
      emGrupo = false;
      if (c === 'disallow' && valeParaTodos && valor) proibidos.push(valor);
    }
  }
  return proibidos;
}

export const desde = (dias) => Math.floor((Date.now() - dias * 86400000) / 1000);
export { dormir };
