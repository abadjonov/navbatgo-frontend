# Reja: Bosqich 5 — Provider kabineti I: API va querylar (`PLAN.md` 111–113-bandlar)

- **Sana:** 2026-12-12
- **Holat:** ✅ Bajarildi

## Maqsad
`PLAN.md` dagi **Bosqich 5 — 111–113-bandlarni** bajarish: provider kabinetining dastlabki **9 ta endpointi** (biznes profil `GET/POST/PATCH`, xizmatlar `GET/POST/PATCH/DELETE`, haftalik ish vaqti `GET/PUT`) uchun `schema.yml` (`additionalProperties: false`) ga to'liq mos API funksiyalari, TanStack Query hooklari, cache invalidatsiyasi va Vitest unit testlarini yozish.

## O'zgaradigan fayllar
- `[MODIFY]` `src/shared/api/query-keys.ts` — `providerCabinetQueryKeys` (`profile`, `services`, `workingHours`, `slots`, `appointments`) prefikslarini qo'shish.
- `[NEW]` `src/features/provider-cabinet/api.ts` — generatsiya qilingan `schema.d.ts` tiplaridan aliaslar (`ProviderCategory`, `ProviderRead`, `ProviderCreate`, `ProviderUpdate`, `ServiceRead`, `ServiceCreate`, `ServiceUpdate`, `WorkingHoursDayInput`, `WorkingHoursRead`, `WorkingHoursUpdate`) hamda 9 ta API funksiyasi:
  - `getProviderProfile()`, `createProviderProfile()`, `updateProviderProfile()`
  - `getProviderOwnServices()`, `createProviderService()`, `updateProviderService()`, `deleteProviderService()`
  - `getProviderWorkingHours()`, `updateProviderWorkingHours()` (`is_day_off: true` kunlarda `start_time: null, end_time: null` normallashtirish, ortiqcha maydonlarsiz)
- `[NEW]` `src/features/provider-cabinet/queries.ts` — `providerCabinetKeys`, query hooklari (`useProviderProfileQuery`, `useProviderOwnServicesQuery`, `useProviderWorkingHoursQuery` — `400 profile_required` / `403` / `404` da retry qilmaydi) hamda mutatsiya hooklari (`useCreateProviderProfileMutation`, `useUpdateProviderProfileMutation`, `useCreateProviderServiceMutation`, `useUpdateProviderServiceMutation`, `useDeleteProviderServiceMutation`, `useUpdateWorkingHoursMutation` — bog'liq kabinet va ochiq katalog cache invalidatsiyasi bilan).
- `[NEW]` `src/features/provider-cabinet/api.test.ts` — barcha 9 ta endpoint, `additionalProperties: false` payload tozaligi, `400 profile_required`, `409 profile_exists`, `409 service_has_appointments` va `PUT /working-hours` 7 kunlik normallashtirish testlari.
- `[NEW]` `src/features/provider-cabinet/queries.test.tsx` — query retry qoidalari (`400 profile_required` darhol qaytishi), `profile_exists` da refetch hamda profil/xizmat/ish vaqti mutatsiyalarida cache yangilanishi/invalidatsiyasi testlari.
- `[MODIFY]` `PLAN.md` — barcha tekshiruvlar o'tgach 111–113-bandlarni `- [x]` qilib belgilash, Bosqich 5 ni `3 / 11` (`🚧 Jarayonda`), umumiy progressni `48 / 82` (`59%`) ga yangilash.

*(Taqiqlangan fayllar: `schema.yml`, `.agent/`, `.agents/` — tegilmaydi.)*

## Paketlar va buyruqlar
Yangi npm paket o'rnatilmaydi.
- `npm.cmd run format`
- `npm.cmd run typecheck`
- `npm.cmd run lint`
- `npm.cmd run test -- --run`
- `npm.cmd run build`

## API / Domen tafsilotlari
- **Manba:** `schema.yml` (139–466, 1846–2577-qatorlar), `.agent/rules/30-api-contract.md`, `.agent/rules/40-domain-business-rules.md`.
- **Profil (3):** `GET/POST/PATCH /api/v1/provider/profile` — `profile_required` (`400`), `profile_exists` (`409`); `ProviderUpdate` da `additionalProperties: false`.
- **Xizmatlar (4):** `GET/POST /api/v1/provider/services`, `PATCH/DELETE /api/v1/provider/services/{service_id}` — `ServiceUpdate` da `additionalProperties: false`; `DELETE` `204` qaytaradi, navbati bo'lsa `409 service_has_appointments`.
- **Ish vaqti (2):** `GET/PUT /api/v1/provider/working-hours` — `WorkingHoursUpdate` va `WorkingHoursDayInput` ikkalasi ham `additionalProperties: false`; har doim aynan 7 kun (`weekday` `0`..`6`), `is_day_off: true` bo'lsa `start_time: null, end_time: null`.
- **Modul chegaralari:** `src/features/provider-cabinet/` faqat `src/shared/` dan import qiladi (`features/*` o'zaro import yo'q).

## Xavflar va ochiq savollar
- Yo'q — barcha 9 endpoint `schema.yml` da to'liq tavsiflangan. `RequireProviderProfile`, `/cabinet` 4 qadamli checklist, `/cabinet/profile`, `/cabinet/services`, `/cabinet/working-hours` sahifalari va zod sxemalari (116–125-bandlar) keyingi qadamda alohida reja bilan quriladi.

## Tekshirish rejasi
- [x] `npm.cmd run typecheck` (0 xato)
- [x] `npm.cmd run lint` (0 xato, 0 ogohlantirish)
- [x] `npm.cmd run test -- --run` (mavjud 89 test + yangi provider-cabinet API/query testlari yashil)
- [x] `npm.cmd run build` (0 xato)
- [x] `git status` — `schema.yml`, `.agent/`, `.agents/` o'zgarmagan; `src/` da `console.log`, `any`, cross-feature import va `/telegram/confirm` yo'q
