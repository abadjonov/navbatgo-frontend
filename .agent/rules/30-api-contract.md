---
trigger: model_decision
description: API chaqiruvlari, axios client, JWT token/refresh, xatolarni qayta ishlash, pagination yoki query key bilan ishlaganda qo'llanadi.
---

# API shartnomasi

To'liq endpoint jadvali: `.agent/skills/api-integration/references/endpoints-map.md`.
Xato kodlari: `.agent/skills/api-integration/references/error-codes.md`.

## Tiplar
- `npm run gen:api` → `openapi-typescript ./schema.yml -o src/shared/api/generated/schema.d.ts`.
- `generated/` ichidagi faylni **qo'lda tahrirlama**. `schema.yml` o'zgarsa — qayta generatsiya.

## HTTP client (`src/shared/api/client.ts`)
- Bitta axios instance: `baseURL = import.meta.env.VITE_API_BASE_URL`.
- Request interceptor: `Authorization: Bearer <access_token>` (token bo'lsa).
- Response interceptor (401):
  1. Bir vaqtda faqat **bitta** `POST /api/v1/auth/refresh` (qolgan so'rovlar navbatda kutadi).
  2. Muvaffaqiyatli → yangi `access_token`, kutayotgan so'rovlar qayta yuboriladi.
  3. Refresh 401 → tokenlar tozalanadi, `queryClient.clear()`, `/login?redirect=...`.
  4. `/auth/login` va `/auth/refresh` ning o'z 401 lari refresh'ni ishga tushirmaydi.

## Auth
- **Login** — `application/x-www-form-urlencoded` (JSON EMAS!):
  ```ts
  const body = new URLSearchParams({ username: email, password });
  api.post("/api/v1/auth/login", body); // -> { access_token, refresh_token, token_type }
  ```
- **Refresh** — JSON `{ refresh_token }` → `{ access_token }` (refresh token o'zgarmaydi).
- **Register** — JSON `UserCreate` (rol tanlanadi: `client` | `provider`), javob `UserRead`
  (token qaytarmaydi → register'dan keyin avtomatik login qilinadi).
- Saqlash: `access_token` — xotirada (AuthContext), `refresh_token` — `localStorage`
  (`navbatgo.refresh`). Ilova ochilganda refresh → `GET /auth/me`.
- Joriy user: `GET /api/v1/auth/me` (query key `["auth","me"]`); rol bo'yicha guardlar shundan.

## Xatolar
Backend ikki formatda qaytaradi:
1. Biznes xato: `{ "detail": "Bu vaqt allaqachon band qilingan.", "code": "slot_not_available" }`
2. Validatsiya (422): `{ "detail": [{ "loc": ["body","phone_number"], "msg": "...", "type": "..." }] }`

Ikkalasi `src/shared/api/errors.ts` da yagona tipga keltiriladi:
```ts
type ApiError = {
  status: number;
  code?: string;                         // biznes xato kodi
  message: string;                       // UI uchun o'zbekcha matn
  fieldErrors?: Record<string, string>;  // 422: loc[1..] -> maydon nomi
};
```
- `message`: `error-codes.md` dagi tarjima → bo'lmasa backend `detail` → bo'lmasa umumiy matn.
- Tarmoq xatosi / 5xx: "Server bilan bog'lanib bo'lmadi, keyinroq urinib ko'ring."
- Render bepul tarifida birinchi so'rov sekin bo'lishi mumkin (cold start) — timeout 30s.

## Pagination
```ts
type Page<T> = { items: T[]; total: number; page: number; size: number; pages: number };
```
- Query: `page` (≥1, default 1), `size` (1–100, default 20).
- `page`, `size` va filtrlar URL search params'da saqlanadi (refresh/ulashishda saqlansin).
- `placeholderData: keepPreviousData` — sahifa almashganda "sakrash" bo'lmasin.

## Query key konvensiyasi
```ts
export const appointmentKeys = {
  all: ["appointments"] as const,
  my: (p: { status?: string; page: number }) => [...appointmentKeys.all, "my", p] as const,
  detail: (id: number) => [...appointmentKeys.all, "detail", id] as const,
};
```
Mutatsiyadan keyin faqat tegishli kalitlarni `invalidateQueries` qil
(masalan band qilishdan keyin: `["appointments","my"]` + o'sha provider slotlari).

## Taqiqlar
- `POST /api/v1/telegram/confirm` — **faqat Telegram bot** uchun (`X-Bot-Secret`). Frontend chaqirmaydi.
- `/health` — faqat diagnostika, UI da ishlatilmaydi.
- `fetch` ni to'g'ridan-to'g'ri ishlatma — faqat umumiy axios instance.
- Request body'da schemada yo'q maydon yuborma: ko'p sxemalar `additionalProperties: false` (422 beradi).
