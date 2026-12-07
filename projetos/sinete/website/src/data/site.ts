/**
 * Configuração central do site. Canais de contato vêm de variáveis de ambiente
 * públicas (.env). Se uma variável estiver vazia, o canal simplesmente não aparece:
 * o site nunca exibe telefone, e-mail ou endereço inventado.
 */
const env = import.meta.env;

const clean = (v: unknown) => (typeof v === 'string' ? v.trim() : '');

export const site = {
  name: 'Sinete',
  tagline: 'A rotina do escritório, selada.',
  description:
    'Sinete implanta assistentes de IA no WhatsApp oficial de escritórios contábeis: cobrança e organização de documentos, atendimento de rotina e triagem por setor.',
  locale: 'pt-BR',
};

const whatsapp = clean(env.PUBLIC_WHATSAPP_NUMBER).replace(/\D/g, '');

export const contact = {
  email: clean(env.PUBLIC_CONTACT_EMAIL),
  whatsappUrl: whatsapp
    ? `https://wa.me/${whatsapp}?text=${encodeURIComponent('Olá! Vim pelo site da Sinete e quero conversar sobre o escritório.')}`
    : '',
  linkedin: clean(env.PUBLIC_LINKEDIN_URL),
  calendar: clean(env.PUBLIC_CALENDAR_URL),
};

export const nav = [
  { href: '/servicos/', label: 'Serviços' },
  { href: '/demonstracoes/', label: 'Demonstrações' },
  { href: '/diagnostico/', label: 'Piloto' },
  { href: '/sobre/', label: 'Sobre' },
];

export const demos = [
  {
    slug: 'coleta',
    numero: '01',
    titulo: 'Coleta de Documentos',
    resumo:
      'A régua de cobrança do mês roda sozinha: lembra cada cliente no tempo certo, recebe os arquivos pelo WhatsApp, identifica o que chegou e atualiza o checklist.',
    beneficio: 'Fechamento no prazo, sem ninguém da equipe correndo atrás de extrato.',
  },
  {
    slug: 'atendimento',
    numero: '02',
    titulo: 'Atendente de 1º nível',
    resumo:
      'Responde as perguntas de rotina com o conteúdo aprovado pelo escritório e, quando a pergunta sai do roteiro, entrega para a pessoa certa com um resumo.',
    beneficio: 'Menos interrupções. O cliente é respondido em segundos, inclusive fora do horário.',
  },
  {
    slug: 'triagem',
    numero: '03',
    titulo: 'Triagem e Resumo',
    resumo:
      'Cada mensagem que chega é classificada por setor, urgência e assunto, resumida em três linhas e colocada na fila de quem resolve.',
    beneficio: 'Nada se perde no celular de alguém. O sócio enxerga volume e gargalos.',
  },
] as const;
