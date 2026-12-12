# NavbatGo API — barcha 33 endpoint xaritasi

Manba: `schema.yml` (OpenAPI 3.1.0, v1.0.0).
Serverlar: prod `https://navbatgo.onrender.com`, lokal `http://127.0.0.1:8000`.

## Auth (5)

| # | Method | Yo'l | Auth / Rol | Parametrlar | Request body | Muvaffaqiyatli javob | Asosiy xatolar | Sahifa / Feature |
|---|---|---|---|---|---|---|---|---|
| 1 | `POST` | `/api/v1/auth/register` | Yo'q | — | `UserCreate` (JSON) | `201 UserRead` | `409` (email band), `422` | `/register` (`auth`) |
| 2 | `POST` | `/api/v1/auth/login` | Yo'q | — | `Body_login...` (**form-urlencoded**: `username`, `password`) | `200 TokenResponse` | `401`, `422` | `/login` (`auth`) |
| 3 | `POST` | `/api/v1/auth/refresh` | Yo'q | — | `RefreshRequest` (JSON) | `200 AccessTokenResponse` | `401`, `422` | Axios interceptor (`shared/api`) |
| 4 | `GET` | `/api/v1/auth/me` | Bearer (hamma) | — | — | `200 UserRead` | `401` | `AuthProvider`, `/settings` (`auth`) |
| 5 | `PATCH` | `/api/v1/auth/me` | Bearer (hamma) | — | `UserUpdate` (JSON) | `200 UserRead` | `401`, `422` | `/settings` (`auth`) |

## Provider kabineti (17)

Barcha endpointlar Bearer token va `provider` rolini talab qiladi (`401`, `403`). Profil yaratilmagan bo'lsa (`POST /profile` dan tashqari barchasi) `400 profile_required` qaytaradi.

