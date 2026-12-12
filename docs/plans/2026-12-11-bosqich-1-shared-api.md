# Reja: Bosqich 1 — Shared API qatlami (`PLAN.md` 32–34-bandlar)

- **Sana:** 2026-12-11
- **Holat:** ✅ Bajarildi

## Maqsad
`PLAN.md` dagi **Bosqich 1 — 32–34-bandlarni** bajarish: `schema.yml` dan TypeScript OpenAPI tiplarini generatsiya qilish (`schema.d.ts`), yagona `ApiError` normalizatorini (`errors.ts`) hamda 30 soniya timeout, Bearer header va navbatli 401 refresh mexanizmiga ega yagona axios client (`client.ts`) ni qurish.

## O'zgaradigan fayllar
- `[NEW]` `src/shared/api/generated/schema.d.ts` — `npm.cmd run gen:api` orqali `schema.yml` dan avtomatik generatsiya qilinadigan OpenAPI tiplari (qo'lda tahrirlanmaydi).
- `[NEW]` `src/shared/api/errors.ts` — `ApiError` klassi (`status`, `code?`, `message`, `fieldErrors?`), `isApiError()` tekshiruvchisi, 13 ta biznes xato kodi xabarlari, `422 HTTPValidationError` → `fieldErrors` (`loc[1..]`) parseri hamda standart HTTP va tarmoq/5xx fallback xabarlari.
- `[NEW]` `src/shared/api/client.ts` — yagona `apiClient` axios instance (`VITE_API_BASE_URL`, 30s timeout), token boshqaruv yordamchilari (`access_token` xotirada, `refresh_token` `localStorage["navbatgo.refresh"]`), `setAuthEventHandlers()` bog'lovchisi (`onAccessTokenChange`, `onAuthFailure`), Bearer request interceptor va bir vaqtda faqat bitta `POST /api/v1/auth/refresh` bajaruvchi navbatli 401 response interceptor.
- `[NEW]` `src/shared/api/errors.test.ts` — `errors.ts` uchun Vitest unit testlari (`ErrorResponse`, barcha 13 kod, noma'lum kod → `detail`, 422 `fieldErrors`, 401/403/404/409, tarmoq va 5xx fallback).
- `[NEW]` `src/shared/api/client.test.ts` — `client.ts` uchun Vitest unit testlari (`Bearer` header, parallel 401 so'rovlar → yagona refresh + qayta yuborish, refresh xatosida tokenlar tozalanishi va `onAuthFailure` bir marta chaqirilishi, `/auth/login` va `/auth/refresh` 401 larida refresh chaqirilmasligi).
- `[MODIFY]` `PLAN.md` — barcha tekshiruvlar o'tgach 32–34-bandlarni `- [x]` qilib belgilash va progress jadvalini `7 / 12` (jami `7 / 82`, `9%`) ga yangilash.

*(Taqiqlangan fayllar: `schema.yml`, `.agent/`, `.agents/` — tegilmaydi.)*

## Paketlar va buyruqlar
Yangi npm paket o'rnatilmaydi (barcha kerakli paketlar avvalgi qadamda o'rnatilgan).
- `npm.cmd run gen:api` (`openapi-typescript ./schema.yml -o src/shared/api/generated/schema.d.ts`)
- `npm.cmd run typecheck`
- `npm.cmd run lint`
- `npm.cmd run test -- --run`
- `npm.cmd run build`

## API / Domen tafsilotlari
- **Manba:** `schema.yml`, `.agent/rules/30-api-contract.md`, `.agent/skills/api-integration/references/error-codes.md`.
- **Generatsiya qilingan tiplardan foydalanish (`schema.d.ts`):**
  - `components["schemas"]["ErrorResponse"]` (`{ detail: string; code: string }`)
  - `components["schemas"]["HTTPValidationError"]` va `components["schemas"]["ValidationError"]`
  - `components["schemas"]["RefreshRequest"]` (`{ refresh_token: string }`)
  - `components["schemas"]["AccessTokenResponse"]` (`{ access_token: string; token_type?: string }`)
- **401 refresh qoidalari (`client.ts`):**
  - `POST /api/v1/auth/refresh` (`RefreshRequest` → `AccessTokenResponse`) bir vaqtda faqat **bitta** marta yuboriladi (`refreshPromise` orqali); qolgan 401 so'rovlar kutadi va yangi `access_token` bilan qayta yuboriladi.
  - `/api/v1/auth/login` va `/api/v1/auth/refresh` ning 401 javoblari refresh'ni ishga tushirmaydi.
  - Refresh muvaffaqiyatsiz bo'lsa: tokenlar tozalanadi va `onAuthFailure` bir marta chaqiriladi (Bosqich 2 da `AuthContext` bu yerga `queryClient.clear()` + `/login?redirect=...` ulaydi — `shared/` hech qachon `features/` ni import qilmaydi).
  - Default `Content-Type` majburlanmaydi (Bosqich 2 da `URLSearchParams` orqali `application/x-www-form-urlencoded` login to'g'ri ishlashi uchun).
- **13 ta biznes xato kodi (`errors.ts`):**
  `profile_required`, `profile_exists`, `service_has_appointments`, `slot_in_past`, `slot_overlap`, `slot_booked`, `slot_not_found`, `slot_not_available`, `slot_service_mismatch`, `service_inactive`, `service_too_long`, `appointment_started`, `invalid_status_transition`.
- **Xabar tanlash tartibi:** `BUSINESS_ERROR_MESSAGES[code]` → backend `detail` → HTTP status bo'yicha standart o'zbekcha matn (`5xx`/tarmoqda har doim umumiy xabar).

## Xavflar va ochiq savollar
1. **`uz.ts` bilan bog'lanish (Band 36):** `src/shared/i18n/uz.ts` 36-bandda yaratiladi. Hozircha 13 ta biznes xato kodi va HTTP xabarlari `src/shared/api/errors.ts` ichida eksport qilinadigan konstanta sifatida saqlanadi, 36-bandda `uz.ts` yaratilgach unga ko'chiriladi/bog'lanadi (tashqi API o'zgarmaydi).
2. **Unit testlar (`errors.test.ts` va `client.test.ts`):** `PLAN.md` 40-bandda `errors.ts` va `format.ts` testlari, 61-bandda 401 refresh navbati testlari rejalashtirilgan. **Taklif:** `errors.ts` va `client.ts` ni hoziroq Vitest testlari bilan tekshirish (lekin 40-band `format.ts` testlari tayyor bo'lgach `[x]` qilinadi). Agar testlarni keyinroq yozishni xohlasangiz, ayting.

## Tekshirish rejasi
- [x] `npm.cmd run gen:api` → `src/shared/api/generated/schema.d.ts` xatosiz yaratiladi
- [x] `npm.cmd run typecheck` (0 xato)
- [x] `npm.cmd run lint` (0 xato, 0 ogohlantirish)
- [x] `npm.cmd run test -- --run` (`cn.test.ts`, `errors.test.ts`, `client.test.ts` barchasi yashil)
- [x] `npm.cmd run build` (0 xato)
- [x] `git status` — `schema.yml`, `.agent/`, `.agents/` o'zgarmagan; `src/` da `console.log`, `any`, `/telegram/confirm` yo'q
