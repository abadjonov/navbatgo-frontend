---
name: api-integration
description: >-
  NavbatGo backend endpointini frontendga ulash (OpenAPI tiplarini generatsiya
  qilish, axios API funksiyasi, TanStack Query hooklari, cache invalidatsiyasi
  va ApiError qayta ishlash). Yangi endpoint ulashda yoki schema.yml
  yangilanganda ishlatiladi.
---

# API endpointini ulash

> Faqat tasdiqlangan reja doirasida ishlatiladi (`01-plan-first.md`).
> Qo'shimcha qoidalar: `.agent/rules/30-api-contract.md`.

## Malumotnomalar
- Barcha 33 endpoint jadvali: [endpoints-map.md](./references/endpoints-map.md)
- Biznes xato kodlari va o'zbekcha xabarlar: [error-codes.md](./references/error-codes.md)

## Qadamlar

1. **Shartnomani tekshirish**
   - [endpoints-map.md](./references/endpoints-map.md) va kerak bo'lsa `schema.yml` dan endpoint methodi, yo'li, query/path parametrlari, request/response sxemasi, roli va mumkin bo'lgan xato kodlarini ko'r.
   - `POST /api/v1/telegram/confirm` faqat bot uchun — frontendga **ulama**.

2. **Tiplarni yangilash**
   - Agar `schema.yml` o'zgargan bo'lsa yoki `schema.d.ts` hali yo'q bo'lsa: `npm run gen:api`.
   - Qo'lda DTO interface/type **yozma** — `components["schemas"]["..."]` dan alias ol.

3. **API funksiyasini yozish (`src/features/<feature>/api.ts`)**
   - Faqat `src/shared/api/client.ts` dagi umumiy axios instance'ni ishlat.
   - Alohida holatlar:
     - `POST /api/v1/auth/login` → `URLSearchParams` (`application/x-www-form-urlencoded`), `username` = email.
     - `PATCH` / `POST` sxemalarining ko'pchiligi `additionalProperties: false` — ortiqcha maydon yuborma.
     - `DateTime` (`TimeSlotCreate`) — `+05:00` offset bilan ISO string yubor.
     - `WorkingHoursUpdate` — har doim 7 element (`weekday` 0..6).

4. **Query / Mutation hook (`src/features/<feature>/queries.ts`)**
   - Query key fabrikasi (`xxxKeys`) e'lon qil.
   - `GET` → `useQuery` (pagination bo'lsa `placeholderData: keepPreviousData`).
   - `POST` / `PATCH` / `PUT` / `DELETE` → `useMutation`.
   - `onSuccess` da bog'liq query'larni aniq `invalidateQueries` qil:
     - Band qilish / bekor qilish → mijoz va provider navbatlari + provider slotlari.
     - Xizmat CRUD → provider xizmatlari.
     - Slot yaratish/generatsiya/blok/o'chirish → provider slotlari.
     - Profil yaratish/yangilash → provider profili.

5. **Xatolarni qayta ishlash**
   - Axios interceptor'dan kelgan `ApiError` ni ishlat.
   - [error-codes.md](./references/error-codes.md) dagi maxsus reaksiyalarni qo'lla:
     - `profile_required` → provider onboarding ekraniga yo'naltir.
     - `slot_not_available` → xabar + bo'sh slotlarni qayta yukla.
     - `service_has_appointments` → xizmatni nofaol qilish (`is_active: false`) ni taklif qil.
   - 422 `fieldErrors` ni forma maydonlariga bog'la (`form-with-validation` skilli).

## Tekshirish
- `npm run typecheck` — 0 xato.
- `npm run lint` — 0 xato.
- Mutatsiya / query uchun mock bilan unit test yozish (muhim oqimlarda: auth refresh, booking).
