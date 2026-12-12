# NavbatGo Frontend — rivojlantirish rejasi va texnik qo'llanma

**NavbatGo** — sartaroshxona (`barbershop`), ta'mirlash ustaxonasi (`repair`), xususiy repetitor (`tutor`) va boshqa xizmat ko'rsatuvchilar (`other`) uchun **online navbat olish** veb-ilovasi.

> **Yagona haqiqat manbai:** backend shartnomasi loyiha ildizidagi [`schema.yml`](./schema.yml) (OpenAPI 3.1.0, FastAPI, v1.0.0) faylida belgilangan. Barcha endpointlar, sxemalar, enumlar va validatsiya cheklovlari shu fayldan olinadi; frontend tomonidan `schema.yml` o'zgartirilmaydi.

- **Production API:** `https://navbatgo.onrender.com` *(Render bepul tarif — birinchi so'rovda cold start bo'lishi mumkin, HTTP timeout: 30s)*
- **Lokal API:** `http://127.0.0.1:8000`
- **API prefiksi:** barcha biznes yo'llari `/api/v1/...` (faqat diagnostika `/health` prefikssiz)
- **Joriy holat:** `.agent/` qoidalari va skilllari sozlangan; frontend kodi **Bosqich 1 (Scaffold)** dan boshlanadi.

---

## 1. Auditoriya va rollar

| Rol | Kim | Asosiy imkoniyatlar |
|---|---|---|
| **Mehmon** | Tizimga kirmagan | Katalogda qidirish va filtrlash, provider profili, faol xizmatlar va bo'sh slotlarni ko'rish |
| **`client`** | Mijoz | Katalogdan xizmat va bo'sh slot tanlab navbat band qilish, o'z navbatlari tarixi va tafsiloti, navbatni bekor qilish, profilni tahrirlash, Telegram botni bog'lash |
| **`provider`** | Xizmat ko'rsatuvchi | Biznes profili (onboarding va tahrirlash), xizmatlar CRUD, 7 kunlik ish vaqti, slotlarni avtomatik generatsiya qilish / qo'lda qo'shish / bloklash / o'chirish, kelgan navbatlarni tasdiqlash va sabab bilan bekor qilish, Telegram botni bog'lash |

---

## 2. Texnologik stack va arxitektura

### Stack

