import { test } from 'node:test';
import assert from 'node:assert/strict';
import { classificar } from '../src/scripts/documentos.ts';
import { triar } from '../src/scripts/triagem.ts';
import { responder } from '../src/scripts/atendimento.ts';
import { validar } from '../src/scripts/contato.ts';

test('classificação de documentos por nome de arquivo', () => {
  const casos: [string, string | null][] = [
    ['extrato_bb_novembro.pdf', 'extrato'],
    ['extrato_caixa.ofx', 'extrato'],
    ['folha_ponto_nov.pdf', 'ponto'],
    ['controle_jornada_motoristas.pdf', 'ponto'],
    ['fatura cartão corporativo.pdf', 'cartao'],
    ['nfse_novembro.pdf', 'nfse'],
    ['NF-e entrada diesel.xml', 'nfe_entrada'],
    ['DANFE fornecedores.pdf', 'nfe_entrada'],
    ['notas_compras_nov.zip', 'nfe_entrada'],
    ['comissao_vendas.pdf', null], // "iss" dentro de palavra não pode virar NFS-e
    ['boleto_aluguel_dez.pdf', null],
  ];
  for (const [nome, esperado] of casos) assert.equal(classificar(nome).tipo, esperado, nome);
});

test('triagem por setor e urgência', () => {
  const r1 = triar('Recebi uma notificação da SEFAZ sobre ICMS. Urgente!');
  assert.equal(r1.setor, 'Fiscal');
  assert.equal(r1.urgencia, 'alta');
  assert.equal(r1.assunto, 'Notificação fiscal');
  assert.equal(triar('Vou admitir uma recepcionista dia 15/12. Quais documentos?').setor, 'Departamento Pessoal');
  assert.equal(triar('Quero incluir minha sócia no contrato social').setor, 'Societário');
  assert.equal(triar('O banco pediu o balanço e o DRE').setor, 'Contábil');
  assert.equal(triar('O boleto do escritório veio com reajuste?').setor, 'Financeiro');
  const lead = triar('Gostaria de um orçamento de contabilidade. Somos 12 funcionários.');
  assert.equal(lead.setor, 'Comercial');
  assert.equal(lead.urgencia, 'média');
  assert.equal(triar('Obrigada pelo envio da guia!').setor, 'Atendimento');
  assert.match(triar('Férias de 05/01 a 19/01, valor R$ 1.200,00').resumo, /data 05\/01.*valor R\$ 1\.200,00|valor R\$ 1\.200,00.*data 05\/01/);
});

test('atendente responde só o que está na base e encaminha o resto', () => {
  const c = { id: 'a', contato: 'Marcos', empresa: 'Padaria', regime: 'Simples Nacional', analista: 'Ana (Fiscal)', valorGuia: 'R$ 1,00', recebidos: [], faltando: ['Folha de ponto'] } as const;
  const hoje = new Date(2026, 11, 6); // domingo, 06/12/2026
  const guia = responder('me manda a guia do imposto', c as never, 'Escritório', false, hoje);
  assert.equal(guia.intencao, 'Segunda via de guia');
  assert.match(guia.texto, /21\/12\/2026/); // dia 20 cai num domingo → próximo dia útil
  assert.equal(responder('Preciso da 2ª via do boleto de honorários', c as never, 'E', false, hoje).intencao, 'Boleto de honorários');
  assert.equal(responder('declaração de imposto de renda pessoa física', c as never, 'E', false, hoje).intencao, 'Imposto de Renda PF');
  assert.equal(responder('bom dia', c as never, 'E', false, hoje).intencao, 'Saudação');
  const tec = responder('Vale a pena mudar de regime com a reforma?', c as never, 'E', false, hoje);
  assert.ok(tec.encaminhar, 'pergunta técnica deve ir para humano');
  const fora = responder('qual a cor do céu em marte', c as never, 'E', false, hoje);
  assert.ok(fora.encaminhar, 'fora da base deve ir para humano');
  assert.ok(fora.confianca < 0.5);
});

test('validação do formulário de contato', () => {
  const ok = { nome: 'Ana', escritorio: 'Contábil X', email: 'ana@x.com.br', telefone: '(11) 91234-5678', clientes: '', assunto: 'conversa', mensagem: '', consent: true, website: '' };
  assert.deepEqual(validar(ok), {});
  const ruim = validar({ ...ok, email: 'ana@', telefone: '123', consent: false });
  assert.deepEqual(Object.keys(ruim).sort(), ['consent', 'email', 'telefone']);
});
