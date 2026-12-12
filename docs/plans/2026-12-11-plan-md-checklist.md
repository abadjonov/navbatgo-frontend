# Reja: `PLAN.md` ga 8 bosqichli progress checklist yozish

- **Sana:** 2026-12-11
- **Holat:** ✅ Bajarildi

## Maqsad
Loyiha ildizidagi bo'sh `PLAN.md` faylini `README.md` va `schema.yml` dagi barcha **8 ta bosqich** bo'yicha batafsil `- [ ]` checklistga aylantirish. Har bir bo'lim, endpoint, sahifa va tekshiruv bandi tugagach `[x]` bilan belgilab boriladi — bu loyiha progressini bir qarashda kuzatish imkonini beradi.

## O'zgaradigan fayllar
- `[MODIFY]` `PLAN.md` — 8 ta bosqich bo'yicha umumiy progress jadvali va har bir bosqich ichida aniq `- [ ]` (tayyor bo'lgan dastlabki `.agent` / `README` tayyorgarlik qismi uchun alohida `[x]` yoki faqat 8 bosqich `- [ ]`) vazifalar ro'yxati.
- *(Ixtiyoriy — siz tasdiqlasangiz)* `[MODIFY]` `.agent/rules/01-plan-first.md` va `.agent/skills/verify-frontend/SKILL.md` — har bir vazifa/bosqich tugagach agent `PLAN.md` dagi tegishli bandlarni avtomatik `[x]` qilib belgilab borishi uchun 1 qatorlik qoida qo'shish.

## Paketlar va buyruqlar
Yo'q — faqat markdown fayl(lar) tahrirlanadi.

## `PLAN.md` tuzilmasi

1. **Sarlavha va umumiy progress jadvali**
   - 8 ta bosqichning har biri uchun qator: Bosqich nomi, Endpointlar soni, Holat (`⬜ Boshlanmagan` / `🚧 Jarayonda` / `✅ Bajarildi`).
   - Belgilash qoidasi (`[ ]` — rejalashtirilgan, `[x]` — bajarildi va `verify-frontend` dan o'tdi).
2. **Bosqich 1 — Loyiha infratuzilmasi (Scaffold & Core)** (`- [ ]` bandlari: Vite/TS, Tailwind/shadcn, `gen:api`, axios + refresh queue, `ApiError`, `date.ts`, `format.ts`, `uz.ts`, `providers.tsx`, `router.tsx`, 3 ta layout + 404, `.env.example`, test/build DoD).
3. **Bosqich 2 — Autentifikatsiya va guardlar (5 endpoint)** (`register`, `login` form-urlencoded, `refresh`, `GET /auth/me`, `AuthContext`, `/login`, `/register`, `RequireGuest`/`RequireAuth`/`RequireRole`, logout, testlar).
4. **Bosqich 3 — Ochiq katalog (4 endpoint)** (`GET /providers`, `GET /providers/{id}`, `GET /providers/{id}/services`, `GET /providers/{id}/slots`, `/` sahifasi + filtr/qidiruv/URL pagination, `/providers/:providerId` + xizmat/sana/slot chiplari, 404).
5. **Bosqich 4 — Navbat band qilish va mijoz kabineti (4 endpoint)** (`POST /appointments`, `GET /appointments/my`, `GET /appointments/{id}`, `POST /appointments/{id}/cancel`, tasdiqlash dialogi, `slot_not_available` refetch, `/me/appointments`, `/me/appointments/:appointmentId`, `AlertDialog` bekor qilish).
6. **Bosqich 5 — Provider kabineti I: Onboarding, Profil, Xizmatlar, Ish vaqti (9 endpoint)** (`GET/POST/PATCH /provider/profile`, `RequireProviderProfile`, `/cabinet` 4 qadamli checklist, `/cabinet/profile`, `GET/POST/PATCH/DELETE /provider/services` + `service_has_appointments` → nofaol qilish, `GET/PUT /provider/working-hours` 7 kunlik forma).
7. **Bosqich 6 — Provider kabineti II: Slotlar va Navbatlar (8 endpoint)** (`GET/POST /provider/slots`, `POST /provider/slots/generate` ≤30 kun `{created, skipped}`, `PATCH/DELETE /provider/slots/{id}` + `booked` himoyasi, `GET /provider/appointments`, `confirm`, `cancel` majburiy sabab 3–500).
8. **Bosqich 7 — Shaxsiy sozlamalar va Telegram (2 endpoint)** (`PATCH /auth/me`, `POST /telegram/link`, `/settings` sahifasi, deep-link + window focus `["auth","me"]` refetch).
9. **Bosqich 8 — Sifat, responsivlik, testlar va deploy** (mobil/desktop, skeleton/empty/error, a11y, Vitest unit/integration testlari, Playwright MCP tekshiruvi, prod env + SPA fallback + final `verify-frontend`).

## Xavflar va ochiq savollar
1. **Avtomatik `[x]` belgilash qoidasi:** `.agent/rules/01-plan-first.md` va `verify-frontend/SKILL.md` ga "bosqich/bo'lim tugaganda `PLAN.md` dagi tegishli `- [ ]` bandlarni `- [x]` qilib yangila" qoidasini ham qo'shaylikmi? *(Taklif: ha, shunda agent har safar o'zi belgilab boradi.)*
2. **Bosqich 0 (`.agent/` va `README.md`):** `PLAN.md` tepasida bajarilgan "Bosqich 0: Tayyorgarlik" (`[x]`) bo'lsinmi yoki faqat 1–8 bosqichlar tursinmi? *(Taklif: faqat 1–8 bosqichlar — siz aytgandek "barcha 8 ta bosqich".)*

## Tekshirish rejasi
- [x] `PLAN.md` da barcha 8 ta bosqich va barcha 31 ta frontend endpointi `- [ ]` bandlarda to'liq qamrab olinganini Node skript bilan tekshirish.
- [x] Markdown checkbox sintaksisi (`- [ ]`) va progress jadvali to'g'riligini tekshirish.
- [x] `git status` — faqat tasdiqlangan fayllar o'zgarganini tasdiqlash (`schema.yml` va `.agents/` tegilmagan).
