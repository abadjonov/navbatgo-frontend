---
trigger: always_on
description: NavbatGo frontend loyiha pasporti — mahsulot, stack, buyruqlar, til va joriy holat.
---

# NavbatGo Frontend — loyiha pasporti

## Mahsulot
NavbatGo — sartaroshxona, ta'mirlash ustaxonasi va xususiy repetitorlar uchun
**online navbat olish** tizimi. Foydalanuvchilar:

| Rol | Kim | Asosiy imkoniyatlar |
|---|---|---|
| Mehmon | Login qilmagan | Katalog: provider'lar, xizmatlar, bo'sh slotlar |
| `client` | Mijoz | Navbat band qilish, o'z navbatlari tarixi, bekor qilish, Telegram |
| `provider` | Xizmat ko'rsatuvchi | Biznes profil, xizmatlar, ish vaqti, slotlar, navbatlarni tasdiqlash/bekor qilish |

## Haqiqat manbai
- Backend API shartnomasi: **`schema.yml`** (loyiha ildizida, OpenAPI 3.1, FastAPI).
  Endpoint, maydon, enum yoki validatsiya haqida taxmin qilma — `schema.yml` ni o'qi.
- `schema.yml` ni frontend tomonidan **o'zgartirish taqiqlangan**.
- Serverlar: prod `https://navbatgo.onrender.com`, lokal `http://127.0.0.1:8000`.
  Barcha yo'llar `/api/v1/...` (faqat `/health` prefikssiz).

## Stack
| Qatlam | Tanlov |
|---|---|
| Build / framework | Vite + React + TypeScript (SPA) |
| Routing | React Router |
| UI | Tailwind CSS + shadcn/ui, ikonalar `lucide-react`, toast `sonner` |
| Server state | TanStack Query |
| HTTP | axios (yagona instance) |
| API tiplari | `openapi-typescript` — `schema.yml` dan generatsiya |
| Formalar | react-hook-form + zod |
| Sana/vaqt | dayjs (`utc`, `timezone` plaginlari, `Asia/Tashkent`) |
| Test | Vitest + Testing Library |
| Sifat | ESLint + Prettier |

## Buyruqlar (frontend scaffold qilingandan keyin)
| Buyruq | Vazifa |
|---|---|
| `npm run dev` | Dev server |
| `npm run build` | Production build |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run lint` | ESLint |
| `npm run test` | Vitest |
| `npm run gen:api` | `schema.yml` → `src/shared/api/generated/schema.d.ts` |

Muhit o'zgaruvchisi: `VITE_API_BASE_URL` (`.env.local`; namuna `.env.example` da).

## Til
- UI matnlari **faqat o'zbek (lotin)**, lekin to'g'ridan-to'g'ri JSX ga yozilmaydi —
  `src/shared/i18n/uz.ts` lug'ati orqali (keyin rus/ingliz qo'shish oson bo'lsin).
- Kod identifikatorlari ingliz tilida. Agent foydalanuvchi bilan o'zbek tilida gaplashadi.

## Joriy holat
**Bosqich 1 (Loyiha infratuzilmasi — Scaffold & Core)** to'liq yakunlangan: Vite + React + TypeScript (`strict`), Tailwind CSS v4 + shadcn/ui, `schema.d.ts`, `client.ts`, `errors.ts`, `date.ts`, `format.ts`, `uz.ts`, `providers.tsx`, `router.tsx`, 3 ta layout + 404 sahifa va 29 ta unit/smoke test tayyor. Keyingi qadam — **Bosqich 2 (Autentifikatsiya va guardlar)** (`PLAN.md`).

## Muhit
- OS: Windows, shell: PowerShell 5.1 (`&&` ishlamaydi — `;` ishlat).
- `.ps1` skriptlarni ishga tushirish tizimda o'chirilgan — yordamchi skriptlar Node (`.mjs`) da yoziladi.
- `.agents/` papkasi `rtk` plagini uchun — unga **tegma**. Agent sozlamalari `.agent/` da.
