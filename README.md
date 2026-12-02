# Noto — inventário de notebooks

Aplicação web para listar, cadastrar, editar, excluir e pesquisar notebooks. Construída com Next.js, React, TypeScript, Tailwind CSS e componentes shadcn/ui; os dados são persistidos no MockAPI.

## Requisitos

- Node.js 20.9 ou superior
- Um projeto no [MockAPI](https://mockapi.io/)

## Configuração

O cliente já está conectado ao recurso `notebooks` do MockAPI, com os campos `id`, `marca` e `modelo`. O `id` é gerado pelo serviço. Não é necessário configurar variáveis para executar o deploy atual.

Para usar outra API, copie `.env.example` para `.env.local` e altere a URL base, sem `/notebooks` no final:

```env
NEXT_PUBLIC_MOCKAPI_BASE_URL=https://SEU-ID.mockapi.io
```

Instale as dependências e inicie o servidor local:

```bash
npm install
npm run dev
```

O cliente usa `GET`, `POST`, `PUT` e `DELETE` em `${NEXT_PUBLIC_MOCKAPI_BASE_URL}/notebooks`. Se a variável não estiver definida, usa o endpoint fornecido pelo projeto.

## Produção na Vercel

Com o repositório conectado à Vercel, cada atualização em `main` inicia um novo deploy. Não é necessário adicionar variáveis de ambiente para o endpoint MockAPI configurado.

O projeto também pode ser compilado e executado como servidor Node.js:

```bash
npm run build
npm start
```

## Scripts

- `npm run dev` — desenvolvimento local
- `npm run lint` — ESLint
- `npm run build` — build de produção
- `npm start` — servidor local de produção
