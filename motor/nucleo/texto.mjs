// Texto: limpeza, normalização e detecção de sinais de dor (Pain Finder determinístico).
// A força da dor é uma heurística por padrões de frase. Serve para ordenar e filtrar,
// não é prova de demanda: a prova são os links que acompanham cada sinal.

export function semAcento(s) {
  return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '');
}
export function slug(s, max = 60) {
  return semAcento(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, max) || 'item';
}
export function limparHTML(s) {
  return String(s || '')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<(br|p|div|li)[^>]*>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&gt;/g, '>').replace(/&lt;/g, '<')
    .replace(/&#x2F;/g, '/').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&')
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/[ \t]+/g, ' ').replace(/\n\s*\n+/g, '\n').trim();
}
export function cortar(s, n = 400) {
  const t = String(s || '').replace(/\s+/g, ' ').trim();
  return t.length > n ? `${t.slice(0, n - 1)}…` : t;
}

// [rótulo, regex, peso]
export const PADROES_DOR = [
  ['pagaria', /\b(i|we)('d| would| will)( happily| gladly)? pay\b/i, 4],
  ['pagaria', /\b(pagaria|eu pago|pago (bem )?(por|pra|para))\b/i, 4],
  ['procura ferramenta', /\bis there (a|an|any) (good |simple |cheap )?(tool|app|software|service|saas|platform|way to)\b/i, 3],
  ['procura ferramenta', /\b(looking|searching) for (a|an) (tool|app|software|service|solution|platform)\b/i, 3],
  ['procura ferramenta', /\b(alguem|alguém) (conhece|indica|recomenda|sabe de)\b.{0,50}\b(app|aplicativo|ferramenta|sistema|software|programa|site|plataforma)\b/i, 3],
  ['procura ferramenta', /\b(existe|tem|conhecem?)\b.{0,30}\b(app|aplicativo|ferramenta|sistema|software|programa|plataforma)\b.{0,40}\?/i, 3],
  ['procura ferramenta', /\b(procuro|procurando|preciso de) (um|uma) (app|aplicativo|ferramenta|sistema|software|programa|plataforma)\b/i, 3],
  ['queria que existisse', /\b(i )?wish (there (was|were)|someone (would )?(build|built|make|made))\b/i, 3],
  ['caro demais', /\b(too expensive|overpriced|costs? (way )?too much|pricing is (insane|crazy|ridiculous))\b/i, 3],
  ['caro demais', /\b(muito caro|caro demais|preço abusivo|preco abusivo|mensalidade (alta|cara))\b/i, 3],
  ['trabalho manual', /\b(manually|by hand|copy[- ]?past(e|ing)|data entry)\b/i, 2],
  ['trabalho manual', /\b(manualmente|na mão|na mao|copiar e colar|digitar tudo|redigitar)\b/i, 2],
  ['planilha', /\b(spreadsheets?|excel sheets?|planilhas?)\b/i, 1],
  ['tarefa chata', /\b(so|super|really|incredibly|extremely) (tedious|annoying|frustrating|painful|time[- ]consuming)\b/i, 2],
  ['perde tempo', /\b(waste|wasting|wasted|spend|spending) (so much |hours of |a lot of )?(time|hours)\b/i, 2],
  ['perde tempo', /\bhours (a|per|every) (week|day|month)\b/i, 2],
  ['perde tempo', /\b(perco|perdemos|perdi|perda de|gasto|gastamos) (muito )?(horas|tempo|dinheiro|clientes)\b/i, 2],
  ['procura alternativa', /\b(alternative to|switching (away )?from|moving away from|replacement for)\b/i, 2],
  ['procura alternativa', /\b(alternativa (ao|a|para)|trocar de (sistema|app|ferramenta))\b/i, 2],
  ['não funciona', /\b(não funciona|nao funciona|travando|trava muito|bugado|cheio de bugs?|não consigo|nao consigo|lento demais)\b/i, 2],
  ['não funciona', /\b(doesn'?t work|keeps crashing|buggy|broken|unusable)\b/i, 2],
  ['atendimento ruim', /\b(atendimento|suporte) (péssimo|pessimo|ruim|horrível|horrivel|demorado|inexistente)\b/i, 2],
  ['atendimento ruim', /\b(no|terrible|awful|zero) (customer )?support\b/i, 2],
  ['reclamação forte', /\b(hate|terrible|awful|worst|nightmare|péssimo|pessimo|horrível|horrivel|decepcionante)\b/i, 1],
];

/** Detecta padrões de dor. Retorna { forca 0–10, termos[] }. */
export function detectarDor(texto, { bonus = 0 } = {}) {
  const t = String(texto || '');
  const termos = new Set();
  let soma = 0;
  for (const [rotulo, re, peso] of PADROES_DOR) {
    if (re.test(t) && !termos.has(rotulo)) { termos.add(rotulo); soma += peso; }
  }
  return { forca: Math.max(0, Math.min(10, soma + bonus)), termos: [...termos] };
}

const STOP = new Set(semAcento(`a o as os um uma uns umas de do da dos das em no na nos nas por para pra com sem que se e ou mas como mais menos muito muita muitos ja ja não nao sim eu voce você ele ela nos eles elas isso isto esse essa este esta aquele aquela meu minha seu sua nosso nossa ter tem tinha ser foi era sao são esta está estou fazer faz feito pode posso quando onde porque qual quais quem tudo todo toda todos todas ate até sobre entre depois antes ainda so só tambem também aqui ali la lá agora bem bom boa vai vou ao aos à às pelo pela pelos pelas num numa app aplicativo
the a an of to in on for with without and or but is are was were be been being i we you they he she it my our your their this that these those there here what which who how why when where can could would should will just like get got have has had do does did not no yes so very really more most any some all about from into out up down over than then them me us also only even still use using used one two its it's i'm don't can't im dont cant way thing things lot really much make made want need know think going go`).split(/\s+/));

export function palavras(texto) {
  return semAcento(texto).toLowerCase().replace(/[^a-z0-9\s-]/g, ' ').split(/\s+/)
    .filter((w) => w.length > 2 && !STOP.has(w) && !/^\d+$/.test(w));
}

/** Temas recorrentes: bigramas que aparecem em sinais diferentes. */
export function temasRecorrentes(sinais, { minimo = 3, max = 20 } = {}) {
  const mapa = new Map();
  for (const s of sinais) {
    // Em avaliações, o título começa com o nome do app: só o texto da avaliação conta.
    const titulo = s.tipo === 'avaliacao-ruim' ? String(s.titulo || '').split(': ').slice(1).join(': ') : s.titulo;
    const ws = palavras(`${titulo || ''} ${s.trecho || ''}`);
    const vistos = new Set();
    for (let i = 0; i < ws.length - 1; i++) {
      const bg = `${ws[i]} ${ws[i + 1]}`;
      if (ws[i] === ws[i + 1] || vistos.has(bg)) continue;
      vistos.add(bg);
      if (!mapa.has(bg)) mapa.set(bg, new Set());
      mapa.get(bg).add(s.id);
    }
  }
  return [...mapa.entries()]
    .filter(([, ids]) => ids.size >= minimo)
    .map(([tema, ids]) => ({ tema, sinais: [...ids], total: ids.size }))
    .sort((a, b) => b.total - a.total)
    .slice(0, max);
}
