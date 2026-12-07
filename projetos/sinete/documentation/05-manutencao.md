# 05 · Manutenção

## Atualizar o site

| Quero mudar... | Onde |
|---|---|
| Nome, slogan, descrição, menu, textos das demos na listagem | `website/src/data/site.ts` |
| Canais de contato | Variáveis `PUBLIC_*` (`website/.env` local; painel da Cloudflare em produção). **Nunca** escreva telefone ou e-mail direto no código |
| Uma página | `website/src/pages/<página>.astro` |
| Cabeçalho, rodapé, selo | `website/src/components/` |
| Cores, fontes, espaçamentos | `website/src/styles/global.css` (tokens em `:root`; manter igual ao [guia de marca](../branding/guia-de-marca.md)) |
| Preços | Primeiro `strategy/oferta-comercial.md` e `finance/modelo.py`; depois as páginas que citam valores (para achar todas: `grep -rln "4\.900\|1\.900" website/src sales`; hoje são `servicos.astro`, `diagnostico.astro`, `apresentacao/oferta.astro` e `apresentacao/institucional.astro`), os arquivos de `sales/` e a tabela `PLANOS` em `crm/index.html`. Registrar a mudança em `documentation/decisoes.md` |

Depois de qualquer mudança:

```bash
cd website && npm test && npx astro build
```

Publicar só com autorização ([02-publicacao-cloudflare.md](02-publicacao-cloudflare.md)). Com o GitHub ligado à Cloudflare, o `git push` publica: por isso commit e push também dependem de autorização.

## Adicionar uma demo

Exemplo: uma 4ª demo "Onboarding de novos clientes" (`onboarding`).

1. **Cadastro.** Em `website/src/data/site.ts`, acrescentar em `demos` um item com `slug`, `numero`, `titulo`, `resumo` e `beneficio`. A listagem `/demonstracoes/` e a navegação "próxima demo" usam esse array.
2. **Tipo do layout.** Em `website/src/components/DemoLayout.astro`, incluir o novo slug no tipo `slug: 'coleta' | 'atendimento' | 'triagem'`.
3. **Página.** Criar `website/src/pages/demonstracoes/onboarding.astro` copiando a estrutura de `coleta.astro`: `<DemoLayout slug="onboarding" cenario="..." como={[...]} real={[...]}>`, o palco interativo no `<slot>` e um `<script>` que importa a lógica.
   - `como`: como a demo funciona. `real`: o que muda na implantação real. Os dois são obrigatórios: é o que mantém a demo honesta.
4. **Lógica.** Criar `website/src/scripts/onboarding.ts`:
   - funções puras (entrada → saída) separadas do código que mexe no DOM, para poderem ser testadas;
   - chamar `applyOfficeName()` de `office.ts` para o `?escritorio=`;
   - usar `textContent`/`el()` de `office.ts`, nunca `innerHTML` com texto do usuário;
   - dados fictícios com nomes claramente inventados.
5. **Selo.** O `DemoLayout` já mostra o `DemoNotice` ("Demonstração · dados fictícios"). Não remova.
6. **Teste.** Acrescentar casos em `website/tests/demos.test.ts` para as funções puras.
7. **Conferir.** `npm test`, `npx astro build` (passa a gerar 14 páginas), teste em celular sem rolagem horizontal, e atualizar `sales/06-roteiro-de-demonstracao.md` se ela entrar no roteiro.

## Testes

`npm test` roda `website/tests/demos.test.ts` com o runner do Node:

| Teste | Garante |
|---|---|
| Classificação de documentos | Nome de arquivo → tipo certo; "comissão" não vira NFS-e por causa de "iss"; boleto não é reconhecido |
| Triagem | Setor e urgência de mensagens típicas; resumo preserva data e valor |
| Atendente | Responde só o que está na base; vencimento em fim de semana vai para o dia útil seguinte; pergunta técnica e fora da base vão para humano |
| Formulário | Validação de e-mail, telefone e consentimento |

O CRM e os scripts Python não têm testes automatizados. O CRM foi testado manualmente em 06/12/2026 (carga da seed, registro de contato, mudança de etapa, métricas, exportação e importação CSV sem perda, celular). Depois de mudar o CRM, repita esse roteiro.

## Backup

| O quê | Onde vive | Como fazer backup |
|---|---|---|
| Código, documentos, kit comercial | Git (GitHub, **público**) | Commit e push (com autorização) |
| Lista de prospects | `prospecting/dados/` (fora do git) | Copiar a pasta para um local privado (pendrive, nuvem pessoal privada) |
| CRM | `localStorage` do navegador | Botão **Backup JSON** pelo menos 1 vez por semana (o rodapé mostra a data do último). Guardar em `crm/dados/` **e** numa cópia privada fora do computador |
| Segredos (`.dev.vars`, `.env`) | Só no computador | Guardar num gerenciador de senhas, não em nuvem aberta |

**Restaurar o CRM:** Importar → escolher o JSON → **Substituir tudo**.

Nunca coloque backups com dados pessoais dentro de pastas versionadas. Antes de cada commit, `git status` não pode listar nada de `dados/`.

## Solução de problemas

| Sintoma | Causa provável | Solução |
|---|---|---|
| `npm run preview` falha com erro do `workerd` | Script de instalação bloqueado ou plataforma sem suporte | `rm -rf node_modules && npm install`; conferir `allowScripts` no `package.json` |
| Formulário responde "O envio ainda não está configurado" | Faltam variáveis da Resend | Local: `CONTACT_DEV_LOG=1` no `.dev.vars`. Produção: cadastrar as 3 variáveis e publicar de novo |
| Formulário responde "Origem não permitida" (403) | Requisição de outro domínio | Esperado. Envie a partir do próprio site |
| No `npm run dev`, o formulário dá 404 | O dev do Astro não roda Functions | Use `npm run preview` |
| Canonical ou sitemap com `sinete.ia.br` no site publicado | `PUBLIC_SITE_URL` não definido no build | Definir e publicar de novo |
| Demo mostra "Contábil Exemplo" no lugar do nome | Falta `?escritorio=` na URL, ou o parâmetro se perdeu num encurtador de link | Montar o link completo; testar em aba anônima |
| CRM abre vazio | Outro navegador, pasta movida ou dados apagados | Importar o último Backup JSON; ou `python3 crm/gerar-seed.py` + **Mesclar seed** |
| CRM mostra aviso de armazenamento indisponível | Navegador bloqueia `localStorage` em `file://` | Abrir no Chrome ou Edge; ou servir a pasta por http local |
| `gerar-seed.py` diz "colunas ausentes" | Planilha salva com cabeçalho alterado | Restaurar o cabeçalho exato (lista em `prospecting/README.md`) |
| Excel abre o CSV exportado com acentos quebrados | Importação sem UTF-8 | Excel: Dados → De Texto/CSV → UTF-8. O CRM também aceita CSV com `;` |
| Build com número de páginas diferente de 13 | Página nova ou removida | Esperado se foi intencional; atualizar este número no `CHECKPOINT.md` |
