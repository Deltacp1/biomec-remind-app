# Confirmação de exclusão e conclusão reversível

## O que será feito

- Exibir uma confirmação com “Tem certeza?” antes de excluir qualquer atividade, com opções claras para cancelar ou excluir.
- Transformar a lista de responsáveis em um controle reversível: clicar em um nome pendente marca a conclusão; clicar novamente em um nome concluído desfaz a conclusão.
- Atualizar imediatamente o progresso circular, o estado do card e a página semanal após cada alteração.
- Quando a última pessoa concluir, manter uma opção de desfazer para evitar que a atividade fique inacessível após sair do Painel.

## Banco de dados

- Atualizar a função de conclusão para alternar o nome dentro da lista de concluídos.
- Recalcular automaticamente o estado final e a data de conclusão ao marcar ou desmarcar.
- Entregar o SQL necessário para copiar e executar no banco.

## Validação

- Conferir que cancelar a exclusão preserva o card e confirmar realmente o remove.
- Conferir marcação, desmarcação, porcentagem e retorno de uma atividade concluída ao Painel.
- Validar em telas grandes e pequenas.
