# Avisos importantes para as modificações
- Mantenha a exigência de no máximo 12 funções serverless, não crie mais que isso
- Não crie o arquivo .env.example, se for para adicionar mais variáveis adicione à .env.local. Além disso, você não deve mexer nas variáveis existentes no .env.local, apenas adicionar as variáveis adicionais juntamente com o valor de cada uma
- antes de tudo, no terminal utilize a versao 24.0 do npm, usando "nvm use 24"

# Mudanças na interface visual
- Você vai fazer uma mudança na interface.
- Atualmente, as opções para fazer agendamento seguem um fluxo vertical.
- Preciso que você modifique. No primeiro momento em que o cliente acessar o link do aplicativo, ele de primeira vai ver duas caixas de texto para preencher nome e telefone (Deixe claro que não é obrigatório que o cliente digite seu número de telefone) e também os serviços disponíveis, mas ainda não deve ver ainda as datas
- Quando ele escolher e clicar em algum serviço disponível, uma nova janela é aí irá aparecer mostrando todas as DATAS disponíveis e substituindo a janela que mostra os serviços disponíveis
OBS: O sistema de horários deve permanecer o mesmo
- Ao escolher uma data disponível completamente ou parcialmente, deve acontecer o mesmo, uma nova janela mostrando os horários disponíveis dentro daquele dia em que o cliente escolheu.
- Ao escolher um horário disponível, deve aparecer um botão escrito confirmar
OBS: Mantenha todos os outros elementos intactos, não os mexa. Apenas modifique aquilo em que eu especifiquei acima, mas outros elementos, como a opção de clicar em "Escolher serviço" e "Ver planos" e também o rodapé da página.

# Confirmação visual
- Ao escolher um serviço, selecionar uma data, clicar em um horário disponível e clicar no botão de confirmar, deve aparecer uma mensagem visual em forma de uma pequena janela no centro da página, com a seguinte mensagem:
"Seu agendamento foi confirmado e o barbeiro já foi notificado!"
OBS: Essa nova pequena janela deve ter a opção de fechar no canto superior direito da mesma, podendo voltar para a página inicial
- Quando o cliente confirmar o agendamento, visualizar a mensagem de confirmação visual e fechar, ele irá voltar para a página inicial, onde ele vai poder fazer um outro agendamento.

# Notificação de lembrete para o cliente chegar cedo no seu corte de cabelo
- Reutilizar funções dentro da aplicação já existente para notificar o cliente via notificação web, toda vez que estiver faltando 5 minutos para um cliente ser atendido de acordo com o horário em que ele escolheu

# Ao final da atualização
- me informe quais são as variáveis novas que irei precisar adicionar no .env e no environment variable do vercel