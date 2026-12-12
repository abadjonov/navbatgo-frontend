# NavbatGo Frontend — 8 bosqichli progress checklist

> Manba: [`README.md`](./README.md) va [`schema.yml`](./schema.yml) (33 ta API operatsiyasidan **31 tasi** frontendda; `POST /api/v1/telegram/confirm` faqat Telegram bot uchun, `GET /health` esa faqat diagnostika uchun).
>
> **Belgilash qoidasi:** har bir band to'liq bajarilib, tekshiruvdan (`verify-frontend`) o'tgach `- [ ]` → `- [x]` ga o'zgartiriladi va quyidagi jadvaldagi hisoblagich yangilanadi.

## Umumiy progress

| Bosqich | Nomi | Endpointlar | Bandlar | Holat |
|---|---|---:|---:|---|
| 1 | Loyiha infratuzilmasi (Scaffold & Core) | — (`gen:api`) | 7 / 12 | 🚧 Jarayonda |
| 2 | Autentifikatsiya va guardlar | 4 | 0 / 11 | ⬜ Boshlanmagan |
| 3 | Ochiq katalog | 4 | 0 / 11 | ⬜ Boshlanmagan |
| 4 | Navbat band qilish va mijoz kabineti | 4 | 0 / 11 | ⬜ Boshlanmagan |
| 5 | Provider kabineti I (Profil, Xizmatlar, Ish vaqti) | 9 | 0 / 11 | ⬜ Boshlanmagan |
| 6 | Provider kabineti II (Slotlar va Navbatlar) | 8 | 0 / 13 | ⬜ Boshlanmagan |
| 7 | Shaxsiy sozlamalar va Telegram | 2 | 0 / 6 | ⬜ Boshlanmagan |
| 8 | Sifat, responsivlik, testlar va deploy | — | 0 / 7 | ⬜ Boshlanmagan |
| **Jami** | **8 bosqich** | **31** | **7 / 82** | **9%** |

---

## Bosqich 1 — Loyiha infratuzilmasi (Scaffold & Core)

### Tuzilma va paketlar
- [x] Vite + React + TypeScript (`strict: true`) va `@/` path alias sozlash (`tsconfig*.json`, `vite.config.ts`)
- [x] Runtime va dev paketlarni o'rnatish (`react-router`, `@tanstack/react-query`, `axios`, `react-hook-form`, `zod`, `@hookform/resolvers`, `dayjs`, `lucide-react`, `sonner`, `openapi-typescript`, `vitest`, Testing Library, `eslint`, `prettier`)
- [x] Tailwind CSS va shadcn/ui (`components.json`, `src/shared/ui/`, `src/shared/lib/cn.ts`) hamda bazaviy UI komponentlarni qo'shish
- [x] `package.json` scriptlari (`dev`, `build`, `typecheck`, `lint`, `format`, `test`, `gen:api`), `.env.example` va `.gitignore`

### Tayanch `shared/` va `app/` qatlami
- [x] `npm run gen:api` orqali `schema.yml` dan `src/shared/api/generated/schema.d.ts` generatsiya qilish
- [x] `src/shared/api/client.ts` — yagona axios instance (30s timeout, Bearer header, navbatli 401 refresh mexanizmi)
- [x] `src/shared/api/errors.ts` — yagona `ApiError` parser (`{detail, code}`, 422 `fieldErrors`, 13 biznes xato kodi, tarmoq/5xx fallback)
- [ ] `src/shared/lib/date.ts` (`dayjs` + `utc`/`timezone`, `Asia/Tashkent` `+05:00`) va `src/shared/lib/format.ts` (`so'm`, `+998`)
- [ ] `src/shared/i18n/uz.ts` lug'ati va `t()` yordamchisi
- [ ] `src/app/providers.tsx`, `src/app/router.tsx` skeleti, 3 ta layout (`PublicLayout`, `ClientLayout`, `CabinetLayout`) va 404 (`*`) sahifa

### Tekshiruv (DoD)
- [ ] `errors.ts` va `format.ts` uchun Vitest unit testlari
- [ ] `npm run gen:api`, `typecheck`, `lint`, `test -- --run`, `build` (0 xato) va `.agent/rules/00-project-overview.md` holatini yangilash

