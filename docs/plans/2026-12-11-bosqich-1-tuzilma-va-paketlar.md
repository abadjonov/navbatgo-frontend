# Reja: Bosqich 1 (Tuzilma va paketlar — `PLAN.md` 26–29-bandlar)

- **Sana:** 2026-12-11
- **Holat:** ✅ Bajarildi

## Maqsad
`PLAN.md` dagi **Bosqich 1 — "Tuzilma va paketlar"** bo'limini (26–29-bandlar) bajarish: loyiha ildizida Vite + React + TypeScript (`strict: true`) va `@/` path aliasini sozlash, barcha kerakli runtime va dev paketlarni o'rnatish, Tailwind CSS v4 + shadcn/ui bazaviy UI komponentlarini qo'shish hamda `package.json` scriptlari, ESLint/Prettier, Vitest, `.env.example` va `.gitignore` fayllarini tayyorlash.

*(Bosqich 1 ning keyingi bo'limi — 32–41-bandlar: `gen:api`, `client.ts`, `errors.ts`, `date.ts`, `format.ts`, `uz.ts`, `providers.tsx`, `router.tsx` va layoutlar — alohida keyingi reja bilan bajariladi.)*

## O'zgaradigan fayllar
- `[NEW]` `package.json` — loyiha sozlamalari, runtime/dev paketlar va scriptlar (`dev`, `build`, `preview`, `typecheck`, `lint`, `format`, `test`, `gen:api`).
- `[NEW]` `package-lock.json` — `npm install` natijasida yaratiladigan lockfile.
- `[NEW]` `index.html` — Vite SPA kirish fayli (`lang="uz"`, `<div id="root">`, `/src/main.tsx`).
- `[NEW]` `tsconfig.json` — asosiy TypeScript konfiguratsiyasi (project references + shadcn CLI uchun `@/*` alias).
- `[NEW]` `tsconfig.app.json` — ilova kodi uchun TS sozlamalari (`strict: true`, `@/*` path alias, `react-jsx`, Vitest/jest-dom tiplari).
- `[NEW]` `tsconfig.node.json` — `vite.config.ts` uchun Node TS sozlamalari (`strict: true`).
- `[NEW]` `vite.config.ts` — Vite (`@vitejs/plugin-react`, `@tailwindcss/vite`, `@/` alias) va Vitest (`jsdom`, `src/test/setup.ts`) konfiguratsiyasi.
- `[NEW]` `eslint.config.js` — ESLint flat config (TypeScript, React Hooks, React Refresh, Prettier mosligi; `no-explicit-any` va `no-console` qoidalari; `dist/` va `src/shared/api/generated/` ignore; `src/shared/ui/**` uchun `react-refresh` istisnosi).
- `[NEW]` `.prettierrc` va `[NEW]` `.prettierignore` — Prettier formatlash qoidalari (`schema.yml`, `.agent`, `.agents`, `dist`, `src/shared/api/generated` tegilmaydi).
- `[NEW]` `components.json` — shadcn/ui konfiguratsiyasi (`ui`: `@/shared/ui`, `utils`: `@/shared/lib/cn`, `css`: `src/index.css`).
- `[NEW]` `.env.example` — `VITE_API_BASE_URL=http://127.0.0.1:8000` (izohda prod: `https://navbatgo.onrender.com`).
- `[NEW]` `.gitignore` — `node_modules/`, `dist/`, `.env.local`, `.env.*.local`, `coverage/`, log va IDE fayllari.
- `[NEW]` `src/index.css` — Tailwind CSS v4 (`@import "tailwindcss";`) va shadcn/ui tema tokenlari.
- `[NEW]` `src/vite-env.d.ts` — Vite client va `ImportMetaEnv` (`VITE_API_BASE_URL`) tiplari.
- `[NEW]` `src/main.tsx` — React ilovasi kirish nuqtasi (`StrictMode`, `App`, `index.css`).
- `[NEW]` `src/App.tsx` — minimal skelet komponent (`export function App()`, build/dev tekshiruvi uchun).
- `[NEW]` `src/shared/lib/cn.ts` — `clsx` + `tailwind-merge` yordamchisi.
- `[NEW]` `src/test/setup.ts` — Vitest global setup (`@testing-library/jest-dom/vitest`).
- `[NEW]` `src/shared/lib/cn.test.ts` — `cn()` va Vitest (`jsdom`) ishlashini tasdiqlovchi minimal unit test.
- `[NEW]` `src/shared/ui/*.tsx` — shadcn/ui bazaviy komponentlari (`button`, `input`, `label`, `card`, `badge`, `skeleton`, `dialog`, `alert-dialog`, `select`, `tabs`, `switch`, `textarea`, `sonner`).
- `[MODIFY]` `PLAN.md` — barcha tekshiruvlar muvaffaqiyatli o'tgach 26–29-bandlarni `- [x]` qilib belgilash va progress jadvalini `4 / 12` (`🚧 Jarayonda`) ga yangilash.

*(Taqiqlangan fayllar: `schema.yml`, `.agent/`, `.agents/` — hech qaysi biri o'zgartirilmaydi.)*

## Paketlar va buyruqlar
PowerShell 5.1 da `.ps1` skriptlar o'chirilgani sababli buyruqlar `npm.cmd` va `npx.cmd` orqali ishga tushiriladi (tizimda Node `v24.15.0`, npm `11.12.1` mavjud).

- **Runtime paketlar:**
  `react`, `react-dom`, `react-router`, `@tanstack/react-query`, `axios`, `react-hook-form`, `zod`, `@hookform/resolvers`, `dayjs`, `lucide-react`, `sonner`, `clsx`, `tailwind-merge`, `class-variance-authority`
  *(hamda `shadcn@latest add` qo'shadigan Radix UI primitivlari, masalan `radix-ui` / `@radix-ui/react-*`)*
- **Dev paketlar:**
  `vite`, `@vitejs/plugin-react`, `typescript`, `@types/react`, `@types/react-dom`, `@types/node`, `tailwindcss`, `@tailwindcss/vite`, `tw-animate-css` *(shadcn animatsiyalari uchun kerak bo'lsa)*, `openapi-typescript`, `vitest`, `jsdom`, `@testing-library/react`, `@testing-library/jest-dom`, `@testing-library/user-event`, `eslint`, `@eslint/js`, `globals`, `typescript-eslint`, `eslint-plugin-react-hooks`, `eslint-plugin-react-refresh`, `eslint-config-prettier`, `prettier`
- **Buyruqlar:**
  1. `npm.cmd install ...` (runtime paketlar)
  2. `npm.cmd install -D ...` (dev paketlar)
  3. `npx.cmd shadcn@latest add button input label card badge skeleton dialog alert-dialog select tabs switch textarea sonner --yes`
  4. Tekshiruv: `npm.cmd run typecheck`, `npm.cmd run lint`, `npm.cmd run test -- --run`, `npm.cmd run build`

## API / Domen tafsilotlari
- Ushbu bosqichda backend endpointlariga ulanish qilinmaydi; faqat `package.json` ga `"gen:api": "openapi-typescript ./schema.yml -o src/shared/api/generated/schema.d.ts"` scripti va `.env.example` dagi `VITE_API_BASE_URL` tayyorlanadi.
- `schema.yml` fayliga tegilmaydi.

## Xavflar va ochiq savollar
1. **shadcn/ui komponentlar ro'yxati (13 ta vs 9 ta):** `README.md` (181-qator) 13 ta bazaviy komponentni (`button`, `input`, `label`, `card`, `badge`, `skeleton`, `dialog`, `alert-dialog`, `select`, `tabs`, `switch`, `textarea`, `sonner`), `scaffold-project` skilli esa 9 tasini (`select`, `tabs`, `switch`, `textarea` siz) ko'rsatgan. **Taklif:** barcha 13 tasini hoziroq qo'shish (keyingi bosqichlarda qo'shimcha o'rnatishsiz tayyor turadi).
2. **`sonner.tsx` va `next-themes`:** shadcn'ning default `sonner` komponenti ba'zan `next-themes` import qiladi. Bu Vite + React SPA bo'lgani uchun `next-themes` o'rnatilmaydi — agar generatsiya qilingan `src/shared/ui/sonner.tsx` uni ishlatsa, yorug' tema (`theme="light"`) bilan toza Vite versiyasiga moslashtiriladi.
3. **`src/shared/api/generated/` git holati:** `schema.d.ts` keyingi bosqichda yaratilganda git'da saqlanishi tavsiya etiladi (yangi clone va CI uchun qulay), shuning uchun `.gitignore` ga qo'shilmaydi (boshqacha xohlasangiz ayting).
4. **`typecheck` scripti:** Project references (`tsconfig.json` → `tsconfig.app.json`, `tsconfig.node.json`) ishlatilganda oddiy `tsc --noEmit` 0 ta faylni tekshiradi. Shuning uchun `"typecheck"` scripti `"tsc -p tsconfig.app.json --noEmit && tsc -p tsconfig.node.json --noEmit"` qilib sozlanadi, `"build"` esa `"tsc -b && vite build"` bo'ladi — ikkalasi ham barcha TS fayllarini real tekshiradi.
5. **Tarmoq ruxsati:** `npm.cmd install` va `npx.cmd shadcn@latest` npm registry'ga ulanadi (sandbox tarmoqni bloklasa, tarmoqqa ruxsat bilan qayta ishga tushirish talab etiladi).

## Tekshirish rejasi
- [x] `npm.cmd run typecheck` (0 xato)
- [x] `npm.cmd run lint` (0 xato va 0 ogohlantirish)
- [x] `npm.cmd run test -- --run` (`cn.test.ts` o'tadi)
- [x] `npm.cmd run build` (`dist/` muvaffaqiyatli yig'iladi)
- [x] `git status` — `schema.yml`, `.agent/`, `.agents/` o'zgarmagan, faqat rejada ko'rsatilgan fayllar yaratilgan/yangilangan
- [ ] Qo'lda tekshirish: `npm.cmd run dev` bilan sahifa xatosiz ochilishi
