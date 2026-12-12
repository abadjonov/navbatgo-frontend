# Reja: Bosqich 2 — `GET /auth/me` va `AuthContext` (`PLAN.md` 51–52-bandlar)

- **Sana:** 2026-12-12
- **Holat:** ✅ Bajarildi

## Maqsad
`PLAN.md` dagi **Bosqich 2 — 51–52-bandlarni** bajarish: joriy foydalanuvchini olish (`GET /api/v1/auth/me`, query key `["auth", "me"]`) API funksiyasi va `useCurrentUserQuery` hookini yozish hamda butun ilova uchun `AuthContext` / `AuthProvider` (`access_token` xotirada, `refresh_token` `localStorage["navbatgo.refresh"]`, sahifa yangilanganda sessiyani tiklash, `setSession`, `logout` + `queryClient.clear()`) ni qurib `AppProviders` ga ulash.

## O'zgaradigan fayllar
- `[MODIFY]` `src/features/auth/api.ts` — `getCurrentUser()` (`GET /api/v1/auth/me` → `UserRead`) funksiyasini qo'shish.
- `[MODIFY]` `src/features/auth/queries.ts` — `useCurrentUserQuery({ enabled? })` (`queryKey: authKeys.me()`, `retry: false`) hookini qo'shish.
- `[NEW]` `src/features/auth/auth-context.ts` — `AuthContextValue` tipi, `AuthContext` va `useAuth()` hooki (`react-refresh/only-export-components` qoidasiga mos alohida modul).
- `[NEW]` `src/features/auth/auth-provider.tsx` — `AuthProvider` komponenti:
  - `access_token` ni xotirada va React state'da sinxron saqlaydi (`setAuthEventHandlers` orqali `apiClient` bilan bog'lanadi);
  - ilova ochilganda `localStorage["navbatgo.refresh"]` mavjud bo'lsa `refreshAccessToken()` → `GET /api/v1/auth/me` orqali sessiyani tiklaydi (React StrictMode'da ham bitta refresh so'rovi);
  - `setSession(tokens)` (tokenlarni saqlab `["auth", "me"]` ni yuklaydi va `UserRead` qaytaradi);
  - `logout()` (`clearAuthTokens()` + `queryClient.clear()`);
  - `onAuthFailure` holatida tokenlar va React Query cache tozalanadi (himoyalangan route'lar Band 57 guardi orqali `/login?redirect=...` ga o'tadi, ochiq sahifalar esa mehmon uchun ochiq qoladi).
- `[MODIFY]` `src/app/providers.tsx` — `<AuthProvider>` ni `<QueryClientProvider>` ichiga qo'shish (`20-architecture.md` ga mos).
- `[MODIFY]` `src/features/auth/api.test.ts` — `getCurrentUser()` (`200 UserRead`, `401`) unit testlari.
- `[MODIFY]` `src/features/auth/queries.test.tsx` — `useCurrentUserQuery()` (`["auth", "me"]`, `enabled: false`) hook testlari.
- `[NEW]` `src/features/auth/auth-provider.test.tsx` — `AuthProvider` va `useAuth` testlari (mehmon holati, `refresh_token` orqali sessiyani tiklash, yaroqsiz refresh token tozalash, `setSession` + `logout` + `queryClient.clear()`, provider tashqarisida xato).
- `[MODIFY]` `PLAN.md` — barcha tekshiruvlar o'tgach 51–52-bandlarni `- [x]` qilib belgilash, Bosqich 2 ni `5 / 11` (`🚧 Jarayonda`), umumiy progressni `17 / 82` (`21%`) ga yangilash.

*(Taqiqlangan fayllar: `schema.yml`, `.agent/`, `.agents/` — tegilmaydi.)*

## Paketlar va buyruqlar
Yangi npm paket o'rnatilmaydi.
- `npm.cmd run format`
- `npm.cmd run typecheck`
- `npm.cmd run lint`
- `npm.cmd run test -- --run`
- `npm.cmd run build`

## API / Domen tafsilotlari
- **`GET /api/v1/auth/me` (`schema.yml`):** `OAuth2PasswordBearer` (`Authorization: Bearer <access_token>`) → `200 UserRead` (`id`, `email`, `full_name`, `phone_number`, `role`, `telegram_linked`, `created_at`), `401` avtorizatsiya talab qilinadi.
- **Query key:** `authKeys.me()` = `["auth", "me"]` (`30-api-contract.md` va `PLAN.md` 51-band).
- **Sessiyani tiklash oqimi (`30-api-contract.md`):**
  1. `localStorage["navbatgo.refresh"]` yo'q → `isInitializing = false`, `user = null` (so'rov yuborilmaydi).
  2. `refresh_token` bor → `refreshAccessToken()` (`POST /api/v1/auth/refresh`) → `setAccessToken` → `useCurrentUserQuery` (`GET /api/v1/auth/me`) → `user` tayyor.
  3. Refresh `401` → `clearAuthTokens()`, `queryClient.clear()`, `isAuthenticated = false`.
- **Modul chegaralari:** `shared/api/client.ts` hech qachon `features/auth/` ni import qilmaydi; `AuthProvider` `setAuthEventHandlers` orqali ulanadi.

## Xavflar va ochiq savollar
- **401 dan keyin `/login?redirect=...` yo'naltirish:** `AuthProvider` `AppRouter` dan tashqarida (`AppProviders` ichida) joylashadi. Refresh 401 berganda `AuthProvider` tokenlarni va `queryClient` cache'ni tozalaydi; himoyalangan sahifalarda `/login?redirect=...` ga yo'naltirishni keyingi qadam (57-band: `RequireAuth`) React Router orqali bajaradi, shunda ochiq katalogdagi (`/`) mehmonlar eskirgan token sababli majburan `/login` ga tashlanmaydi.

## Tekshirish rejasi
- [x] `npm.cmd run typecheck` (0 xato)
- [x] `npm.cmd run lint` (0 xato, 0 ogohlantirish)
- [x] `npm.cmd run test -- --run` (mavjud 37 test + yangi `getCurrentUser`, `useCurrentUserQuery` va `AuthProvider` testlari yashil)
- [x] `npm.cmd run build` (0 xato)
- [x] `git status` — `schema.yml`, `.agent/`, `.agents/` o'zgarmagan; `src/` da `console.log`, `any`, `/telegram/confirm` yo'q
