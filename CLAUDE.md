# Instruções para agentes · AI-Ultimate

**O AI-Ultimate é o sistema pessoal de inteligência comercial do Luis:** descoberta de oportunidades de mercado, geração e validação de negócios, pesquisa de mercado e prospecção de clientes. A filosofia central: **descobrir o que o Luis ainda não sabe**, em vez de só organizar o que ele já sabe. É de uso pessoal (não é um produto para vender), mas o objetivo dele é gerar dinheiro: sugerir negócios, preços, clientes e abordagens comerciais **faz parte do trabalho** (decisão L-005).

Comece por [`CHECKPOINT.md`](CHECKPOINT.md) e [`DECISOES.md`](DECISOES.md). Agentes de pesquisa e venda: siga [`docs/AGENTES.md`](docs/AGENTES.md).

## Estrutura

- `motor/`: Node sem dependências. `servidor.mjs` (interface + API em 127.0.0.1:8792), `cli.mjs` (linha de comando usada pelos agentes e pela rotina), `nucleo/` (armazém, HTTP, pontuação, esquemas, configuração, ponte com o AI Brain), `fontes/` (APIs públicas), `modulos/` (radar, prospecção, auditoria de site, validação, concorrentes, tendências, rotina), `testes/`.
- `app/`: painel em HTML, CSS e JS puros. Precisa do servidor.
- `.claude/agents/`: os 10 agentes especializados. `.claude/commands/`: os fluxos (`/descobrir`, `/prospectar`...).
- `docs/`: arquitetura, fontes, fluxos e protocolo dos agentes.
- `dados/inteligencia/`: armazém JSON. **Fora do git.**
- `projetos/<nome>/`: projetos em execução (`python scripts/novo-projeto.py "Nome"`). `projetos/sinete/` está **arquivado**: serve de referência de método de prospecção; não publicar nem reativar sem decisão do Luis.

## Peça autorização ao Luis antes de

- gastar dinheiro, contratar serviços ou criar contas (inclusive chaves de API gratuitas que exigem cadastro);
- publicar qualquer coisa na internet;
- **enviar mensagens, e-mails, formulários ou DMs** (o sistema só gera rascunhos);
- fazer commit ou push;
- apagar ou sobrescrever arquivos, projetos ou dados de `dados/`.

## Regras

- **O repositório é público.** Dados coletados, leads e configuração só em `dados/` (ignorada pelo git). Confira `git status` antes de commitar. Não copie notas do cofre AI Brain para cá.
- **Não invente fatos:** pesquisas, clientes, receitas, preços, tamanhos de mercado, evidências. Separe **FATO** (com link e data), **ESTIMATIVA** (com a conta) e **HIPÓTESE**. Nota alta exige evidência: o motor corta a nota de demanda sem prova.
- **Fontes:** só APIs oficiais, feeds públicos e páginas abertas. Respeite termos de uso, limites e robots.txt. Não contorne login, Cloudflare ou CAPTCHA. Não simule integração que não funciona: se uma fonte falhar, registre o erro.
- **Leads:** só dados públicos da empresa e canais comerciais publicados por ela. Nada de CPF, telefone ou e-mail pessoal. Pedido de exclusão: botão "Excluir (LGPD)".
- **Segredos:** nunca no código. Use `.env` (ignorado) e `.example`.
- Priorize o que o Luis executa sozinho ou com equipe pequena, com IA, baixo investimento e receita rápida, sem perder oportunidades maiores.
- Escreva em português do Brasil, direto e simples.

## Comandos

- Servidor e painel: `node motor/servidor.mjs` → `http://127.0.0.1:8792/` (ou `npm start`).
- Linha de comando: `node motor/cli.mjs ajuda`.
- Testes: `npm test` (sem internet).
- Rotina (Agendador do Windows): `node motor/cli.mjs rotina`.
- Novo projeto: `python scripts/novo-projeto.py "Nome do projeto"`.
- Projeto arquivado Sinete (só referência): `cd projetos/sinete/website && npm test && npx astro build`.
