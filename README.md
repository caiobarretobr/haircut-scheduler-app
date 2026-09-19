# Barber GS

Aplicação de agendamento para uma barbearia com fluxo simples e responsivo, focada em celular e desktop. O sistema permite que o cliente escolha serviço, data e horário, enquanto o barbeiro mantém controle da agenda, bloqueios e atendimentos em painel administrativo.

## Visão geral

O projeto foi construído para reduzir o atrito do agendamento manual e manter a operação da barbearia organizada. A interface principal oferece:

- cadastro rápido de cliente com nome e telefone opcional
- seleção de serviços e combos
- visualização de datas disponíveis
- escolha de horários válidos
- confirmação visual do agendamento
- painel administrativo para controlar agenda e bloqueios
- notificações web e integrações de comunicação conforme a infraestrutura configurada

A arquitetura combina frontend em React + Vite + Material UI, backend serverless na Vercel e persistência em Firebase Firestore.

## Objetivos do produto

- permitir que clientes agendem sem depender de WhatsApp ou ligações manuais
- manter a agenda e os bloqueios centralizados no backend
- reduzir a carga cognitiva da tela inicial
- manter a operação simples, acessível e em português
- preservar a lógica de agendamento, disponibilidade e lembretes já existentes

## Stack utilizada

- Frontend: React, Vite, Material UI, i18next
- Backend/API: Vercel Serverless Functions
- Persistência: Firebase Firestore
- Autenticação: Firebase Authentication
- Notificações: Web Push e integração de comunicação externa configurável
- Hospedagem: Vercel

## Estrutura do projeto

- `src/app`: composição principal da aplicação e tema visual
- `src/features`: módulos por funcionalidade, como agendamento, conta e painel administrativo
- `src/features/shared`: utilitários, constantes e serviços compartilhados
- `src/i18n`: textos em português do Brasil
- `api`: funções serverless da Vercel
- `api/_lib`: helpers compartilhados pelas APIs
- `public`: arquivos estáticos e service worker
- `scripts`: utilitários e verificações operacionais
- `markdown-scripts`: documentação de requisitos, histórico e instruções de mudança

## Funcionalidades principais

### Agendamento do cliente

- formulário de nome e telefone opcional
- seleção de serviço disponível
- escolha de data e horário conforme disponibilidade
- confirmação do agendamento com feedback visual
- reset do fluxo para permitir outro agendamento imediatamente

### Painel administrativo

- autenticação administrativa segura
- visualização de agendamentos confirmados
- conclusão de atendimentos
- bloqueio de datas e horários específicos
- reativação de bloqueios

### Notificações e lembretes

- suporte a lembretes web push para clientes
- integração de comunicação externa configurável pelo ambiente do projeto
- alertas para o barbeiro conforme a lógica de negócio estabelecida

## Requisitos de ambiente

- Node.js 20 ou superior
- conta no Firebase com Firestore habilitado
- autenticação habilitada no Firebase para cliente/admin
- conta na Vercel para deploy e funções serverless

## Configuração de variáveis de ambiente

Mantenha todas as chaves, tokens, secrets e valores sensíveis somente no ambiente do deploy local ou da Vercel. Não commite segredos no repositório.

As variáveis devem seguir este padrão genérico:

```env
VITE_API_BASE_URL=https://your-api-domain.example
VITE_FIREBASE_API_KEY=your-firebase-web-api-key
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_APP_ID=your-app-id
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_CLIENT_EMAIL=service-account@example.iam.gserviceaccount.com
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
VAPID_PUBLIC_KEY=your-vapid-public-key
VAPID_PRIVATE_KEY=your-vapid-private-key
VAPID_SUBJECT=mailto:contato@yourdomain.example
BARBERGS_TIME_ZONE=America/Sao_Paulo
BARBERGS_REMINDER_MINUTES_MIN=0
BARBERGS_REMINDER_MINUTES_MAX=65
META_WHATSAPP_ACCESS_TOKEN=your-meta-token
META_WHATSAPP_PHONE_NUMBER_ID=your-meta-phone-number-id
META_WHATSAPP_VERIFY_TOKEN=your-meta-verify-token
META_WHATSAPP_TEMPLATE_NAME=your_template_name
META_WHATSAPP_TEMPLATE_LANGUAGE=pt_BR
```

> Os valores acima são exemplos ilustrativos. O projeto exige que cada ambiente tenha seus próprios segredos reais, mas eles nunca devem ser registrados em arquivos de documentação pública.

## Desenvolvimento local

```bash
npm install
nvm use 24
npm run dev
```

Para testar as funções serverless localmente, use:

```bash
vercel dev
```

## Scripts disponíveis

- `npm run dev`: inicia a aplicação em desenvolvimento
- `npm run build`: gera o build de produção
- `npm run preview`: visualiza o build gerado localmente
- `npm run lint`: valida o código com ESLint
- `node scripts/barbergscheck.mjs`: ajuda em verificações operacionais e lembretes

## Limite de funções serverless

O projeto mantém a arquitetura serverless e o número de endpoints públicos sob controle, respeitando o limite recomendado para o ambiente atual.

## Fluxo operacional

1. Cliente acessa a app e realiza o agendamento.
2. O frontend envia o payload para o backend.
3. O backend valida data, horário e regras de negócio.
4. A agenda é persistida no Firestore.
5. O barbeiro acompanha os atendimentos no painel administrativo.
6. A infraestrutura configurada pode disparar lembretes e integrações externas conforme o ambiente.

## Boas práticas adotadas

- organização por feature
- manutenção de estrutura simples e previsível
- uso de variáveis de ambiente para dados sensíveis
- foco em usabilidade e acessibilidade
- separação entre frontend, backend e regras de negócio

## Documentação complementar

- `markdown-scripts/prdv10.md`: documento atual de requisitos da experiência de agendamento
- `markdown-scripts/best-practices.md`: práticas de arquitetura e manutenção
- `markdown-scripts/tech-stack.md`: recomendações de stack e estrutura
- `markdown-scripts/modification.md`: histórico e alterações de interface

## Observações

Este README foi escrito para descrever a aplicação de forma segura e reutilizável, sem expor informações reais de produção, segredos, keys, tokens, senhas, números de telefone ou identificadores internos do projeto.
