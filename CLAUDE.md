# Instruções para agentes · AI-Ultimate (Laboratório pessoal)

**Uso pessoal do Luis. Não é um produto, não é uma agência e não é para vender.** O objetivo é ter ideias novas, começar projetos e manter uma biblioteca de projetos. Não sugira preços, clientes, prospecção, marketing ou planos de venda, a menos que o Luis peça.

Comece por [`CHECKPOINT.md`](CHECKPOINT.md) (estado e próximo passo) e [`DECISOES.md`](DECISOES.md).

## Estrutura

- `app/`: o Laboratório (HTML, CSS e JS puros, sem build; dados no `localStorage`). Faíscas editáveis em `app/faiscas.js`.
- `projetos/<nome>/`: um projeto por pasta. Novo projeto: `python3 scripts/novo-projeto.py "Nome"` (copia `projetos/_modelo/`).
- `projetos/sinete/`: projeto **arquivado** (estudo de agência). Não publicar, não usar para vender, não reativar sem decisão explícita do Luis.

## Peça autorização ao Luis antes de

- gastar dinheiro, contratar serviços ou criar contas;
- publicar qualquer coisa na internet;
- enviar mensagens ou e-mails;
- fazer commit ou push;
- apagar ou sobrescrever arquivos ou projetos.

## Regras

- **O repositório é público.** Dados pessoais só em pastas `dados/` (ignoradas pelo git). Confira `git status` antes de commitar.
- **Segredos:** nunca no código. Use arquivos `.example` e variáveis de ambiente.
- **Não invente fatos:** números, preços de terceiros, fontes. Separe DADO, ESTIMATIVA e HIPÓTESE quando importar.
- Escreva em português do Brasil, direto e simples.

## Comandos

- Laboratório: abrir `app/index.html` no navegador.
- Novo projeto: `python3 scripts/novo-projeto.py "Nome do projeto"`.
- Projeto arquivado Sinete (só referência): `cd projetos/sinete/website && npm test && npx astro build`.
