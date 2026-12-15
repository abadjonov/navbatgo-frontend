# Reja: Bosqich 7 yakuni — `/settings` sahifasi, Telegram bog'lash va DoD (`PLAN.md` 159–164-bandlar)

- **Sana:** 2026-12-15
- **Holat:** ✅ Bajarildi

## Maqsad
`PLAN.md` dagi **Bosqich 7** ning qolgan barcha bandlarini (159–160 va 163–164-bandlar) yakunlash: `client` va `provider` foydalanuvchilari uchun `/settings` sahifasini (shaxsiy profilni tahrirlash formasi hamda Telegram bot deep-link bog'lash kartochkasi va oynaga qaytganda `["auth", "me"]` avtomatik refetchi) yaratish, `UserUpdate` zod sxemasi va sahifa integratsiya testlarini yozib **Bosqich 7** ni yopish.

## O'zgaradigan fayllar
- `[MODIFY]` `src/shared/i18n/uz.ts` — `/settings` sahifasi, profilni tahrirlash formasi va Telegram bog'lash kartochkasi uchun barcha o'zbekcha matnlarni (`settings.*`, `telegram.*`) qo'shish.
- `[MODIFY]` `src/features/auth/schemas.ts` — `userUpdateSchema` (`full_name` 2–150 belgi, `phone_number` `^\+998\d{9}$`) va `UserUpdateFormValues` tipini qo'shish.
- `[NEW]` `src/features/auth/components/profile-settings-form.tsx` — shaxsiy profilni tahrirlash formasi (`full_name`, `+998` maskali `phone_number`, `email` va `role` read-only, `PATCH /api/v1/auth/me` orqali `["auth", "me"]` cache yangilanishi, 422 `fieldErrors` bog'lash).
- `[NEW]` `src/features/telegram/components/telegram-link-card.tsx` — Telegram bog'lash kartochkasi (`telegram_linked` badge holati, `POST /api/v1/telegram/link` orqali deep-link olish, yangi oynada `noopener,noreferrer` bilan ochish, clipboardga nusxalash, `window` `focus` / `visibilitychange` hodisasida `["auth", "me"]` avtomatik refetch va qo'lda tekshirish tugmasi).
- `[NEW]` `src/pages/settings-page.tsx` — `/settings` sahifasi (`ProfileSettingsForm` va `TelegramLinkCard` ni birlashtiruvchi yupqa sahifa).
- `[MODIFY]` `src/app/router.tsx` — `/settings` yo'lida placeholder o'rniga `<SettingsPage />` ni ulash.
- `[MODIFY]` `src/app/layouts/client-layout.tsx` — `provider` roli `/settings` da bo'lganda navigatsiyada "Mening navbatlarim" o'rniga "Kabinet" (`/cabinet`) havolasini ko'rsatish.
- `[MODIFY]` `src/features/auth/schemas.test.ts` — `userUpdateSchema` uchun Vitest unit testlari.
- `[NEW]` `src/pages/settings-page.test.tsx` — `/settings` sahifasi (`client` va `provider` kirishi, read-only email/rol, `PATCH /auth/me` + `["auth", "me"]` cache yangilanishi, Telegram link yaratish/ochish/nusxalash va window focus'da `["auth", "me"]` refetchi) uchun Vitest integratsiya testlari.
- `[MODIFY]` `PLAN.md` — barcha tekshiruvlar o'tgach 159–160 va 163–164-bandlarni `- [x]` qilib belgilash, Bosqich 7 ni `6 / 6` (`✅ Bajarildi`), umumiy progressni `75 / 82` (`91%`) ga yangilash.

*(Taqiqlangan fayllar: `schema.yml`, `.agent/`, `.agents/` — tegilmaydi. `POST /api/v1/telegram/confirm` frontendda ishlatilmaydi.)*

## Paketlar va buyruqlar
Yangi npm paket o'rnatilmaydi.
- `npm.cmd run format`
- `npm.cmd run typecheck`
- `npm.cmd run lint`
- `npm.cmd run test -- --run`
- `npm.cmd run build`

## API / Domen tafsilotlari
- **`PATCH /api/v1/auth/me` (`UserUpdate`):** faqat `full_name` (2–150) va `phone_number` (`^\+998\d{9}$`) yuboriladi (`additionalProperties: false`); `email` va `role` read-only ko'rsatiladi. Muvaffaqiyatda `["auth", "me"]` cache yangilanadi va header menyudagi foydalanuvchi ismi ham avtomatik yangilanadi.
- **Telegram bog'lash (`40-domain-business-rules.md`):** `POST /api/v1/telegram/link` javobidagi `link` yangi oynada (`window.open(..., "_blank", "noopener,noreferrer")`) ochiladi va nusxalash tugmasi bilan ko'rsatiladi. Global `refetchOnWindowFocus: false` bo'lgani uchun `TelegramLinkCard` oynaga qaytish (`focus` / `visibilitychange`) da `authQueryKeys.me()` ni invalidatsiya qilib `telegram_linked` holatini avtomatik yangilaydi.
- **Modul chegaralari:** `features/telegram` va `features/auth` bir-birini import qilmaydi; `TelegramLinkCard` faqat `telegramLinked` prop va `src/shared/api/query-keys.ts` dagi `authQueryKeys.me()` dan foydalanadi.

## Xavflar va ochiq savollar
- Yo'q — barcha cheklovlar va UX oqimlari `schema.yml`, `40-domain-business-rules.md` va `50-ui-ux.md` da aniq belgilangan.

## Tekshirish rejasi
- [x] `npm.cmd run typecheck` (0 xato)
- [x] `npm.cmd run lint` (0 xato, 0 ogohlantirish)
- [x] `npm.cmd run test -- --run` (barcha mavjud + yangi `userUpdateSchema` va `/settings` integratsiya testlari yashil)
- [x] `npm.cmd run build` (0 xato)
- [x] `git status` — `schema.yml`, `.agent/`, `.agents/` o'zgarmagan; `src/` da `console.log`, `any`, hardcode UI matnlari, cross-feature import va `/telegram/confirm` yo'q
- [ ] Qo'lda tekshirish: `npm.cmd run dev` da `client` va `provider` hisoblarida `/settings` profil tahrirlash va Telegram havolasini ochish/nusxalash oqimini mobil (375px) va desktop (1280px) da tekshirish
