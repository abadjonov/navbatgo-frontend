# Reja: Bosqich 1 yakuni — Tayanch utilitalar, i18n, layoutlar, router va DoD (`PLAN.md` 35–41-bandlar)

- **Sana:** 2026-12-12
- **Holat:** ✅ Bajarildi

## Maqsad
`PLAN.md` dagi **Bosqich 1** ning qolgan barcha bandlarini (35–37 va 40–41-bandlar) yakunlash: Toshkent vaqt zonasi (`Asia/Tashkent`, `+05:00`) va narx/telefon formatlash utilitalari (`date.ts`, `format.ts`), o'zbek tilidagi yagona lug'at (`uz.ts` + tip-xavfsiz `t()`), ilova provayderlari (`providers.tsx`), barcha route'lar skeleti (`router.tsx`), 3 ta responsiv layout (`PublicLayout`, `ClientLayout`, `CabinetLayout`), 404 sahifasi, unit/smoke testlar va Bosqich 1 DoD tekshiruvini tugatish.

## O'zgaradigan fayllar
- `[NEW]` `src/shared/i18n/uz.ts` — o'zbek (lotin) lug'ati (navigatsiya, umumiy tugmalar, kategoriyalar, navbat/slot statuslari, oy va hafta kunlari nomlari, 13 ta biznes + HTTP xato xabarlari, 404 va sahifa sarlavhalari) hamda tip-xavfsiz `t(key, params?)` yordamchisi.
- `[MODIFY]` `src/shared/api/errors.ts` — 13 ta biznes xato xabari va HTTP fallback matnlarini `src/shared/i18n/uz.ts` dan olib foydalanish (tashqi eksportlar o'zgarmaydi).
- `[NEW]` `src/shared/lib/date.ts` — `dayjs` (`utc`, `timezone`, default `Asia/Tashkent` `+05:00`) sozlamasi hamda `toTashkent`, `getTodayDateString`, `toTashkentIso`, `formatDateShort`, `formatDateWithWeekday`, `formatDateTime`, `formatTime`, `formatTimeRange`, `formatWorkingTime`, `getWeekdayLabel`, `getUpcomingDates`, `isInPast` yordamchilari.
- `[NEW]` `src/shared/lib/format.ts` — `formatPrice` (`80 000 so'm`), `formatDuration`, `formatPhone` (`+998 90 123 45 67`), `normalizePhoneInput`, `formatPhoneHref`, `PHONE_REGEX` (`^\+998\d{9}$`).
- `[NEW]` `src/app/providers.tsx` — `createQueryClient()`, `AppProviders` (`QueryClientProvider` + shadcn `Toaster`).
- `[NEW]` `src/app/layouts/public-layout.tsx` — `PublicLayout` (mobile-first header: logo, katalog, kirish/ro'yxatdan o'tish havolalari, asosiy kontent, footer).
- `[NEW]` `src/app/layouts/client-layout.tsx` — `ClientLayout` (header + mobil pastki navigatsiya: katalog, mening navbatlarim, sozlamalar).
- `[NEW]` `src/app/layouts/cabinet-layout.tsx` — `CabinetLayout` (desktop'da chap sidebar, mobil'da topbar + ochiladigan drawer menyu: 6 ta kabinet bo'limi + sozlamalar).
- `[NEW]` `src/pages/not-found-page.tsx` — `NotFoundPage` (404 sahifasi, bosh sahifaga qaytish tugmasi bilan).
- `[NEW]` `src/app/router.tsx` — `appRoutes` (`20-architecture.md` dagi barcha 13 ta route + `*` 404 skeleti, tegishli layoutlar bilan) va `AppRouter` (`createBrowserRouter` + `RouterProvider`).
- `[MODIFY]` `src/App.tsx` — minimal skeletni `<AppProviders><AppRouter /></AppProviders>` ga ulash.
- `[NEW]` `src/shared/lib/format.test.ts` — `format.ts` uchun Vitest unit testlari.
- `[NEW]` `src/shared/lib/date.test.ts` — `date.ts` (`Asia/Tashkent`, `+05:00`, vaqt oralig'i, hafta kuni) uchun Vitest unit testlari.
- `[NEW]` `src/shared/i18n/uz.test.ts` — `t()` kalit o'qish va `{param}` interpolatsiyasi uchun testlar.
- `[NEW]` `src/app/router.test.tsx` — `createMemoryRouter(appRoutes)` orqali `/`, `/me/appointments`, `/cabinet` va 404 (`*`) render smoke testlari.
- `[MODIFY]` `.agent/rules/00-project-overview.md` — "Joriy holat" bo'limini "Bosqich 1 (Scaffold & Core) yakunlangan" deb yangilash (`PLAN.md` 41-band talabi).
- `[MODIFY]` `PLAN.md` — barcha tekshiruvlar o'tgach 35–37 va 40–41-bandlarni `- [x]` qilib belgilash, Bosqich 1 ni `12 / 12` (`✅ Bajarildi`), umumiy progressni `12 / 82` (`15%`) ga yangilash.

*(Taqiqlangan fayllar: `schema.yml`, `.agents/` — tegilmaydi.)*

## Paketlar va buyruqlar
Yangi npm paket o'rnatilmaydi (`dayjs`, `react-router`, `@tanstack/react-query`, `lucide-react`, `sonner` allaqachon o'rnatilgan).
- `npm.cmd run gen:api`
- `npm.cmd run format`
- `npm.cmd run typecheck`
- `npm.cmd run lint`
- `npm.cmd run test -- --run`
- `npm.cmd run build`

## API / Domen tafsilotlari
- **Vaqt zonasi (`40-domain-business-rules.md`):** barcha sana/vaqtlar `Asia/Tashkent` (`+05:00`) da formatlanadi (`7-dekabr, 10:30`, `10:30–11:00`). Backend `weekday` indeksi `0 = Dushanba … 6 = Yakshanba`. Backend ish vaqti `"HH:mm:ss"` dan UI da `"HH:mm"` ko'rsatiladi.
- **Formatlar:** narx — butun so'm (`80 000 so'm`), telefon — `^\+998\d{9}$` (`+998 90 123 45 67`).
- **Route xaritasi (`20-architecture.md`):**
  - `PublicLayout`: `/`, `/providers/:providerId`, `/login`, `/register`, `*` (404)
  - `ClientLayout`: `/me/appointments`, `/me/appointments/:appointmentId`, `/settings`
  - `CabinetLayout`: `/cabinet`, `/cabinet/profile`, `/cabinet/services`, `/cabinet/working-hours`, `/cabinet/slots`, `/cabinet/appointments`
  *(Guardlar — `RequireGuest`, `RequireAuth`, `RequireRole`, `RequireProviderProfile` — Bosqich 2 va Bosqich 5 da ulanadi.)*
- **Modul chegaralari:** `shared/` hech qachon `features/` ni import qilmaydi; barcha UI matnlari `src/shared/i18n/uz.ts` orqali chiqariladi (JSX da hardcode yo'q).

## Xavflar va ochiq savollar
1. **`.agent/hooks.json` dagi `frontend-lint` hooki:** `scaffold-project` skilli Bosqich 1 yakunida xohlasangiz `frontend-lint` ni `enabled: true` qilishni taklif etadi. **Taklif:** hozircha `false` holatda qoldirish (har fayl tahririda qo'shimcha kechikish bo'lmasligi uchun; xohlasangiz yoqib beraman).
2. **`/settings` layouti:** Bosqich 7 da `/settings` foydalanuvchi roliga qarab `ClientLayout` yoki `CabinetLayout` ichida ko'rsatiladi; Bosqich 1 skeletida vaqtincha `ClientLayout` ichida joylashadi.

## Tekshirish rejasi
- [x] `npm.cmd run gen:api` (0 xato)
- [x] `npm.cmd run typecheck` (0 xato)
- [x] `npm.cmd run lint` (0 xato, 0 ogohlantirish)
- [x] `npm.cmd run test -- --run` (`cn`, `errors`, `client`, `format`, `date`, `uz`, `router` testlari barchasi yashil)
- [x] `npm.cmd run build` (0 xato)
- [x] `git status` — `schema.yml` va `.agents/` o'zgarmagan; `src/` da `console.log`, `any`, hardcode UI matn va `/telegram/confirm` yo'q
- [ ] Qo'lda tekshirish: `npm.cmd run dev` da `/`, `/me/appointments`, `/cabinet`, `/not-found` sahifalarini mobil (375px) va desktop (1280px) o'lchamda ochib ko'rish
