# Reja: Bosqich 4 yakuni — Band qilish dialogi, mijoz navbatlari sahifalari va DoD (`PLAN.md` 96–104-bandlar)

- **Sana:** 2026-12-12
- **Holat:** ✅ Bajarildi

## Maqsad
`PLAN.md` dagi **Bosqich 4** ning qolgan barcha bandlarini (96–100 va 103–104-bandlar) yakunlash: `/providers/:providerId` da navbat band qilish tasdiqlash dialogini (rol cheklovlari va `slot_not_available` refetch bilan), `/me/appointments` navbatlar tarixi sahifasini (status tablari, URL pagination, status badge'lari), `/me/appointments/:appointmentId` tafsilot sahifasini (provider kontaktlari, `confirmed_at`, bekor qilish tarixi) hamda mijoz bekor qilish `AlertDialog`ini qurib, Bosqich 4 DoD testlari va tekshiruvini yakunlash.

## O'zgaradigan fayllar
- `[MODIFY]` `src/shared/i18n/uz.ts` — band qilish dialogi, mijoz navbatlari tarixi, tafsilot, bekor qilish dialogi va `cancelled_by` matnlarini (`booking.*`, `appointments.*`) qo'shish.
- `[NEW]` `src/shared/components/appointment-status-badge.tsx` — barcha navbat holatlari uchun rangli + matnli `AppointmentStatusBadge` (`pending` amber, `confirmed` emerald, `cancelled` red, `completed` slate — Bosqich 6 da ham qayta ishlatiladi).
- `[NEW]` `src/features/booking/schemas.ts` — `bookingFormSchema` (`note` ixtiyoriy, ≤ 500 belgi).
- `[NEW]` `src/features/booking/components/booking-confirm-dialog.tsx` — `BookingConfirmDialog` (`Dialog`: xizmat, narx, davomiylik, sana/vaqt, ixtiyoriy `note` ≤ 500 + hisoblagich, `409 slot_not_available` / `slot_in_past` / `service_too_long` / `service_inactive` / `slot_not_found` xatolarida xabar va slotlarni refetch qilish).
- `[MODIFY]` `src/pages/provider-detail-page.tsx` — `useAuth()` va `BookingConfirmDialog` ulash: mehmon slot bossa → `/login?redirect=...`; `provider` rolga band qilish cheklovi xabari; `client` uchun tasdiqlash dialogi va band qilingach `/me/appointments/:id` ga o'tish.
- `[NEW]` `src/features/appointments/schemas.ts` — `clientCancelSchema` (`reason` ixtiyoriy, ≤ 500 belgi).
- `[NEW]` `src/features/appointments/components/appointment-card.tsx` — `AppointmentCard` (xizmat, status badge, sana/vaqt, provider, narx, tafsilot havolasi) va `AppointmentCardSkeleton`.
- `[NEW]` `src/features/appointments/components/client-cancel-dialog.tsx` — `ClientCancelDialog` (`AlertDialog`, ixtiyoriy sabab ≤ 500 + hisoblagich, `appointment_started` / `invalid_status_transition` xatolarini qayta ishlash).
- `[NEW]` `src/pages/my-appointments-page.tsx` — `/me/appointments` sahifasi: status tablari (`Barchasi`, `pending`, `confirmed`, `completed`, `cancelled`), URL search params bilan pagination, skeleton/empty/error holatlari.
- `[NEW]` `src/pages/appointment-detail-page.tsx` — `/me/appointments/:appointmentId` sahifasi: provider kontaktlari (`tel:`), `confirmed_at`, bekor qilish tarixi (`cancelled_by`, `cancel_reason`, `cancelled_at`), `404` → `NotFoundPage`, bekor qilish tugmasi (`pending`/`confirmed` va boshlanmagan holatda) + `ClientCancelDialog`.
- `[MODIFY]` `src/app/router.tsx` — `/me/appointments` va `/me/appointments/:appointmentId` skeletlarini `MyAppointmentsPage` va `AppointmentDetailPage` bilan almashtirish.
- `[NEW]` `src/features/booking/schemas.test.ts` va `[NEW]` `src/features/appointments/schemas.test.ts` — band qilish va bekor qilish zod sxemalari testlari.
- `[MODIFY]` `src/pages/provider-detail-page.test.tsx` — mehmon redirect, provider rol cheklovi, mijoz band qilish va `409 slot_not_available` xabari + slot refetch oqimi testlari.
- `[NEW]` `src/pages/my-appointments-page.test.tsx` va `[NEW]` `src/pages/appointment-detail-page.test.tsx` — status tablari/URL pagination, tafsilot, bekor qilish tarixi va `AlertDialog` bekor qilish (`appointment_started` bilan) testlari.
- `[MODIFY]` `src/app/router.test.tsx` — `/me/appointments` haqiqiy sahifaga o'tgani sababli mos mock va tekshiruvni yangilash.
- `[MODIFY]` `PLAN.md` — barcha tekshiruvlar o'tgach 96–100 va 103–104-bandlarni `- [x]` qilib belgilash, Bosqich 4 ni `11 / 11` (`✅ Bajarildi`), umumiy progressni `45 / 82` (`55%`) ga yangilash.

*(Taqiqlangan fayllar: `schema.yml`, `.agent/`, `.agents/` — tegilmaydi.)*

## Paketlar va buyruqlar
Yangi npm paket o'rnatilmaydi (`dialog`, `alert-dialog`, `tabs`, `textarea`, `badge`, `skeleton` allaqachon `src/shared/ui/` da mavjud).
- `npm.cmd run format`
- `npm.cmd run typecheck`
- `npm.cmd run lint`
- `npm.cmd run test -- --run`
- `npm.cmd run build`

## API / Domen tafsilotlari
- **Band qilish oqimi (`40-domain-business-rules.md`):**
  - Mehmon slot bosganda → `/login?redirect=<joriy-yo'l>` ga yo'naltiriladi.
  - `provider` roli band qila olmaydi (tushunarli ogohlantirish ko'rsatiladi).
  - `client` tasdiqlagach `POST /api/v1/appointments` → `201 AppointmentRead` → `/me/appointments/:id` (`pending` — "Kutilmoqda").
  - `409 slot_not_available`, `slot_in_past`, `service_too_long`, `service_inactive`, `slot_not_found` xatolarida o'zbekcha xabar ko'rsatiladi va provider bo'sh slotlari darhol qayta yuklanadi.
- **Mijoz navbatlari va bekor qilish:**
  - Status badge ranglari (`50-ui-ux.md`): `pending` — amber, `confirmed` — emerald, `cancelled` — red, `completed` — slate.
  - Bekor qilish tugmasi faqat `pending`/`confirmed` va uchrashuv vaqti hali boshlanmagan (`!isInPast(start_at)`) navbatlarda chiqadi; yakuniy tekshiruv backendda (`appointment_started`, `invalid_status_transition`).
  - Bekor qilingan navbat tarixda qoladi (`cancelled_by`, `cancel_reason`, `cancelled_at` ko'rsatiladi), kelajakdagi slot esa yana `available` bo'ladi.
- **Modul chegaralari:** `features/booking`, `features/appointments`, `features/catalog` va `features/auth` bir-birini import qilmaydi — ularni faqat `src/pages/` yig'adi.

## Xavflar va ochiq savollar
- Yo'q — barcha qoidalar va UI holatlari `schema.yml`, `40-domain-business-rules.md` va `50-ui-ux.md` da to'liq aniqlangan.

## Tekshirish rejasi
- [x] `npm.cmd run typecheck` (0 xato)
- [x] `npm.cmd run lint` (0 xato, 0 ogohlantirish)
- [x] `npm.cmd run test -- --run` (barcha mavjud + yangi sxema, band qilish, `slot_not_available`, mijoz navbatlari va bekor qilish testlari yashil)
- [x] `npm.cmd run build` (0 xato)
- [x] `git status` — `schema.yml`, `.agent/`, `.agents/` o'zgarmagan; `src/` da `console.log`, `any`, hardcode UI matnlari, cross-feature import va `/telegram/confirm` yo'q
- [ ] Qo'lda tekshirish: `npm.cmd run dev` da band qilish oqimi (mehmon / provider / mijoz), `/me/appointments` status tablari va `/me/appointments/:id` da `AlertDialog` orqali bekor qilishni mobil (375px) va desktop (1280px) da tekshirish
