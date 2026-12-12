---
trigger: always_on
description: Frontend papka tuzilmasi, route xaritasi va rol guardlari.
---

# Arxitektura

## Papka tuzilmasi (feature-based)
```text
src/
├── app/                  # ilova yig'ilishi
│   ├── providers.tsx     # QueryClientProvider, AuthProvider, Toaster
│   ├── router.tsx        # barcha route'lar va guardlar
│   └── layouts/          # public-layout, client-layout, cabinet-layout
├── pages/                # route sahifalari (yupqa: feature komponentlarini yig'adi)
├── features/
│   ├── auth/             # login, register, me, token boshqaruvi
│   ├── catalog/          # provider ro'yxati, detail, ochiq xizmat/slotlar
│   ├── booking/          # slot tanlash va navbat band qilish
│   ├── appointments/     # mijoz navbatlari tarixi, tafsilot, bekor qilish
│   ├── provider-cabinet/ # profil, xizmatlar, ish vaqti, slotlar, provider navbatlari
│   └── telegram/         # deep-link bog'lash
│       └── <feature>/
│           ├── api.ts        # typed API funksiyalari (axios)
│           ├── queries.ts    # query key fabrikasi + useQuery/useMutation hooklari
│           ├── schemas.ts    # zod form sxemalari
│           └── components/
└── shared/
    ├── api/              # client.ts (axios), errors.ts (ApiError), generated/schema.d.ts
    ├── ui/               # shadcn/ui komponentlari
    ├── lib/              # date.ts, format.ts (narx, telefon), cn.ts
    ├── hooks/
    └── i18n/uz.ts
```
Qoidalar: `features/*` bir-birini import qilmaydi (umumiy narsa `shared/` ga);
`shared/` hech qachon `features/` ni import qilmaydi.

## Route xaritasi
| Yo'l | Sahifa | Kirish |
|---|---|---|
| `/` | Katalog (kategoriya, qidiruv, pagination) | Hamma |
| `/providers/:providerId` | Provider detail + xizmatlar + bo'sh slotlar + band qilish | Hamma (band qilish — `client`) |
| `/login`, `/register` | Auth | Faqat mehmon |
| `/me/appointments` | Mening navbatlarim | `client` |
| `/me/appointments/:appointmentId` | Navbat tafsiloti | `client` |
| `/cabinet` | Provider dashboard (profil yo'q bo'lsa → onboarding) | `provider` |
| `/cabinet/profile` | Biznes profil | `provider` |
| `/cabinet/services` | Xizmatlar CRUD | `provider` |
| `/cabinet/working-hours` | Haftalik ish vaqti | `provider` |
| `/cabinet/slots` | Slotlar (generatsiya, qo'lda, blok) | `provider` |
| `/cabinet/appointments` | Provider navbatlari | `provider` |
| `/settings` | Profil (`/auth/me`) + Telegram | `client`, `provider` |
| `*` | 404 | Hamma |

## Guardlar
- `RequireGuest` — login qilgan user'ni roliga qarab yo'naltiradi
  (`client` → `/me/appointments`, `provider` → `/cabinet`).
- `RequireAuth` — token yo'q bo'lsa `/login?redirect=<joriy yo'l>`.
- `RequireRole role="client" | "provider"` — noto'g'ri rol → o'z bosh sahifasiga.
- `RequireProviderProfile` — `/cabinet/*` da `GET /provider/profile` `profile_required`
  qaytarsa → onboarding (profil yaratish) ekrani.
