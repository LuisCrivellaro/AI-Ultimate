# Prospecção · Sinete

> Como a lista de prospects é montada, priorizada e mantida.
> **Os dados ficam fora do git.** O repositório no GitHub é público, e a lista traz nomes de sócios e diretores. Por isso `prospecting/dados/` e `crm/dados/` estão no `.gitignore`. Este README é o único arquivo da pasta que vai para o repositório.

## Onde está cada coisa

| Arquivo | No git? | Conteúdo |
|---|---|---|
| `prospecting/README.md` | Sim | Este método |
| `prospecting/dados/prospects.csv` | **Não** | Lista de prospects (fonte da verdade da pesquisa) |
| `prospecting/dados/excluidos.md` | **Não** | Escritórios descartados e o motivo, para não pesquisar de novo |
| `crm/gerar-seed.py` | Sim | Converte o CSV em `crm/dados/seed.js` para o CRM |
| `crm/dados/seed.js` | **Não** | Dados de partida do CRM |

Antes de qualquer `git add`, rode `git status` e confira que nada de `dados/` aparece.

## 1. Colunas do CSV

`id,prioridade,empresa,segmento,cidade_uf,site,perfil_publico,possivel_decisor,canal_comercial_publico,problema_potencial,por_que_bom_prospect,abordagem_sugerida,fonte,data_pesquisa,status`

| Coluna | Regra |
|---|---|
| `id` | `P001`, `P002`... Nunca reaproveite um id: o CRM usa o id para mesclar dados. |
| `prioridade` | A, B ou C (critérios abaixo) |
| `perfil_publico` | Começa com **DADO (site)** ou **DADO (perfil Conta Azul)** e repete só o que a fonte diz, com aspas quando for citação literal |
| `possivel_decisor` | Só pessoa **nomeada pelo próprio escritório** em página pública, com o cargo que a fonte informa. Sem fonte, `a verificar` |
| `canal_comercial_publico` | Só canais divulgados para contato comercial: formulário, e-mail do site, WhatsApp comercial do site. **Não copiamos telefones para a planilha**: o número está no site e é usado de lá, na hora do contato |
| `problema_potencial` | Sempre **HIPÓTESE** derivada de um sinal público. Confirme na reunião |
| `fonte` | URL exata da página onde o dado foi lido |
| `data_pesquisa` | Data da leitura (AAAA-MM-DD). Dados públicos mudam; acima de 90 dias, revalide |
| `status` | Mesmo funil do CRM: `Encontrado`, `Abordado`, `Respondeu`, `Reunião marcada`, `Reunião feita`, `Proposta`, `Cliente`, `Perdido` |

Campo não confirmado = `a verificar`. Nunca preencher por dedução.

## 2. Método de pesquisa

1. **Partir do ICP** ([`strategy/oferta-comercial.md`](../strategy/oferta-comercial.md) §2): escritório contábil com 10 a 60 pessoas e 150 a 1.500 empresas clientes, que usa WhatsApp com os clientes.
2. **Encontrar candidatos** em fontes legítimas e públicas:
   - **Site do próprio escritório**: páginas "Quem somos", "Equipe", "Contato". É a fonte principal e a que vai na coluna `fonte`.
   - **Diretório de contadores da Conta Azul** (`contaazul.com/encontre-contador/`): perfis publicados pelos próprios escritórios, com cidade, ano de fundação e às vezes porte.
   - **LinkedIn da empresa** (página institucional): número aproximado de funcionários e nomes de sócios que se apresentam publicamente como tal.
   - **Google Maps**: confirma endereço e cidade, e mostra o site. Não copie telefones nem avaliações de pessoas.
   - **CRC do estado** (consulta cadastral): confirma que o escritório e o responsável técnico estão regulares.
3. **Ler o site com atenção aos sinais da oferta**: atendimento "via WhatsApp", promessa de prazo de resposta, e-mail ou portal de "envio de documentos", portal (Nibo, Onvio, Questor, Gestta), número de clientes e de colaboradores.
4. **Registrar** no CSV, com a URL da fonte e a data. Escritório fora do ICP vai para `excluidos.md` com o motivo.
5. **Gerar a seed do CRM** e importar (seção 5).

**Não fazemos:** comprar listas, raspar sites em massa, coletar CPF, telefone celular pessoal, e-mail pessoal ou dados de funcionários que não se apresentam publicamente como decisores.

