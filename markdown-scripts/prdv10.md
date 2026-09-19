# Product Requirements Document (PRD v10)

## Visão geral

A versão v10 redefine o fluxo de agendamento para uma experiência guiada em etapas, mantendo a arquitetura atual do projeto e preservando a lógica operacional de horários, disponibilidade e lembretes já implementados.

A mudança mais recente no documento de alterações define que, ao abrir a tela de agendamento, o cliente visualiza imediatamente nome, telefone opcional e os serviços disponíveis, sem ainda ver datas. Depois, ao escolher um serviço, a interface troca para a etapa de datas; ao selecionar uma data, troca para a etapa de horários; e, ao definir o horário, exibe a confirmação final.

Essa mudança também inclui a confirmação visual do agendamento bem-sucedido e o reaproveitamento do mecanismo já existente de lembretes por notificação web para avisar o cliente faltando 5 minutos para o corte.

## Fonte dos requisitos

Este documento consolida:

- `markdown-scripts/modification.md`
- `markdown-scripts/best-practices.md`
- `markdown-scripts/tech-stack.md`
- a arquitetura atual do projeto Barber GS em React + Vite + Material UI + Vercel Serverless Functions + Firestore

## Objetivos

- Reduzir a carga visual inicial da tela de agendamento.
- Guiar o cliente em etapas bem definidas: nome/telefone → serviço → data → horário → confirmação.
- Manter a lógica existente de horários e disponibilidade sem quebrar o fluxo atual.
- Preservar todos os elementos e navegações que não fazem parte do escopo dessa mudança.
- Melhorar o feedback visual ao confirmar o agendamento.
- Reaproveitar as funções e serviços já existentes para lembretes.
- Manter a aplicação simples, acessível, em português e com custo zero/baixo.

## Restrições e princípios

- Manter a exigência de no máximo 12 funções serverless.
- Não criar um arquivo `.env.example`.
- Não alterar variáveis já existentes em `.env.local`; apenas adicionar novas variáveis caso sejam necessárias.
- No terminal de desenvolvimento local, usar a versão 24 do npm com o comando `nvm use 24` antes de iniciar e validar comandos.
- Preservar a estrutura por features e a organização atual do projeto.
- Não mexer na opção de “Escolher serviço”, “Ver planos” e no rodapé da página, salvo quando estritamente necessário para manter consistência visual.
- Manter o sistema de horários e disponibilidade exatamente como já existe.

## Contexto da funcionalidade

Hoje a tela de agendamento exibe muitos campos e escolhas em um único bloco. O comportamento solicitado na v10 é um fluxo mais guiado, em etapas, com maior clareza para o cliente e melhor usabilidade em mobile e desktop.

A sequência esperada é:

1. O cliente abre a página e vê:
   - campo de nome
   - campo de telefone ao lado
   - o telefone é opcional, mas deve ser claramente informado como não obrigatório
   - os serviços disponíveis já visíveis na tela
   - ainda não devem aparecer datas nem horários
2. Quando o cliente seleciona um serviço disponível, o sistema substitui a área de serviços por uma nova etapa com as datas disponíveis.
3. Ao escolher uma data disponível, a interface substitui novamente a etapa atual e apresenta os horários disponíveis daquele dia.
4. Ao escolher o horário, aparece o botão de confirmação.
5. Ao confirmar, mostra uma pequena janela modal central com a mensagem:
   - “Seu agendamento foi confirmado e o barbeiro já foi notificado!”
6. Após fechar a modal, o cliente volta para a página inicial e pode iniciar outro agendamento.

## Requisitos funcionais

### FR1 - Fluxo inicial simplificado
- A tela inicial do agendamento deve exibir o campo de nome, o campo de telefone em linha ou em layout equivalente e os serviços disponíveis.
- O campo de telefone deve estar explicitamente identificado como opcional.
- O sistema não deve apresentar datas nem horários antes da seleção do serviço.
- O layout deve manter a aparência geral da página e os demais elementos visuais que não fazem parte do escopo dessa alteração.

### FR2 - Seleção de serviço em etapa separada
- Quando o cliente preencher nome e telefone opcional, o sistema deve já mostrar as opções de serviço disponíveis.
- A escolha do serviço deve disparar a transição para a etapa de seleção de data.
- A área de datas deve substituir visualmente a seção de serviços, sem quebrar o restante da interface.
- A lógica interna de serviço deve continuar usando os serviços e preços já existentes no projeto.

