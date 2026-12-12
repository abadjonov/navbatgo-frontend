# Reja: Bosqich 3 yakuni — Ochiq katalog sahifalari, komponentlari va DoD (`PLAN.md` 75–83-bandlar)

- **Sana:** 2026-12-12
- **Holat:** ✅ Bajarildi

## Maqsad
`PLAN.md` dagi **Bosqich 3** ning qolgan barcha bandlarini (75–79 va 82–83-bandlar) yakunlash: `/` katalog sahifasini (kategoriya chiplari, debounced qidiruv, URL search params bilan pagination, provider kartochkalari, skeleton/empty/error holatlari) hamda `/providers/:providerId` detail sahifasini (provider profili, 404 holati, faol xizmatlar ro'yxati, gorizontal sanalar lentasi va `service_id` + `date` bo'yicha ≥ 44px bo'sh slot chiplari) qurish va Bosqich 3 DoD tekshiruvini yakunlash.

## O'zgaradigan fayllar
- `[MODIFY]` `src/shared/i18n/uz.ts` — katalog va provider sahifalari uchun barcha o'zbekcha UI matnlarini (`catalog.*`) qo'shish (JSX da hardcode yo'q).
- `[NEW]` `src/shared/hooks/use-debounced-value.ts` — qidiruv so'rovi uchun qayta ishlatiladigan `useDebouncedValue()` hooki.
- `[NEW]` `src/features/catalog/components/catalog-filters.tsx` — debounced qidiruv inputi (≤ 100 belgi, tozalash tugmasi) va kategoriya chiplari (`Barchasi`, `Sartaroshxona`, `Ta'mirlash`, `Repetitor`, `Boshqa`).
- `[NEW]` `src/features/catalog/components/provider-card.tsx` — `ProviderCard` (nom, kategoriya badge, tavsif, manzil, formatlangan telefon, batafsil havola) va `ProviderCardSkeleton`.
- `[NEW]` `src/features/catalog/components/catalog-pagination.tsx` — URL pagination boshqaruvi (`Oldingi` / `Keyingi`, sahifa va jami son).
- `[NEW]` `src/features/catalog/components/provider-profile-header.tsx` — `ProviderProfileHeader` (orqaga havola, kategoriya badge, nom, tavsif, manzil, bosiladigan `tel:` telefon) va `ProviderProfileSkeleton`.
- `[NEW]` `src/features/catalog/components/provider-services-list.tsx` — faol xizmatlar ro'yxati (so'mda narx, daqiqada davomiylik, tanlash holati, loading/empty/error holatlari).
- `[NEW]` `src/features/catalog/components/provider-slots-picker.tsx` — 14 kunlik gorizontal sanalar lentasi (`Asia/Tashkent`) va `service_id` + `date` bo'yicha `min-h-[44px]` bo'sh slot chiplari (loading/empty/error hamda `service_inactive`/`slot_service_mismatch` da xizmatlarni qayta yuklash).
- `[NEW]` `src/pages/catalog-page.tsx` — `/` katalog sahifasi (`useSearchParams` orqali `category`, `search`, `page`, `size` sinxronizatsiyasi, `Skeleton`/empty/error holatlari).
- `[NEW]` `src/pages/provider-detail-page.tsx` — `/providers/:providerId` sahifasi (`404` → `NotFoundPage`, profil + xizmatlar + sana/slot tanlash, URL da `date` va `service` sinxronizatsiyasi).
- `[MODIFY]` `src/app/router.tsx` — `/` va `/providers/:providerId` skeletlarini `CatalogPage` va `ProviderDetailPage` bilan almashtirish.
- `[NEW]` `src/pages/catalog-page.test.tsx` — katalog filtrlash, debounced qidiruv, URL search params + pagination sinxronizatsiyasi, skeleton/empty/error testlari.
- `[NEW]` `src/pages/provider-detail-page.test.tsx` — provider profili, 404 holati, xizmat tanlash va `service_id` + `date` bo'yicha slot filtrlash, `service_inactive` qayta ishlash testlari.
- `[MODIFY]` `src/app/router.test.tsx` va `[MODIFY]` `src/features/auth/components/auth-forms.test.tsx` — `/` va `/providers/:providerId` haqiqiy sahifalarga o'tgani sababli mos mock va matn tekshiruvlarini yangilash.
- `[MODIFY]` `PLAN.md` — barcha tekshiruvlar o'tgach 75–79 va 82–83-bandlarni `- [x]` qilib belgilash, Bosqich 3 ni `11 / 11` (`✅ Bajarildi`), umumiy progressni `34 / 82` (`41%`) ga yangilash.

*(Taqiqlangan fayllar: `schema.yml`, `.agent/`, `.agents/` — tegilmaydi.)*

## Paketlar va buyruqlar
Yangi npm paket o'rnatilmaydi.
- `npm.cmd run format`
- `npm.cmd run typecheck`
- `npm.cmd run lint`
- `npm.cmd run test -- --run`
- `npm.cmd run build`

## API / Domen tafsilotlari
- **Ochiq katalog endpointlari (`schema.yml`):**
  - `GET /api/v1/providers?category=&search=&page=&size=` (`keepPreviousData`, `search` ≤ 100)
  - `GET /api/v1/providers/{provider_id}` (`404` → `NotFoundPage`)
  - `GET /api/v1/providers/{provider_id}/services` (faqat faol xizmatlar)
  - `GET /api/v1/providers/{provider_id}/slots?date=&service_id=` (BR-4 va BR-8: faqat `available`, kelajakdagi va xizmat davomiyligi sig'adigan slotlar; `400 service_inactive` / `slot_service_mismatch` da tanlov tozalanib xizmatlar refetch qilinadi)
- **UX qoidalari (`50-ui-ux.md`):**
  - Har bir ma'lumot ekranida Loading (`Skeleton`), Empty (ikona + matn + amal tugmasi), Error (`ApiError.message` + "Qayta urinish") va Success holatlari mavjud.
  - Slot chiplari kamida `44px` balandlikda (`min-h-[44px]`), gorizontal sanalar lentasi `Asia/Tashkent` kunlari bo'yicha.
  - Band qilish dialogi (`POST /api/v1/appointments`) Bosqich 4 da shu `ProviderSlotsPicker` ning `onSelectSlot` hodisasiga to'g'ridan-to'g'ri ulanadi.

## Xavflar va ochiq savollar
- **Slot tanlanganda Bosqich 3 holati:** Band qilish dialogi Bosqich 4 (`POST /appointments`) ga kiradi. Bosqich 3 da slot chipini bosish uni ajratib ko'rsatadi va tanlangan xizmat + vaqt xulosasini chiqaradi (Bosqich 4 da o'sha joyga tasdiqlash dialogi ulanadi).

## Tekshirish rejasi
- [x] `npm.cmd run typecheck` (0 xato)
- [x] `npm.cmd run lint` (0 xato, 0 ogohlantirish)
- [x] `npm.cmd run test -- --run` (barcha mavjud + katalog/provider detail testlari yashil)
- [x] `npm.cmd run build` (0 xato)
- [x] `git status` — `schema.yml`, `.agent/`, `.agents/` o'zgarmagan; `src/` da `console.log`, `any`, hardcode UI matnlari va `/telegram/confirm` yo'q
- [ ] Qo'lda tekshirish: `npm.cmd run dev` da `/` (kategoriya chiplari, qidiruv, sahifalash, URL ulashish) va `/providers/:id` (xizmat tanlash, sanalar lentasi, slot chiplari, 404) ni mobil (375px) va desktop (1280px) o'lchamda ko'rish
