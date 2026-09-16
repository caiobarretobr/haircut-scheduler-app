# Avisos importantes para as modificações
- Remova qualquer relação que a aplicação tenha com a API do callmebot, ele não será mais utilizado
- Mantenha a exigência de no máximo 12 funções serverless, não crie mais que isso
- Não crie o arquivo .env.example, se for para adicionar mais variáveis adicione à .env.local. Além disso, você não deve mexer nas variáveis existentes no .env.local, apenas adicionar as variáveis adicionais juntamente com o valor de cada uma

# Whatsapp meta API integration
A partir de agora, o aplicativo vai ter uma nova função: notificar o whatsapp do barbeiro toda vez que alguém fizer o agendamento. 
PRINCIPAL FUNÇÃO:
- Toda vez que um cliente completar um agendamento, o aplicativo irá chamar a API oficial de whatsapp da Meta, e a API irá enviar uma mensagem via whatsapp para o telefone do barbeiro
- A mensagem enviada conterá as informações do agendamento de cada cliente.
- Dados da mensagem:
    "Novo agendamento confirmado!"
    - nome do cliente
    - serviço escolhidas
    - data e hora escolhidas

DETALHES IMPORTANTES
- O telefone do barbeiro é 81 9379-6278
- O telefone no qual ficará cadastrado na API para enviar as mensagens via whatsapp é `81 9176-6920`
- O app da meta já está criado, e é a partir dele que você chamará a API.

# Utilizar funções já existentes
Agora, para fazer todas essas mudanças na prática, você deve utilizar todas as funções, códigos, integrações já existentes no aplicativo atual, para evitar duplicatas e paroveitar o que já existe no próprio aplicativo:
Utilize:
- Qual banco de dados é usado?
- Se existe algum mecanismo de eventos/gatilhos já implementado, utilize-o
- Como funciona a notificação Web Push já existente? Ela é disparada de onde? Esse ponto pode ser o MESMO lugar onde a notificação WhatsApp deve ser adicionada.
- onde ficam as variáveis de ambiente/segredos do projeto hoje? (.env, painel do provedor de hospedagem, etc.)
- Existe alguma camada de "serviços" ou "integrações" já isolada no código (ex: pasta services/ , integrations/ , lib/ )? A notificação deve entrar nessa mesma camada, seguindo o padrão já usado.
- aproveite o formato dos dados de um agendamento hoje (nomes de campos: clientName ou nomeCliente ? service ou servico ?)

# Callback
- Adicione uma rota de callback para ser implementada com a API da meta. Ela precisa ter suporte a GET para verificação da Meta e POST para receber eventos.

# Token do aplicativo
- Ao criar e desenvolver essa parte da aplicação, uma informação importante para o funcionamento da api é o token que irei utilizar. Será: EAGSZAIpckKlUBSZAZB574iDeWgmptskJPliADTYPdx6sabY3zURSq3FUGUduHZAp7XtGvSqvPWob18IaHUX7erlmQPsS5dyloobCHcp210lLHTl16nFRWXh1DZA1jVEK2MtL9xU5Gzy3XWn80csZC1pJimhUlD9GWwx55OZB6yxnF66bVtuSQIdsaFTmSnIZCDZAppq4WQwfqzYauUZBwfGnDzGvEaYPCj79FIFeIpjJLvJoKWb8XMt5YwXU4ClZBK3Q655JauxqHvxxO0hDYak2lxieIZBhOQZDZD

# Observação
Eu irei primeiro fazer modificações dentro do aplicativo para adicionar a função de notificar o whatsapp do barbeiro via API meta oficial whatsapp. Após fazer as modificações necessárias, eu irei adicionar o url de callback no aplicativo na suíte da meta e concluir com essa etapa. A partir disso, o aplicativo já deve estar funcionando com essa nova funcionalidade rodando perfeitamente.

# Ao final da atualização
- me informe quais são as variáveis novas que irei precisar adicionar no .env e no environment variable do vercel
- me informe qual o url de callback para que eu possa adicioná-lo no app da meta e assim prosseguir com a configuração da API da meta.