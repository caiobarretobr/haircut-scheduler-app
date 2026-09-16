# Product Requirements Document (PRD v9)

## Visao geral

O PRD v9 substitui completamente a integracao de notificacoes do CallMeBot pela API oficial do WhatsApp da Meta. Depois que um cliente concluir um agendamento, o Barber GS deve enviar ao WhatsApp do barbeiro uma mensagem com os dados essenciais do agendamento.

Esta versao preserva o fluxo atual de agendamento, o Firestore, as notificacoes Web Push, a autenticacao administrativa, a hospedagem na Vercel e a organizacao por features e servicos. A implementacao deve reutilizar o ponto existente de notificacao apos a criacao do agendamento e a camada compartilhada de integracoes, evitando duplicacao de logica.

## Fonte dos requisitos

Este documento consolida `markdown-scripts/modification.md`, `markdown-scripts/best-practices.md`, `markdown-scripts/tech-stack.md` e a arquitetura atualmente implementada no repositorio.

## Objetivos

- Remover toda dependencia, URL, chave, funcao e referencia operacional ao CallMeBot.
- Enviar notificacoes de novos agendamentos pela API oficial do WhatsApp Cloud da Meta.
- Notificar o telefone do barbeiro sempre que um agendamento for criado com sucesso.
- Reutilizar o fluxo de criacao de agendamentos e o formato real dos dados persistidos.
- Adicionar um callback HTTP para verificacao da Meta e recebimento de eventos.
- Manter a aplicacao em React, Vite, Material UI, Vercel Serverless Functions e Firebase Firestore.
- Manter a infraestrutura dentro do limite gratuito e com no maximo 12 funcoes serverless deployaveis.
- Documentar as novas variaveis de ambiente e o URL necessario para configurar o aplicativo na Meta.

## Fora de escopo

- Nao redesenhar o fluxo de agendamento ou o painel administrativo.
- Nao trocar o Firestore por Google Sheets ou outro banco de dados.
- Nao criar um segundo mecanismo de agendamento, eventos ou notificacoes.
- Nao enviar mensagens para clientes nesta integracao.
- Nao adicionar dependencias pagas ou um servidor persistente.
- Nao exibir tokens, chaves privadas ou segredos no frontend, no Git, no PRD ou nas respostas da API.
- Nao alterar variaveis existentes do `.env.local`; somente adicionar as novas variaveis necessarias.

## Usuarios e atores

- **Cliente:** cria um agendamento no site.
- **Barbeiro:** recebe a notificacao no WhatsApp configurado.
- **Meta WhatsApp Cloud API:** valida o callback e entrega a mensagem.
- **Operador/desenvolvedor:** configura variaveis na Vercel e o callback no painel da Meta.

## Requisitos funcionais

### FR1 - Remocao do CallMeBot

- Remover a URL fixa, API key, constantes, funcoes e chamadas relacionadas ao CallMeBot.
- Remover referencias ao CallMeBot da documentacao, scripts, mensagens de log e telas administrativas.
- A busca pelo termo `callmebot` nao deve encontrar uma integracao ativa no codigo.
- As notificacoes existentes de novos agendamentos e lembretes que dependiam do CallMeBot devem ser avaliadas durante a implementacao. O PRD v9 exige que o novo aviso de novo agendamento use Meta; nenhum fallback silencioso para CallMeBot deve permanecer.

### FR2 - Notificacao de novo agendamento

- Quando o backend validar e persistir um novo agendamento no Firestore, deve solicitar uma notificacao WhatsApp ao barbeiro.
- A notificacao deve ser disparada no mesmo fluxo existente de `POST /api/agendamentos`, depois da criacao bem-sucedida do registro.
- A mensagem deve conter exatamente estas informacoes, em portugues:

```text
Novo agendamento confirmado!
Nome: {nome do cliente}
Servico: {servico escolhido}
Data: {data escolhida}
Horario: {horario escolhido}
```

- O telefone de destino deve ser configurado como `558193796278`, correspondente ao telefone do barbeiro informado no requisito original.
- O numero cadastrado na Meta para envio deve ser configurado separadamente por ambiente e nao deve ser confundido com o telefone de destino.
- O envio da mensagem nao deve alterar nem desfazer um agendamento ja salvo.
- Se a Meta estiver indisponivel, o endpoint deve registrar o erro no servidor e retornar uma resposta coerente com o contrato atual, sem expor token ou detalhes sensiveis ao cliente.
- O resultado interno do envio pode ser incluido na resposta somente com estado seguro, como `sent`, `skipped` ou `failed`, sem ecoar credenciais ou respostas confidenciais da Meta.