---

## Bosqich 2 — Autentifikatsiya va guardlar (4 endpoint)

### API va holat boshqaruvi
- [ ] `POST /api/v1/auth/register` (`UserCreate` → `201 UserRead`, `409` email band) API va mutation hooki
- [ ] `POST /api/v1/auth/login` (`application/x-www-form-urlencoded`, `username`=email → `200 TokenResponse`, `401`) API va mutation hooki
- [ ] `POST /api/v1/auth/refresh` (`RefreshRequest` → `200 AccessTokenResponse`) ni axios 401 refresh navbatiga ulash
- [ ] `GET /api/v1/auth/me` (`200 UserRead`, query key `["auth", "me"]`) API va query hooki
- [ ] `AuthContext` (`access_token` xotirada, `refresh_token` `localStorage` `navbatgo.refresh`, sessiyani tiklash, logout + `queryClient.clear()`)

### Sahifalar va guardlar
- [ ] `/login` sahifasi (`?redirect=` qo'llab-quvvatlash, parolni ko'rsatish/yashirish, 401 xato ko'rsatish)
- [ ] `/register` sahifasi (`client`/`provider` rol tanlash, `+998` maska, parol 8–128, ism 2–150, ro'yxatdan o'tgach avto-login)
- [ ] `RequireGuest`, `RequireAuth` va `RequireRole` (`client` | `provider`) guardlari
- [ ] Header'da foydalanuvchi menyusi (rolga mos havolalar va "Chiqish" tugmasi)

### Tekshiruv (DoD)
- [ ] Register/login zod sxemalari va axios 401 refresh navbati uchun Vitest testlari
- [ ] `npm run typecheck`, `lint`, `test -- --run`, `build`

---

## Bosqich 3 — Ochiq katalog (4 endpoint)

### API va querylar
- [ ] `GET /api/v1/providers` (`category`, `search` ≤ 100, `page`, `size` → `Page<ProviderRead>`, `keepPreviousData`)
- [ ] `GET /api/v1/providers/{provider_id}` (`ProviderRead`, `404`)
- [ ] `GET /api/v1/providers/{provider_id}/services` (`ServiceRead[]`, faqat faol xizmatlar)
- [ ] `GET /api/v1/providers/{provider_id}/slots` (`date`, `service_id` → `PublicTimeSlotRead[]`, `service_inactive` / `slot_service_mismatch`)

### Sahifalar va komponentlar
- [ ] `/` katalog sahifasi: kategoriya chiplari (`barbershop`, `repair`, `tutor`, `other`), debounced qidiruv, URL search params bilan pagination
- [ ] Provider kartochkalari + loading (`Skeleton`), empty va error ("Qayta urinish") holatlari
- [ ] `/providers/:providerId` sahifasi: provider profili (manzil, telefon, tavsif, kategoriya) va topilmaganda 404 holati
- [ ] Faol xizmatlar ro'yxati (so'mda narx, daqiqada davomiylik) va xizmat tanlash
- [ ] Gorizontal sanalar lentasi + `service_id` va `date` bo'yicha bo'sh slot chiplari (min 44px)

### Tekshiruv (DoD)
- [ ] Katalog filtr/pagination URL sinxronizatsiyasi va `service_id` bo'yicha slot filtrlash tekshiruvi
- [ ] `npm run typecheck`, `lint`, `test -- --run`, `build`

---

## Bosqich 4 — Navbat band qilish va mijoz kabineti (4 endpoint)

### API va querylar
- [ ] `POST /api/v1/appointments` (`AppointmentCreate` → `201 AppointmentRead`) + slot va mijoz navbatlari cache invalidatsiyasi
- [ ] `GET /api/v1/appointments/my` (`status`, `page`, `size` → `Page<AppointmentRead>`)
- [ ] `GET /api/v1/appointments/{appointment_id}` (`AppointmentRead`, `404`)
- [ ] `POST /api/v1/appointments/{appointment_id}/cancel` (`ClientCancelRequest | null`, ixtiyoriy `reason` ≤ 500 → `200 AppointmentRead`)

