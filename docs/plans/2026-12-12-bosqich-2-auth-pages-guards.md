# Reja: Bosqich 2 — Auth sahifalari, guardlar va foydalanuvchi menyusi (`PLAN.md` 55–58-bandlar)

- **Sana:** 2026-12-12
- **Holat:** ✅ Bajarildi

## Maqsad
`PLAN.md` dagi **Bosqich 2 — 55–58-bandlarni** bajarish: `/login` va `/register` formalari hamda sahifalarini (`react-hook-form` + `zod` + `schema.yml` cheklovlari), `RequireGuest`, `RequireAuth` va `RequireRole` (`client` | `provider`) route guardlarini va barcha layout header'larida rolga mos foydalanuvchi menyusini ("Chiqish" tugmasi bilan) qurish.

## O'zgaradigan fayllar
- `[MODIFY]` `src/shared/i18n/uz.ts` — auth formalari, rol nomlari/tavsiflari, validatsiya xabarlari, parolni ko'rsatish/yashirish `aria-label` lari, foydalanuvchi menyusi va muvaffaqiyat toast matnlarini qo'shish.
- `[NEW]` `src/features/auth/schemas.ts` — `loginSchema`, `registerSchema` (`schema.yml` cheklovlari: email, parol 8–128, ism 2–150, `^\+998\d{9}$`, rol `client | provider`), `getRoleHomePath()` va open-redirect'dan himoyalangan `getSafeRedirectPath()`.
- `[NEW]` `src/features/auth/components/guards.tsx` — `RequireGuest`, `RequireAuth` va `RequireRole` (`client` | `provider`) guard komponentlari (sessiya tiklanayotganda `Skeleton` ko'rsatadi).
- `[NEW]` `src/features/auth/components/login-form.tsx` — `/login` formasi (`?redirect=`, parolni ko'rsatish/yashirish, `401` va `422` `fieldErrors` xatolarini ko'rsatish, `isPending` da tugma bloklanishi).
- `[NEW]` `src/features/auth/components/register-form.tsx` — `/register` formasi (`client`/`provider` rol tanlash kartochkalari, `+998` prefiksli 9 raqamli telefon maskasi, parol 8–128 + ko'rsatish/yashirish, ism 2–150, `409` email maydon xatosi, ro'yxatdan o'tgach avto-login).
- `[NEW]` `src/features/auth/components/user-menu.tsx` — header foydalanuvchi menyusi (`isInitializing` da `Skeleton`, mehmonda Kirish/Ro'yxatdan o'tish, kirgan userda ism, rolga mos havola — `/me/appointments` yoki `/cabinet`, `/settings` va "Chiqish" tugmasi).
- `[NEW]` `src/pages/login-page.tsx` — yupqa `/login` route sahifasi.
- `[NEW]` `src/pages/register-page.tsx` — yupqa `/register` route sahifasi.
- `[MODIFY]` `src/app/router.tsx` — `LoginPage`, `RegisterPage` hamda `RequireGuest`, `RequireAuth`, `RequireRole` guardlarini barcha tegishli route'larga ulash.
- `[MODIFY]` `src/app/layouts/public-layout.tsx` — statik Kirish/Ro'yxatdan o'tish tugmalari o'rniga `UserMenu` ulash.
- `[MODIFY]` `src/app/layouts/client-layout.tsx` — header o'ng tomoniga `UserMenu` qo'shish.
- `[MODIFY]` `src/app/layouts/cabinet-layout.tsx` — desktop sidebar pastki qismi va mobil menyuga foydalanuvchi ma'lumoti hamda "Chiqish" tugmasini qo'shish.
- `[NEW]` `src/features/auth/schemas.test.ts` — `loginSchema`, `registerSchema` va `getSafeRedirectPath` unit testlari.
- `[NEW]` `src/features/auth/components/auth-forms.test.tsx` — `LoginForm` (parol toggle, 401 xato, `?redirect=`) va `RegisterForm` (rol tanlash, `+998` maska, 409 xato, avto-login) komponent testlari.
- `[MODIFY]` `src/app/router.test.tsx` — `RequireGuest`, `RequireAuth`, `RequireRole` (`client` vs `provider`) va `UserMenu` (rol havolalari + logout) testlarini qo'shish/yangilash.
- `[MODIFY]` `PLAN.md` — barcha tekshiruvlar o'tgach 55–58-bandlarni `- [x]` qilib belgilash (Bosqich 2: `9 / 11`, jami: `21 / 82`, `26%`; agar 61–62 ni ham tasdiqlasangiz — Bosqich 2 `11 / 11`, `✅ Bajarildi`).

*(Taqiqlangan fayllar: `schema.yml`, `.agent/`, `.agents/` — tegilmaydi.)*

## Paketlar va buyruqlar
Yangi npm paket o'rnatilmaydi (`react-hook-form`, `zod`, `@hookform/resolvers`, `lucide-react`, `sonner` allaqachon o'rnatilgan).
- `npm.cmd run format`
- `npm.cmd run typecheck`
- `npm.cmd run lint`
- `npm.cmd run test -- --run`
- `npm.cmd run build`

## API / Domen tafsilotlari
- **Login (`POST /api/v1/auth/login`):** `application/x-www-form-urlencoded` (`username`=email, `password`) → `TokenResponse` → `setSession()` orqali `GET /api/v1/auth/me` yuklanadi; `?redirect=` yaroqli lokal yo'l bo'lsa o'sha yerga, aks holda rol bosh sahifasiga (`client` → `/me/appointments`, `provider` → `/cabinet`) yo'naltiriladi.
- **Register (`POST /api/v1/auth/register`):** `UserCreate` (`email`, `password` 8–128, `full_name` 2–150, `phone_number` `^\+998\d{9}$`, `role` `client | provider`) → `201 UserRead` → darhol avto-login (`loginUser` + `setSession`). `409` xatosi to'g'ridan-to'g'ri `email` maydonida ko'rsatiladi.
- **Guardlar (`20-architecture.md`):**
  - `RequireGuest` → `/login`, `/register`
  - `RequireAuth` + `RequireRole("client")` → `/me/appointments`, `/me/appointments/:appointmentId`
  - `RequireAuth` → `/settings` (`client` va `provider` uchun)
  - `RequireAuth` + `RequireRole("provider")` → `/cabinet/*`
- **Modul chegaralari:** `src/app/` faqat `features/auth` va `pages/` ni yig'adi; `features/*` o'zaro import qilmaydi; `shared/` `features/` ni import qilmaydi.

## Xavflar va ochiq savollar
1. **Bosqich 2 DoD (61–62-bandlar):** Ushbu ish davomida register/login zod sxemalari testlari (`schemas.test.ts`), axios 401 refresh navbati testlari (`client.test.ts` — allaqachon bor) hamda `typecheck`, `lint`, `test -- --run`, `build` hammasi to'liq bajariladi. 55–58 bilan birga **61–62-bandlarni ham belgilab Bosqich 2 ni to'liq yakunlaylikmi** (`11 / 11`), yoki hozircha faqat **55–58-bandlarni** (`9 / 11`) belgilaylikmi? *(Taklif: 61–62 ni ham belgilab Bosqich 2 ni yopish — qo'shimcha kod kerak bo'lmaydi.)*

## Tekshirish rejasi
- [x] `npm.cmd run typecheck` (0 xato)
- [x] `npm.cmd run lint` (0 xato, 0 ogohlantirish)
- [x] `npm.cmd run test -- --run` (mavjud 44 test + yangi `schemas`, `auth-forms`, guardlar va `UserMenu` testlari yashil)
- [x] `npm.cmd run build` (0 xato)
- [x] `git status` — `schema.yml`, `.agent/`, `.agents/` o'zgarmagan; `src/` da `console.log`, `any`, hardcode UI matnlari va `/telegram/confirm` yo'q
- [ ] Qo'lda tekshirish: `npm.cmd run dev` da `/login`, `/register` (`+998` maska, parol toggle, rol tanlash), guard redirect va header user menyusini mobil (375px) va desktop (1280px) o'lchamda tekshirish
