// Negócios locais: OpenStreetMap (Nominatim + Overpass) e dados públicos de CNPJ (BrasilAPI).
// OSM é colaborativo: a ausência de site ou telefone no mapa NÃO prova que a empresa não tem.
// Por isso, "sem site no OSM" entra como HIPÓTESE a confirmar.
import { buscar } from '../nucleo/http.mjs';

// Segmento → filtros OSM. Fonte das tags: wiki.openstreetmap.org/wiki/Map_features
export const SEGMENTOS = {
  'Dentistas': ['amenity=dentist'],
  'Clínicas médicas': ['amenity=clinic', 'amenity=doctors'],
  'Fisioterapia': ['healthcare=physiotherapist'],
  'Psicólogos': ['healthcare=psychotherapist', 'healthcare=psychologist'],
  'Veterinários': ['amenity=veterinary'],
  'Pet shops': ['shop=pet'],
  'Salões de beleza': ['shop=hairdresser'],
  'Estética': ['shop=beauty'],
  'Academias': ['leisure=fitness_centre'],
  'Restaurantes': ['amenity=restaurant'],
  'Padarias': ['shop=bakery'],
  'Oficinas mecânicas': ['shop=car_repair'],
  'Imobiliárias': ['office=estate_agent'],
  'Advogados': ['office=lawyer'],
  'Contabilidade': ['office=accountant'],
  'Escolas de idiomas': ['amenity=language_school'],
  'Autoescolas': ['amenity=driving_school'],
  'Hotéis e pousadas': ['tourism=hotel', 'tourism=guest_house'],
  'Óticas': ['shop=optician'],
  'Lojas de móveis': ['shop=furniture'],
  'Floriculturas': ['shop=florist'],
  'Lavanderias': ['shop=laundry', 'shop=dry_cleaning'],
  'Eletricistas': ['craft=electrician'],
  'Encanadores': ['craft=plumber'],
  'Lojas de materiais de construção': ['shop=doityourself', 'shop=hardware'],
};

/** Cidade → área do OSM. */
export async function geocodificar(cidade) {
  const d = await buscar(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(cidade)}&format=json&limit=5&addressdetails=1&countrycodes=br`);
  const r = d.find((x) => x.osm_type === 'relation' && ['administrative', 'city', 'town', 'municipality'].includes(x.type || x.addresstype)) || d.find((x) => x.osm_type === 'relation');
  if (!r) throw new Error(`Não achei "${cidade}" no OpenStreetMap. Tente "Cidade, UF".`);
  return {
    nome: r.display_name, cidade: r.address?.city || r.address?.town || r.address?.municipality || r.name,
    uf: (r.address?.['ISO3166-2-lvl4'] || '').replace('BR-', ''), area: 3600000000 + Number(r.osm_id),
  };
}

const OVERPASS = ['https://overpass-api.de/api/interpreter'];

/** Empresas de um segmento numa cidade. */
export async function negocios({ cidade, segmento, limite = 60 }) {
  const filtros = SEGMENTOS[segmento];
  if (!filtros) throw new Error(`Segmento desconhecido: ${segmento}`);
  const lugar = await geocodificar(cidade);
  const partes = filtros.map((f) => { const [k, v] = f.split('='); return `nwr["${k}"="${v}"]["name"](area.a);`; }).join('');
  const q = `[out:json][timeout:90];area(id:${lugar.area})->.a;(${partes});out tags center ${Math.max(10, limite * 2)};`;
  let d; let erro;
  for (const u of OVERPASS) {
    try { d = await buscar(u, { metodo: 'POST', corpo: `data=${encodeURIComponent(q)}`, cabecalhos: { 'Content-Type': 'application/x-www-form-urlencoded' }, timeout: 120000, tentativas: 4 }); break; } catch (e) { erro = e; }
  }
  if (!d) throw erro;
  // Primeiro quem tem site (dá para auditar), depois quem tem algum contato público.
  const peso = (t) => ((t.website || t['contact:website'] || t.url) ? 2 : 0) + ((t.phone || t['contact:phone'] || t.email || t['contact:email'] || t['contact:instagram']) ? 1 : 0);
  const els = (d.elements || []).filter((e) => e.tags?.name).sort((a, b) => peso(b.tags) - peso(a.tags));
  return { lugar, total: els.length, empresas: els.slice(0, limite).map((e) => paraEmpresa(e, lugar, segmento)) };
}

function paraEmpresa(e, lugar, segmento) {
  const t = e.tags;
  const site = t.website || t['contact:website'] || t.url || '';
  const contatos = [];
  const add = (tipo, valor) => { if (valor) contatos.push({ tipo, valor: String(valor).split(';')[0].trim(), fonte: `https://www.openstreetmap.org/${e.type}/${e.id}` }); };
  add('telefone comercial', t.phone || t['contact:phone']);
  add('WhatsApp', t['contact:whatsapp']);
  add('e-mail comercial', t.email || t['contact:email']);
  const redes = [];
  const rede = (nome, v) => { if (v) redes.push({ rede: nome, url: /^https?:/.test(v) ? v : `https://www.${nome}.com/${String(v).replace(/^@/, '')}` }); };
  rede('instagram', t['contact:instagram']);
  rede('facebook', t['contact:facebook']);
  const endereco = [t['addr:street'], t['addr:housenumber'], t['addr:suburb']].filter(Boolean).join(', ');
  return {
    osm: `${e.type}/${e.id}`, empresa: t.name, segmento, site: site && !/^https?:/i.test(site) ? `http://${site}` : site,
    localizacao: { cidade: t['addr:city'] || lugar.cidade, uf: lugar.uf, endereco },
    contatos, redes, horario: t.opening_hours || '', fonte: `https://www.openstreetmap.org/${e.type}/${e.id}`,
  };
}

/** Dados públicos de uma empresa pelo CNPJ (BrasilAPI, que espelha a Receita Federal). Sem dados de sócios. */
export async function cnpj(numero) {
  const n = String(numero).replace(/\D/g, '');
  if (n.length !== 14) throw new Error('CNPJ precisa ter 14 dígitos.');
  const d = await buscar(`https://brasilapi.com.br/api/cnpj/v1/${n}`);
  return {
    cnpj: n, razao_social: d.razao_social, nome_fantasia: d.nome_fantasia, situacao: d.descricao_situacao_cadastral,
    abertura: d.data_inicio_atividade, cnae: `${d.cnae_fiscal} · ${d.cnae_fiscal_descricao}`, porte: d.porte || d.descricao_porte,
    capital_social: d.capital_social, municipio: d.municipio, uf: d.uf, fonte: `https://brasilapi.com.br/api/cnpj/v1/${n}`,
  };
}
