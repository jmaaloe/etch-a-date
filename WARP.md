# WARP.md

This file provides guidance to WARP (warp.dev) when working with code in this repository.

## Common Commands

| Action | npm                  | yarn     | pnpm     | bun     |
|--------|----------------------|----------|----------|---------|
| Development Server | npm run dev          | yarn dev | pnpm dev | bun dev |
| Build for Production | npm run build        | yarn build | pnpm build | bun build |
| Start Production Server | npm run start        | yarn start | pnpm start | bun start |

## Architecture Overview

- **App Router (app/):**
  - `layout.tsx` defines global layout; `page.tsx` is the main entry point for `/`.
  - Styles: `globals.css` applies global Tailwind styles.
  - API routes live under `app/api/`: here, `interpret-date/route.ts` implements a POST endpoint for image interpretation via OpenAI.

- **Public Assets (public/):**
  - Static files (SVGs, icons) served at runtime.

- **Configuration:**
  - `next.config.ts` holds Next.js settings (currently default).
  - `tsconfig.json` configures TypeScript paths, strict mode, and JSX handling.
  - `postcss.config.mjs` enables Tailwind CSS via PostCSS.

> Note: No linter or test framework is currently configured in this project.
