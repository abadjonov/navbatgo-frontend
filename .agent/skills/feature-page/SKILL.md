---
name: feature-page
description: >-
  NavbatGo frontendda yangi sahifa (route) va unga tegishli feature
  komponentlarini yaratish tartibi: router, rol guardlari, layout, query
  holatlari (skeleton/empty/error) va navigatsiya. Yangi ekran qo'shilganda
  ishlatiladi.
---

# Yangi sahifa (Feature Page) qo'shish

> Faqat tasdiqlangan reja doirasida ishlatiladi (`01-plan-first.md`).
> Qo'shimcha qoidalar: `.agent/rules/20-architecture.md`, `.agent/rules/50-ui-ux.md`.

## Qadamlar

1. **Route va kirish huquqini aniqlash**
   - `20-architecture.md` dagi route xaritasidan yo'l, layout (`PublicLayout`, `ClientLayout`, `CabinetLayout`) va guardlarni (`RequireGuest`, `RequireAuth`, `RequireRole`, `RequireProviderProfile`) tekshir.

2. **Feature qatlamini tayyorlash (`src/features/<feature>/`)**
   - API va query hooklar yo'q bo'lsa, avval `api-integration` skilli bo'yicha `api.ts` va `queries.ts` yoz.
   - UI komponentlarni `components/` ichida yoz (har fayl ≤ 200 qator, named export).
   - Boshqa `features/*` dan import qilma — umumiy narsa `src/shared/` ga chiqariladi.

3. **Sahifa komponenti (`src/pages/<page-name>-page.tsx`)**
   - Sahifa yupqa bo'lsin: URL params/searchParams ni o'qiydi, feature komponentlarini yig'adi.
   - Filtrlar va pagination (`page`, `size`, `status`, `category`, `search`, `date`) URL search params bilan sinxronlansin.
   - Hamma 4 holatni majburiy ko'rsat:
     1. **Loading** — `Skeleton` komponentlari.
     2. **Error** — `ApiError.message` + "Qayta urinish" (`refetch`).
     3. **Empty** — ikona + o'zbekcha matn + keyingi amal tugmasi.
     4. **Success** — asosiy kontent.

4. **Matnlar va formatlash**
   - Barcha ko'rinadigan matnlarni `src/shared/i18n/uz.ts` ga qo'sh, JSX da hardcode qilma.
   - Sana/vaqt `src/shared/lib/date.ts` (`Asia/Tashkent`), narx va telefon `format.ts` orqali.

5. **Router va navigatsiya**
   - `src/app/router.tsx` ga sahifani tegishli layout va guard ichida qo'sh.
   - Agar sahifa asosiy menyuga kirsa, tegishli layout (`header` / `sidebar` / mobil menyu) ga havola qo'sh.

6. **Responsivlik va accessibility**
   - Mobil (375px) va desktop (1280px) ko'rinishni tekshir.
   - Xavfli amallar (bekor qilish, o'chirish) uchun `AlertDialog` qo'y.

## Tekshirish
- `verify-frontend` skilli bo'yicha `typecheck`, `lint`, `test`, `build`.
- Agar Playwright MCP yoqilgan bo'lsa: dev serverda sahifani mobil va desktop o'lchamda ochib, konsolda xato yo'qligini tekshir.
