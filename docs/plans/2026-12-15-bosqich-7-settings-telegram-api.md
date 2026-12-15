# Reja: Bosqich 7 (1-qism) — Shaxsiy profilni tahrirlash va Telegram link API va querylari (`PLAN.md` 155–156-bandlar)

- **Sana:** 2026-12-15
- **Holat:** ✅ Bajarildi

## Maqsad
`PLAN.md` dagi **Bosqich 7** ning **API va querylar** bo'limini (155–156-bandlar, jami 2 ta endpoint) `schema.yml` asosida ulash: `PATCH /api/v1/auth/me` (`UserUpdate`, `additionalProperties: false`) uchun API va `["auth", "me"]` cache yangilovchi mutation hooki hamda `POST /api/v1/telegram/link` (`TelegramLinkResponse`) uchun alohida `src/features/telegram/` moduli va Vitest unit testlarini yozish.

## O'zgaradigan fayllar
- `[MODIFY]` `src/shared/api/query-keys.ts` — `authQueryKeys` (`all: ["auth"]`, `me: () => ["auth", "me"]`) ni umumiy query keylar fayliga qo'shish (keyingi qismda `telegram` feature'i `auth` dan cross-import qilmasdan `["auth", "me"]` ni refetch qila olishi uchun).
- `[MODIFY]` `src/features/auth/api.ts` — `UserUpdate` generated tip aliasini va qat'iy payload (`full_name`, `phone_number` — `additionalProperties: false`) yuboruvchi `updateCurrentUser` (`PATCH /api/v1/auth/me`) funksiyasini qo'shish.
- `[MODIFY]` `src/features/auth/queries.ts` — `authKeys` ni `authQueryKeys` ga bog'lash va muvaffaqiyatda `["auth", "me"]` cache'ini yangilovchi `useUpdateCurrentUserMutation` hookini qo'shish.
- `[NEW]` `src/features/telegram/api.ts` — `TelegramLinkResponse` generated tip aliasi va `createTelegramLink` (`POST /api/v1/telegram/link`) funksiyasi (`confirm` endpointi ulanmaydi).
- `[NEW]` `src/features/telegram/queries.ts` — `useCreateTelegramLinkMutation` hooki.
- `[MODIFY]` `src/features/auth/api.test.ts` va `[MODIFY]` `src/features/auth/queries.test.tsx` — `updateCurrentUser` (qat'iy maydonlar, trim, 422 `fieldErrors`) va `useUpdateCurrentUserMutation` (`["auth", "me"]` cache yangilanishi) uchun Vitest testlari.
- `[NEW]` `src/features/telegram/api.test.ts` va `[NEW]` `src/features/telegram/queries.test.tsx` — `createTelegramLink` va `useCreateTelegramLinkMutation` uchun Vitest testlari.
- `[MODIFY]` `PLAN.md` — barcha tekshiruvlar o'tgach 155–156-bandlarni `- [x]` qilib belgilash, Bosqich 7 ni `2 / 6` (`🚧 Jarayonda`), umumiy progressni `71 / 82` (`87%`) ga yangilash.

*(Taqiqlangan fayllar: `schema.yml`, `.agent/`, `.agents/` — tegilmaydi. `POST /api/v1/telegram/confirm` faqat bot uchun — frontendda ishlatilmaydi. `/settings` sahifasi Bosqich 7 ning 2-qismida — 159–164-bandlarda qilinadi.)*

## Paketlar va buyruqlar
Yangi npm paket o'rnatilmaydi.
- `npm.cmd run format`
- `npm.cmd run typecheck`
- `npm.cmd run lint`
- `npm.cmd run test -- --run`
- `npm.cmd run build`

## API / Domen tafsilotlari
- **`PATCH /api/v1/auth/me` (`UserUpdate`):** `additionalProperties: false` — request body'ga faqat `full_name` (2–150) va/yoki `phone_number` (`^\+998\d{9}$`) kiritiladi; `email`, `role` kabi ruxsat etilmagan maydonlar yuborilmaydi. Javob `200 UserRead` darhol `queryClient.setQueryData(authKeys.me(), updatedUser)` orqali saqlanadi.
- **`POST /api/v1/telegram/link`:** bo'sh body bilan chaqiriladi, `200 TelegramLinkResponse { link }` qaytaradi (`https://t.me/NavbatGoBot?start=...`).
- **Modul chegaralari:** `features/auth` va `features/telegram` o'zaro import qilmaydi; ikkalasi faqat `src/shared/` dan import qiladi.

## Xavflar va ochiq savollar
- Yo'q — endpoint shartnomalari `schema.yml` va `30-api-contract.md` da to'liq aniqlangan.

## Tekshirish rejasi
- [x] `npm.cmd run typecheck` (0 xato)
- [x] `npm.cmd run lint` (0 xato, 0 ogohlantirish)
- [x] `npm.cmd run test -- --run` (barcha mavjud + yangi `auth` va `telegram` API/query testlari yashil)
- [x] `npm.cmd run build` (0 xato)
- [x] `git status` — `schema.yml`, `.agent/`, `.agents/` o'zgarmagan; `src/` da `console.log`, `any`, cross-feature import va `/telegram/confirm` yo'q
