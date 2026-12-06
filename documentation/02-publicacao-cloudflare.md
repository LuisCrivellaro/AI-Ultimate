# 02 · Publicação no Cloudflare Pages

> **Só com autorização explícita do Luis.** Publicar torna o site público, usa uma conta da Cloudflare e representa a agência externamente. Este documento descreve como fazer; não é uma autorização.

## Por que Cloudflare Pages

O plano Hobby da Vercel proíbe uso comercial (decisão D-007 em [`decisoes.md`](decisoes.md)). O Cloudflare Pages tem plano gratuito que permite, serve site estático e roda a function do formulário (`website/functions/api/contato.ts`) como Pages Function.

Limites do plano gratuito: veja [03-arquitetura-stack-custos.md](03-arquitetura-stack-custos.md#custos-e-limites) e **confirme na página oficial** antes de publicar.

## Etapa 1 · Publicar no subdomínio grátis `*.pages.dev`

É o mínimo para os links personalizados de demo funcionarem nas mensagens. Não exige domínio nem CNPJ.

### Opção A · Pelo painel, ligado ao GitHub (recomendada)

Cada `git push` no `main` publica sozinho.

1. Criar a conta na Cloudflare (com o e-mail que o Luis escolher).
2. **Workers & Pages → Create → Pages → Connect to Git** → autorizar o repositório `AI-Ultimate`.
3. Configuração do build:

   | Campo | Valor |
   |---|---|
   | Project name | `sinete` (vira `sinete.pages.dev`, se estiver livre) |
   | Production branch | `main` |
   | Framework preset | Astro |
   | Root directory | `website` |
   | Build command | `npm run build` |
   | Build output directory | `dist` |

4. **Environment variables (build):** `NODE_VERSION` = `24` e `PUBLIC_SITE_URL` = `https://sinete.pages.dev` (o endereço real que a Cloudflare der). As outras `PUBLIC_*` só quando o canal existir.
5. **Save and Deploy.** A pasta `website/functions/` é detectada sozinha porque o root directory é `website`.

### Opção B · Upload direto pelo terminal (sem ligar o GitHub)

```bash
cd website && npx wrangler login
```

```bash
PUBLIC_SITE_URL=https://sinete.pages.dev npx astro build
```

```bash
npx wrangler pages deploy dist --project-name sinete
```

Na opção B o build é local, então as variáveis `PUBLIC_*` vêm do seu `.env` ou da linha de comando. A function vai junto porque o comando roda dentro de `website/`.

### Depois de publicar

1. Abrir em aba anônima: home, `/demonstracoes/coleta/?escritorio=Teste`, `/apresentacao/oferta/?escritorio=Teste`, `/contato/`.
2. O formulário vai responder "O envio ainda não está configurado" até a Etapa 2. Enquanto isso, **não divulgue o formulário**; use o link das demos.
3. Conferir que o `<link rel="canonical">` aponta para o endereço publicado (Ctrl+U na home). Se apontar para `sinete.ia.br`, faltou `PUBLIC_SITE_URL`.

## Etapa 2 · Formulário funcionando (Resend)

Depende de: conta na Resend (autorização) e **domínio próprio verificado** para o remetente.

1. Na Resend: adicionar o domínio, criar os registros DNS que ela pedir, gerar uma API key com permissão só de envio.
2. Na Cloudflare: **Pages → sinete → Settings → Variables and Secrets** (ambiente Production):
   - `RESEND_API_KEY` como **Secret**;
   - `CONTACT_TO_EMAIL` e `CONTACT_FROM_EMAIL` como texto.
3. Fazer um novo deploy (variáveis novas só valem a partir dele).
4. Enviar um contato de teste e conferir a caixa.

Alternativa sem domínio: Formspree (plano gratuito com limite baixo de envios; ver página oficial). Exigiria trocar o `fetch` em `website/src/scripts/contato.ts`.

## Etapa 3 · Domínio próprio

Depende de: registro do domínio (custo, autorização), idealmente depois do CNPJ e da busca no INPI.

1. Registrar `sinete.ia.br` ou `sinete.tec.br` no Registro.br.
2. **Pages → sinete → Custom domains → Set up a domain** e seguir as instruções de DNS.
3. Atualizar `PUBLIC_SITE_URL` para o domínio e publicar de novo.
4. Manter o `*.pages.dev` funcionando: links já enviados continuam válidos.

## Checklist antes de divulgar qualquer link

- [ ] Autorização do Luis registrada (data e o que foi autorizado).
- [ ] `npm test` e `npx astro build` passando.
- [ ] `PUBLIC_SITE_URL` correto.
- [ ] Nenhum canal de contato inventado (variáveis vazias = canal oculto).
- [ ] Selo "Demonstração · dados fictícios" visível nas 3 demos.
- [ ] Página `/privacidade/` revisada.
- [ ] Teste em celular (Android e iPhone, se possível).

## Voltar atrás

- Tirar do ar: **Pages → sinete → Settings → Delete project** (apaga o projeto e o endereço). Ou só despublicar a branch de produção.
- O site é estático: migra para qualquer host em minutos (D-007).
