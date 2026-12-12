# Reja: Bosqich 2 — Auth API va 401 refresh navbati (`PLAN.md` 48–50-bandlar)

- **Sana:** 2026-12-12
- **Holat:** ✅ Bajarildi

## Maqsad
`PLAN.md` dagi **Bosqich 2 — 48–50-bandlarni** bajarish: `POST /api/v1/auth/register` va `POST /api/v1/auth/login` (`application/x-www-form-urlencoded`) endpointlari uchun tiplangan API funksiyalari hamda TanStack Query mutation hooklarini yozish, shuningdek `POST /api/v1/auth/refresh` ning axios 401 navbatli refresh mexanizmiga to'liq ulanganini yakuniy tekshiruv va unit testlar bilan mustahkamlash.

## O'zgaradigan fayllar
- `[NEW]` `src/features/auth/api.ts` — generatsiya qilingan `schema.d.ts` tiplaridan aliaslar (`UserCreate`, `UserRead`, `UserRole`, `TokenResponse`, `RefreshRequest`, `AccessTokenResponse`, `LoginCredentials`) hamda `registerUser()`, `loginUser()` (`URLSearchParams`, `application/x-www-form-urlencoded`, `username`=email) va `refreshAuthToken()` API funksiyalari.
- `[NEW]` `src/features/auth/queries.ts` — `authKeys` query key fabrikasi (`all: ["auth"]`, `me: () => ["auth", "me"]`), `useRegisterMutation()` va `useLoginMutation()` (`onSuccess` da `access_token` ni xotirada, `refresh_token` ni `localStorage["navbatgo.refresh"]` da saqlash va `authKeys.me()` ni invalidatsiya qilish).
- `[NEW]` `src/features/auth/api.test.ts` — `registerUser` (`201`, `409`), `loginUser` (`form-urlencoded`, `username`=email, `200`, `401`) va `refreshAuthToken` (`200`, `401`) uchun Vitest unit testlari.
- `[NEW]` `src/features/auth/queries.test.tsx` — `useRegisterMutation` va `useLoginMutation` (tokenlarni saqlash va `["auth", "me"]` invalidatsiyasi) uchun Vitest + Testing Library hook testlari.
- `[MODIFY]` `src/shared/api/client.test.ts` — `POST /api/v1/auth/refresh` ning o'z 401 javobi rekursiv refresh chaqirmasligi va `refresh_token` yo'q bo'lganda 401 xatosida `onAuthFailure` chaqirilishi bo'yicha qo'shimcha tekshiruv testlarini qo'shish.
- `[MODIFY]` `PLAN.md` — barcha tekshiruvlar o'tgach 48–50-bandlarni `- [x]` qilib belgilash, Bosqich 2 ni `3 / 11` (`🚧 Jarayonda`), umumiy progressni `15 / 82` (`18%`) ga yangilash.

*(Taqiqlangan fayllar: `schema.yml`, `.agent/`, `.agents/` — tegilmaydi.)*

## Paketlar va buyruqlar
Yangi npm paket o'rnatilmaydi.
- `npm.cmd run format`
- `npm.cmd run typecheck`
- `npm.cmd run lint`
- `npm.cmd run test -- --run`
- `npm.cmd run build`

## API / Domen tafsilotlari
- **Manba:** `schema.yml`, `.agent/rules/30-api-contract.md`, `.agent/skills/api-integration/SKILL.md`.
- **`POST /api/v1/auth/register`:** JSON `UserCreate` (`email`, `password`, `full_name`, `phone_number`, `role`) → `201 UserRead` (token qaytarmaydi; `409` email band, `422` validatsiya).
- **`POST /api/v1/auth/login`:** **`application/x-www-form-urlencoded`** (`URLSearchParams({ username: email, password })`) → `200 TokenResponse` (`access_token`, `refresh_token`, `token_type`), `401` noto'g'ri email/parol (refresh'ni ishga tushirmaydi).
- **`POST /api/v1/auth/refresh`:** JSON `RefreshRequest` (`{ refresh_token }`) → `200 AccessTokenResponse` (`{ access_token, token_type }`, `refresh_token` o'zgarmaydi). `src/shared/api/client.ts` dagi `refreshAccessToken()` orqali bir vaqtda faqat bitta refresh bajaruvchi 401 navbatiga ulangan; `401` da tokenlar tozalanib `onAuthFailure` chaqiriladi.
- **Modul chegaralari:** `src/features/auth/` faqat `src/shared/` dan import qiladi; `src/shared/` hech qachon `src/features/` ni import qilmaydi.

## Xavflar va ochiq savollar
- **51–52-bandlar (`GET /auth/me` va `AuthContext`):** Ushbu reja faqat 48–50-bandlarni qamrab oladi; `getMe()` / `useCurrentUser()` va `AuthProvider` (`onAuthFailure` → `queryClient.clear()` + `/login?redirect=...`) keyingi reja (51–52-bandlar) da ulanadi. `authKeys.me()` esa hozirdan `["auth", "me"]` konvensiyasiga mos tayyorlanadi.

## Tekshirish rejasi
- [x] `npm.cmd run typecheck` (0 xato)
- [x] `npm.cmd run lint` (0 xato, 0 ogohlantirish)
- [x] `npm.cmd run test -- --run` (mavjud 29 test + yangi `auth` API/hook va refresh edge-case testlari yashil)
- [x] `npm.cmd run build` (0 xato)
- [x] `git status` — `schema.yml`, `.agent/`, `.agents/` o'zgarmagan; `src/` da `console.log`, `any`, `/telegram/confirm` yo'q
