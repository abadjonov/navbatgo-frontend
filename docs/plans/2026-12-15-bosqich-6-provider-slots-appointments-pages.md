# Reja: Bosqich 6 yakuni — Provider slotlari va navbatlari sahifalari, dialoglar va DoD (`PLAN.md` 140–148-bandlar)

- **Sana:** 2026-12-15
- **Holat:** ✅ Bajarildi

## Maqsad
`PLAN.md` dagi **Bosqich 6** ning barcha qolgan bandlarini (140–144 va 147–148-bandlar) yakunlash: `/cabinet/slots` (sana/status filtrlari, kunlar bo'yicha guruhlangan ro'yxat, avtomatik generatsiya, qo'lda slot qo'shish, bloklash/ochish/o'chirish) va `/cabinet/appointments` (status tablari, sana filtri, URL pagination, mijoz kontaktlari, tasdiqlash va majburiy sababli bekor qilish dialoglari) sahifalarini qurish, dashboard 4-qadamini real slot holatiga ulash hamda zod sxema va sahifa integratsiya testlarini yozib **Bosqich 6** ni yopish.

## O'zgaradigan fayllar
- `[MODIFY]` `src/shared/i18n/uz.ts` — slotlar generatsiyasi, qo'lda slot yaratish, bloklash/ochish/o'chirish, provider navbatlari, tasdiqlash va majburiy sababli bekor qilish dialoglari hamda sana/oraliq validatsiyasi uchun barcha o'zbekcha matnlarni (`validation.*`, `cabinet.*`) qo'shish.
- `[MODIFY]` `src/features/provider-cabinet/schemas.ts` — `slotGenerateSchema` (`date_from`, `date_to`, `date_to >= date_from`, oraliq ≤ 30 kun, `slot_minutes` 15–240), `manualSlotSchema` (sana + `HH:mm` boshlanish < tugash + kelajakdagi vaqt) va `providerCancelSchema` (`reason` majburiy 3–500 belgi) sxemalarini qo'shish.
- `[NEW]` `src/features/provider-cabinet/components/slot-status-badge.tsx` — `available` (yashil — Bo'sh), `booked` (ko'k — Band), `blocked` (kulrang — Yopiq) badge komponenti.
- `[NEW]` `src/features/provider-cabinet/components/generate-slots-dialog.tsx` — slotlarni avtomatik generatsiya qilish `Dialog`i (≤ 30 kun tekshiruvi, `slot_minutes` 15–240, tezkor 15/30/45/60 daqiqa tanlovi, muvaffaqiyatda `{ created, skipped }` toast).
- `[NEW]` `src/features/provider-cabinet/components/create-slot-dialog.tsx` — qo'lda slot yaratish `Dialog`i (`toTashkentIso` orqali `+05:00` offset, `slot_overlap` va `slot_in_past` xatolarini ko'rsatish, 422 `fieldErrors` bog'lash).
- `[NEW]` `src/features/provider-cabinet/components/delete-slot-dialog.tsx` — slotni o'chirish `AlertDialog`i (`409 slot_booked` xatosini qayta ishlash).
- `[NEW]` `src/features/provider-cabinet/components/provider-slots-group.tsx` — bitta sana uchun guruhlangan slotlar ro'yxati (`available` ↔ `blocked` almashtirish va o'chirish tugmalari; `booked` slotlarda amallar `disabled`).
- `[NEW]` `src/features/provider-cabinet/components/provider-appointment-card.tsx` — provider navbati kartochkasi (xizmat, narx, vaqt, `AppointmentStatusBadge`, mijoz kontaktlari: `full_name`, `tel:`, `mailto:`, izoh, tasdiqlash/bekor qilish tarixi va holatga mos tugmalar) + `ProviderAppointmentCardSkeleton`.
- `[NEW]` `src/features/provider-cabinet/components/confirm-appointment-dialog.tsx` — `pending` navbatni tasdiqlash `AlertDialog`i (`appointment_started` / `invalid_status_transition` xatolarini ko'rsatish).
- `[NEW]` `src/features/provider-cabinet/components/provider-cancel-dialog.tsx` — majburiy sababli (3–500 belgi) bekor qilish `AlertDialog`i (`react-hook-form` + `providerCancelSchema`, belgilar hisoblagichi, `appointment_started` / `invalid_status_transition` / `422` xatolari).
- `[NEW]` `src/pages/cabinet-slots-page.tsx` — `/cabinet/slots` sahifasi (URL search params bilan `date_from`, `date_to`, `status` filtrlari, kunlar bo'yicha guruhlangan ro'yxat, loading/empty/error holatlari).
- `[NEW]` `src/pages/cabinet-appointments-page.tsx` — `/cabinet/appointments` sahifasi (URL search params bilan `status` tablari, `date` (`YYYY-MM-DD`) filtri, `page`/`size` pagination, loading/empty/error holatlari).
- `[MODIFY]` `src/pages/cabinet-dashboard-page.tsx` — 4 qadamli onboarding checklistining 4-qadamini (`slots`) real `useProviderSlotsQuery({ date_from: today })` natijasiga ulash.
- `[MODIFY]` `src/app/router.tsx` — `<RequireProviderProfile />` ichida `/cabinet/slots` (`CabinetSlotsPage`) va `/cabinet/appointments` (`CabinetAppointmentsPage`) sahifalarini ulash.
- `[MODIFY]` `src/features/provider-cabinet/schemas.test.ts` — `slotGenerateSchema` (≤ 30 kun, `slot_minutes` 15–240), `manualSlotSchema` va `providerCancelSchema` (3–500) uchun Vitest testlari.
- `[NEW]` `src/pages/cabinet-slots-page.test.tsx` — `/cabinet/slots` filtrlash, kunlar bo'yicha guruhlash, `booked` slot cheklovi, generatsiya toasti, qo'lda yaratish (`+05:00`, `slot_overlap`), bloklash/o'chirish integratsiya testlari.
- `[NEW]` `src/pages/cabinet-appointments-page.test.tsx` — `/cabinet/appointments` status tablari, sana filtri, URL pagination, mijoz kontakt havolalari, tasdiqlash va majburiy sababli bekor qilish (`appointment_started` / `invalid_status_transition`) integratsiya testlari.
- `[MODIFY]` `src/pages/cabinet-pages.test.tsx` va `[MODIFY]` `src/app/router.test.tsx` — dashboard 4-qadami `/api/v1/provider/slots` so'rovi qo'shilgani uchun mavjud `/cabinet` mock adapterlarini moslash.
- `[MODIFY]` `PLAN.md` — barcha tekshiruvlar o'tgach 140–144 va 147–148-bandlarni `- [x]` qilib belgilash, Bosqich 6 ni `13 / 13` (`✅ Bajarildi`), umumiy progressni `69 / 82` (`84%`) ga yangilash.

*(Taqiqlangan fayllar: `schema.yml`, `.agent/`, `.agents/` — tegilmaydi.)*

## Paketlar va buyruqlar
Yangi npm paket o'rnatilmaydi (kerakli barcha shadcn/ui komponentlari `src/shared/ui/` da mavjud).
- `npm.cmd run format`
- `npm.cmd run typecheck`
- `npm.cmd run lint`
- `npm.cmd run test -- --run`
- `npm.cmd run build`

## API / Domen tafsilotlari
- **Slot holatlari (`40-domain-business-rules.md`, `50-ui-ux.md`):** `available` (Bo'sh — yashil), `booked` (Band — ko'k), `blocked` (Yopiq — kulrang). `booked` slotlarni bloklash, ochish va o'chirish tugmalari `disabled` qilinadi (backend `409 slot_booked` himoyasi ham mavjud).
- **Slot generatsiyasi (`POST /provider/slots/generate`):** `date_from`..`date_to` oraliq jami ≤ 30 kun (kalendar kunlari bo'yicha), `slot_minutes` 15–240; javobdagi `{ created, skipped }` toastda ko'rsatiladi.
- **Qo'lda slot (`POST /provider/slots`):** `toTashkentIso` orqali `+05:00` offset bilan yuboriladi; `400 slot_in_past` va `409 slot_overlap` dialog ichida aniq xabar bilan ko'rsatiladi.
- **Provider navbatlari (`GET /provider/appointments`, `confirm`, `cancel`):**
  - Mijoz kontaktlari (`full_name`, `tel:`, `mailto:`), narx (`formatPrice`), vaqt (`Asia/Tashkent`) va bekor qilish tarixi (`cancelled_by`, `cancel_reason`, `cancelled_at`) ko'rsatiladi.
  - `pending` → tasdiqlash va bekor qilish; `confirmed` → bekor qilish; `completed` / `cancelled` → amallar yo'q.
  - Provider bekor qilishda `reason` 3–500 belgi majburiy; `appointment_started` (400) va `invalid_status_transition` (409) da xabar ko'rsatiladi va ro'yxat qayta yuklanadi.
- **Modul chegaralari:** `features/provider-cabinet` faqat `src/shared/` (`AppointmentStatusBadge`, `date`, `format`, `uz`, `ui`) dan import qiladi; cross-feature import yo'q.

## Xavflar va ochiq savollar
- Yo'q — barcha cheklovlar, xato kodlari va UX qoidalari `schema.yml`, `40-domain-business-rules.md` va `50-ui-ux.md` da aniq belgilangan.

## Tekshirish rejasi
- [x] `npm.cmd run typecheck` (0 xato)
- [x] `npm.cmd run lint` (0 xato, 0 ogohlantirish)
- [x] `npm.cmd run test -- --run` (barcha mavjud + yangi sxema, `/cabinet/slots` va `/cabinet/appointments` testlari yashil)
- [x] `npm.cmd run build` (0 xato)
- [x] `git status` — `schema.yml`, `.agent/`, `.agents/` o'zgarmagan; `src/` da `console.log`, `any`, hardcode UI matnlari, cross-feature import va `/telegram/confirm` yo'q
- [ ] Qo'lda tekshirish: `npm.cmd run dev` da `/cabinet/slots` (generatsiya, qo'lda qo'shish, blok/ochish/o'chirish) va `/cabinet/appointments` (filtrlar, tasdiqlash, majburiy sababli bekor qilish) ni mobil (375px) va desktop (1280px) da tekshirish
