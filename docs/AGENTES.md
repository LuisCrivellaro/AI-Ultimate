# Protocolo comum dos agentes

Todo agente do AI-Ultimate (`.claude/agents/`) segue este protocolo. Os comandos (`.claude/commands/`) orquestram os agentes em sequência.

## 1. Memória compartilhada

A memória comum é o armazém em `dados/inteligencia/` (fora do git). Ninguém guarda conclusão só na conversa. Ler e gravar sempre pela linha de comando:

```bash
node motor/cli.mjs estado                         # números gerais
node motor/cli.mjs config                         # perfil do Luis, ofertas, nichos, cidades
node motor/cli.mjs listar oportunidades           # para não repetir ideia
node motor/cli.mjs listar sinais --ordem forca --min 4 --trecho --limite 40
node motor/cli.mjs temas                          # temas recorrentes nas dores
node motor/cli.mjs listar leads --q "dentista"    # para não repetir lead
node motor/cli.mjs mostrar oportunidades O-...    # item completo
```

**Memória de longo prazo (AI Brain, opcional):** `node motor/cli.mjs cerebro contexto` traz competências, objetivos, projetos e o que já foi registrado no cofre do Luis (fora deste repositório). Use para personalizar e para não repetir. Oportunidade validada ou lead quente vão para o cofre com `node motor/cli.mjs cerebro registrar <oportunidades|leads> <id>`. Nunca copie notas do cofre para dentro do repositório (ele é público).

**Antes de pesquisar:** confira o que já existe. Se uma oportunidade parecida já está gravada, atualize-a (mesmo `id`) em vez de criar outra. Se o radar não roda há mais de 24 horas (`estado` → `ultima_pesquisa`), rode `node motor/cli.mjs radar`.

## 2. Evidência

- Todo fato vem com **URL e data**. Sem link, não é evidência.
- Classifique cada afirmação: **FATO** (visto numa fonte, com link), **ESTIMATIVA** (cálculo seu, com a conta explicada) ou **HIPÓTESE** (suposição a testar).
- **Nunca invente** pesquisas, clientes, depoimentos, receitas, preços de concorrentes, tamanhos de mercado ou números. Se não achou, escreva "não encontrado" e baixe a confiança.
- Preço de concorrente só com link da página de preços. Tamanho de mercado só com link do relatório.
- Ao usar um sinal coletado, cite o `sinal_id` na evidência: ele fica ligado à oportunidade.

## 3. Pontuação 0–100

Critérios (máximo): demanda comprovada 20 · monetização 15 · velocidade para a primeira venda 15 · facilidade de desenvolvimento 10 · facilidade de aquisição 10 · baixo investimento 10 · diferenciação 10 · escalabilidade 5 · automação 5.

Cada critério precisa de `nota`, `justificativa` (mínimo uma frase) e `confianca` (baixa, média, alta). O motor aplica tetos sozinho:

| Evidências com link | Teto da demanda |
|---|---|
| 0 | 4 |
| 1 | 10 |
| 2–3, ou de uma fonte só | 15 |
| 4+ de 2+ fontes | 20 |

Nota sem justificativa conta 0. Classes: 75+ forte · 55–74 promissora · 35–54 fraca · abaixo de 35 descartar.

Leads usam outra régua (0–100): problema evidenciado 25 · encaixe com o que o Luis vende 20 · canal público 15 · capacidade de pagar 15 · urgência 15 · confiabilidade dos dados 10.

## 4. Gravar

```bash
node motor/cli.mjs modelo oportunidade > dados/inteligencia/entrada/AAAA-MM-DD-nome.json   # modelo dos 25 itens
# preencha o arquivo
node motor/cli.mjs salvar oportunidade dados/inteligencia/entrada/AAAA-MM-DD-nome.json
```

Leia a resposta: `avisos` (notas cortadas por falta de prova) e `pendencias` (itens vazios dos 25). Corrija e salve de novo com o mesmo `id`. O mesmo vale para `salvar lead`. Um arquivo pode ter uma lista de itens.

## 5. Limites

- Só fontes públicas e legítimas: API oficial, feed público, página aberta pela busca web. Sem login, sem contornar bloqueio (Cloudflare, CAPTCHA), sem raspagem em massa. Respeite os termos de cada plataforma. O catálogo está em `node motor/cli.mjs fontes`.
- Dados de empresa, não de pessoa: nome da empresa, site, canais comerciais publicados pela própria empresa. Sem CPF, telefone pessoal, e-mail pessoal ou dados de funcionários. Sócio só se a própria empresa o apresenta publicamente como contato.
- **Nunca envie** mensagem, e-mail, formulário ou DM. Abordagens são rascunhos para o Luis revisar e enviar.
- Nada de gastar dinheiro, criar conta, publicar ou fazer commit.

## 6. Pedidos da interface

A interface cria pedidos (`node motor/cli.mjs listar pedidos --status pendente`). Ao terminar um, rode `node motor/cli.mjs concluir <id> "resumo do que foi feito, com ids gravados"`.

## 7. Resposta ao Luis

Português do Brasil, direto. No fim: o que foi gravado (ids e notas), o que ficou como hipótese e o próximo passo que gera dinheiro mais rápido.
