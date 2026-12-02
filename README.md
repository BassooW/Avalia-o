# Noto — inventário de notebooks

Aplicação web para listar, cadastrar, editar, excluir e pesquisar notebooks. Construída com Next.js, React, TypeScript, Tailwind CSS e componentes shadcn/ui; os dados são persistidos no MockAPI.

## Requisitos

- Node.js 20.9 ou superior
- Um projeto no [MockAPI](https://mockapi.io/)

## Configuração

1. O recurso configurado no MockAPI é `notebooks`, com os campos `marca` e `modelo`. O campo `id` é gerado pelo serviço.
2. Copie `.env.example` para `.env.local`. O endpoint já está configurado; se precisar alterá-lo, informe a URL base do projeto, sem `/notebooks` no final:

   ```env
   NEXT_PUBLIC_MOCKAPI_BASE_URL=https://6b10a6141d9340df4e95d71d.mockapi.io
   ```

3. Instale as dependências e inicie o servidor local:

   ```bash
   npm install
   npm run dev
   ```

O cliente usa `GET`, `POST`, `PUT` e `DELETE` em `${NEXT_PUBLIC_MOCKAPI_BASE_URL}/notebooks`.

## Produção na Vercel

Importe este repositório na Vercel e configure `NEXT_PUBLIC_MOCKAPI_BASE_URL` nas variáveis de ambiente de **Production**, **Preview** e **Development**. A variável é incorporada durante o build: faça um novo deploy sempre que alterá-la.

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
