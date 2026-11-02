# Plano de testes do frontend

## Objetivo

Garantir que os formulários preservem suas regras de validação, conversões de dados e comportamentos de submissão durante refactors.

## Ferramentas

- Vitest para testes unitários e de componentes.
- React Testing Library para interagir com componentes pelo DOM, como um usuário.
- `@testing-library/jest-dom` para asserções de DOM.
- Playwright para fluxos completos no navegador e integração com a API.

## Prioridade 1 — base dos formulários

- `MoneyInput`: valor inicial, formatação BRL, centavos, zeros, valores inválidos e callback numérico.
- Schemas de produto: campos obrigatórios, preço, dimensões, categoria, tema opcional e imagens.
- Schema de cupom: percentual, valor fixo, limites e intervalo de datas.
- `AdminImagePicker`: selecionar, trocar, pré-visualizar e remover arquivo.
- Categoria e tema: criação, edição, status e mensagens de erro.
- Produto: criação e edição enviando IDs de categoria/tema, nunca os nomes.

## Prioridade 2 — componentes e integrações

- Selects de categoria, tema e status.
- Formulários de variantes e galeria de imagens.
- Campos de endereço e máscara de CEP.
- Filtros administrativos e paginação.
- Serviços administrativos com respostas de sucesso, erro e autenticação.

## Prioridade 3 — E2E

- Login administrativo.
- Criar categoria com imagem.
- Criar tema com imagem.
- Criar produto selecionando categoria e tema.
- Editar produto trocando o tema.
- Editar/remover imagem de categoria e tema.
- Upload via URL pré-assinada.

## Critérios para cada formulário

Cada formulário deve cobrir pelo menos:

1. Renderização dos campos principais.
2. Estado inicial e valores padrão.
3. Validação de campos obrigatórios.
4. Validação de limites e formatos.
5. Interação com inputs especiais.
6. Submissão com payload correto.
7. Estado de carregamento.
8. Erro da API e recuperação.

O comando `pnpm test:unit` usa `--passWithNoTests` temporariamente para manter o CI verde enquanto novos testes são adicionados. Quando a cobertura mínima estiver estabelecida, podemos remover essa opção e tornar a ausência de testes uma falha do pipeline.