| Qatlam | Texnologiya | Izoh |
|---|---|---|
| Build / Framework | **Vite + React + TypeScript** (`strict: true`) | SPA, `any` taqiqlangan |
| Routing | **React Router** | Rol va profil guardlari bilan |
| UI va stillar | **Tailwind CSS + shadcn/ui** | Ikonalar: `lucide-react`, toast: `sonner`, mobile-first |
| Server state | **TanStack Query** | Server ma'lumoti `useState` ga ko'chirilmaydi |
| HTTP client | **axios** | Yagona instance, Bearer interceptor, navbatli 401 refresh |
| API tiplari | **openapi-typescript** | `schema.yml` → `src/shared/api/generated/schema.d.ts` |
| Formalar | **react-hook-form + zod** | `schema.yml` cheklovlariga mos + 422 xatolarni maydonlarga bog'lash |
| Sana / vaqt | **dayjs** (`utc`, `timezone`) | Barcha vaqtlar `Asia/Tashkent` (`+05:00`) da |
| Test | **Vitest + Testing Library** (`jsdom`) | Unit va integratsiya testlari |
| Kod sifati | **ESLint + Prettier** | Avtomatik lint/format |
| Til | **O'zbek (lotin)** | `src/shared/i18n/uz.ts` lug'ati orqali (keyin rus/ingliz qo'shish oson) |

### Papka tuzilmasi (feature-based)

```text
src/
├── app/
│   ├── providers.tsx         # QueryClientProvider, AuthProvider, Toaster
│   ├── router.tsx            # Barcha route'lar va guardlar
│   └── layouts/              # public-layout, client-layout, cabinet-layout
├── pages/                    # Yupqa route sahifalari (URL params -> feature komponentlar)
├── features/
│   ├── auth/                 # login, register, refresh, me, AuthContext
│   ├── catalog/              # providerlar ro'yxati, detail, faol xizmatlar va bo'sh slotlar
│   ├── booking/              # slot tanlash, tasdiqlash oynasi va band qilish
│   ├── appointments/         # mijoz navbatlari tarixi, tafsilot, bekor qilish
│   ├── provider-cabinet/     # onboarding, profil, xizmatlar, ish vaqti, slotlar, navbatlar
│   └── telegram/             # deep-link olish va bog'lanish holati
│       └── <feature>/
│           ├── api.ts        # axios chaqiruvlari (generated tiplar bilan)
│           ├── queries.ts    # query key fabrikasi (xxxKeys) + useQuery/useMutation
│           ├── schemas.ts    # zod validatsiya sxemalari
│           └── components/   # feature UI komponentlari (<= 200 qator)
└── shared/
    ├── api/                  # client.ts, errors.ts (ApiError), generated/schema.d.ts
    ├── ui/                   # shadcn/ui komponentlari
    ├── lib/                  # date.ts, format.ts (so'm, telefon), cn.ts
    ├── hooks/                # umumiy hooklar
    └── i18n/uz.ts            # barcha UI matnlari va xato xabarlari
```

**Modul chegaralari:**
- `features/*` bir-birini to'g'ridan-to'g'ri import qilmaydi (umumiy logika `shared/` ga chiqariladi).
- `shared/` hech qachon `features/` ni import qilmaydi.
- `src/shared/api/generated/schema.d.ts` fayli hech qachon qo'lda tahrirlanmaydi.

---

## 3. Route xaritasi, layoutlar va guardlar

| Yo'l | Sahifa | Layout | Kirish huquqi / Guard |
|---|---|---|---|
| `/` | Katalog (kategoriya, qidiruv, pagination) | `PublicLayout` | Hamma |
| `/providers/:providerId` | Provider sahifasi, faol xizmatlar, bo'sh slotlar, band qilish | `PublicLayout` | Hamma (band qilish faqat `client`) |
| `/login` | Tizimga kirish | `PublicLayout` | `RequireGuest` |
| `/register` | Ro'yxatdan o'tish (`client` / `provider`) | `PublicLayout` | `RequireGuest` |
| `/me/appointments` | Mening navbatlarim (status filtr + pagination) | `ClientLayout` | `RequireAuth` + `RequireRole("client")` |
| `/me/appointments/:appointmentId` | Navbat tafsiloti va bekor qilish | `ClientLayout` | `RequireAuth` + `RequireRole("client")` |
| `/cabinet` | Provider dashboard (profil yo'q bo'lsa onboarding) | `CabinetLayout` | `RequireAuth` + `RequireRole("provider")` |
| `/cabinet/profile` | Biznes profilni yaratish / tahrirlash | `CabinetLayout` | `RequireAuth` + `RequireRole("provider")` |
| `/cabinet/services` | Xizmatlar CRUD | `CabinetLayout` | `RequireAuth` + `RequireRole("provider")` + `RequireProviderProfile` |
| `/cabinet/working-hours` | 7 kunlik ish vaqti | `CabinetLayout` | `RequireAuth` + `RequireRole("provider")` + `RequireProviderProfile` |
| `/cabinet/slots` | Slotlar (generatsiya, qo'lda, bloklash, o'chirish) | `CabinetLayout` | `RequireAuth` + `RequireRole("provider")` + `RequireProviderProfile` |
| `/cabinet/appointments` | Provider navbatlari (tasdiqlash / bekor qilish) | `CabinetLayout` | `RequireAuth` + `RequireRole("provider")` + `RequireProviderProfile` |
| `/settings` | Shaxsiy profil (`/auth/me`) va Telegram bog'lash | Rolga mos layout | `RequireAuth` (`client`, `provider`) |
| `*` | 404 — sahifa topilmadi | `PublicLayout` | Hamma |

**Guardlar qoidasi:**
- `RequireGuest`: kirgan userni roliga ko'ra yo'naltiradi (`client` → `/me/appointments`, `provider` → `/cabinet`).
- `RequireAuth`: token bo'lmasa `/login?redirect=<joriy-yo'l>` ga o'tkazadi.
- `RequireRole`: noto'g'ri rol bo'lsa foydalanuvchini o'z bosh sahifasiga qaytaradi.
- `RequireProviderProfile`: `GET /api/v1/provider/profile` javobida `400 profile_required` kelsa, profil yaratish (onboarding) ekranini ko'rsatadi.

---

## 4. Backend API shartnomasi va domen qoidalari (`schema.yml`)

`schema.yml` da jami **33 ta operatsiya** bor:
- **31 tasi** frontendga ulanadi (Auth: 5, Catalog: 4, Appointments: 4, Provider: 17, Telegram: 1).
- **1 tasi** — `POST /api/v1/telegram/confirm` — **faqat Telegram bot uchun** (`X-Bot-Secret`), frontend hech qachon chaqirmaydi.
- **1 tasi** — `GET /health` — faqat tizim diagnostikasi, UI da ishlatilmaydi.

### Muhim texnik shartlar

1. **Login formati:** `POST /api/v1/auth/login` JSON emas, **`application/x-www-form-urlencoded`** (`username=<email>&password=<parol>`) qabul qiladi.
2. **Token boshqaruvi:** `access_token` faqat xotirada (`AuthContext`), `refresh_token` esa `localStorage` (`navbatgo.refresh`) da saqlanadi. `401` kelganda bir vaqtda faqat **bitta** `POST /api/v1/auth/refresh` bajariladi, qolgan so'rovlar navbatda kutadi; refresh muvaffaqiyatsiz bo'lsa session va React Query cache tozalanib `/login` ga o'tiladi.
3. **Qat'iy sxemalar (`additionalProperties: false`):** `PATCH /auth/me`, `PATCH /provider/profile`, `PATCH /provider/services/{service_id}`, `PUT /provider/working-hours`, `POST /provider/slots`, `POST /provider/slots/generate`, `PATCH /provider/slots/{slot_id}`, `POST /appointments`, cancel so'rovlari ortiqcha maydon yuborilsa `422` qaytaradi.
4. **Pagination:** `Page<T> = { items, total, page, size, pages }`; `page >= 1` (default `1`), `size` `1..100` (default `20`). Filtrlar va `page`/`size` URL search params'da saqlanadi; `keepPreviousData` qo'llanadi.
5. **Vaqt zonasi va formatlar:** barcha `date-time` lar `Asia/Tashkent` (`+05:00`) offset bilan. Telefon: `^\+998\d{9}$` (ko'rinishda `+998 90 123 45 67`). Narx: so'mda butun son (`80 000 so'm`).

### Navbat holatlari o'tishi

```mermaid
stateDiagram-v2
    [*] --> pending: Mijoz band qiladi (POST /appointments)
    pending --> confirmed: Provider tasdiqlaydi
    pending --> cancelled: Mijoz (reason ixtiyoriy) yoki Provider (reason majburiy)
    confirmed --> cancelled: Mijoz yoki Provider (uchrashuv boshlanmagan)
    confirmed --> completed: Uchrashuv yakunlangach (backend)
```

- `completed` holatiga o'tkazish endpointi yo'q — frontend faqat ko'rsatadi.
- Bekor qilingan navbat tarixda saqlanadi (`cancelled_by`, `cancel_reason`, `cancelled_at` ko'rsatiladi), kelajakdagi slot esa yana `available` bo'ladi.
- Slot holatlari: `available` (bo'sh), `blocked` (yopiq — provider `available ↔ blocked` qilishi yoki o'chirishi mumkin), `booked` (band — o'zgartirib va o'chirib bo'lmaydi, `409 slot_booked`).
- Ish vaqti: `PUT /api/v1/provider/working-hours` har doim **aynan 7 ta kun** (`weekday` `0` = Dushanba … `6` = Yakshanba). `is_day_off: true` bo'lsa `start_time` va `end_time` `null` yuboriladi.

### Biznes xato kodlari (`ErrorResponse = { detail, code }`)

| Kod (`code`) | HTTP | Frontend reaksiyasi |
|---|---|---|
| `profile_required` | 400 | Provider onboarding ekraniga yo'naltirish |
| `profile_exists` | 409 | `/cabinet/profile` ga o'tish va profilni refetch qilish |
| `service_has_appointments` | 409 | O'chirish o'rniga xizmatni nofaol (`is_active: false`) qilishni taklif etish |
| `slot_in_past` | 400 | Vaqt maydonida ogohlantirish; booking'da slotlarni refetch qilish |
| `slot_overlap` | 409 | Mavjud slot bilan kesishish haqida ogohlantirish |
| `slot_booked` | 409 | Band slotni o'zgartirib bo'lmasligi haqida toast + slotlarni refetch |
| `slot_not_found` | 404 | Slot topilmadi toast + ro'yxatni refetch |
| `slot_not_available` | 409 | "Bu vaqt band bo'lib qoldi" xabari + bo'sh slotlarni darhol refetch |
| `slot_service_mismatch` | 400 | Tanlovni tozalash va provider xizmat/slotlarini yangilash |
| `service_inactive` | 400 | Xizmat nofaol xabari + xizmatlar ro'yxatini refetch |
| `service_too_long` | 400 | Xizmat davomiyligi slotga sig'masligi haqida ogohlantirish + `service_id` bilan qayta yuklash |
| `appointment_started` | 400 | Uchrashuv boshlangani haqida toast + navbatni refetch |
| `invalid_status_transition` | 409 | Holat o'zgargani haqida toast + navbatlarni refetch |

422 (`HTTPValidationError`) xatolarida `detail[]` ichidagi `loc[1..]` maydon nomlariga ajratilib `react-hook-form` `setError` orqali tegishli input ostida ko'rsatiladi. Noma'lum `code` larda backend qaytargan o'zbekcha `detail` matni fallback sifatida chiqariladi.

---

## 5. Bosqichma-bosqich amalga oshirish rejasi (8 bosqich)

```mermaid
flowchart TD
    B1["Bosqich 1: Scaffold & Core"] --> B2["Bosqich 2: Auth & Guardlar (5)"]
    B2 --> B3["Bosqich 3: Ochiq Katalog (4)"]
    B3 --> B4["Bosqich 4: Band qilish & Mijoz (4)"]
    B2 --> B5["Bosqich 5: Provider I — Profil, Xizmat, Ish vaqti (9)"]
    B5 --> B6["Bosqich 6: Provider II — Slotlar & Navbatlar (8)"]
    B4 --> B7["Bosqich 7: Sozlamalar & Telegram (2)"]
    B6 --> B7
    B7 --> B8["Bosqich 8: Sifat, Testlar & Deploy"]
```

Har bir bosqich `01-plan-first.md` qoidasiga ko'ra alohida kichik reja (`docs/plans/`) bilan tasdiqlanib, `verify-frontend` tekshiruvidan o'tgach yakunlanadi.

---

### Bosqich 1 — Loyiha infratuzilmasi (Scaffold & Core)
- **Maqsad:** Bo'sh repoda Vite + React + TS (`strict`) ilovasini va barcha feature'lar tayanadigan `shared/` hamda `app/` qatlamlarini qurish (`.agent/skills/scaffold-project/SKILL.md` asosida).
- **Endpointlar:** Hali ulanmaydi (faqat `npm run gen:api` bilan `schema.yml` dan tiplar generatsiya qilinadi).
- **Ishlar:**
  - Vite + React + TypeScript, Tailwind CSS, `@/` path alias, ESLint + Prettier, Vitest + Testing Library (`jsdom`).
  - shadcn/ui bazaviy komponentlari (`button`, `input`, `label`, `card`, `badge`, `skeleton`, `dialog`, `alert-dialog`, `select`, `tabs`, `switch`, `textarea`, `sonner`).
  - `src/shared/api/generated/schema.d.ts` (`npm run gen:api`).
  - `src/shared/api/client.ts` (axios instance, 30s timeout, Bearer header, navbatli 401 refresh mexanizmi) va `src/shared/api/errors.ts` (`ApiError` normalizatsiyasi + 13 ta xato kodi).
  - `src/shared/lib/date.ts` (`dayjs` + `Asia/Tashkent`), `format.ts` (so'm va `+998` formatlash), `cn.ts`.
  - `src/shared/i18n/uz.ts` + `t()` funksiyasi.
  - `src/app/providers.tsx`, `src/app/router.tsx` skeleti, 3 ta asosiy layout (`PublicLayout`, `ClientLayout`, `CabinetLayout`) va 404 sahifa.
  - `.env.example`, `.gitignore`.
- **Tayyor mezoni (DoD):** `npm run gen:api`, `typecheck`, `lint`, `test -- --run`, `build` barchasi 0 xato; `errors.ts` va `format.ts` uchun unit testlar yashil.

---

### Bosqich 2 — Autentifikatsiya va rol guardlari (5 endpoint)
- **Ulanadigan endpointlar:**
  - `POST /api/v1/auth/register` (`UserCreate` → `201 UserRead`, `409` email band)
  - `POST /api/v1/auth/login` (`application/x-www-form-urlencoded` → `200 TokenResponse`, `401`)
  - `POST /api/v1/auth/refresh` (`RefreshRequest` → `200 AccessTokenResponse`, `401`)
  - `GET /api/v1/auth/me` (`200 UserRead`, `401`)
  - *(Izoh: `PATCH /api/v1/auth/me` Bosqich 7 da `/settings` sahifasiga ulanadi, API funksiyasi shu yerda yoki Bosqich 7 da qo'shiladi.)*
- **Sahifalar va komponentlar:**
  - `src/features/auth/` (`api.ts`, `queries.ts`, `schemas.ts`, `auth-context.tsx`, `guards.tsx`).
  - `/login` sahifasi (`?redirect=` qo'llab-quvvatlash, parolni ko'rsatish/yashirish).
  - `/register` sahifasi (`client` / `provider` rol tanlash kartochkalari, `+998` telefon maskasi, `password` 8–128, `full_name` 2–150; muvaffaqiyatli ro'yxatdan o'tgach avtomatik login va rol bo'yicha redirect).
  - `RequireGuest`, `RequireAuth`, `RequireRole` guardlari; header'da foydalanuvchi menyusi va "Chiqish" tugmasi.
- **Tayyor mezoni (DoD):** Ilova qayta yuklanganda `refresh_token` orqali sessiya tiklanadi; bir vaqtda kelgan 401 so'rovlar bitta refresh bilan qayta yuboriladi; register/login validatsiya va refresh queue uchun Vitest testlari o'tadi.

---

### Bosqich 3 — Ochiq katalog (4 endpoint)
- **Ulanadigan endpointlar:**
  - `GET /api/v1/providers` (`category`, `search` ≤ 100, `page`, `size` → `Page<ProviderRead>`)
  - `GET /api/v1/providers/{provider_id}` (`ProviderRead`, `404`)
  - `GET /api/v1/providers/{provider_id}/services` (`ServiceRead[]` — faqat faollar)
  - `GET /api/v1/providers/{provider_id}/slots` (`date`, `service_id` → `PublicTimeSlotRead[]`, `400 service_inactive|slot_service_mismatch`)
- **Sahifalar va komponentlar:**
  - `/` (Katalog): kategoriya chiplari (`Barchasi`, `Sartaroshxona`, `Ta'mirlash`, `Repetitor`, `Boshqa`), debounced qidiruv, URL search params bilan pagination, provider kartochkalari, skeleton / empty / error holatlari.
  - `/providers/:providerId`: biznes haqida ma'lumot (manzil, telefon, tavsif, kategoriya badge), faol xizmatlar ro'yxati (narx so'mda, davomiylik daqiqada), xizmat tanlash → gorizontal sanalar lentasi → `service_id` + `date` bilan bo'sh slotlar chiplari (min 44px bosish maydoni). Topilmagan yoki nofaol provider uchun 404 holati.
- **Tayyor mezoni (DoD):** Mehmon sifatida katalogda qidirish, filtrlash, sahifalash va provider sahifasida xizmatga mos bo'sh slotlarni ko'rish to'liq ishlaydi; URL ulashilganda filtrlar saqlanadi.

---

### Bosqich 4 — Navbat band qilish va mijoz kabineti (4 endpoint)
- **Ulanadigan endpointlar:**
  - `POST /api/v1/appointments` (`AppointmentCreate` → `201 AppointmentRead`, `400`/`404`/`409 slot_not_available`)
  - `GET /api/v1/appointments/my` (`status`, `page`, `size` → `Page<AppointmentRead>`)
  - `GET /api/v1/appointments/{appointment_id}` (`AppointmentRead`, `404`)
  - `POST /api/v1/appointments/{appointment_id}/cancel` (`ClientCancelRequest | null`, `reason` ixtiyoriy ≤ 500 → `200 AppointmentRead`)
- **Sahifalar va komponentlar:**
  - `src/features/booking/`: `/providers/:providerId` da slot tanlangach tasdiqlash dialogi (xizmat, narx, vaqt oralig'i, ixtiyoriy izoh `note` ≤ 500).
    - Mehmon bo'lsa → `/login?redirect=/providers/:id` ga yo'naltirish.
    - `provider` roli bo'lsa → band qilish tugmasi o'rniga izoh (faqat mijozlar band qila oladi).
    - `409 slot_not_available` → tushunarli xabar + slotlar ro'yxatini darhol refetch.
    - Muvaffaqiyat → `/me/appointments/:id` sahifasiga o'tish va cache invalidatsiyasi.
  - `/me/appointments`: status tablari (`Barchasi`, `Kutilmoqda`, `Tasdiqlangan`, `Yakunlangan`, `Bekor qilingan`), URL pagination, status badge'lari, kartochkalar.
  - `/me/appointments/:appointmentId`: to'liq tafsilot (provider manzili/telefoni, narx, vaqt, izoh, `confirmed_at`, bekor qilingan bo'lsa `cancelled_by`/`cancel_reason`/`cancelled_at`); `pending`/`confirmed` va boshlanmagan navbatlarda `AlertDialog` orqali bekor qilish (ixtiyoriy sabab).
- **Tayyor mezoni (DoD):** To'liq band qilish → tarixda ko'rish → bekor qilish oqimi ishlaydi; bekor qilinganda slot cache yangilanadi; `slot_not_available` va `appointment_started` xatolari to'g'ri qayta ishlanadi.

---

### Bosqich 5 — Provider kabineti I: Onboarding, Profil, Xizmatlar, Ish vaqti (9 endpoint)
- **Ulanadigan endpointlar:**
  - `GET /api/v1/provider/profile` (`ProviderRead`, `400 profile_required`)
  - `POST /api/v1/provider/profile` (`ProviderCreate` → `201 ProviderRead`, `409 profile_exists`)
  - `PATCH /api/v1/provider/profile` (`ProviderUpdate` → `200 ProviderRead`)
  - `GET /api/v1/provider/services` (`ServiceRead[]` — faol va nofaollar)
  - `POST /api/v1/provider/services` (`ServiceCreate` → `201 ServiceRead`)
  - `PATCH /api/v1/provider/services/{service_id}` (`ServiceUpdate` → `200 ServiceRead`)
  - `DELETE /api/v1/provider/services/{service_id}` (`204`, `409 service_has_appointments`)
  - `GET /api/v1/provider/working-hours` (`WorkingHoursRead[]`)
  - `PUT /api/v1/provider/working-hours` (`WorkingHoursUpdate`, 7 kun → `200 WorkingHoursRead[]`)
- **Sahifalar va komponentlar:**
  - `RequireProviderProfile` guardi va onboarding ekrani (`POST /provider/profile`).
  - `/cabinet`: 4 qadamli ishga tushirish checklist'i (1. Biznes profil, 2. Xizmat qo'shish, 3. Ish vaqtini belgilash, 4. Slot generatsiya qilish) + tezkor havolalar.
  - `/cabinet/profile`: tahrirlash formasi (`business_name` 2–150, `category`, `description`, `address` 2–255, `phone_number` `^\+998\d{9}$`, `is_active` kaliti — nofaol bo'lsa katalogda ko'rinmasligi haqida ogohlantirish).
  - `/cabinet/services`: ro'yxat (faol/nofaol badge), qo'shish/tahrirlash dialogi (`name` 2–150, `price` ≥ 0, `duration_minutes` 5–480, `is_active`), `AlertDialog` bilan o'chirish; `409 service_has_appointments` kelsa bitta tugma bilan nofaol (`is_active: false`) qilish taklifi.
  - `/cabinet/working-hours`: 7 kunlik forma (0=Dushanba … 6=Yakshanba), har kun uchun "Dam olish kuni" (`is_day_off`) kaliti va `HH:mm` boshlanish/tugash vaqtlari (`start < end`; dam olish kunida `null` yuboriladi).
- **Tayyor mezoni (DoD):** Yangi provider noldan profil → xizmat → 7 kunlik ish vaqtini sozlay oladi; `WorkingHoursUpdate` va `ServiceCreate` zod sxemalari unit test bilan qoplanadi.

---

### Bosqich 6 — Provider kabineti II: Slotlar va Navbatlarni boshqarish (8 endpoint)
- **Ulanadigan endpointlar:**
  - `GET /api/v1/provider/slots` (`date_from`, `date_to`, `status` → `TimeSlotRead[]`)
  - `POST /api/v1/provider/slots` (`TimeSlotCreate`, `+05:00` → `201 TimeSlotRead`, `400 slot_in_past`, `409 slot_overlap`)
  - `POST /api/v1/provider/slots/generate` (`SlotGenerateRequest`, ≤ 30 kun, `slot_minutes` 15–240 → `201 SlotGenerateResponse`)
  - `PATCH /api/v1/provider/slots/{slot_id}` (`TimeSlotUpdate`: `available` | `blocked` → `200 TimeSlotRead`, `409 slot_booked`)
  - `DELETE /api/v1/provider/slots/{slot_id}` (`204`, `409 slot_booked`)
  - `GET /api/v1/provider/appointments` (`status`, `date`, `page`, `size` → `Page<ProviderAppointmentRead>`)
  - `POST /api/v1/provider/appointments/{appointment_id}/confirm` (`200 ProviderAppointmentRead`)
  - `POST /api/v1/provider/appointments/{appointment_id}/cancel` (`ProviderCancelRequest`, `reason` majburiy 3–500 → `200 ProviderAppointmentRead`)
- **Sahifalar va komponentlar:**
  - `/cabinet/slots`:
    - Sana oralig'i (`date_from`, `date_to`) va holat (`available`, `booked`, `blocked`) filtrlari, kunlar bo'yicha guruhlangan ro'yxat.
    - **Avtomatik generatsiya dialogi:** `date_from`..`date_to` (≤ 30 kun tekshiruvi), `slot_minutes` (15–240, tezkor tanlovlar: 15, 30, 45, 60 daqiqa); javobdagi `{ created, skipped }` toast'da ko'rsatiladi ("Yaratildi: X, o'tkazib yuborildi: Y").
    - **Qo'lda slot yaratish dialogi:** sana + `HH:mm` boshlanish/tugash → `+05:00` ISO string yuboriladi; `slot_overlap` va `slot_in_past` xatolari ko'rsatiladi.
    - Har slotda harakatlar: `available ↔ blocked` tugmasi va o'chirish (`AlertDialog`); `booked` slotlarda amallar o'chirilgan (disabled + tushuntirish).
  - `/cabinet/appointments`:
    - Status tablari + sana filtri (`YYYY-MM-DD`, Toshkent vaqti) + URL pagination.
    - Har navbatda mijoz ma'lumotlari (`client.full_name`, bosiladigan `tel:` telefon, email), xizmat, narx, vaqt, mijoz izohi.
    - `pending` holatda "Tasdiqlash" (`confirm`) tugmasi; `pending`/`confirmed` holatda "Bekor qilish" dialogi (**majburiy sabab 3–500 belgi**, belgi hisoblagich bilan).
- **Tayyor mezoni (DoD):** Provider slot generatsiya qilib, qo'lda slot qo'shib, bloklab/ochib va kelgan mijoz navbatini tasdiqlab yoki sabab bilan bekor qila oladi; cache invalidatsiyasi barcha bog'liq ro'yxatlarni yangilaydi.

---

### Bosqich 7 — Shaxsiy sozlamalar va Telegram bog'lash (2 endpoint)
- **Ulanadigan endpointlar:**
  - `PATCH /api/v1/auth/me` (`UserUpdate`: faqat `full_name`, `phone_number` → `200 UserRead`)
  - `POST /api/v1/telegram/link` (`200 TelegramLinkResponse { link }`)
  - *(Cheklov: `POST /api/v1/telegram/confirm` faqat bot uchun — ulanmaydi.)*
- **Sahifalar va komponentlar:**
  - `/settings` (`client` va `provider` uchun umumiy):
    - Shaxsiy ma'lumotlarni tahrirlash kartochkasi (`full_name` 2–150, `phone_number` `^\+998\d{9}$`; email va rol faqat o'qish uchun ko'rsatiladi).
    - Telegram bildirishnomalari kartochkasi: `user.telegram_linked` bo'yicha holat badge'i ("Bog'langan" / "Bog'lanmagan"). "Telegramni bog'lash" tugmasi → `POST /telegram/link` → olingan `https://t.me/...` deep-link yangi oynada (`target="_blank"`, `noopener,noreferrer`) ochiladi + nusxalash imkoniyati. Foydalanuvchi oynaga qaytganda (`window focus`) `["auth","me"]` avtomatik refetch bo'lib holat yangilanadi.
- **Tayyor mezoni (DoD):** Profil yangilanganda `["auth","me"]` va header ma'lumotlari yangilanadi; Telegram havolasi ochiladi va qaytganda holat tekshiriladi.

---

### Bosqich 8 — Sifat, responsivlik, testlar va production deploy
- **Ishlar:**
  - **Responsivlik va UX:** barcha 13 sahifani mobil (375×812) va desktop (1280×800) da tekshirish; har ekranda loading (skeleton), empty va error ("Qayta urinish") holatlarini tasdiqlash.
  - **Accessibility (a11y):** klaviatura navigatsiyasi, `focus-visible`, ikonali tugmalarda o'zbekcha `aria-label`, formalarda `aria-invalid`.
  - **Testlar (Vitest + Testing Library):**
    - `ApiError` parser (`{detail, code}`, 422 `fieldErrors`, tarmoq xatosi).
    - Axios 401 refresh navbati (parallel so'rovlar → bitta refresh; refresh fail → logout).
    - Barcha asosiy zod sxemalar (telefon regex, 7 kunlik ish vaqti, slot generatsiya ≤ 30 kun, provider cancel ≥ 3 belgi).
    - Asosiy foydalanuvchi oqimlari (katalog filtrlash, band qilish, provider tasdiqlash/bekor qilish).
  - **Brauzerda tekshirish:** `.agent/plugins/navbatgo-dev/` (Playwright MCP) ni yoqib, asosiy oqimlarni real brauzerda console/network xatolarisiz o'tkazish.
  - **Production tayyorgarlik:** `VITE_API_BASE_URL=https://navbatgo.onrender.com` bilan build va Render cold-start (30s timeout) hamda SPA fallback (`/*` → `index.html`) sozlamalari (`vercel.json` / `_redirects` deploy platformasiga qarab).
- **Tayyor mezoni (DoD):** `npm run typecheck`, `npm run lint`, `npm run test -- --run`, `npm run build` — 0 xato; barcha 31 frontend endpointi real backend bilan tekshirilgan.

---

## 6. Muhit va ishga tushirish (Bosqich 1 dan keyin)

1. `.env.example` dan `.env.local` yarating:
   ```env
   VITE_API_BASE_URL=http://127.0.0.1:8000
   # Production uchun:
   # VITE_API_BASE_URL=https://navbatgo.onrender.com
   ```
2. Asosiy buyruqlar:
   | Buyruq | Vazifa |
   |---|---|
   | `npm install` | Paketlarni o'rnatish |
   | `npm run gen:api` | `schema.yml` dan TypeScript tiplarini generatsiya qilish |
   | `npm run dev` | Lokal dev serverni ishga tushirish |
   | `npm run typecheck` | TypeScript tiplarini tekshirish (`tsc --noEmit`) |
   | `npm run lint` | ESLint tekshiruvi |
   | `npm run test -- --run` | Vitest testlarini ishga tushirish |
   | `npm run build` | Production build |

### Agent bilan ishlash tartibi (`.agent/`)
- Loyiha qoidalari va runbooklar `.agent/` papkasida joylashgan (`.agents/` esa `rtk` plagini uchun — o'zgartirilmaydi).
- Har bir bosqichdan oldin `01-plan-first.md` qoidasiga ko'ra `docs/plans/YYYY-MM-DD-<mavzu>.md` ga reja yoziladi va foydalanuvchi tasdig'idan keyingina bajariladi.
- Har bir bosqich yakunida `verify-frontend` skilli bo'yicha to'liq sifat tekshiruvi o'tkaziladi.
- Birinchi amaliy qadam: **Bosqich 1 (Scaffold & Core)** uchun reja tuzish (`scaffold-project` skilli).
