# 01 · Instalação e execução local

## Requisitos

| Ferramenta | Versão usada | Para quê |
|---|---|---|
| Node.js | 24.x (o site exige ≥ 20, ver `website/package.json`) | Site (Astro), testes, Wrangler |
| npm | 11.x | Dependências do site |
| Python | 3.9+ (só biblioteca padrão) | Modelo financeiro e gerador da seed do CRM |
| git | qualquer recente | Versionamento |
| Navegador | Chrome, Edge, Firefox ou Safari atuais | Site e CRM |

Nenhuma conta paga é necessária para rodar localmente.

## Instalação

```bash
git clone https://github.com/LuisCrivellaro/AI-Ultimate.git
```

```bash
cd AI-Ultimate/website && npm install
```

O `package.json` permite scripts de instalação só para `workerd` e `esbuild` (campo `allowScripts`), que o Wrangler e o Astro precisam.

## Site

| Comando (dentro de `website/`) | O que faz | Endereço |
|---|---|---|
| `npm run dev` | Servidor de desenvolvimento com recarga automática. **Não roda a function do formulário** | http://localhost:4321 |
| `npm run preview` | Gera o build e serve `dist/` com o Wrangler, **incluindo** `functions/api/contato.ts` | http://localhost:8788 |
| `npx astro build` | Só o build estático em `dist/` (13 páginas) | — |
| `npm test` | Testes das regras das demos e do formulário (Node test runner) | — |
| `npm run check` | Checagem de tipos do Astro (`astro check`; instala `@astrojs/check` na primeira vez, se pedir) | — |

### Testar o formulário de contato localmente

1. Copie o exemplo: `cp .dev.vars.example .dev.vars` (dentro de `website/`).
2. Deixe as chaves da Resend vazias e `CONTACT_DEV_LOG=1`. O envio é escrito no terminal em vez de mandar e-mail.
3. Rode `npm run preview` e envie o formulário em http://localhost:8788/contato/.

Para testar o envio real pela Resend, preencha `RESEND_API_KEY`, `CONTACT_TO_EMAIL` e `CONTACT_FROM_EMAIL` no `.dev.vars` (nunca no código). Criar a conta na Resend depende de autorização do Luis.

### Demos personalizadas

Qualquer página de demo aceita `?escritorio=Nome`:

```
http://localhost:4321/demonstracoes/coleta/?escritorio=Contábil%20Exemplo
```

O nome é tratado como texto (nunca como HTML) e limitado a 60 caracteres (`website/src/scripts/office.ts`).

## CRM

Arquivo único, sem servidor:

1. Gere a seed a partir da lista de prospects (pasta ignorada pelo git):
   ```bash
   python3 crm/gerar-seed.py
   ```
2. Abra `crm/index.html` com dois cliques (ou arraste para o navegador).

Na primeira abertura, a seed é carregada. Depois, os dados ficam no `localStorage` do navegador **daquele arquivo**: se você abrir o CRM em outro navegador ou mover a pasta, ele começa vazio. Use **Backup JSON** e **Importar** para levar os dados. Detalhes em [07-manual-prospeccao.md](07-manual-prospeccao.md).

Para testar o CRM via http (útil quando o navegador bloqueia `localStorage` em `file://`), há a configuração `crm-local` em `.claude/launch.json`, que serve a pasta `crm/` em `127.0.0.1`.

## Modelo financeiro

```bash
python3 finance/modelo.py --csv
```

Regera `finance/modelo-financeiro.md` e `finance/cenarios.csv`. As premissas ficam no topo de `modelo.py`.

## Variáveis de ambiente

Nunca coloque valores reais no código nem em arquivos versionados. Os exemplos ficam em `website/.env.example` e `website/.dev.vars.example`; os arquivos reais (`.env`, `.dev.vars`) estão no `.gitignore`.

### Públicas, de build (`website/.env`)

Entram no HTML no momento do build. **Vazia = o canal não aparece no site** (o site nunca inventa contato).

| Variável | Exemplo | Uso |
|---|---|---|
| `PUBLIC_SITE_URL` | `https://sinete.pages.dev` | URL canônica, Open Graph e sitemap. **Precisa apontar para o endereço onde o site está publicado.** O padrão do código é `https://sinete.ia.br`, que ainda não está registrado |
| `PUBLIC_CONTACT_EMAIL` | (vazio) | E-mail comercial exibido no site |
| `PUBLIC_WHATSAPP_NUMBER` | só dígitos com DDI | Botão de WhatsApp |
| `PUBLIC_LINKEDIN_URL` | (vazio) | Link do LinkedIn |
| `PUBLIC_CALENDAR_URL` | (vazio) | Link de agendamento |

### Secretas, de execução (`website/.dev.vars` local; painel da Cloudflare em produção)

| Variável | Uso |
|---|---|
| `RESEND_API_KEY` | Chave da API da Resend (secreta) |
| `CONTACT_TO_EMAIL` | Caixa que recebe os contatos |
| `CONTACT_FROM_EMAIL` | Remetente verificado na Resend (exige domínio próprio verificado) |
| `CONTACT_DEV_LOG` | `1` só em ambiente local: escreve o contato no terminal |

Sem as três primeiras, o formulário responde "O envio ainda não está configurado" (HTTP 503) em produção. Isso é proposital: nenhum contato é aceito sem que alguém vá recebê-lo.

## Testes

```bash
cd website && npm test && npx astro build
```

Resultado esperado: 4 testes passando e build com 13 páginas. O que os testes cobrem está em [05-manutencao.md](05-manutencao.md#testes).
