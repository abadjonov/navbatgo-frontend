# Reja: Bosqich 4 — Band qilish va mijoz navbatlari API / querylari (`PLAN.md` 90–93-bandlar)

- **Sana:** 2026-12-12
- **Holat:** ✅ Bajarildi

## Maqsad
`PLAN.md` dagi **Bosqich 4 — 90–93-bandlarni** bajarish: mijozning 4 ta navbat endpointi (`POST /api/v1/appointments`, `GET /api/v1/appointments/my`, `GET /api/v1/appointments/{appointment_id}`, `POST /api/v1/appointments/{appointment_id}/cancel`) uchun `schema.yml` ga qat'iy mos (`additionalProperties: false`) API funksiyalari, TanStack Query hooklari, modul chegaralarini buzmagan holda umumiy cache invalidatsiya kalitlari (`src/shared/api/query-keys.ts`) hamda Vitest unit testlarini yozish.

## O'zgaradigan fayllar
- `[NEW]` `src/shared/api/query-keys.ts` — `features/*` o'zaro import qilmasdan bir-birining cache'ini invalidatsiya qilishi uchun umumiy query key prefikslari (`catalogQueryKeys`, `appointmentQueryKeys`).
- `[MODIFY]` `src/features/catalog/queries.ts` — `catalogKeys` ni `catalogQueryKeys` ustida qurish (mavjud key tuzilmasi 100% saqlanadi).
- `[NEW]` `src/features/booking/api.ts` — `AppointmentCreate`, `AppointmentRead` aliaslari hamda `createAppointment()` (`POST /api/v1/appointments`, faqat `service_id`, `time_slot_id`, ixtiyoriy `note` — ortiqcha maydonlarsiz).
- `[NEW]` `src/features/booking/queries.ts` — `useCreateAppointmentMutation()` (`onSuccess`: `detail` cache yangilash + `appointments/my` va `providerSlots` invalidatsiyasi; `slot_not_available` / `slot_in_past` / `service_too_long` / `service_inactive` / `slot_not_found` xatolarida ham slotlarni qayta yuklash).
- `[NEW]` `src/features/appointments/api.ts` — `AppointmentRead`, `AppointmentPage`, `AppointmentStatus`, `CancelledBy`, `ClientCancelRequest` aliaslari, `APPOINTMENT_STATUSES` hamda `getMyAppointments()`, `getAppointmentDetail()`, `cancelClientAppointment()` (`ClientCancelRequest | null`, bo'sh sababni `null` ga normallashtirish).
- `[NEW]` `src/features/appointments/queries.ts` — `appointmentKeys`, `useMyAppointmentsQuery()` (`keepPreviousData`), `useAppointmentDetailQuery()` (`404` da retry qilmaydi), `useCancelClientAppointmentMutation()` (`onSuccess`: `detail` yangilash + `my` va `providerSlots` invalidatsiyasi (BR-10); `appointment_started`/`invalid_status_transition` da refetch).
- `[NEW]` `src/features/booking/api.test.ts` va `[NEW]` `src/features/booking/queries.test.tsx` — `createAppointment` (`201`, `409 slot_not_available`, `additionalProperties` tozaligi) va mutation cache invalidatsiyasi testlari.
- `[NEW]` `src/features/appointments/api.test.ts` va `[NEW]` `src/features/appointments/queries.test.tsx` — `getMyAppointments`, `getAppointmentDetail`, `cancelClientAppointment` (`reason` / `null`) hamda hooklar (pagination `keepPreviousData`, `404`, bekor qilishda slot + navbat invalidatsiyasi) testlari.
- `[MODIFY]` `PLAN.md` — barcha tekshiruvlar o'tgach 90–93-bandlarni `- [x]` qilib belgilash, Bosqich 4 ni `4 / 11` (`🚧 Jarayonda`), umumiy progressni `38 / 82` (`46%`) ga yangilash.

*(Taqiqlangan fayllar: `schema.yml`, `.agent/`, `.agents/` — tegilmaydi.)*

## Paketlar va buyruqlar
Yangi npm paket o'rnatilmaydi.
- `npm.cmd run format`
- `npm.cmd run typecheck`
- `npm.cmd run lint`
- `npm.cmd run test -- --run`
- `npm.cmd run build`

## API / Domen tafsilotlari
- **Manba:** `schema.yml` (1078–1280, 1406–1605-qatorlar), `.agent/rules/30-api-contract.md`, `.agent/rules/40-domain-business-rules.md`.
- **`POST /api/v1/appointments`:** `AppointmentCreate` (`additionalProperties: false`: `service_id`, `time_slot_id`, `note?: string | null` ≤ 500) → `201 AppointmentRead`; xatolar: `400` (`service_inactive`, `slot_service_mismatch`, `slot_in_past`, `service_too_long`), `403`, `404` (`slot_not_found`), `409` (`slot_not_available`).
- **`GET /api/v1/appointments/my`:** query: `status` (`pending | confirmed | cancelled | completed`), `page` (≥ 1, default `1`), `size` (`1..100`, default `20`) → `200 Page_AppointmentRead_`, `keepPreviousData`.
- **`GET /api/v1/appointments/{appointment_id}`:** → `200 AppointmentRead`, `404`.
- **`POST /api/v1/appointments/{appointment_id}/cancel`:** `ClientCancelRequest | null` (`additionalProperties: false`, ixtiyoriy `reason` ≤ 500) → `200 AppointmentRead`; xatolar: `400` (`appointment_started`), `404`, `409` (`invalid_status_transition`).
- **Modul chegaralari (`20-architecture.md`):** `features/booking`, `features/appointments` va `features/catalog` bir-birini import qilmaydi — umumiy query key prefikslari `src/shared/api/query-keys.ts` da saqlanadi; `shared/` `features/` ni import qilmaydi.

## Xavflar va ochiq savollar
- Yo'q — barcha 4 endpoint va sxemalar `schema.yml` da aniq belgilangan. Sahifalar, band qilish dialogi, bekor qilish `AlertDialog`i va DoD (96–104-bandlar) keyingi qadamda alohida reja bilan bajariladi.

## Tekshirish rejasi
- [x] `npm.cmd run typecheck` (0 xato)
- [x] `npm.cmd run lint` (0 xato, 0 ogohlantirish)
- [x] `npm.cmd run test -- --run` (mavjud 67 test + yangi `booking` va `appointments` API/hook testlari yashil)
- [x] `npm.cmd run build` (0 xato)
- [x] `git status` — `schema.yml`, `.agent/`, `.agents/` o'zgarmagan; `src/` da `console.log`, `any`, `/telegram/confirm` va cross-feature import yo'q