### Sahifalar va oqimlar
- [ ] Band qilish tasdiqlash dialogi (xizmat, narx, vaqt, ixtiyoriy `note` ≤ 500; mehmon → `/login?redirect=...`; `provider` rolga band qilish cheklovi)
- [ ] `409 slot_not_available`, `slot_in_past`, `service_too_long`, `service_inactive`, `slot_not_found` xatolarida xabar + bo'sh slotlarni darhol refetch
- [ ] `/me/appointments` sahifasi: status tablari (`pending`, `confirmed`, `completed`, `cancelled`), URL pagination, status badge'lari, skeleton/empty/error
- [ ] `/me/appointments/:appointmentId` tafsilot sahifasi (provider kontaktlari, `confirmed_at`, bekor qilingan tarix: `cancelled_by`, `cancel_reason`, `cancelled_at`)
- [ ] Mijoz bekor qilish `AlertDialog`i (ixtiyoriy sabab ≤ 500, `appointment_started` / `invalid_status_transition` qayta ishlash)

### Tekshiruv (DoD)
- [ ] Band qilish va bekor qilish zod sxemalari hamda `slot_not_available` oqimi uchun Vitest testlari
- [ ] `npm run typecheck`, `lint`, `test -- --run`, `build`

---

## Bosqich 5 — Provider kabineti I: Onboarding, Profil, Xizmatlar, Ish vaqti (9 endpoint)

### API va querylar
- [ ] `GET /api/v1/provider/profile`, `POST /api/v1/provider/profile`, `PATCH /api/v1/provider/profile` (`profile_required`, `profile_exists`)
- [ ] `GET /api/v1/provider/services`, `POST /api/v1/provider/services`, `PATCH /api/v1/provider/services/{service_id}`, `DELETE /api/v1/provider/services/{service_id}`
- [ ] `GET /api/v1/provider/working-hours` va `PUT /api/v1/provider/working-hours` (`WorkingHoursUpdate`, aynan 7 kun)