| # | Method | Yo'l | Auth / Rol | Parametrlar | Request body | Muvaffaqiyatli javob | Asosiy xatolar | Sahifa / Feature |
|---|---|---|---|---|---|---|---|---|
| 6 | `GET` | `/api/v1/provider/profile` | Bearer (`provider`) | — | — | `200 ProviderRead` | `400 profile_required` | `/cabinet`, `/cabinet/profile` (`provider-cabinet`) |
| 7 | `POST` | `/api/v1/provider/profile` | Bearer (`provider`) | — | `ProviderCreate` (JSON) | `201 ProviderRead` | `409 profile_exists`, `422` | `/cabinet` onboarding (`provider-cabinet`) |
| 8 | `PATCH` | `/api/v1/provider/profile` | Bearer (`provider`) | — | `ProviderUpdate` (JSON) | `200 ProviderRead` | `400 profile_required`, `422` | `/cabinet/profile` (`provider-cabinet`) |
| 9 | `GET` | `/api/v1/provider/services` | Bearer (`provider`) | — | — | `200 ServiceRead[]` | `400 profile_required` | `/cabinet/services` (`provider-cabinet`) |
| 10 | `POST` | `/api/v1/provider/services` | Bearer (`provider`) | — | `ServiceCreate` (JSON) | `201 ServiceRead` | `400 profile_required`, `422` | `/cabinet/services` (`provider-cabinet`) |
| 11 | `PATCH` | `/api/v1/provider/services/{service_id}` | Bearer (`provider`) | path: `service_id` | `ServiceUpdate` (JSON) | `200 ServiceRead` | `400`, `404`, `422` | `/cabinet/services` (`provider-cabinet`) |
| 12 | `DELETE` | `/api/v1/provider/services/{service_id}` | Bearer (`provider`) | path: `service_id` | — | `204` (bo'sh) | `400`, `404`, `409 service_has_appointments` | `/cabinet/services` (`provider-cabinet`) |
| 13 | `GET` | `/api/v1/provider/working-hours` | Bearer (`provider`) | — | — | `200 WorkingHoursRead[]` | `400 profile_required` | `/cabinet/working-hours` (`provider-cabinet`) |
| 14 | `PUT` | `/api/v1/provider/working-hours` | Bearer (`provider`) | — | `WorkingHoursUpdate` (JSON, 7 kun) | `200 WorkingHoursRead[]` | `400`, `422` (BR-16) | `/cabinet/working-hours` (`provider-cabinet`) |
| 15 | `GET` | `/api/v1/provider/slots` | Bearer (`provider`) | query: `date_from`, `date_to`, `status` | — | `200 TimeSlotRead[]` | `400`, `422` | `/cabinet/slots` (`provider-cabinet`) |
| 16 | `POST` | `/api/v1/provider/slots` | Bearer (`provider`) | — | `TimeSlotCreate` (JSON, `+05:00`) | `201 TimeSlotRead` | `400 slot_in_past`, `409 slot_overlap`, `422` | `/cabinet/slots` (`provider-cabinet`) |
| 17 | `POST` | `/api/v1/provider/slots/generate` | Bearer (`provider`) | — | `SlotGenerateRequest` (JSON, ≤30 kun) | `201 SlotGenerateResponse` | `400`, `422` | `/cabinet/slots` (`provider-cabinet`) |
| 18 | `PATCH` | `/api/v1/provider/slots/{slot_id}` | Bearer (`provider`) | path: `slot_id` | `TimeSlotUpdate` (`available`\|`blocked`) | `200 TimeSlotRead` | `400`, `404`, `409 slot_booked`, `422` | `/cabinet/slots` (`provider-cabinet`) |
| 19 | `DELETE` | `/api/v1/provider/slots/{slot_id}` | Bearer (`provider`) | path: `slot_id` | — | `204` (bo'sh) | `400`, `404`, `409 slot_booked` | `/cabinet/slots` (`provider-cabinet`) |
| 20 | `GET` | `/api/v1/provider/appointments` | Bearer (`provider`) | query: `status`, `date`, `page`, `size` | — | `200 Page<ProviderAppointmentRead>` | `400`, `422` | `/cabinet/appointments` (`provider-cabinet`) |
| 21 | `POST` | `/api/v1/provider/appointments/{appointment_id}/confirm` | Bearer (`provider`) | path: `appointment_id` | — | `200 ProviderAppointmentRead` | `400 appointment_started`, `404`, `409 invalid_status_transition` | `/cabinet/appointments` (`provider-cabinet`) |
| 22 | `POST` | `/api/v1/provider/appointments/{appointment_id}/cancel` | Bearer (`provider`) | path: `appointment_id` | `ProviderCancelRequest` (`reason` majburiy) | `200 ProviderAppointmentRead` | `400 appointment_started`, `404`, `409 invalid_status_transition`, `422` | `/cabinet/appointments` (`provider-cabinet`) |

## Catalog — ochiq (4)

Auth talab qilinmaydi (mehmonlar, mijozlar va provider'lar ko'rishi mumkin).

| # | Method | Yo'l | Auth / Rol | Parametrlar | Request body | Muvaffaqiyatli javob | Asosiy xatolar | Sahifa / Feature |
|---|---|---|---|---|---|---|---|---|
| 23 | `GET` | `/api/v1/providers` | Yo'q | query: `category`, `search`, `page`, `size` | — | `200 Page<ProviderRead>` | `422` | `/` (`catalog`) |
| 24 | `GET` | `/api/v1/providers/{provider_id}` | Yo'q | path: `provider_id` | — | `200 ProviderRead` | `404`, `422` | `/providers/:providerId` (`catalog`) |
| 25 | `GET` | `/api/v1/providers/{provider_id}/services` | Yo'q | path: `provider_id` | — | `200 ServiceRead[]` (faqat faol) | `404`, `422` | `/providers/:providerId` (`catalog`) |
| 26 | `GET` | `/api/v1/providers/{provider_id}/slots` | Yo'q | path: `provider_id`; query: `date`, `service_id` | — | `200 PublicTimeSlotRead[]` | `400 service_inactive\|slot_service_mismatch`, `404`, `422` | `/providers/:providerId` (`catalog`/`booking`) |

## Appointments — mijoz (4)

Barcha endpointlar Bearer token va `client` rolini talab qiladi (`401`, `403`).

| # | Method | Yo'l | Auth / Rol | Parametrlar | Request body | Muvaffaqiyatli javob | Asosiy xatolar | Sahifa / Feature |
|---|---|---|---|---|---|---|---|---|
| 27 | `POST` | `/api/v1/appointments` | Bearer (`client`) | — | `AppointmentCreate` (JSON) | `201 AppointmentRead` | `400`, `404 slot_not_found`, `409 slot_not_available`, `422` | `/providers/:providerId` (`booking`) |
| 28 | `GET` | `/api/v1/appointments/my` | Bearer (`client`) | query: `status`, `page`, `size` | — | `200 Page<AppointmentRead>` | `401`, `403`, `422` | `/me/appointments` (`appointments`) |
| 29 | `GET` | `/api/v1/appointments/{appointment_id}` | Bearer (`client`) | path: `appointment_id` | — | `200 AppointmentRead` | `401`, `403`, `404`, `422` | `/me/appointments/:appointmentId` (`appointments`) |
| 30 | `POST` | `/api/v1/appointments/{appointment_id}/cancel` | Bearer (`client`) | path: `appointment_id` | `ClientCancelRequest \| null` (ixtiyoriy `reason`) | `200 AppointmentRead` | `400 appointment_started`, `404`, `409 invalid_status_transition`, `422` | `/me/appointments/:appointmentId` (`appointments`) |

## Telegram (2) va Tizim (1)

| # | Method | Yo'l | Auth / Rol | Parametrlar | Request body | Muvaffaqiyatli javob | Asosiy xatolar | Sahifa / Feature |
|---|---|---|---|---|---|---|---|---|
| 31 | `POST` | `/api/v1/telegram/link` | Bearer (hamma) | — | — | `200 TelegramLinkResponse` | `401` | `/settings` (`telegram`) |
| 32 | `POST` | `/api/v1/telegram/confirm` | **FAQAT BOT** (`X-Bot-Secret`) | header: `X-Bot-Secret` | `TelegramConfirmRequest` | `200 TelegramConfirmResponse` | `403`, `404`, `409`, `422` | **Frontend chaqirmaydi!** |
| 33 | `GET` | `/health` | Yo'q | — | — | `200 Record<string, string>` | — | Diagnostika (UI da ishlatilmaydi) |

**Jami operatsiyalar:** 33 (frontend ishlatadiganlari: 31; bot: 1; diagnostika: 1).
