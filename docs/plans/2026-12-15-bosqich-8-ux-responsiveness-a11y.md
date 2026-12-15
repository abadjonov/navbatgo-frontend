# Reja: Bosqich 8 (1-qism) — UX, responsivlik va accessibility tekshiruvi va tuzatishlari (`PLAN.md` 171–173-bandlar)

- **Sana:** 2026-12-15
- **Holat:** ✅ Bajarildi

## Maqsad
`PLAN.md` dagi **Bosqich 8** ning **UX, responsivlik va accessibility** bo'limini (171–173-bandlar) bajarish: barcha 13 ta sahifa va 3 ta layoutda o'tkazilgan audit natijasida topilgan semantik `<h1>` ierarxiyasi, klaviatura navigatsiyasi (`skip-to-content`, `UserMenu` va mobil menyu `Escape`/strelka boshqaruvi, `focus-visible`), mobil (`375×812`) va desktop (`1280×800`) moslashuvchanlik hamda loading/empty/error holatlaridagi bo'shliqlarni tuzatish va avtomatlashtirilgan Vitest tekshiruvlari bilan tasdiqlash.

## O'zgaradigan fayllar
- `[MODIFY]` `src/shared/i18n/uz.ts` — `nav.skipToContent` ("Asosiy kontentga o'tish") va `cabinet.checklistLoadError` matnlarini qo'shish.
- `[MODIFY]` `src/app/layouts/public-layout.tsx`, `[MODIFY]` `src/app/layouts/client-layout.tsx`, `[MODIFY]` `src/app/layouts/cabinet-layout.tsx` — klaviatura uchun skip-to-content havolasi + `<main id="main-content" tabIndex={-1}>`, mobil (`375px`) gorizontal siljishni oldini olish (`overflow-x-hidden`), hamda `CabinetLayout` mobil menyusini `Escape` tugmasi bilan yopish va fokusni qaytarish.
- `[MODIFY]` `src/features/auth/components/user-menu.tsx` — `Escape` bosilganda fokusni menyu tugmasiga qaytarish hamda `ArrowDown`/`ArrowUp` tugmalari bilan menyu bandlari orasida klaviatura navigatsiyasini qo'shish.
- `[MODIFY]` `src/features/auth/components/login-form.tsx`, `[MODIFY]` `src/features/auth/components/register-form.tsx`, `[MODIFY]` `src/pages/appointment-detail-page.tsx`, `[MODIFY]` `src/features/provider-cabinet/components/provider-profile-form.tsx`, `[MODIFY]` `src/features/provider-cabinet/components/working-hours-form.tsx` — `/login`, `/register`, `/me/appointments/:appointmentId`, `/cabinet/profile` va `/cabinet/working-hours` sahifalarida semantik `<h1>` sarlavhasini ta'minlash (barcha 13 sahifada `<h1>` mavjud bo'ladi) hamda inline havolalarga `focus-visible` halqasini qo'shish.
- `[MODIFY]` `src/features/auth/components/profile-settings-form.tsx`, `[MODIFY]` `src/pages/cabinet-appointments-page.tsx`, `[MODIFY]` `src/features/provider-cabinet/components/provider-appointment-card.tsx` — `+998` prefiks (`h-9`) va sanani tozalash tugmasi (`size-9`) balandliklarini `Input` (`h-9`) bilan tenglashtirish, mijoz `tel:`/`mailto:` havolalariga `focus-visible` halqasini qo'shish.
- `[MODIFY]` `src/pages/cabinet-dashboard-page.tsx` — 4 qadamli checklistdagi ikkilamchi querylar (`services`, `working-hours`, `slots`) xato qaytarganda ogohlantirish va "Qayta urinish" tugmasini ko'rsatish.
- `[NEW]` `src/pages/ux-accessibility.test.tsx` — barcha 13 sahifada `<h1>` va `<main id="main-content">`/skip-link mavjudligi, ma'lumot ekranlarida `Skeleton` / empty / error ("Qayta urinish") holatlari, `UserMenu` va `CabinetLayout` klaviatura boshqaruvi (`Escape`, `ArrowDown`), `aria-invalid`, `aria-label` hamda status badge matnlarini tekshiruvchi Vitest testlari.
- `[MODIFY]` `PLAN.md` — barcha tekshiruvlar o'tgach 171–173-bandlarni `- [x]` qilib belgilash, Bosqich 8 ni `3 / 7` (`🚧 Jarayonda`), umumiy progressni `78 / 82` (`95%`) ga yangilash.

*(Taqiqlangan fayllar: `schema.yml`, `.agent/`, `.agents/` — tegilmaydi.)*

## Paketlar va buyruqlar
Yangi npm paket o'rnatilmaydi.
- `npm.cmd run format`
- `npm.cmd run typecheck`
- `npm.cmd run lint`
- `npm.cmd run test -- --run`
- `npm.cmd run build`

## API / Domen tafsilotlari
- API shartnomasi o'zgarmaydi; barcha o'zgarishlar faqat UI/UX, responsivlik va accessibility (`50-ui-ux.md`) qatlamida.
- Barcha 13 sahifa mobil (`375×812`) va desktop (`1280×800`) breakpointlarida (`sm`, `md`, `lg`) gorizontal toshmasdan, min-touch target va to'liq loading/empty/error holatlari bilan ishlaydi.

## Xavflar va ochiq savollar
- Real brauzerda (Playwright MCP) vizual tekshiruv `PLAN.md` ning keyingi bo'limida (177-band) rejalashtirilgan; bu bosqichda kod auditi, tuzatishlar va Vitest/Testing Library DOM + klaviatura tekshiruvlari bajariladi.

## Tekshirish rejasi
- [x] `npm.cmd run typecheck` (0 xato)
- [x] `npm.cmd run lint` (0 xato, 0 ogohlantirish)
- [x] `npm.cmd run test -- --run` (barcha mavjud + yangi `ux-accessibility.test.tsx` testlari yashil)
- [x] `npm.cmd run build` (0 xato)
- [x] `git status` — `schema.yml`, `.agent/`, `.agents/` o'zgarmagan; `src/` da `console.log`, `any`, hardcode UI matnlari, cross-feature import va `/telegram/confirm` yo'q
- [ ] Qo'lda tekshirish: `npm.cmd run dev` da 13 sahifani DevTools Mobile (`375×812`) va Desktop (`1280×800`) ko'rinishida hamda Tab/Escape klaviaturasi bilan tekshirish
