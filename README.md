# PET Biomecânica Lembretes

Crie uma aplicação web responsiva chamada "Sistema de Lembretes" para o grupo PET Biomecanica.

**OBJETIVO:** Um professor cadastra atividades/tarefas e os alunos visualizam no painel.

**ESTRUTURA DA PÁGINA (de cima para baixo):**

1. HEADER (topo):

   - Fundo branco

   - Texto "Sistema de Lembretes" à esquerda em negrito

   - Logo circular do grupo no canto direito (use um ícone de engrenagem como placeholder)

   - Borda inferior fina cinza

2. SEÇÃO DE CADASTRO (card branco centralizado):

   - Título: "Cadastro de Atividade" centralizado

   - Campo: "Atividade" (input texto, largura total)

   - Campo: "Descrição" (textarea, 3 linhas de altura)

   - Linha com dois campos lado a lado: "Responsável" (input texto) e "Data" (input date)

   - Campo: "Importância" (select com opções: Baixa, Média, Alta, Urgente)

   - Botão "Salvar atividade" azul (#1A56DB), alinhado à direita

   - Card com sombra suave e bordas arredondadas

3. PAINEL (abaixo do formulário):

   - Título "Painel" centralizado em negrito

   - Grade de cards:

     - Desktop: 4 colunas

     - Tablet: 2 colunas

     - Mobile: 1 coluna

   - Cada card:

     - Fundo amarelo/dourado (#F5C518) com bordas arredondadas

     - Título da atividade em negrito

     - Descrição em texto pequeno

     - Footer do card com: "• Responsável: [nome]" e "• Data: [data]"

     - Badge colorido de importância (verde=Baixa, amarelo=Média, laranja=Alta, vermelho=Urgente)

4. FOOTER (rodapé):

   - Fundo azul escuro (#1E3A8A)

   - Texto "PET BIOMECANICA" centralizado em branco, maiúsculas

**COMPORTAMENTO:**

- Ao clicar em "Salvar atividade", o card aparece no Painel imediatamente (sem recarregar a página)

- Os dados ficam salvos no estado local (useState no React)

- Validação: todos os campos obrigatórios devem estar preenchidos

- Se a data estiver a 2 dias ou menos, o card ganha uma borda vermelha piscando

**TECNOLOGIA:** React + Tailwind CSS. Não usar localStorage ainda.

**TIPOGRAFIA:** Fonte Inter ou similar, limpa e profissional.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/9a291eb4-d240-447e-80bc-4a4c09386ad0).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
