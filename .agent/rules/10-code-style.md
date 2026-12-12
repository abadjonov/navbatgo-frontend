---
trigger: always_on
description: TypeScript/React kod uslubi va nomlash qoidalari.
---

# Kod uslubi

## TypeScript
- `strict: true`. `any` taqiqlangan — `unknown` + type narrowing ishlat.
- `as` bilan majburiy cast faqat zarur bo'lsa va izoh bilan.
- API tiplarini **qo'lda yozma**. Faqat generatsiya qilingan fayldan alias ol:
  ```ts
  import type { components } from "@/shared/api/generated/schema";
  export type AppointmentRead = components["schemas"]["AppointmentRead"];
  ```
- Enum qiymatlari uchun ham generated tiplardan foydalan (`AppointmentStatus` va h.k.).

## Nomlash
| Narsa | Uslub | Misol |
|---|---|---|
| Fayl / papka | `kebab-case` | `appointment-card.tsx` |
| Komponent | `PascalCase` | `AppointmentCard` |
| Hook | `useXxx` | `useMyAppointments` |
| Query key fabrika | `xxxKeys` | `appointmentKeys` |
| Konstanta | `UPPER_SNAKE_CASE` | `DEFAULT_PAGE_SIZE` |

## React
- Faqat funksional komponentlar. Named export; route sahifalari ham named export.
- Import alias: `@/` → `src/`. Nisbiy import faqat bir feature ichida.
- Server ma'lumotini `useState`/`useEffect` ga ko'chirma — faqat TanStack Query.
- Global client state minimal: faqat auth (token, joriy user) — React Context.
- Prop'lar uchun `type Props = {...}` (interface emas), komponent fayli yonida.
- Bitta faylda bitta asosiy komponent; 200 qatordan oshsa — bo'l.

## Umumiy
- UI matnlari `uz.ts` lug'atidan (`t("appointments.empty")` kabi), JSX da hardcode qilinmaydi.
- `console.log` commitga kirmaydi.
- Kommentlar faqat "nega"ni tushuntiradi, "nima"ni emas.
- Formatlash Prettier'ga topshiriladi (qo'lda tekislama).