### FR3 - Integracao com a API oficial da Meta

- Usar a WhatsApp Cloud API oficial da Meta por HTTPS.
- Enviar a requisicao com o token de acesso somente no backend.
- Usar o `phone_number_id` do numero cadastrado na Meta para montar o endpoint de envio.
- Usar a versao da Graph API configurada por ambiente, permitindo atualizacao sem alterar o frontend.
- Definir o payload de envio de forma compativel com a API oficial. A implementacao pode usar mensagem de texto durante a primeira janela de atendimento permitida pela Meta; se a politica da conta exigir template, o servico deve suportar template aprovado sem mudar o fluxo do agendamento.
- Aplicar timeout, validar status HTTP e tratar respostas invalidas ou recusadas.
- Nao registrar o access token, o payload completo com dados desnecessarios ou qualquer segredo nos logs.
- Centralizar a integracao no servico compartilhado existente em `api/_lib`, mantendo uma funcao de responsabilidade unica para o envio.

### FR4 - Callback da Meta

- Disponibilizar o callback publico em:

```text
https://barbergs.vercel.app/api/whatsapp/callback
```

- Suportar `GET` para a verificacao da Meta:
  - validar `hub.mode` igual a `subscribe`;
  - comparar `hub.verify_token` com o segredo configurado no ambiente;
  - responder com `hub.challenge` somente quando a validacao for correta;
  - responder HTTP 403 para token, modo ou parametros invalidos.
- Suportar `POST` para receber eventos enviados pela Meta.
- Aceitar o evento, validar a estrutura minima e responder rapidamente com HTTP 200 para evitar reentregas desnecessarias.
- Nao enviar respostas de negocio ao cliente final a partir do callback nesta versao.
- Ignorar eventos desconhecidos com tratamento idempotente e sem erro 500.
- Registrar apenas metadados operacionais seguros, como tipo do evento e status do processamento.
- O callback deve ser implementado por uma rota existente, rewrite ou consolidacao de endpoints que mantenha o total em no maximo 12 funcoes serverless deployaveis. Nao criar uma decima terceira funcao publica.

### FR5 - Reutilizacao da arquitetura atual

- Continuar usando o Firestore como banco de dados.
- Preservar os nomes atuais dos campos de agendamento: `nome`, `telefone`, `servico`, `data`, `horario`, `preco`, `criadoEm` e `id` quando disponivel.
- Reutilizar o fluxo atual de validacao server-side, normalizacao de telefone, tratamento de erros e respostas JSON.
- Reutilizar o mesmo ponto de sucesso usado pelas notificacoes Web Push, quando isso nao criar acoplamento indevido.
- Manter a integracao WhatsApp em `api/_lib/whatsapp.js` ou em modulo equivalente dentro da mesma camada compartilhada.
- Nao duplicar consulta ao Firestore nem criar uma nova entidade apenas para transportar os dados da mensagem.

### FR6 - Compatibilidade com Web Push

- O Web Push existente deve continuar funcionando sem regressao.
- A adicao do WhatsApp nao pode bloquear o envio de Web Push nem impedir que o agendamento seja concluido.
- Erros de um provedor devem ser isolados do outro e aparecer nos logs do backend com mensagens seguras.

### FR7 - Configuracao operacional

- Adicionar as variaveis novas abaixo ao `.env.local` e ao ambiente da Vercel, sem modificar os valores das variaveis ja existentes:
  - `META_WHATSAPP_ACCESS_TOKEN`: token de acesso da Meta; segredo de backend.
  - `META_WHATSAPP_PHONE_NUMBER_ID`: identificador do numero da Meta que enviara mensagens.
  - `META_WHATSAPP_VERIFY_TOKEN`: segredo escolhido para a verificacao do callback.
  - `META_WHATSAPP_RECIPIENT_PHONE`: telefone do barbeiro em formato internacional, sem espacos ou simbolos; valor esperado `558193796278`.
  - `META_WHATSAPP_API_VERSION`: versao da Graph API, por exemplo `vXX.X`, conforme a versao ativa na conta Meta.
- O valor real de `META_WHATSAPP_ACCESS_TOKEN` deve ser inserido diretamente no ambiente local e na Vercel, nunca neste documento ou no repositorio.
- O token fornecido no requisito original deve ser considerado comprometido caso tenha sido compartilhado fora de um gerenciador seguro. A configuracao deve permitir sua revogacao e substituicao sem alteracao de codigo.
- As variaveis devem existir somente no backend. Nenhuma delas deve usar prefixo `VITE_`.

