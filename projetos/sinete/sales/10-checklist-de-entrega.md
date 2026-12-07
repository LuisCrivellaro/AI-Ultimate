# Checklist de entrega (qualidade antes de ligar)

> Nada é ativado para clientes do escritório sem todos os itens **obrigatórios** marcados. Esta lista protege o escritório, os clientes dele e a reputação da Sinete.
> Assinatura no fim: quem conferiu e quando.

## 1. Canal e conta (obrigatório)

- [ ] Número conectado pela **WhatsApp Business Platform oficial (Cloud API)**. Nenhuma biblioteca não oficial.
- [ ] Empresa verificada na Meta (ou status e limites atuais documentados).
- [ ] Nome de exibição aprovado e foto de perfil do **escritório** (não da Sinete).
- [ ] Modelos de mensagem aprovados pela Meta na categoria correta (utility para lembretes).
- [ ] Limite de envio da conta conhecido e compatível com o volume.

## 2. Conteúdo (obrigatório)

- [ ] Todos os textos (régua, respostas, encaminhamentos) com **aprovação escrita** do escritório, arquivada.
- [ ] O assistente se identifica como assistente automático do escritório na primeira mensagem de cada conversa.
- [ ] Toda resposta oferece caminho para falar com uma pessoa.
- [ ] Lista de assuntos proibidos testada: orientação tributária, mudança de regime, valores negociáveis, Reforma Tributária, assuntos jurídicos. Todos encaminhados.
- [ ] Textos sem erro de português, no tom do escritório, revisados em voz alta.
- [ ] Nenhuma promessa de prazo que dependa da equipe ("sua guia sai hoje") sem confirmação.

## 3. Funcionamento (obrigatório)

| Teste | Esperado | OK |
|---|---|---|
| Lembrete da régua | Sai no dia e horário certos, só para quem tem pendência | [ ] |
| Cliente envia PDF de extrato | Reconhecido e marcado no checklist | [ ] |
| Cliente envia XML de NF-e | Dados lidos e marcados | [ ] |
| Cliente envia foto ilegível ou arquivo errado | Pede reenvio com educação | [ ] |
| Pergunta da base | Resposta aprovada, sem variação de conteúdo | [ ] |
| Pergunta fora da base | Encaminha com resumo ao setor certo | [ ] |
| "Quero falar com alguém" | Encaminha imediatamente | [ ] |
| Mensagem fora do horário | Responde rotina, enfileira o resto, informa o horário | [ ] |
| Cliente pede para parar de receber lembretes | Para, confirma e registra | [ ] |
| Áudio / figurinha / mensagem vazia | Resposta adequada, sem erro | [ ] |
| Envio falha (API fora) | Alerta chega para a Sinete | [ ] |
| "Parar tudo" | Envios suspensos em menos de 5 min | [ ] |

## 4. Dados e segurança (obrigatório)

- [ ] Chaves e tokens só em variáveis de ambiente ou cofre. Nada no repositório (`git grep` por "token", "key", "secret" limpo).
- [ ] Ambiente do cliente isolado (dados de um escritório não aparecem para outro).
- [ ] Acesso ao painel individual, com senha forte e 2FA onde disponível.
- [ ] Retenção configurada (documentos e histórico) conforme o Anexo II do contrato.
- [ ] Provedor de IA em modalidade que não usa os dados para treino (termo do provedor arquivado).
- [ ] Registro de acesso ativo.
- [ ] Backup da configuração e da base de respostas feito e testado.

## 5. Operação

- [ ] Coordenador do escritório sabe assumir uma conversa e pedir ajuste.
- [ ] Canal de suporte e horário comunicados por escrito.
- [ ] Contagem da franquia (lembretes e consumo de IA) funcionando para o relatório.
- [ ] Data da primeira revisão de amostra marcada (15 dias).
- [ ] Documentação do cliente atualizada: fluxos, textos, contatos e acessos (sem senhas).

## Assinatura

| | |
|---|---|
| Cliente | [Escritório] |
| Módulos | [ ] |
| Conferido por | [nome] |
| Data | [dd/mm/aaaa] |
| Pendências aceitas pelo cliente | [nenhuma / listar] |
