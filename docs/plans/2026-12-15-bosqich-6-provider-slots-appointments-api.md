# Reja: Bosqich 6 (1-qism) — Provider slotlari va navbatlari API va querylari (`PLAN.md` 132–137-bandlar)

- **Sana:** 2026-12-15
- **Holat:** ✅ Bajarildi

## Maqsad
`PLAN.md` dagi **Bosqich 6** ning **API va querylar** bo'limini (132–137-bandlar, jami 8 ta provider endpointi) `schema.yml` shartnomasi asosida `src/features/provider-cabinet/` moduliga ulash, TanStack Query hooklari va bog'liq cache invalidatsiyasini (BR-10, `slot_booked`, `appointment_started`, `invalid_status_transition`) hamda Vitest unit testlarini yozish.

## O'zgaradigan fayllar
- `[MODIFY]` `src/features/provider-cabinet/api.ts` — generatsiya qilingan tiplardan (`SlotStatus`, `TimeSlotRead`, `TimeSlotCreate`, `TimeSlotUpdate`, `SlotGenerateRequest`, `SlotGenerateResponse`, `AppointmentStatus`, `AppointmentClientSummary`, `ProviderAppointmentRead`, `Page_ProviderAppointmentRead_`, `ProviderCancelRequest`) aliaslar, query param normalizatorlari va 8 ta typed axios funksiyasini qo'shish:
  - `getProviderSlots` (`GET /api/v1/provider/slots`: `date_from`, `date_to`, `status`)
  - `createProviderSlot` (`POST /api/v1/provider/slots`: `TimeSlotCreate`, `+05:00` offset kafolati)
  - `generateProviderSlots` (`POST /api/v1/provider/slots/generate`: `SlotGenerateRequest` → `{ created, skipped }`)
  - `updateProviderSlot` (`PATCH /api/v1/provider/slots/{slot_id}`: `available` ↔ `blocked`)
  - `deleteProviderSlot` (`DELETE /api/v1/provider/slots/{slot_id}`)
  - `getProviderAppointments` (`GET /api/v1/provider/appointments`: `status`, `date`, `page`, `size` → `Page<ProviderAppointmentRead>`)
  - `confirmProviderAppointment` (`POST /api/v1/provider/appointments/{appointment_id}/confirm`)
  - `cancelProviderAppointment` (`POST /api/v1/provider/appointments/{appointment_id}/cancel`: `ProviderCancelRequest`)
- `[MODIFY]` `src/features/provider-cabinet/queries.ts` — `providerCabinetKeys` ni `slotsList(params)` va `appointmentsList(params)` bilan kengaytirish hamda 8 ta TanStack Query hookini qo'shish:
  - `useProviderSlotsQuery`, `useCreateProviderSlotMutation`, `useGenerateProviderSlotsMutation`, `useUpdateProviderSlotMutation`, `useDeleteProviderSlotMutation`
  - `useProviderAppointmentsQuery` (`placeholderData: keepPreviousData`), `useConfirmProviderAppointmentMutation`, `useCancelProviderAppointmentMutation`
- `[MODIFY]` `src/features/provider-cabinet/api.test.ts` — barcha 8 ta endpoint, `+05:00` vaqt formati, qat'iy payload (`additionalProperties: false`), `slot_in_past`, `slot_overlap`, `slot_booked`, `appointment_started`, `invalid_status_transition` xato parsingi uchun Vitest testlari.
- `[MODIFY]` `src/features/provider-cabinet/queries.test.tsx` — slotlar/navbatlar query keylari, `keepPreviousData`, muvaffaqiyatli mutatsiya invalidatsiyalari (BR-10 bo'yicha bekor qilinganda slotlarni ham yangilash) va xatolarda (`slot_booked`, `appointment_started`, `invalid_status_transition`) avtomatik refetch testlari.
- `[MODIFY]` `PLAN.md` — barcha tekshiruvlar o'tgach 132–137-bandlarni `- [x]` qilib belgilash, Bosqich 6 ni `6 / 13` (`🚧 Jarayonda`), umumiy progressni `62 / 82` (`76%`) ga yangilash.

*(Taqiqlangan fayllar: `schema.yml`, `.agent/`, `.agents/` — tegilmaydi. Sahifalar va zod sxemalari Bosqich 6 ning keyingi qismida — 140–148-bandlarda qilinadi.)*

## Paketlar va buyruqlar
Yangi npm paket o'rnatilmaydi va `schema.d.ts` allaqachon dolzarb.
- `npm.cmd run format`
- `npm.cmd run typecheck`
- `npm.cmd run lint`
- `npm.cmd run test -- --run`
- `npm.cmd run build`

## API / Domen tafsilotlari
- **Qat'iy sxemalar (`additionalProperties: false`):** `TimeSlotCreate` (`start_at`, `end_at`), `SlotGenerateRequest` (`date_from`, `date_to`, `slot_minutes`), `TimeSlotUpdate` (`status`), `ProviderCancelRequest` (`reason`) uchun faqat ruxsat etilgan maydonlar yuboriladi.
- **Toshkent vaqti (`+05:00`):** `createProviderSlot` da `start_at` va `end_at` doimo `+05:00` offset bilan (`Asia/Tashkent`) yuboriladi.
- **Cache invalidatsiyasi:**
  - Slot yaratish / generatsiya / bloklash / o'chirish → `providerCabinetKeys.slots()` va ochiq katalogdagi `catalogQueryKeys.providerSlots(providerId)` invalidatsiya qilinadi.
  - `PATCH/DELETE /provider/slots/{id}` da `409 slot_booked` kelganda → `providerCabinetKeys.slots()` refetch qilinadi.
  - Navbatni tasdiqlash (`confirm`) → `providerCabinetKeys.appointments()` va mijoz `appointmentQueryKeys` invalidatsiya qilinadi.
  - Navbatni bekor qilish (`cancel`) → `providerCabinetKeys.appointments()`, `providerCabinetKeys.slots()`, `catalogQueryKeys.providerSlots(providerId)` (BR-10: kelajakdagi slot yana `available` bo'ladi) va mijoz `appointmentQueryKeys` invalidatsiya qilinadi.
  - `confirm` / `cancel` da `appointment_started` (400) yoki `invalid_status_transition` (409) kelganda → `providerCabinetKeys.appointments()` (bekor qilishda `slots()` ham) refetch qilinadi.
- **Modul chegaralari:** `features/provider-cabinet` faqat `src/shared/` (`apiClient`, `query-keys`, `errors`, `date`) dan import qiladi; boshqa `features/*` modullaridan import yo'q.

## Xavflar va ochiq savollar
- Yo'q — barcha endpointlar, parametrlar, xato kodlari va biznes qoidalari `schema.yml`, `30-api-contract.md` hamda `40-domain-business-rules.md` da aniq berilgan.

## Tekshirish rejasi
- [x] `npm.cmd run typecheck` (0 xato)
- [x] `npm.cmd run lint` (0 xato, 0 ogohlantirish)
- [x] `npm.cmd run test -- --run` (barcha mavjud + yangi `provider-cabinet` API/query testlari yashil)
- [x] `npm.cmd run build` (0 xato)
- [x] `git status` — `schema.yml`, `.agent/`, `.agents/` o'zgarmagan; `src/` da `console.log`, `any`, cross-feature import va `/telegram/confirm` yo'q