### FR3 - Seleção de data em etapa separada
- Após escolher um serviço, o sistema deve mostrar as datas disponíveis.
- A seleção de data deve ocorrer em uma nova janela/etapa, em substituição à etapa de serviços.
- A lógica de disponibilidade já existente no backend deve ser preservada.
- Datas indisponíveis ou bloqueadas devem continuar sendo tratadas pela mesma regra atual.

### FR4 - Seleção de horário em etapa separada
- Ao escolher uma data, o sistema deve mostrar os horários disponíveis referentes a esse dia.
- O sistema de horários deve permanecer igual ao já implementado hoje.
- O cliente deve poder selecionar apenas horários válidos.

### FR5 - Confirmação do agendamento
- Quando o cliente escolher um horário válido, deve aparecer o botão de confirmação.
- Ao clicar em confirmar, o sistema deve seguir o fluxo atual de criação do agendamento no backend.
- A confirmação deve ser exibida em uma janela modal central com a mensagem exata:
  - “Seu agendamento foi confirmado e o barbeiro já foi notificado!”
- O modal deve possuir um botão de fechar no canto superior direito.

### FR6 - Retorno à página inicial
- Ao fechar a modal de confirmação, o cliente deve voltar para a página inicial.
- O cliente deve poder iniciar um novo agendamento imediatamente sem recarregar a página de forma quebrada.
- O estado do formulário deve resetar corretamente.

### FR7 - Notificação de lembrete para o cliente
- O sistema deve reutilizar a lógica já existente de lembretes web push.
- Quando faltar 5 minutos para o horário agendado, o cliente deve receber uma notificação web lembrando que o atendimento está próximo.
- O lembrete deve respeitar o horário que o cliente escolheu e a timezone do sistema, já configurada no projeto.
- Não deve haver duplicação indevida de lembretes para o mesmo agendamento.

### FR8 - Compatibilidade com o fluxo atual administrativo
- A criação, listagem e administração dos agendamentos devem continuar funcionado como antes.
- O backend deve continuar sendo responsável por validar os dados e persistir o agendamento.
- O fluxo do barbeiro e do painel administrativo não deve sofrer regressões.

## Requisitos não funcionais

### Usabilidade
- O novo fluxo deve ser claro, rápido e sem excesso de campos na tela inicial.
- A experiência deve funcionar bem em mobile e desktop.
- O layout deve manter um visual limpo e consistente com a identidade atual da aplicação.

### Acessibilidade
- Campos de texto devem ter labels claros.
- Os botões e áreas clicáveis devem manter contraste e tamanho adequados.
- A navegação por teclado e leitura por screen readers deve continuar funcional.

### Localização
- Todos os textos visuais novos devem estar em português do Brasil.
- Qualquer texto novo deve seguir o padrão i18n já utilizado no projeto.

### Segurança e privacidade
- O telefone do cliente deve continuar sendo tratado como dado opcional e com cuidado.
- Nenhuma credencial ou segredo deve ser exposto ao frontend.
- Todas as validações devem continuar sendo feitas no backend.

### Manutenção e custo
- A mudança deve manter o projeto de baixo custo e sem infraestrutura extra.
- Deve preservar a arquitetura serverless e o uso de recursos gratuitos.
- O código novo deve seguir o padrão do projeto e a organização feature-based.

## Casos de uso

### Caso de uso 1: cliente novo
- O cliente acessa a página.
- Entra com nome e telefone opcional.
- Seleciona um serviço.
- Escolhe uma data.
- Escolhe um horário.
- Confirma.
- Visualiza a modal de confirmação.
- Fecha a modal.
- Retorna à tela inicial para realizar outro agendamento.

### Caso de uso 2: cliente sem telefone
- O cliente não digita telefone.
- O agendamento segue normalmente, desde que o restante do payload seja válido.
- A aplicação continua a funcionar sem exigir o número como obrigatório.

### Caso de uso 3: lembrete de chegada
- O cliente agendou um horário para 15:00.
- Faltando 5 minutos, o sistema dispara a notificação web do lembrete.
- O cliente recebe o aviso sem exigir mudanças na experiência do atendente.

## Contrato de integração