## Requisitos nao funcionais

### Seguranca e privacidade

- Usar HTTPS para chamadas externas e para o callback.
- Nunca expor access token, verify token, chaves Firebase ou segredos em codigo cliente.
- Validar entradas no servidor antes de montar mensagens ou chamadas externas.
- Limitar logs a informacoes necessarias para diagnostico.
- Nao persistir no Firestore eventos da Meta ou dados adicionais de clientes sem necessidade funcional.
- Responder com mensagens de erro genericas para o frontend.

### Confiabilidade

- Configurar timeout para chamadas a Meta.
- Evitar duplicacao de envio quando o mesmo fluxo for reprocessado. O envio deve usar o `id` do agendamento para rastreabilidade e, se necessario, um estado de notificacao idempotente no Firestore.
- Diferenciar falha de persistencia do agendamento de falha de notificacao.
- Nao realizar retries agressivos dentro de uma funcao serverless; qualquer retry deve ser limitado e compatível com o limite gratuito.

### Desempenho e custo

- Manter o processamento adequado ao modelo serverless da Vercel.
- Evitar consultas extras ao Firestore apenas para montar a mensagem.
- Nao adicionar servicos pagos ou infraestrutura persistente.
- Permanecer com no maximo 12 arquivos de funcao serverless deployaveis.

### Frontend, localizacao e acessibilidade

- Nao exigir mudancas visuais para o cliente nesta versao, exceto mensagens de erro ou estado que ja sejam necessarias pelo contrato atual.
- Toda nova mensagem visivel deve ser localizada em portugues por meio do sistema i18n existente.
- Preservar componentes funcionais React, hooks, Material UI e o agrupamento por feature.

## Contrato de integracao

### Envio para a Meta

O servico interno deve receber um objeto de agendamento normalizado e construir a mensagem a partir dos campos persistidos. O frontend nao deve chamar a Meta diretamente.

A requisicao deve conter, no minimo:

- URL da Graph API com `META_WHATSAPP_API_VERSION` e `META_WHATSAPP_PHONE_NUMBER_ID`.
- Header `Authorization: Bearer <META_WHATSAPP_ACCESS_TOKEN>`.
- Header `Content-Type: application/json`.
- Destinatario derivado de `META_WHATSAPP_RECIPIENT_PHONE`.
- Mensagem com nome, servico, data e horario.

### Callback

- `GET /api/whatsapp/callback`: retorna o challenge validado.
- `POST /api/whatsapp/callback`: recebe evento, processa ou ignora de modo seguro e retorna HTTP 200.
- Outros metodos: HTTP 405.

## Criterios de aceitacao

- Nenhuma chamada ativa ao CallMeBot permanece no codigo ou na documentacao operacional.
- Um agendamento valido gravado no Firestore dispara uma mensagem da API oficial da Meta para o telefone do barbeiro.
- A mensagem contem titulo, nome, servico, data e horario corretos usando os campos reais do agendamento.
- Falha na Meta nao apaga nem invalida um agendamento persistido.
- O Web Push continua funcionando independentemente do resultado do WhatsApp.
- `GET` do callback retorna o challenge apenas com verify token correto.
- `GET` com verify token incorreto retorna HTTP 403.
- `POST` do callback retorna HTTP 200 para evento valido e nao revela segredos.
- O projeto continua com no maximo 12 funcoes serverless deployaveis.
- O frontend nao recebe nenhum segredo `META_*`.
- `npm run build` e `npm run lint` concluem sem erros relacionados a esta versao.
- O fluxo deve ser testado localmente com `vercel dev` e em producao apos configurar as variaveis na Vercel.

## Checklist de configuracao apos a implementacao

1. Adicionar as cinco variaveis `META_WHATSAPP_*` ao `.env.local` e ao ambiente da Vercel.
2. Fazer um novo deploy na Vercel para aplicar as variaveis do backend.
3. Configurar na Meta o callback `https://barbergs.vercel.app/api/whatsapp/callback`.
4. Informar na Meta o mesmo valor usado em `META_WHATSAPP_VERIFY_TOKEN`.
5. Confirmar a verificacao do callback e o status ativo do numero remetente.
6. Criar um agendamento de teste e confirmar a entrega no WhatsApp do barbeiro.
7. Conferir logs da Vercel sem expor tokens e confirmar que Web Push e demais fluxos continuam operacionais.