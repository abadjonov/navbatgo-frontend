# Reja: `README.md` ga to'liq frontend rivojlantirish rejasini yozish

- **Sana:** 2026-12-11
- **Holat:** ✅ Bajarildi

## Maqsad
`schema.yml` (NavbatGo OpenAPI 3.1) shartnomasiga to'liq mos keladigan, bosqichma-bosqich frontend rivojlantirish rejasini loyiha ildizidagi `README.md` fayliga yozish. Ushbu `README.md` keyingi barcha frontend bosqichlari uchun yagona yo'l xaritasi (roadmap), arxitektura va API qamrovi qo'llanmasi bo'lib xizmat qiladi.

## O'zgaradigan fayllar
- `[NEW]` `README.md` — NavbatGo frontend loyihasining to'liq rivojlantirish rejasi va texnik yo'l xaritasi (o'zbek tilida, lotin alifbosida).

*(Hech qanday kod, `package.json`, `schema.yml`, `.agent/`, `.agents/`, `PLAN.md` yoki `agent_plan.md` o'zgartirilmaydi.)*

## Paketlar va buyruqlar
Yo'q — faqat `README.md` hujjati yaratiladi.

## `README.md` tuzilmasi va API / Domen qamrovi

1. **Loyiha haqida va auditoriya**
   - NavbatGo mahsulot tavsifi, 3 ta rol: mehmon, `client` (mijoz), `provider` (xizmat ko'rsatuvchi).
   - Backend API manbasi: `schema.yml` (OpenAPI 3.1, v1.0.0), prod (`https://navbatgo.onrender.com`) va lokal (`http://127.0.0.1:8000`) serverlar.
2. **Texnologik stack va arxitektura**
   - Stack jadvali (Vite, React, TypeScript `strict`, React Router, Tailwind CSS, shadcn/ui, TanStack Query, axios, `openapi-typescript`, react-hook-form, zod, dayjs `Asia/Tashkent`, Vitest + Testing Library, ESLint + Prettier).
   - Feature-based `src/` papka tuzilmasi (`app/`, `pages/`, `features/`, `shared/`) va import qoidalari.
   - Til strategiyasi (`src/shared/i18n/uz.ts` — o'zbek lotin, i18n ga tayyor).
3. **Route xaritasi, layoutlar va rol guardlari**
   - Barcha 13 ta route (`/`, `/providers/:providerId`, `/login`, `/register`, `/me/appointments`, `/me/appointments/:appointmentId`, `/cabinet`, `/cabinet/profile`, `/cabinet/services`, `/cabinet/working-hours`, `/cabinet/slots`, `/cabinet/appointments`, `/settings`, `*`).
   - 3 ta layout (`PublicLayout`, `ClientLayout`, `CabinetLayout`) va 4 ta guard (`RequireGuest`, `RequireAuth`, `RequireRole`, `RequireProviderProfile`).
4. **Backend API shartnomasi va biznes qoidalari (`schema.yml` bo'yicha)**
   - 33 ta endpoint qamrovi xulosasi (31 ta frontend endpointi + 1 ta faqat bot `/telegram/confirm` + 1 ta `/health`).
   - Auth oqimi: `form-urlencoded` login, `access_token` xotirada + `refresh_token` `localStorage` da, navbatli 401 refresh, register'dan keyin avto-login.
   - `ApiError` normalizatsiyasi (`{detail, code}` + 422 `fieldErrors`), barcha 13 ta biznes xato kodi va UI reaksiyalari.
   - Mermaid holat diagrammasi (`pending` → `confirmed` → `completed`/`cancelled`), slot qoidalari (`available`/`booked`/`blocked`), 7 kunlik ish vaqti (`weekday` 0..6), formatlash (`+05:00`, so'm, `^\+998\d{9}$`).
5. **Bosqichma-bosqich amalga oshirish rejasi (8 bosqich, har birida endpointlar, ekranlar, testlar va "Tayyor" mezoni):**
   - **Bosqich 1 — Scaffold va tayanch infratuzilma:** Vite + React + TS, Tailwind + shadcn/ui, `gen:api`, axios + refresh queue, `ApiError`, `date.ts`, `format.ts`, `uz.ts`, `providers.tsx`, `router.tsx`, Vitest/ESLint/Prettier.
   - **Bosqich 2 — Auth va guardlar (5 endpoint):** `/login`, `/register`, `AuthContext`, `GET /auth/me`, refresh oqimi, guardlar.
   - **Bosqich 3 — Ochiq katalog (4 endpoint):** `/` (kategoriya, qidiruv, URL pagination), `/providers/:providerId` (profil, faol xizmatlar, sana + `service_id` bo'yicha bo'sh slotlar), 404.
   - **Bosqich 4 — Band qilish va mijoz navbatlari (4 endpoint):** `POST /appointments` (tasdiqlash modali, `slot_not_available` qayta yuklash, mehmon redirect), `/me/appointments` (status filtr, pagination), `/me/appointments/:appointmentId` (tafsilot, bekor qilish tarixi, ixtiyoriy sabab bilan bekor qilish).
   - **Bosqich 5 — Provider kabineti: Onboarding, Profil, Xizmatlar, Ish vaqti (9 endpoint):** `RequireProviderProfile` (`profile_required` → onboarding), `/cabinet` (4 qadamli checklist), `/cabinet/profile`, `/cabinet/services` (CRUD + `service_has_appointments` → nofaol qilish), `/cabinet/working-hours` (7 kun, dam olish kuni, `PUT`).
   - **Bosqich 6 — Provider kabineti: Slotlar va Navbatlar (8 endpoint):** `/cabinet/slots` (filtrlar, generatsiya ≤30 kun `{created, skipped}`, qo'lda `+05:00` yaratish, `available ↔ blocked`, o'chirish, `booked` himoyasi), `/cabinet/appointments` (status/sana/pagination, mijoz kontaktlari, `confirm`, majburiy sabab 3–500 bilan `cancel`).
   - **Bosqich 7 — Sozlamalar va Telegram (2 endpoint):** `/settings` (`PATCH /auth/me`), `telegram_linked`, `POST /telegram/link` deep-link + oynaga qaytganda `["auth","me"]` refetch.
   - **Bosqich 8 — Sifat, test, responsivlik va deploy:** mobil (375px) / desktop (1280px), a11y, Vitest unit/integration testlar, Playwright MCP tekshiruvi, Render cold-start (30s timeout) va production build.
6. **Ishga tushirish va ish jarayoni**
   - `.env.local` sozlash, `npm` buyruqlari jadvali, `.agent/` (`plan-first` va `verify-frontend`) qoidalari.

## Xavflar va ochiq savollar
- Loyiha ildizida bo'sh `PLAN.md` (0 bayt) va avvalgi `agent_plan.md` mavjud — hozircha ularga tegilmaydi (xohlasangiz alohida tozalaymiz).
- `README.md` dagi barcha 31 ta frontend endpointi `schema.yml` bilan 100% mos bo'lishi skript orqali tekshiriladi.

## Tekshirish rejasi
- [x] `README.md` dagi barcha 31 ta frontend endpoint (+ 2 ta cheklangan: `/telegram/confirm`, `/health`) `schema.yml` dagi 33 operatsiyaga mos ekanini Node skript bilan tekshirish.
- [x] `README.md` dagi biznes xato kodlari (13 ta), route'lar (13 ta) va Mermaid diagrammalar sintaksisini ko'zdan kechirish.
- [x] `git status` — faqat `docs/plans/2026-12-11-readme-frontend-plan.md` va `README.md` qo'shilgani, `schema.yml` hamda `.agents/` o'zgarmaganini tasdiqlash.