### Frontend
- O frontend deve continuar consumindo os endpoints já existentes para criação de agendamento, leitura de disponibilidade e administração.
- A alteração visual não deve exigir um novo backend para a parte de apresentação.

### Backend
- A lógica atual de disponibilidade de datas e horários deve ser reutilizada.
- A criação do agendamento deve permanecer centralizada no backend para segurança e consistência.
- A lógica de lembrete deve reutilizar as rotinas já existentes de notificação web.

## Critérios de aceitação

- O cliente vê nome, telefone opcional e os serviços disponíveis na tela inicial.
- A seleção de serviço dispara uma etapa de datas.
- A seleção de data dispara uma etapa de horários.
- O sistema mantém a lógica atual de horários e disponibilidade.
- O botão de confirmação aparece após a escolha do horário.
- A mensagem visual de confirmação aparece no centro da tela e pode ser fechada no canto superior direito.
- Ao fechar a modal, o cliente volta à página inicial.
- O lembrete para 5 minutos antes do atendimento funciona com a lógica já existente.
- O restante da interface e a navegação principal permanecem intactos.
- Não há regressão no fluxo administrativo.
- A app continua em português e com a organização atual do projeto.

## Variáveis de ambiente

### Variáveis existentes que continuam sendo usadas
- `VITE_API_BASE_URL`
- `VITE_FIREBASE_API_KEY`
- `VITE_FIREBASE_AUTH_DOMAIN`
- `VITE_FIREBASE_PROJECT_ID`
- `VITE_FIREBASE_APP_ID`
- `FIREBASE_PROJECT_ID`
- `FIREBASE_CLIENT_EMAIL`
- `FIREBASE_PRIVATE_KEY`
- `VAPID_PUBLIC_KEY`
- `VAPID_PRIVATE_KEY`
- `VAPID_SUBJECT`
- `BARBERGS_TIME_ZONE`
- `BARBERGS_REMINDER_MINUTES_MIN`
- `BARBERGS_REMINDER_MINUTES_MAX`
- `META_WHATSAPP_*` (se aplicável ao ambiente atual)

### Novas variáveis esperadas para a fase de lembrete (se a configuração for explicitada)
- `BARBERGS_REMINDER_MINUTES_BEFORE=5` 
  - Descrição: quantidade de minutos antes do horário agendado em que o lembrete do cliente deve ser disparado.
  - Observação: se a estrutura atual já cobrir esse comportamento usando os intervalos existentes, esta variável pode ser considerada opcional e reutilizada sem nova infraestrutura.

> Importante: a implementação desta etapa deve priorizar a compatibilidade com o ambiente atual e evitar criar novos segredos ou dependências desnecessárias. Até o momento, não há necessidade de criar uma nova variável para a UI em si; a principal exigência da modificação é estrutural e visual, não de infraestrutura.

## Plano de implementação recomendado

1. Revisar o componente de agendamento atual para separar etapas visuais sem quebrar o estado global.
2. Ajustar o estado do formulário para guardar nome, telefone, serviço, data e horário em etapas isoladas.
3. Reaproveitar a lógica de disponibilidade e validação já existente no backend.
4. Adicionar a modal de confirmação visual após o envio bem-sucedido do agendamento.
5. Reutilizar o mecanismo existente de lembretes para notificação web antes do atendimento.
6. Validar o fluxo em mobile, desktop e em produção com o deploy da Vercel.

## Riscos e mitigação

- Risco: quebra do fluxo atual de agendamento devido a estado compartilhado.
  - Mitigação: manter o payload persistido e o estado local bem isolado por etapa.
- Risco: regressão na disponibilidade de horários.
  - Mitigação: reutilizar a lógica e os endpoints existentes sem alterar regras do backend.
- Risco: excesso de complexidade visual.
  - Mitigação: limitar a mudança apenas ao fluxo inicial e manter o restante da tela intacto.
- Risco: lembrete duplicado.
  - Mitigação: reaproveitar a lógica e garantir checagem do estado do agendamento antes de disparar a notificação.

## Conclusão

A v10 entrega uma experiência de agendamento mais moderna e simplificada, sem quebrar o que já funciona. O objetivo não é reescrever a aplicação, mas transformar a jornada de agendamento em um fluxo guiado, amigável e alinhado com os requisitos do barbeiro e do cliente.
