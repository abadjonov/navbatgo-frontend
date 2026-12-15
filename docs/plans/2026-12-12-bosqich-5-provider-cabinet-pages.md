# Reja: Bosqich 5 yakuni — Provider kabineti I sahifalari, onboarding va DoD (`PLAN.md` 116–125-bandlar)

- **Sana:** 2026-12-12
- **Holat:** ✅ Bajarildi

## Maqsad
`PLAN.md` dagi **Bosqich 5** ning qolgan barcha bandlarini (116–121 va 124–125-bandlar) yakunlash: `RequireProviderProfile` guardi, `/cabinet` 4 qadamli onboarding checklisti, `/cabinet/profile` (yaratish/tahrirlash + `is_active`), `/cabinet/services` xizmatlar CRUD + `409 service_has_appointments` da nofaol qilish taklifi, `/cabinet/working-hours` 7 kunlik ish vaqti formasi hamda `ProviderCreate`, `ServiceCreate`, `WorkingHoursUpdate` zod sxema va sahifa testlarini qurib **Bosqich 5** ni yakunlash.

## O'zgaradigan fayllar
- `[MODIFY]` `src/shared/lib/format.ts` va `[MODIFY]` `src/features/auth/schemas.ts` — `+998` telefon maskasi yordamchilari (`formatLocalPhoneDisplay`, `parseLocalPhoneInput`) ni `src/shared/lib/format.ts` ga ko'chirib, `auth` va `provider-cabinet` da o'zaro importsiz qayta ishlatish.
- `[MODIFY]` `src/shared/i18n/uz.ts` — provider onboarding, 4 qadamli checklist, profil, xizmatlar CRUD, `service_has_appointments` nofaol qilish va 7 kunlik ish vaqti uchun barcha o'zbekcha matnlarni (`cabinet.*`) qo'shish.
- `[NEW]` `src/features/provider-cabinet/schemas.ts` — `providerCreateSchema`, `providerEditSchema`, `serviceCreateSchema`, `serviceEditSchema`, `workingHoursDaySchema`, `workingHoursSchema` (7 kun, unikal `0..6`, `start_time < end_time`, dam olish kunida `null`) va `buildDefaultWorkingHours()`.
- `[NEW]` `src/features/provider-cabinet/components/require-provider-profile.tsx` — `RequireProviderProfile` guardi (`400 profile_required` → `/cabinet/profile` onboarding'ga yo'naltirish; loadingda `Skeleton`, boshqa xatolarda "Qayta urinish").
- `[NEW]` `src/features/provider-cabinet/components/provider-profile-form.tsx` — biznes profil formasi (`create` va `edit` rejimlari, `+998` maska, kategoriya `Select`, `is_active` `Switch` + katalogda ko'rinmaslik ogohlantirishi, `409 profile_exists` va `422` xatolar).
- `[NEW]` `src/features/provider-cabinet/components/service-form-dialog.tsx` — xizmat yaratish/tahrirlash `Dialog`i (`name` 2–150, `description`, `price` ≥ 0, `duration_minutes` 5–480, `is_active`).
- `[NEW]` `src/features/provider-cabinet/components/delete-service-dialog.tsx` — xizmatni o'chirish `AlertDialog`i va `409 service_has_appointments` kelganda bir tugma bilan `is_active: false` (nofaol qilish) taklifi.
- `[NEW]` `src/features/provider-cabinet/components/working-hours-form.tsx` — 7 kunlik (0=Dushanba…6=Yakshanba) ish vaqti formasi (`is_day_off` `Switch`, `HH:mm` boshlanish/tugash inputlari, dam olish kunida disabled va `null`).
- `[NEW]` `src/pages/cabinet-dashboard-page.tsx` — `/cabinet` dashboard sahifasi: 4 qadamli ishga tushirish checklisti (profil → xizmatlar → ish vaqti → slotlar) va tezkor havolalar.
- `[NEW]` `src/pages/cabinet-profile-page.tsx` — `/cabinet/profile` sahifasi (`profile_required` da onboarding yaratish, mavjud bo'lsa tahrirlash).
- `[NEW]` `src/pages/cabinet-services-page.tsx` — `/cabinet/services` xizmatlar CRUD sahifasi (faol/nofaol badge, skeleton/empty/error holatlari).
- `[NEW]` `src/pages/cabinet-working-hours-page.tsx` — `/cabinet/working-hours` 7 kunlik ish vaqti sahifasi (skeleton/error holatlari).
- `[MODIFY]` `src/app/router.tsx` — `/cabinet`, `/cabinet/profile` hamda `<RequireProviderProfile />` ichida `/cabinet/services`, `/cabinet/working-hours`, `/cabinet/slots`, `/cabinet/appointments` ni ulash.
- `[NEW]` `src/features/provider-cabinet/schemas.test.ts` — `ProviderCreate`, `ServiceCreate` va `WorkingHoursUpdate` (7 kun) zod sxemalari uchun Vitest testlari.
- `[NEW]` `src/pages/cabinet-pages.test.tsx` — `RequireProviderProfile`, `/cabinet` checklist, profil yaratish/tahrirlash, xizmat CRUD + `service_has_appointments` → `is_active: false`, va 7 kunlik ish vaqti integratsiya testlari.
- `[MODIFY]` `src/app/router.test.tsx` va `[MODIFY]` `src/features/auth/components/auth-forms.test.tsx` — `/cabinet` haqiqiy dashboard sahifasiga o'tgani sababli mos mock va tekshiruvlarni yangilash.
- `[MODIFY]` `PLAN.md` — barcha tekshiruvlar o'tgach 116–121 va 124–125-bandlarni `- [x]` qilib belgilash, Bosqich 5 ni `11 / 11` (`✅ Bajarildi`), umumiy progressni `56 / 82` (`68%`) ga yangilash.

*(Taqiqlangan fayllar: `schema.yml`, `.agent/`, `.agents/` — tegilmaydi.)*

## Paketlar va buyruqlar
Yangi npm paket o'rnatilmaydi (`select`, `switch`, `dialog`, `alert-dialog`, `textarea`, `badge`, `skeleton` allaqachon `src/shared/ui/` da mavjud).
- `npm.cmd run format`
- `npm.cmd run typecheck`
- `npm.cmd run lint`
- `npm.cmd run test -- --run`
- `npm.cmd run build`

## API / Domen tafsilotlari
- **Provider onboarding (`40-domain-business-rules.md`):** yangi `provider` ro'yxatdan o'tgach `GET /provider/profile` `400 profile_required` qaytaradi. `RequireProviderProfile` `/cabinet/services`, `/cabinet/working-hours`, `/cabinet/slots`, `/cabinet/appointments` sahifalarini himoyalab `/cabinet/profile` onboarding ekraniga yo'naltiradi.
- **Xizmatni o'chirish (`409 service_has_appointments`):** navbati bor xizmat o'chirilmaydi; `DeleteServiceDialog` foydalanuvchiga darhol xizmatni nofaol (`PATCH { is_active: false }`) qilish tugmasini taklif etadi.
- **Ish vaqti (`PUT /provider/working-hours`):** har doim aynan 7 ta unikal kun (`weekday` `0`..`6`); `is_day_off: true` da `start_time: null, end_time: null`; aks holda ikkalasi `HH:mm` va `start_time < end_time`.
- **Modul chegaralari:** `features/provider-cabinet` faqat `src/shared/` dan import qiladi (`features/*` o'zaro import qilmaydi).

## Xavflar va ochiq savollar
- Yo'q — barcha cheklovlar va UX qoidalari `schema.yml`, `40-domain-business-rules.md` va `50-ui-ux.md` da aniq belgilangan.

## Tekshirish rejasi
- [x] `npm.cmd run typecheck` (0 xato)
- [x] `npm.cmd run lint` (0 xato, 0 ogohlantirish)
- [x] `npm.cmd run test -- --run` (barcha mavjud + yangi sxema va kabinet sahifalari testlari yashil)
- [x] `npm.cmd run build` (0 xato)
- [x] `git status` — `schema.yml`, `.agent/`, `.agents/` o'zgarmagan; `src/` da `console.log`, `any`, hardcode UI matnlari, cross-feature import va `/telegram/confirm` yo'q
- [ ] Qo'lda tekshirish: `npm.cmd run dev` da yangi provider bilan `/cabinet` checklist, `/cabinet/profile` yaratish/tahrirlash, `/cabinet/services` CRUD va `/cabinet/working-hours` 7 kunlik formani mobil (375px) va desktop (1280px) da tekshirish
