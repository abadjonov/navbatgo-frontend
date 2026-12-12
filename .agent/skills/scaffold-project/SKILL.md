---
name: scaffold-project
description: >-
  NavbatGo frontend loyihasini noldan yaratish (Vite + React + TypeScript,
  Tailwind CSS, shadcn/ui, TanStack Query, axios, openapi-typescript, Vitest,
  ESLint, Prettier) va asosiy papka tuzilmasini tayyorlash uchun runbook.
  Loyiha hali scaffold qilinmagan bo'lganda yoki asosiy infratuzilma
  o'rnatilayotganda ishlatiladi.
---

# Frontend loyihasini scaffold qilish

> Faqat tasdiqlangan reja doirasida ishlatiladi (`01-plan-first.md`).
> `.agents/`, `.agent/` va `schema.yml` fayllariga **tegma**.

## Oldindan tekshirish
- `node --version` (≥ 20) va `npm --version` ishlayotganini tekshir.
- Loyiha ildizida `schema.yml` mavjudligini tasdiqla.
- Eslatma: Windows PowerShell 5.1 da `&&` ishlamaydi — `;` ishlat va `$LASTEXITCODE` ni tekshir.

## Qadamlar

1. **Vite + React + TS yaratish**
   - Loyiha ildizi bo'sh emas (`schema.yml`, `.agent/`, `.agents/` bor), shuning uchun vaqtinchalik papkada scaffold qilib, kerakli fayllarni ildizga ko'chir yoki `package.json`, `index.html`, `vite.config.ts`, `tsconfig*.json`, `src/` ni aniq yarat. Mavjud fayllarni ustidan yozma.

2. **Asosiy paketlarni o'rnatish**
   - Runtime:
     `npm install react-router @tanstack/react-query axios react-hook-form zod @hookform/resolvers dayjs lucide-react sonner clsx tailwind-merge class-variance-authority`
   - Dev:
     `npm install -D tailwindcss @tailwindcss/vite openapi-typescript vitest jsdom @testing-library/react @testing-library/jest-dom @testing-library/user-event prettier eslint-config-prettier @types/node`

3. **Path alias va TypeScript (`strict`)**
   - `tsconfig.json` / `tsconfig.app.json`: `"strict": true`, `"baseUrl": "."`, `"paths": { "@/*": ["./src/*"] }`.
   - `vite.config.ts`: `@tailwindcss/vite` plagini va `resolve.alias: { "@": path.resolve(__dirname, "./src") }`.

4. **Tailwind CSS va shadcn/ui**
   - `src/index.css` ga Tailwind importi va tema tokenlari.
   - `components.json` sozla (`ui` papkasi: `src/shared/ui`, `utils`: `src/shared/lib/cn.ts`).
   - Dastlabki asosiy UI komponentlar: `npx shadcn@latest add button input label card badge skeleton dialog alert-dialog sonner`.

5. **NPM scriptlar (`package.json`)**
   - `"dev": "vite"`
   - `"build": "tsc -b && vite build"`
   - `"typecheck": "tsc --noEmit"`
   - `"lint": "eslint ."`
   - `"format": "prettier --write ."`
   - `"test": "vitest"`
   - `"gen:api": "openapi-typescript ./schema.yml -o src/shared/api/generated/schema.d.ts"`

6. **Muhit fayllari va `.gitignore`**
   - `.env.example`: `VITE_API_BASE_URL=http://127.0.0.1:8000` (izohda prod URL: `https://navbatgo.onrender.com`).
   - `.env.local` ni `.gitignore` ga qo'sh; `src/shared/api/generated/` git'da saqlanishi yoki build oldidan generatsiya qilinishini hujjatla.

7. **Tayanch infratuzilma (`src/`)**
   - `npm run gen:api` ni ishga tushir va `src/shared/api/generated/schema.d.ts` yaratilganini tekshir.
   - `src/shared/api/client.ts` (axios + refresh queue) va `src/shared/api/errors.ts` (`ApiError`).
   - `src/shared/lib/date.ts` (`dayjs` + `utc` + `timezone`, default `Asia/Tashkent`) va `format.ts` (narx, telefon).
   - `src/shared/i18n/uz.ts` + `t()` yordamchisi.
   - `src/app/providers.tsx` (`QueryClientProvider`, `AuthProvider`, `Toaster`) va `src/app/router.tsx`.
   - Vitest sozlamasi (`vitest.config.ts` yoki `vite.config.ts`, `jsdom` + `@testing-library/jest-dom`).

8. **Loyiha pasportini yangilash**
   - `.agent/rules/00-project-overview.md` dagi "Joriy holat" bo'limini yangila.
   - Agar foydalanuvchi xohlasa: `.agent/hooks.json` dagi `frontend-lint` ni `enabled: true` qil.

## Tekshirish
- `npm run gen:api` → `schema.d.ts` xatosiz yaratiladi.
- `npm run typecheck`, `npm run lint`, `npm run test -- --run`, `npm run build` — hammasi exit code 0.
- `npm run dev` — bosh sahifa konsol xatosiz ochiladi.
