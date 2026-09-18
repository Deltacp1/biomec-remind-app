# Responsáveis, progresso e conclusão individual

## O que será feito

- Aumentar o aviso “bolsas vão rolar” para ter a mesma presença visual do botão de check.
- Impedir que títulos, descrições ou nomes longos escapem dos cards, com quebra de texto e largura segura.
- Trocar o campo livre de responsável por uma seleção múltipla de discentes.
- Incluir “Todos” para selecionar todos os discentes cadastrados.
- Permitir cadastrar um novo discente pelo próprio seletor e reutilizá-lo nas próximas atividades.
- Manter atividades antigas funcionando, usando o responsável já salvo como compatibilidade.
- Ao clicar no check de uma atividade com vários responsáveis, abrir a lista e permitir confirmar um nome por vez.
- Bloquear visualmente os nomes já confirmados para que não possam ser marcados novamente.
- Exibir um progresso circular cinza com a porcentagem concluída.
- Mover a atividade para “Atividades concluídas” somente quando todos os responsáveis tiverem confirmado.
- Refletir o mesmo progresso e o estado final na página semanal.

## Banco de dados

Será preparado um SQL único para criar:

- cadastro de discentes;
- vínculo entre atividades e seus responsáveis;
- registro individual de conclusão;
- permissões públicas compatíveis com o funcionamento atual.

O SQL também preservará as atividades existentes e migrará seus responsáveis atuais para o novo formato quando possível.

## Validação

- Validar nomes e limites de texto antes de salvar.
- Impedir responsáveis duplicados e confirmações repetidas.
- Conferir o formulário, cards, progresso e páginas semanal/concluídas em telas grandes e pequenas.