### Sahifalar va komponentlar
- [ ] `RequireProviderProfile` guardi (`400 profile_required` → onboarding ekraniga yo'naltirish)
- [ ] `/cabinet` dashboard sahifasi: 4 qadamli ishga tushirish checklisti (profil → xizmat → ish vaqti → slotlar)
- [ ] `/cabinet/profile` biznes profil formasi (`business_name` 2–150, `category`, `description`, `address` 2–255, `phone_number`, `is_active` kaliti)
- [ ] `/cabinet/services` xizmatlar CRUD (ro'yxat, yaratish/tahrirlash dialogi: `name` 2–150, `price` ≥ 0, `duration_minutes` 5–480, `is_active`)
- [ ] Xizmatni o'chirish `AlertDialog`i va `409 service_has_appointments` xatosida `is_active: false` (nofaol qilish) taklifi
- [ ] `/cabinet/working-hours` 7 kunlik ish vaqti formasi (0=Dushanba…6=Yakshanba, `is_day_off` toggle, `HH:mm` boshlanish < tugash, dam olish kunida `null`)

### Tekshiruv (DoD)
- [ ] `ProviderCreate`, `ServiceCreate` va `WorkingHoursUpdate` (7 kun) zod sxemalari uchun Vitest testlari
- [ ] `npm run typecheck`, `lint`, `test -- --run`, `build`

---

## Bosqich 6 — Provider kabineti II: Slotlar va Navbatlarni boshqarish (8 endpoint)

### API va querylar
- [ ] `GET /api/v1/provider/slots` (`date_from`, `date_to`, `status` → `TimeSlotRead[]`)
- [ ] `POST /api/v1/provider/slots` (`TimeSlotCreate`, `+05:00` → `201`, `slot_in_past`, `slot_overlap`)
- [ ] `POST /api/v1/provider/slots/generate` (`SlotGenerateRequest`, ≤ 30 kun, `slot_minutes` 15–240 → `{ created, skipped }`)
- [ ] `PATCH /api/v1/provider/slots/{slot_id}` (`available` ↔ `blocked`) va `DELETE /api/v1/provider/slots/{slot_id}` (`409 slot_booked`)
- [ ] `GET /api/v1/provider/appointments` (`status`, `date`, `page`, `size` → `Page<ProviderAppointmentRead>`)
- [ ] `POST /api/v1/provider/appointments/{appointment_id}/confirm` va `POST /api/v1/provider/appointments/{appointment_id}/cancel` (`ProviderCancelRequest`, `reason` 3–500 majburiy)

### Sahifalar va komponentlar
- [ ] `/cabinet/slots` sahifasi: sana oralig'i va status filtrlari, kunlar bo'yicha guruhlangan ro'yxat, `available`/`booked`/`blocked` badge'lari
- [ ] Slotlarni avtomatik generatsiya qilish dialogi (≤ 30 kun tekshiruvi, `slot_minutes` 15–240, `{ created, skipped }` toast)
- [ ] Qo'lda slot yaratish dialogi (`+05:00` ISO vaqt, `slot_overlap` / `slot_in_past` xatolari) hamda bloklash/ochish/o'chirish (`booked` slotlarda disabled)
- [ ] `/cabinet/appointments` sahifasi: status tablari, sana filtri (`YYYY-MM-DD`), URL pagination, mijoz kontaktlari (`full_name`, `tel:`, `email`)
- [ ] Provider tasdiqlash (`confirm`) va majburiy sababli (3–500 belgi) bekor qilish dialoglari (`appointment_started` / `invalid_status_transition` qayta ishlash)

### Tekshiruv (DoD)
- [ ] `SlotGenerateRequest` (≤ 30 kun) va `ProviderCancelRequest` (3–500) zod sxemalari uchun Vitest testlari
- [ ] `npm run typecheck`, `lint`, `test -- --run`, `build`

---

## Bosqich 7 — Shaxsiy sozlamalar va Telegram bog'lash (2 endpoint)

### API va querylar
- [ ] `PATCH /api/v1/auth/me` (`UserUpdate`: faqat `full_name`, `phone_number`, `additionalProperties: false`) API va mutation hooki
- [ ] `POST /api/v1/telegram/link` (`TelegramLinkResponse { link }`) API va mutation hooki

### Sahifa va oqimlar
- [ ] `/settings` sahifasi (`client` va `provider` uchun): profilni tahrirlash formasi (`full_name` 2–150, `phone_number` `^\+998\d{9}$`, email/rol read-only)
- [ ] Telegram bog'lash kartochkasi (`telegram_linked` holati, deep-linkni yangi oynada ochish + nusxalash, oynaga qaytganda `["auth", "me"]` avtomatik refetch)

### Tekshiruv (DoD)
- [ ] `UserUpdate` zod sxemasi va `["auth", "me"]` cache yangilanishi tekshiruvi
- [ ] `npm run typecheck`, `lint`, `test -- --run`, `build`

---

## Bosqich 8 — Sifat, responsivlik, testlar va production deploy

### UX, responsivlik va accessibility
- [ ] Barcha 13 sahifani mobil (375×812) va desktop (1280×800) o'lchamda tekshirish
- [ ] Har bir ma'lumot ekranida loading (`Skeleton`), empty va error ("Qayta urinish") holatlarini tekshirish
- [ ] Accessibility tekshiruvi (klaviatura navigatsiyasi, `focus-visible`, `aria-label`, `aria-invalid`, matnli status badge'lar)

### Testlar va brauzer tekshiruvi
- [ ] Integratsiya testlari (katalog filtrlash, mijoz band qilish/bekor qilish, provider tasdiqlash/bekor qilish)
- [ ] Playwright MCP (`navbatgo-dev` plaginini yoqish) orqali asosiy oqimlarni brauzerda console/network xatolarisiz tekshirish

### Production tayyorgarlik
- [ ] `VITE_API_BASE_URL=https://navbatgo.onrender.com` bilan real prod API va Render cold-start (30s timeout) tekshiruvi
- [ ] SPA routing fallback (`/*` → `index.html`) sozlash va final `verify-frontend` (`typecheck`, `lint`, `test -- --run`, `build`, `schema.yml` himoyasi)
