---
trigger: model_decision
description: Navbat (appointment), slot, ish vaqti, xizmat, provider kabineti, status yoki band qilish logikasi bilan ishlaganda qo'llanadi.
---

# Domen va biznes qoidalari

(BR-xx — backend biznes qoidalari raqamlari, `schema.yml` dagi tavsiflardan.)

## Navbat (appointment) holatlari
```text
pending ──(provider confirm)──► confirmed ──(vaqt o'tgach, backend)──► completed
   │                               │
   └──(client yoki provider cancel)┴──► cancelled
```
| Amal | Kim | Endpoint | Shart |
|---|---|---|---|
| Band qilish | `client` | `POST /appointments` | slot `available` va kelajakda, xizmat faol |
| Tasdiqlash | `provider` | `POST /provider/appointments/{id}/confirm` | faqat `pending` |
| Bekor (mijoz) | `client` | `POST /appointments/{id}/cancel` | `pending`/`confirmed`, uchrashuv boshlanmagan; `reason` ixtiyoriy (≤500) |
| Bekor (provider) | `provider` | `POST /provider/appointments/{id}/cancel` | `pending`/`confirmed`, boshlanmagan; `reason` **majburiy** 3–500 |

- `completed` ga frontend o'tkazmaydi (API yo'q) — faqat ko'rsatadi.
- Bekor qilingan navbat tarixda qoladi (BR-5): `cancelled_by`, `cancel_reason`, `cancelled_at` ko'rsatiladi.
- Bekor qilinganda kelajakdagi slot yana `available` bo'ladi (BR-10) → slot query'larini invalidatsiya qil.
- Tugmalarni holatga qarab ko'rsat/yashir (masalan `cancelled` da "Bekor qilish" yo'q),
  lekin yakuniy hakam — backend (`invalid_status_transition`, `appointment_started`).

## Slotlar
| Holat | Ma'no | Provider nima qila oladi |
|---|---|---|
| `available` | Bo'sh | `blocked` qilish, o'chirish |
| `blocked` | Provider yopgan | `available` qilish, o'chirish |
| `booked` | Band | Hech narsa (`409 slot_booked`) |

- Generatsiya: `POST /provider/slots/generate` — `date_from`..`date_to` (≤ 30 kun), `slot_minutes` 15–240,
  ish vaqti asosida, idempotent; javob `{ created, skipped }` → toast'da ko'rsat.
- Qo'lda: `POST /provider/slots` — kelajakdagi vaqt, mavjud slot bilan kesishmasligi kerak (`slot_overlap`),
  `start_at`/`end_at` **timezone offset bilan** (`+05:00`) yuboriladi.
- Ochiq katalogda (`GET /providers/{id}/slots`) faqat `available` va kelajakdagilar keladi (BR-4);
  `service_id` berilsa — faqat xizmat davomiyligi sig'adigan slotlar (BR-8). Band qilish oqimida doim `service_id` yubor.

## Band qilish oqimi (mijoz)
1. Provider sahifasi → xizmat tanlash → sana tanlash → `GET /providers/{id}/slots?date=&service_id=`.
2. Slot tanlash → (login bo'lmasa → `/login?redirect=...`; `provider` roli band qila olmaydi).
3. Tasdiqlash oynasi: xizmat, narx, vaqt, ixtiyoriy izoh (≤ 500) → `POST /appointments`.
4. `409 slot_not_available` → "Bu vaqt band bo'lib qoldi" + slotlarni qayta yuklash.
5. Muvaffaqiyat → `/me/appointments/{id}`, status `pending` ("Tasdiq kutilmoqda").

## Ish vaqti
- `PUT /provider/working-hours` — har doim **aynan 7 element** (`weekday` 0..6).
- `weekday`: **0 = Dushanba … 6 = Yakshanba**.
- `is_day_off: true` → `start_time`/`end_time` = `null`; aks holda ikkalasi majburiy, `start < end`.
- Vaqt formati yuborishda `"HH:mm"`, javobda `"HH:mm:ss"` keladi — UI'da `HH:mm` ko'rsat.

## Provider onboarding
`provider` ro'yxatdan o'tgach profil yo'q → ko'p endpointlar `400 profile_required` qaytaradi.
Tartib: **profil** (`POST /provider/profile`) → **xizmatlar** → **ish vaqti** → **slot generatsiya**.
Dashboard'da shu 4 qadamni progress (checklist) sifatida ko'rsat.
- Xizmat: nom 2–150, narx ≥ 0 (butun so'm), davomiylik 5–480 daqiqa.
- Navbati bor xizmat o'chirilmaydi (`service_has_appointments`) → "nofaol qilish"ni taklif qil (`is_active: false`).
- Provider `is_active: false` bo'lsa katalogda ko'rinmaydi.

## Formatlash
- Vaqt: hamma joyda `Asia/Tashkent`; backend `+05:00` offset bilan qaytaradi.
  Ko'rinish: `7-dekabr, 10:30` / `10:30–11:00`. Kun nomlari o'zbekcha.
- Narx: butun son, so'm → `80 000 so'm`.
- Telefon: `^\+998\d{9}$` → ko'rinishda `+998 90 123 45 67`.
- Kategoriyalar: `barbershop` — Sartaroshxona, `repair` — Ta'mirlash, `tutor` — Repetitor, `other` — Boshqa.
- Holatlar: `pending` — Kutilmoqda, `confirmed` — Tasdiqlangan, `cancelled` — Bekor qilingan, `completed` — Yakunlangan;
  slot: `available` — Bo'sh, `booked` — Band, `blocked` — Yopiq.

## Telegram
`/settings` da: `telegram_linked` (`/auth/me`) bo'yicha holat. "Bog'lash" → `POST /telegram/link`
→ javobdagi `link` (`https://t.me/NavbatGoBot?start=...`) yangi oynada ochiladi.
Foydalanuvchi qaytganda `["auth","me"]` ni qayta yuklash (window focus refetch).
