# Sinete · Guia de marca

> Versão 1.0 · 06/12/2026 · nome definitivo escolhido pelo fundador.
> Arquivos-fonte em [`branding/assets/`](assets/). Tokens de código em [`website/src/styles/global.css`](../website/src/styles/global.css).

## 1. Ideia central

**Sinete** é o carimbo que autentica um documento. Para um escritório contábil, o selo é o momento em que um papel passa de "pendente" para "conferido". A marca se apoia nisso:

- **Conceito visual: "documento selado".** Papel pautado de livro-razão, margem vermelha, protocolos em fonte mono e um selo de lacre que marca o que está concluído.
- **Promessa:** *A rotina do escritório, selada.* A rotina segue registrada, conferida e sob controle do escritório.
- **Tom de voz:** direto, preciso e calmo, como um bom contador. Frases curtas, sem jargão de tecnologia e sem exagero.

| Fazemos | Evitamos |
|---|---|
| "O assistente cobra o extrato e avisa quem falta." | "Revolucione seu escritório com IA de ponta!" |
| Números que o cliente consegue conferir | Estatísticas sem fonte, "até 10x mais produtividade" |
| "Demonstração · dados fictícios" sempre visível | Prints simulando clientes reais |
| Termos do escritório: fechamento, guia, DP, competência | Termos de startup: "disruptivo", "game changer", "escalar" |

## 2. Logotipo

| Arquivo | Uso |
|---|---|
| `logo-principal.svg` | Assinatura padrão: selo + "Sinete", sobre fundo claro (papel). |
| `logo-principal-negativo.svg` | Mesma assinatura sobre fundo escuro (tinta) ou fotos escuras. |
| `logo-secundaria.svg` | Com a linha "AUTOMAÇÃO · ESCRITÓRIOS". Use em propostas, rodapés de documento e na capa das apresentações. |
| `simbolo.svg` | Só o selo, em lacre. Use em espaço pequeno, carimbos e marcas d'água. |
| `simbolo-tinta.svg` / `simbolo-papel.svg` | O selo em uma cor só, para impressão em uma cor, gravação e fundos que conflitam com o lacre. |
| `favicon.svg` | Ícone do navegador. |
| `avatar-whatsapp.svg` | Foto de perfil do número oficial do assistente. Exporte em PNG 640×640 na hora de cadastrar. |

**O símbolo:** borda recortada de 20 arcos (o lacre derretido), um anel interno e um "S" com dois arcos. O S foi desenhado como forma geométrica, não é uma fonte. Por isso o símbolo não depende de nenhuma instalação.

**Palavra "Sinete":** composta em Instrument Serif. Nos SVGs ela é `<text>`, não contorno. Para gráficas ou ferramentas sem a fonte, abra o SVG no Figma ou Inkscape **com a fonte instalada** e converta em contornos antes de enviar. Sem isso, o texto cai para Georgia.

### Área de proteção e tamanho mínimo

- **Área de proteção:** em volta da assinatura, deixe livre no mínimo a largura do anel interno do selo, cerca de **¼ do diâmetro do selo**. Nada de texto, borda ou imagem nesse espaço.
- **Tamanho mínimo:** assinatura completa com **96 px** de largura na tela ou **25 mm** no impresso. Símbolo isolado com **16 px** ou **6 mm**. Abaixo disso, use só o símbolo.

### Não faça

- Não mude as cores do selo nem aplique degradê, sombra ou contorno.
- Não estique nem gire a assinatura e não troque a fonte da palavra.
- Não ponha o selo em lacre sobre fundo lacre, nem sobre foto com muito ruído.
- Não use o selo como "carimbo de aprovado" em documentos de cliente que a Sinete não conferiu de fato. O selo é a marca, não uma certificação.

## 3. Cores

| Token | Hex | Papel na marca |
|---|---|---|
| `--ink` · Tinta | `#101513` | Fundo principal do site e das apresentações. Um preto esverdeado, nunca preto puro. |
| `--ink-2` / `--ink-3` | `#161c19` / `#1f2723` | Painéis e camadas sobre a tinta. |
| `--paper` · Papel | `#EFEBE3` | Fundo claro (seções "documento") e texto sobre tinta. |
| `--paper-2` / `--paper-3` | `#e5e0d5` / `#d9d3c6` | Campos, cartões e pautas sobre papel. |
| `--lacre` · Lacre | `#B8432F` | Cor de marca: selo, botões principais, margem do papel, ênfase em títulos sobre papel. |
| `--lacre-claro` | `#d75a40` | Lacre para uso sobre fundo escuro (ênfase, foco, links). |
| `--verde` / `--verde-claro` | `#426954` / `#7fae92` | Status "recebido / concluído". Escuro sobre papel, claro sobre tinta. |
| `--ambar` / `--ambar-claro` | `#7d5c18` / `#d6a64a` | Status "pendente / atenção". Escuro sobre papel, claro sobre tinta. |
| `--muted-on-ink` | `#98a29c` | Texto secundário sobre tinta. |
| `--muted-on-paper` | `#59605c` | Texto secundário sobre papel. |

**Proporção:** cerca de 60% tinta, 30% papel e 10% lacre. Verde e âmbar aparecem só como **estado** (status, carimbo), nunca como decoração.

### Contraste (WCAG 2.x, calculado)