## 3. Critérios de prioridade

| Prioridade | Critério | Ação |
|---|---|---|
| **A** | Porte **confirmado na fonte** dentro do ICP (150 a 1.500 clientes e/ou 10 a 60 pessoas) **e** pelo menos um canal comercial público **e** um sinal ligado à oferta (WhatsApp, envio de documentos, prazo de resposta) | Abordar primeiro, com mensagem personalizada e demo com o nome do escritório |
| **B** | Porte provável mas não confirmado, **ou** acima do ICP (mais de 60 pessoas ou mais de 1.000 clientes, ou seja, plano Profissional ou Sob medida) | Abordar depois dos A. Venda mais longa ou com mais decisores |
| **C** | Só um perfil de diretório (sem site ou canal próprio localizado), **ou** já tem portal próprio que cobre a dor, **ou** sinais de baixa manutenção do site | Enriquecer antes de abordar |

**Desempate (a aplicar quando a cidade do Luis for conhecida):** dentro da mesma letra, primeiro os escritórios da cidade ou região dele (reunião presencial), depois os da mesma UF, depois o resto.

## 4. Como enriquecer a lista

Para cada prospect `C` ou campo `a verificar`:

1. Procurar o site oficial (Google Maps ou busca pelo nome + cidade). Anotar a URL em `site`.
2. Ler "Quem somos" e "Equipe": porte, ano de fundação, nomes de sócios que o escritório publica.
3. Abrir o LinkedIn da empresa: faixa de funcionários.
4. Atualizar `perfil_publico`, `fonte` e `data_pesquisa`. Reclassificar a prioridade.
5. Regerar a seed e usar **Mesclar seed** no CRM (não apaga o que já foi registrado lá).

Meta de pesquisa: 40 escritórios no total, com pelo menos 20 prioridade A.

## 5. Do CSV para o CRM

```bash
python3 crm/gerar-seed.py
```

Lê `prospecting/dados/prospects.csv` e grava `crm/dados/seed.js`. Depois abra `crm/index.html` no navegador. Na primeira vez a seed é carregada sozinha; depois, use o botão **Mesclar seed** para trazer só os prospects novos.

A partir do primeiro contato, o **CRM é a fonte da verdade** do status. O CSV continua sendo a fonte da pesquisa.

## 6. Cuidados com a LGPD

- **Base legal:** legítimo interesse para contato comercial B2B, usando dados que o próprio escritório tornou públicos para esse fim (art. 7º, IX, e § 4º da LGPD). Isso exige dados mínimos e expectativa razoável da pessoa contatada. [HIPÓTESE jurídica: confirmar com o advogado que revisar o contrato.]
- **Minimização:** guardamos nome do escritório, cidade, canal comercial e, quando publicado pelo escritório, o nome e o cargo do decisor. Nada além disso.
- **Transparência:** na primeira mensagem, diga quem é e como achou o contato ("vi no site de vocês").
- **Oposição:** se alguém pedir para não ser contatado, pare na hora, marque **Não contatar** no CRM e não aborde de novo. Se pedir exclusão, apague o registro do CSV e do CRM.
- **Envio:** mensagens são enviadas uma a uma, pelo Luis, por canal comercial público. Nada de disparo em massa nem automação de envio (ver [`sales/08-mensagens.md`](../sales/08-mensagens.md)).
- **Armazenamento:** os dados ficam só no computador do Luis (`dados/` e `localStorage` do navegador). Exportações do CRM também devem ficar em `crm/dados/`.
- **Retenção:** prospects sem resposta depois do 2º follow-up ficam como **Perdido**. Revise e apague a cada 6 meses o que não teve interação.

## 7. Pendência: priorização local

A cidade do Luis **ainda não é conhecida**. A lista atual tem escritórios em SP, PR, SC, RS, PE e PB, priorizados só por porte e sinais públicos. Reuniões presenciais convertem melhor (premissa da estratégia de fechamento, não medida). Quando o Luis informar a cidade:

1. Buscar mais 10 a 20 escritórios da cidade e região no diretório Conta Azul, no Google Maps e no CRC.
2. Refazer o desempate da seção 3 e reordenar a lista.
3. Para escritórios distantes, propor reunião por vídeo.
