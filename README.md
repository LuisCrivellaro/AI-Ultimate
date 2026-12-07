# AI-Ultimate · Laboratório pessoal

> **Uso pessoal. Não é um produto e não é para vender.** Este repositório é o sistema do Luis para ter ideias novas, transformar as boas em projetos e guardar todos os projetos numa biblioteca.

## O que tem aqui

| Pasta | Para quê |
|---|---|
| [`app/`](app/) | O **Laboratório**: caixa de ideias, faíscas (perguntas para achar ideias), "virar projeto" e biblioteca de projetos. Abre direto no navegador |
| [`projetos/`](projetos/) | Uma pasta por projeto. `_modelo/` é o modelo usado para criar projetos novos |
| [`scripts/`](scripts/) | `novo-projeto.py`: cria a pasta de um projeto a partir do modelo |
| `projetos/sinete/` | Projeto **arquivado**: o estudo de uma agência de automação. Fica só como referência; não é para vender |

## Como usar

1. Abra `app/index.html` no navegador (dois cliques no arquivo). Funciona sem internet e sem servidor.
2. **Início:** anote uma ideia em uma linha e aperte Enter.
3. **Faíscas:** responda perguntas que puxam ideias, ou copie um prompt pronto para fazer um brainstorm no Claude.
4. **Ideias:** dê nota de interesse e esforço; as mais promissoras sobem.
5. **Virar projeto:** abre o projeto com um checklist de início e o comando para criar a pasta:

```bash
python3 scripts/novo-projeto.py "Nome do projeto"
```

6. **Projetos:** a biblioteca, com status (planejando, ativo, pausado, concluído, arquivado), próximo passo e notas.

## Onde ficam os dados

- Ideias e projetos do Laboratório ficam no navegador (`localStorage`), só neste computador. Outro navegador começa vazio.
- Faça **Backup** (aba Backup) de vez em quando e guarde o JSON em `app/dados/`.
- **O repositório no GitHub é público.** Qualquer pasta chamada `dados/` fica fora do git. Não coloque ideias pessoais em arquivos versionados se não quiser que fiquem públicas (ou torne o repositório privado).

## Regras

Ver [`CLAUDE.md`](CLAUDE.md). Resumo: uso pessoal; nada é publicado, pago, enviado, commitado ou apagado sem autorização do Luis; segredos nunca no código.
