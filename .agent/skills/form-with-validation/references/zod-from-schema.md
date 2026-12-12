# `schema.yml` dan olingan Zod forma sxemalari

Barcha cheklovlar `schema.yml` (`components.schemas`) dan olingan.
Xato matnlari real kodda `src/shared/i18n/uz.ts` orqali beriladi.

## Umumiy yordamchi qoidalar

```ts
export const UZ_PHONE_REGEX = /^\+998\d{9}$/;
export const TIME_HHMM_REGEX = /^([01]\d|2[0-3]):[0-5]\d$/;

export const phoneSchema = z
  .string()
  .regex(UZ_PHONE_REGEX, "Telefon raqami +998XXXXXXXXX formatida bo'lishi kerak");

export const providerCategorySchema = z.enum([
  "barbershop",
  "repair",
  "tutor",
  "other",
]);

export const userRoleSchema = z.enum(["client", "provider"]);
```

---

## 1. Auth formalari

### Ro'yxatdan o'tish — `UserCreate` (`POST /api/v1/auth/register`)
| Maydon | Majburiy | Cheklovlar |
|---|---|---|
| `email` | Ha | valid email |
| `password` | Ha | 8–128 belgi |
| `full_name` | Ha | 2–150 belgi |
| `phone_number` | Ha | `^\+998\d{9}$` |
| `role` | Ha | `"client" \| "provider"` |

```ts
export const registerSchema = z.object({
  email: z.string().trim().email("Email manzili noto'g'ri"),
  password: z.string().min(8, "Kamida 8 ta belgi").max(128, "Ko'pi bilan 128 ta belgi"),
  full_name: z.string().trim().min(2, "Kamida 2 ta belgi").max(150, "Ko'pi bilan 150 ta belgi"),
  phone_number: phoneSchema,
  role: userRoleSchema,
});
```

### Tizimga kirish — `Body_login...` (`POST /api/v1/auth/login`, form-urlencoded)
- `username` (UI da email maydoni): valid email, majburiy.
- `password`: bo'sh emas (`min(1)`), majburiy.

### Profilni tahrirlash — `UserUpdate` (`PATCH /api/v1/auth/me`)
`additionalProperties: false` — faqat `full_name` va `phone_number` yuboriladi!
- `full_name`: 2–150 belgi (ixtiyoriy / nullable).
- `phone_number`: `^\+998\d{9}$` (ixtiyoriy / nullable).

---

## 2. Provider kabineti formalari

### Biznes profili — `ProviderCreate` / `ProviderUpdate` (`POST` / `PATCH /api/v1/provider/profile`)
| Maydon | `Create` | `Update` | Cheklovlar |
|---|---|---|---|
| `business_name` | Ha | Ixtiyoriy | 2–150 belgi |
| `category` | Ha | Ixtiyoriy | `barbershop \| repair \| tutor \| other` |
| `description` | Ixtiyoriy (`null`) | Ixtiyoriy (`null`) | string \| null |
| `address` | Ha | Ixtiyoriy | 2–255 belgi |
| `phone_number` | Ha | Ixtiyoriy | `^\+998\d{9}$` |
| `is_active` | *yo'q* | Ixtiyoriy | boolean (`ProviderUpdate` da `additionalProperties: false`) |

### Xizmat — `ServiceCreate` / `ServiceUpdate` (`POST` / `PATCH /api/v1/provider/services`)
| Maydon | `Create` | `Update` | Cheklovlar |
|---|---|---|---|
| `name` | Ha | Ixtiyoriy | 2–150 belgi |
| `description` | Ixtiyoriy (`null`) | Ixtiyoriy (`null`) | string \| null |
| `price` | Ha | Ixtiyoriy | integer ≥ 0 (so'mda) |
| `duration_minutes` | Ha | Ixtiyoriy | integer 5–480 (daqiqa) |
| `is_active` | *yo'q* | Ixtiyoriy | boolean (`ServiceUpdate` da `additionalProperties: false`) |

```ts
export const serviceCreateSchema = z.object({
  name: z.string().trim().min(2).max(150),
  description: z.string().trim().nullable().optional(),
  price: z.coerce.number().int().min(0),
  duration_minutes: z.coerce.number().int().min(5).max(480),
});
```

### Haftalik ish vaqti — `WorkingHoursUpdate` (`PUT /api/v1/provider/working-hours`)
`additionalProperties: false`. Har doim **aynan 7 ta** kun (`weekday` 0..6, takrorlanmasin).

```ts
export const workingHoursDaySchema = z
  .object({
    weekday: z.number().int().min(0).max(6),
    is_day_off: z.boolean().default(false),
    start_time: z.string().regex(TIME_HHMM_REGEX).nullable().optional(),
    end_time: z.string().regex(TIME_HHMM_REGEX).nullable().optional(),
  })
  .superRefine((day, ctx) => {
    if (day.is_day_off) return;
    if (!day.start_time || !day.end_time) {
      ctx.addIssue({ code: "custom", path: ["start_time"], message: "Ish vaqtini kiriting" });
      return;
    }
    if (day.start_time >= day.end_time) {
      ctx.addIssue({ code: "custom", path: ["end_time"], message: "Tugash vaqti boshlanishdan keyin bo'lishi kerak" });
    }
  });

export const workingHoursSchema = z.object({
  days: z.array(workingHoursDaySchema).length(7),
});
```
> Yuborishda `is_day_off: true` bo'lgan kunlarda `start_time: null, end_time: null` qilib normallashtir.

### Slotlar generatsiyasi — `SlotGenerateRequest` (`POST /api/v1/provider/slots/generate`)
`additionalProperties: false`.
- `date_from`: `YYYY-MM-DD`, majburiy.
- `date_to`: `YYYY-MM-DD`, majburiy; `date_to >= date_from` va oraliq **≤ 30 kun**.
- `slot_minutes`: integer **15–240**.

### Qo'lda slot yaratish — `TimeSlotCreate` (`POST /api/v1/provider/slots`)
`additionalProperties: false`.
- `start_at`, `end_at`: ISO 8601 `date-time` **timezone bilan** (`+05:00`), `end_at > start_at`, kelajakdagi vaqt.
- UI da foydalanuvchi sana + `HH:mm` boshlanish/tugash tanlaydi → `dayjs.tz(..., "Asia/Tashkent").format()` bilan yuboriladi.

### Slot holatini o'zgartirish — `TimeSlotUpdate` (`PATCH /api/v1/provider/slots/{slot_id}`)
`additionalProperties: false`.
- `status`: `"available" | "blocked"` (`booked` ruxsat etilmaydi).

---

## 3. Navbat (Appointment) formalari

### Navbat band qilish — `AppointmentCreate` (`POST /api/v1/appointments`)
`additionalProperties: false`.
- `service_id`: integer ≥ 1, majburiy.
- `time_slot_id`: integer ≥ 1, majburiy.
- `note`: string ≤ 500 belgi yoki `null` (ixtiyoriy).

### Bekor qilish — mijoz vs provider
| Sxema | Endpoint | `reason` maydoni |
|---|---|---|
| `ClientCancelRequest` | `POST /api/v1/appointments/{id}/cancel` | **Ixtiyoriy** (`string \| null`, max 500) |
| `ProviderCancelRequest` | `POST /api/v1/provider/appointments/{id}/cancel` | **Majburiy** (`string`, min **3**, max **500**) |

Ikkalasida ham `additionalProperties: false`.