| Combinação | Razão | Uso permitido |
|---|---|---|
| Papel sobre tinta | 15,5:1 | Qualquer texto |
| Texto secundário sobre tinta | 7,0:1 | Qualquer texto |
| Lacre-claro sobre tinta | 4,8:1 | Qualquer texto (AA) |
| Lacre sobre papel / papel sobre lacre | 4,6:1 | Qualquer texto (AA), inclusive botões |
| Texto secundário sobre papel | 5,4:1 | Qualquer texto |
| Verde (#426954) sobre papel | 5,2:1 | Qualquer texto |
| Âmbar (#7d5c18) sobre papel | 5,2:1 | Qualquer texto |
| Tinta sobre lacre | 3,4:1 | **Só** texto grande (≥ 24 px) ou elementos gráficos |

> Ajuste feito nesta versão: o verde (`#4f7a62` → `#426954`) e o âmbar (`#a87b22` → `#7d5c18`) usados sobre papel foram escurecidos. Os valores anteriores davam 4,1:1 e 3,2:1, abaixo do mínimo AA para texto pequeno.

## 4. Tipografia

Todas as fontes são livres (SIL Open Font License) e servidas pelo próprio site via `@fontsource`, sem Google Fonts em tempo de execução.

| Função | Fonte | Uso |
|---|---|---|
| Títulos | **Instrument Serif** (400 e itálico) | Títulos e números grandes. O itálico em lacre marca a parte do título que "vira": *"O mês fecha no prazo. **Sem ninguém correndo atrás de extrato.**"* |
| Texto | **Schibsted Grotesk** (variável) | Parágrafos, interface, botões. |
| Protocolo | **IBM Plex Mono** | Rótulos, numeração de seção (§ 01), carimbos, status, metadados. Sempre em caixa alta, com espaçamento de 0,12 em. |

**Escala do site** (fluida, `clamp`): display 2,9–6,4 rem · h1 2,4–4,4 rem · h2 1,9–3,2 rem · lead 1,05–1,28 rem · corpo 1 rem · rótulo mono 0,75 rem.

**Regras:** no máximo uma ênfase em itálico por título; títulos com entrelinha 1 e tracking −0,02 em; parágrafos com até ~65 caracteres por linha.

## 5. Sistema visual

- **Papel pautado:** seções claras têm pautas horizontais e uma **margem vertical em lacre** à esquerda, como um livro-razão (`.paper`).
- **Protocolo:** cada seção abre com `§ 0N` em lacre e um rótulo mono (`.eyebrow`).
- **Carimbos de status:** `RECEBIDO` (verde), `PENDENTE` (âmbar) e `EM REVISÃO` (lacre), em mono com borda fina (`.stamp`).
- **Cláusulas numeradas:** listas de compromisso aparecem como cláusulas de contrato (`.clauses`), não como cards.
- **Grão:** textura de ruído a 6% sobre tudo, para tirar o aspecto de tela plana.
- **Movimento:** entrada suave de baixo para cima (0,5–0,9 s, `cubic-bezier(.2,.7,.1,1)`). O selo "carimba" ao concluir. Com `prefers-reduced-motion`, tudo fica estático.
- **Evitar:** degradês chamativos, grades de cards iguais, ícones genéricos, emojis, fotos de banco de imagem com pessoas sorrindo para notebooks, mockups de logos de clientes.

## 6. Aplicações

| Peça | Onde está | Notas |
|---|---|---|
| Site | `website/` | Fundo tinta com seções papel; selo no cabeçalho. |
| Apresentação institucional | `/apresentacao/institucional/` | 9 slides 16:9. Exporta PDF pelo botão "PDF". |
| Apresentação da oferta | `/apresentacao/oferta/` | 7 slides com diagnóstico editável e calculadora. `?escritorio=Nome` personaliza. |
| Demonstrações | `/demonstracoes/` | Selo "Demonstração · dados fictícios" sempre visível. |
| Avatar do WhatsApp | `assets/avatar-whatsapp.svg` | Selo em lacre sobre tinta. O nome exibido no WhatsApp deve ser o **do escritório cliente** (ex.: "Assistente · Contábil Exemplo"), não "Sinete". |
| Documentos (proposta, contrato, relatório) | `sales/` | Markdown → PDF. Título em serif, rótulos em mono, assinatura secundária no topo. |
| Assinatura de e-mail | abaixo | Só texto, sem imagem, para não cair no spam. |

**Assinatura de e-mail (modelo):**

```
[Seu nome]
Sinete · Automação para escritórios contábeis
[site] · [WhatsApp comercial]
```

Preencha site e WhatsApp só depois que existirem. Não invente número.

## 7. Identidade para apresentações comerciais

- **Formato:** 16:9, fundo tinta para abertura e fechamento, papel para conteúdo denso, lacre para a proposta (o slide do "sim").
- **Estrutura de cada slide:** rótulo `0N · TEMA` em mono, título serif com uma ênfase em itálico, conteúdo e rodapé mono `SINETE · nº`.
- **Personalização:** o nome do escritório prospectado entra no título e na capa via `?escritorio=`. Use o nome exatamente como ele aparece no site do escritório.
- **Números:** só os do próprio cliente (diagnóstico) ou premissas marcadas como premissa. Nunca casos ou clientes que não existem.

## 8. Pendências da marca

- [ ] **Busca no INPI** (classes 35, 42 e 9) antes de investir em material impresso. Ver [`01-opcoes-de-nome.md`](01-opcoes-de-nome.md).
- [ ] **Registro de domínio** (`sinete.ia.br` ou `sinete.tec.br` disponíveis na checagem de 06/12/2026). Depende da sua autorização: custa dinheiro.
- [ ] Converter a palavra "Sinete" em contornos ao produzir arquivos para gráfica.
- [ ] Exportar o avatar em PNG 640×640 quando o número oficial do WhatsApp for criado.
