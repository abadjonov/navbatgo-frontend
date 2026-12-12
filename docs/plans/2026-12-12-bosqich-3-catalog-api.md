# Reja: Bosqich 3 — Ochiq katalog API va querylar (`PLAN.md` 69–72-bandlar)

- **Sana:** 2026-12-12
- **Holat:** ✅ Bajarildi

## Maqsad
`PLAN.md` dagi **Bosqich 3 — 69–72-bandlarni** bajarish: ochiq katalogning 4 ta `GET` endpointi (`GET /api/v1/providers`, `GET /api/v1/providers/{provider_id}`, `GET /api/v1/providers/{provider_id}/services`, `GET /api/v1/providers/{provider_id}/slots`) uchun OpenAPI tiplariga tayangan API funksiyalari, `catalogKeys` query key fabrikasi, `keepPreviousData` qo'llab-quvvatlovchi TanStack Query hooklari va Vitest unit testlarini yozish.

## O'zgaradigan fayllar
- `[NEW]` `src/features/catalog/api.ts` — generatsiya qilingan `schema.d.ts` tiplaridan aliaslar (`ProviderCategory`, `ProviderRead`, `ProviderPage`, `ServiceRead`, `PublicTimeSlotRead`), konstantalar (`DEFAULT_CATALOG_PAGE`, `DEFAULT_CATALOG_PAGE_SIZE`, `MAX_CATALOG_SEARCH_LENGTH`, `PROVIDER_CATEGORIES`) hamda `getProviders()`, `getProviderDetail()`, `getProviderServices()`, `getProviderSlots()` funksiyalari.
- `[NEW]` `src/features/catalog/queries.ts` — `catalogKeys` fabrikasi hamda `useProvidersQuery()` (`placeholderData: keepPreviousData`), `useProviderDetailQuery()`, `useProviderServicesQuery()`, `useProviderSlotsQuery()` hooklari (`400`/`404` biznes xatolarida ortiqcha retry qilmaydi).
- `[NEW]` `src/features/catalog/api.test.ts` — 4 ta katalog API funksiyasi, `search` ≤ 100 kesilishi/trim qilinishi, `404`, `400 service_inactive` va `400 slot_service_mismatch` holatlari uchun unit testlar.
- `[NEW]` `src/features/catalog/queries.test.tsx` — `useProvidersQuery` (`keepPreviousData`), `useProviderDetailQuery`, `useProviderServicesQuery` va `useProviderSlotsQuery` (`date` + `service_id`, `enabled`, `400`/`404` retry qilmaslik) hook testlari.
- `[MODIFY]` `PLAN.md` — barcha tekshiruvlar o'tgach 69–72-bandlarni `- [x]` qilib belgilash, Bosqich 3 ni `4 / 11` (`🚧 Jarayonda`), umumiy progressni `27 / 82` (`33%`) ga yangilash.

*(Taqiqlangan fayllar: `schema.yml`, `.agent/`, `.agents/` — tegilmaydi.)*

## Paketlar va buyruqlar
Yangi npm paket o'rnatilmaydi.
- `npm.cmd run format`
- `npm.cmd run typecheck`
- `npm.cmd run lint`
- `npm.cmd run test -- --run`
- `npm.cmd run build`

## API / Domen tafsilotlari
- **Manba:** `schema.yml` (884–1060-qatorlar), `.agent/rules/30-api-contract.md`, `.agent/rules/40-domain-business-rules.md`.
- **`GET /api/v1/providers`:** ochiq endpoint; query: `category` (`barbershop | repair | tutor | other`), `search` (≤ 100 belgi), `page` (≥ 1, default `1`), `size` (`1..100`, default `20`) → `Page_ProviderRead_` (`items`, `total`, `page`, `size`, `pages`). `keepPreviousData` bilan sahifa almashganda sakrash bo'lmaydi.
- **`GET /api/v1/providers/{provider_id}`:** faol provider profili → `ProviderRead` (`404` nofaol yoki topilmasa).
- **`GET /api/v1/providers/{provider_id}/services`:** faqat faol (`is_active=True`) xizmatlar → `ServiceRead[]` (`404`).
- **`GET /api/v1/providers/{provider_id}/slots`:** query: `date` (`YYYY-MM-DD`, Toshkent vaqti), `service_id` (≥ 1) → `PublicTimeSlotRead[]` (faqat `available` va kelajakdagi, xizmat davomiyligi sig'adigan slotlar); `400 service_inactive`, `400 slot_service_mismatch`, `404`.
- **Modul chegaralari:** `src/features/catalog/` faqat `src/shared/` dan import qiladi (`features/auth` ni import qilmaydi).

## Xavflar va ochiq savollar
- Yo'q — barcha 4 endpoint `schema.yml` da to'liq tavsiflangan va auth talab qilmaydi. Sahifalar va UI komponentlar (75–83-bandlar) keyingi qadamda alohida reja bilan quriladi.

## Tekshirish rejasi
- [x] `npm.cmd run typecheck` (0 xato)
- [x] `npm.cmd run lint` (0 xato, 0 ogohlantirish)
- [x] `npm.cmd run test -- --run` (mavjud 53 test + yangi katalog API va query testlari yashil)
- [x] `npm.cmd run build` (0 xato)
- [x] `git status` — `schema.yml`, `.agent/`, `.agents/` o'zgarmagan; `src/` da `console.log`, `any`, `/telegram/confirm` yo'q
