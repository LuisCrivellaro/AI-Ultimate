# Instruções para agentes · Sinete (AI-Ultimate)

Agência de automação com IA para escritórios contábeis de médio porte. Dono: Luis. Comece por [`CHECKPOINT.md`](CHECKPOINT.md) (estado e próximo passo) e [`documentation/decisoes.md`](documentation/decisoes.md).

## Peça autorização ao Luis antes de

- gastar dinheiro, contratar serviços ou assinar planos;
- publicar o site ou registrar domínios;
- enviar qualquer mensagem ou e-mail real;
- representar a agência externamente ou usar contas pessoais;
- assumir compromissos comerciais;
- fazer commit ou push.

## Regras

- **Não invente nada:** estatísticas, preços de terceiros, clientes, depoimentos, cases, contatos, e-mails, telefones ou decisores. Separe sempre DADO, FONTE, ESTIMATIVA e HIPÓTESE.
- **Segredos:** nunca no código. Use `.env.example` e `.dev.vars.example`; os arquivos reais estão no `.gitignore`.
- **O repositório é público.** Dados pessoais (prospects, CRM) só em `prospecting/dados/` e `crm/dados/`, que estão no `.gitignore`. Confira `git status` antes de commitar.
- **Contatos:** só canais comerciais públicos, dados mínimos, nada de spam ou envio automatizado.
- **Projetos existentes:** não apague nem sobrescreva sem autorização.
- **WhatsApp:** só a Cloud API oficial da Meta, nunca bibliotecas não oficiais.
- **Demos:** simuladas, com dados fictícios rotulados; nunca sugerir integração real.
- Escreva em português do Brasil, no tom do [guia de marca](branding/guia-de-marca.md): direto, preciso, sem jargão de startup.

## Comandos

- Site: `cd website && npm run dev` · testes e build: `npm test && npx astro build` (esperado: 4 testes, 13 páginas).
- CRM: `python3 crm/gerar-seed.py`, depois abrir `crm/index.html`.
- Modelo financeiro: `python3 finance/modelo.py --csv`.
