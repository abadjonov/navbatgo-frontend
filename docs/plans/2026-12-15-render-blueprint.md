# Reja: Render Blueprint (`render.yaml`) sozlamasini qo'shish

- **Sana:** 2026-12-15
- **Holat:** ✅ Bajarildi

## Maqsad
NavbatGo Frontend'ni Render'ga qo'lda sozlamasdan **New + → Blueprint** orqali avtomatik deploy qilish uchun loyiha ildiziga `render.yaml` faylini qo'shish (`runtime: static`, build buyrug'i, `VITE_API_BASE_URL`, SPA `/*` → `/index.html` rewrite va asosiy xavfsizlik/kesh header'lari bilan).

## O'zgaradigan fayllar
- `[NEW]` `render.yaml` — Render Static Site Blueprint konfiguratsiyasi:
  - `type: web`, `runtime: static`, `name: navbatgo-frontend`
  - `buildCommand: npm ci && npm run build`, `staticPublishPath: ./dist`
  - `envVars`: `VITE_API_BASE_URL=https://navbatgo.onrender.com`
  - `routes`: `type: rewrite`, `source: /*`, `destination: /index.html` (SPA deep-link/refresh himoyasi)
  - `headers`: `/assets/*` uchun immutable kesh va `/*` uchun bazaviy xavfsizlik header'lari (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`)

*(Taqiqlangan fayllar: `schema.yml`, `.agent/`, `.agents/` — tegilmaydi.)*

## Paketlar va buyruqlar
Yangi npm paket o'rnatilmaydi.
- `npm.cmd run format`
- `npm.cmd run typecheck`
- `npm.cmd run lint`
- `npm.cmd run test -- --run`
- `npm.cmd run build`

## API / Domen tafsilotlari
- Frontend build paytida `VITE_API_BASE_URL=https://navbatgo.onrender.com` dan foydalanadi.
- Deploy qilingach, Render bergan yakuniy frontend domenini (`https://navbatgo-frontend.onrender.com`) backend xizmatining CORS originlar ro'yxatiga qo'shish zarur.

## Xavflar va ochiq savollar
- Agar repoda `render.yaml` monorepo ildizida emas, alohida `navbatgo-frontend` reposining ildizida bo'lsa, Render Blueprint uni avtomatik taniydi (monorepo bo'lsa `rootDir: navbatgo-frontend` qo'shish kerak bo'ladi).

## Tekshirish rejasi
- [x] `render.yaml` YAML sintaksisi to'g'ri va Prettier formatidan o'tadi
- [x] `npm.cmd run typecheck`, `lint`, `test -- --run`, `build` (0 xato)
- [x] `git status` — `schema.yml`, `.agent/`, `.agents/` o'zgarmagan
