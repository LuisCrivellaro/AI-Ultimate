/**
 * Identificação de documentos para a demo de Coleta.
 * Na demo: regras por nome de arquivo + leitura real de XML de NF-e/CT-e no navegador.
 * Na implantação: um modelo de IA lê o conteúdo (PDF, imagem, XML) e devolve o mesmo formato.
 */

export type DocTipo = 'extrato' | 'nfe_entrada' | 'ponto' | 'cartao' | 'nfse' | 'cte';

export const DOC_LABEL: Record<DocTipo, string> = {
  extrato: 'Extrato bancário',
  nfe_entrada: 'XML das NF-e de entrada',
  ponto: 'Folha de ponto',
  cartao: 'Fatura do cartão',
  nfse: 'Notas de serviço emitidas',
  cte: 'CT-e do mês',
};

export interface NotaLida {
  modelo: 'NF-e' | 'CT-e';
  emitente: string;
  cnpj: string;
  numero: string;
  emissao: string;
  valor: string;
  chave: string;
}

export interface Classificacao {
  tipo: DocTipo | null;
  confianca: number; // 0..1
  motivo: string;
  nota?: NotaLida;
}

const RULES: { tipo: DocTipo; re: RegExp; conf: number; motivo: string }[] = [
  { tipo: 'extrato', re: /(extrato|\.ofx$|conta[-_ ]?corrente|movimenta)/, conf: 0.96, motivo: 'padrão de extrato bancário' },
  { tipo: 'cartao', re: /(fatura|cartao|card)/, conf: 0.93, motivo: 'padrão de fatura de cartão' },
  { tipo: 'ponto', re: /(ponto|folha|jornada|frequencia)/, conf: 0.92, motivo: 'padrão de controle de jornada' },
  { tipo: 'cte', re: /(cte|ct-e|conhecimento)/, conf: 0.9, motivo: 'padrão de CT-e' },
  { tipo: 'nfse', re: /(nfs-?e|nota[s]?[-_ ]?servico|servicos?[-_ ]prestados|(^|[^a-z])iss([^a-z]|$))/, conf: 0.9, motivo: 'padrão de nota de serviço' },
  { tipo: 'nfe_entrada', re: /(nf-?e|xml|nota[s]?|danfe|compras|entrada)/, conf: 0.88, motivo: 'padrão de nota fiscal de produto' },
];

const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');

const brl = (v: string) => {
  const n = Number(v);
  return Number.isFinite(n) ? n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) : v;
};

const fmtCnpj = (c: string) =>
  c.length === 14 ? c.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, '$1.$2.$3/$4-$5') : c;

/** Lê um XML de NF-e (modelo 55/65) ou CT-e e extrai os campos principais. */
export function lerXmlFiscal(xml: string): NotaLida | null {
  let doc: Document;
  try {
    doc = new DOMParser().parseFromString(xml, 'application/xml');
  } catch {
    return null;
  }
  if (doc.getElementsByTagName('parsererror').length) return null;
  const get = (tag: string, scope: Document | Element = doc) => scope.getElementsByTagName(tag)[0]?.textContent?.trim() ?? '';
  const inf = doc.getElementsByTagName('infNFe')[0] ?? doc.getElementsByTagName('infCte')[0];
  if (!inf) return null;
  const modelo = inf.tagName === 'infCte' ? 'CT-e' : 'NF-e';
  const emit = doc.getElementsByTagName('emit')[0];
  const data = get('dhEmi') || get('dEmi');
  const valor = modelo === 'NF-e' ? get('vNF') : get('vTPrest');
  return {
    modelo,
    emitente: emit ? get('xNome', emit) : '—',
    cnpj: fmtCnpj(emit ? get('CNPJ', emit) || get('CPF', emit) : ''),
    numero: modelo === 'NF-e' ? get('nNF') : get('nCT'),
    emissao: data ? new Date(data).toLocaleDateString('pt-BR') : '—',
    valor: valor ? brl(valor) : '—',
    chave: (inf.getAttribute('Id') ?? '').replace(/^(NFe|CTe)/, ''),
  };
}

export function classificar(nomeArquivo: string, conteudo?: string): Classificacao {
  if (conteudo && /<(infNFe|nfeProc|infCte|cteProc)/.test(conteudo)) {
    const nota = lerXmlFiscal(conteudo);
    if (nota) {
      return {
        tipo: nota.modelo === 'CT-e' ? 'cte' : 'nfe_entrada',
        confianca: 0.99,
        motivo: `XML de ${nota.modelo} lido e validado`,
        nota,
      };
    }
  }
  const n = norm(nomeArquivo);
  for (const r of RULES) {
    if (r.re.test(n)) return { tipo: r.tipo, confianca: r.conf, motivo: r.motivo };
  }
  return { tipo: null, confianca: 0.3, motivo: 'tipo não reconhecido: enviado para revisão humana' };
}

/** XML de exemplo (fictício) para quem não tem uma NF-e à mão. */
export const XML_EXEMPLO = `<?xml version="1.0" encoding="UTF-8"?>
<nfeProc versao="4.00" xmlns="http://www.portalfiscal.inf.br/nfe">
  <NFe><infNFe Id="NFe35261100000000000191550010000123451000012345" versao="4.00">
    <ide><cUF>35</cUF><nNF>12345</nNF><dhEmi>2026-11-18T10:24:00-03:00</dhEmi><mod>55</mod></ide>
    <emit><CNPJ>00000000000191</CNPJ><xNome>DISTRIBUIDORA EXEMPLO DE TRIGO LTDA (FICTÍCIA)</xNome></emit>
    <dest><CNPJ>00000000000272</CNPJ><xNome>PADARIA GRAO FINO LTDA (FICTÍCIA)</xNome></dest>
    <total><ICMSTot><vNF>4870.35</vNF></ICMSTot></total>
  </infNFe></NFe>
</nfeProc>`;
