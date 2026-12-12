---
trigger: model_decision
description: UI komponent, sahifa, layout, stil, forma ko'rinishi yoki foydalanuvchi tajribasi bilan ishlaganda qo'llanadi.
---

# UI / UX qoidalari

## Komponentlar
- Asos — **shadcn/ui** (`src/shared/ui/`). Yangi komponent: `npx shadcn@latest add <name>` (rejada ko'rsatilgan bo'lsin).
- shadcn komponentini to'g'ridan-to'g'ri o'zgartirish o'rniga — wrapper yoki `variant` qo'sh.
- Stil faqat Tailwind utility class'lari; shartli class'lar `cn()` orqali. Inline `style` — faqat dinamik qiymatlar uchun.
- Ikonalar: `lucide-react`. Toast: `sonner`.

## Har bir ma'lumot ko'rsatadigan ekran uchun majburiy holatlar
| Holat | Ko'rinish |
|---|---|
| Loading | Skeleton (spinner emas, iloji boricha kontent shaklida) |
| Empty | Ikona + tushunarli matn + keyingi qadam tugmasi (masalan "Xizmat qo'shish") |
| Error | Xabar (`ApiError.message`) + "Qayta urinish" tugmasi |
| Success | Ma'lumot |

## Mutatsiyalar
- Tugma bosilganda `disabled` + loading ikonasi (ikki marta yuborilmasin).
- Natija — toast: muvaffaqiyat (yashil) yoki xato (`ApiError.message`).
- Xavfli amallar (bekor qilish, o'chirish) — `AlertDialog` bilan tasdiqlash.
  Provider bekor qilishida sabab maydoni majburiy (3–500).

## Status badge'lari
| Status | Rang | Matn |
|---|---|---|
| `pending` | sariq (amber) | Kutilmoqda |
| `confirmed` | yashil (emerald) | Tasdiqlangan |
| `cancelled` | qizil (red) | Bekor qilingan |
| `completed` | kulrang (slate) | Yakunlangan |
| slot `available` / `booked` / `blocked` | yashil / ko'k / kulrang | Bo'sh / Band / Yopiq |

## Layout va responsivlik
- **Mobile-first** (asosiy auditoriya telefonda). Breakpointlar: `sm`, `md`, `lg`.
- Public layout: header (logo, katalog, kirish/profil). Cabinet layout: desktop'da sidebar, mobil'da pastki/drawer menyu.
- Slot tanlash — katta bosiladigan "chip" tugmalar (min 44px balandlik), sana uchun gorizontal kunlar lentasi.

## Formalar
- Har maydonda `Label`, xato matni maydon ostida (`FormMessage`), `aria-invalid`.
- Telefon maydoni `+998` prefiksi bilan, faqat raqam kiritiladi, yuborishda `+998XXXXXXXXX`.
- Parol maydonida ko'rsatish/yashirish tugmasi.
- Submit faqat forma valid bo'lganda; backend 422 xatolari tegishli maydonlarga bog'lanadi.

## Accessibility
- Barcha interaktiv elementlar klaviatura bilan ishlaydi, `focus-visible` halqasi ko'rinadi.
- Ikonali tugmalarda `aria-label` (o'zbekcha).
- Rang yagona signal bo'lmasin — badge'da matn ham bo'ladi.

## Matnlar
- Ohang: hurmatli "siz", qisqa va aniq. Misol: "Navbat muvaffaqiyatli band qilindi", "Bu vaqt band bo'lib qoldi".
- Barcha matnlar `src/shared/i18n/uz.ts` da.
