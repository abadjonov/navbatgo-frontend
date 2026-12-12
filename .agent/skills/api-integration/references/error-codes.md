# NavbatGo — biznes xato kodlari va o'zbekcha xabarlar

Manba: `schema.yml` (`ErrorResponse = { detail: string, code: string }`).

## Xabarni tanlash tartibi (`src/shared/api/errors.ts`)
1. `ERROR_MESSAGES[code]` lug'atidan izla (`src/shared/i18n/uz.ts` da saqlanadi).
2. Agar `code` lug'atda yo'q bo'lsa — backend qaytargan `detail` matnini ko'rsat (backend xabarlari ham o'zbek tilida).
3. Agar `detail` ham yo'q bo'lsa — HTTP status bo'yicha standart o'zbekcha xabar ber.

## Biznes xato kodlari (`schema.yml` dan)

| Kod (`code`) | HTTP | Qayerda uchraydi | UI uchun o'zbekcha xabar | Frontend reaksiyasi |
|---|---|---|---|---|
| `profile_required` | 400 | Barcha `/provider/*` (`POST /profile` dan tashqari) | Avval biznes profilingizni yarating. | Provider onboarding ekraniga yo'naltirish |
| `profile_exists` | 409 | `POST /provider/profile` | Biznes profili allaqachon yaratilgan. | `/cabinet/profile` ga yo'naltirish va profilni refetch qilish |
| `service_has_appointments` | 409 | `DELETE /provider/services/{id}` | Bu xizmatga bog'langan navbatlar bor, o'chirib bo'lmaydi. | O'chirish o'rniga xizmatni nofaol (`is_active: false`) qilishni taklif etish |
| `slot_in_past` | 400 | `POST /provider/slots`, `POST /appointments` | O'tgan vaqtga slot yaratish yoki navbat olish mumkin emas. | Formada vaqt maydoniga diqqat berish; booking'da slotlarni refetch qilish |
| `slot_overlap` | 409 | `POST /provider/slots` | Tanlangan vaqt mavjud slot bilan kesishmoqda. | Toast/alert, foydalanuvchi boshqa oraliq tanlaydi |
| `slot_booked` | 409 | `PATCH/DELETE /provider/slots/{id}` | Band qilingan slotni o'zgartirib yoki o'chirib bo'lmaydi. | Toast + provider slotlarini refetch qilish |
| `slot_not_found` | 404 | `POST /appointments` | Tanlangan vaqt sloti yoki xizmat topilmadi. | Toast + slotlar ro'yxatini refetch qilish |
| `slot_not_available` | 409 | `POST /appointments` | Bu vaqt allaqachon band qilingan. Boshqa vaqt tanlang. | Toast/alert + o'sha provider bo'sh slotlarini darhol refetch qilish |
| `slot_service_mismatch` | 400 | `GET /providers/{id}/slots`, `POST /appointments` | Tanlangan xizmat bu ustaga tegishli emas. | Tanlovni tozalash va provider ma'lumotlarini yangilash |
| `service_inactive` | 400 | `GET /providers/{id}/slots`, `POST /appointments` | Bu xizmat hozircha faol emas. | Xizmatlar ro'yxatini refetch qilish |
| `service_too_long` | 400 | `POST /appointments` | Xizmat davomiyligi tanlangan vaqt slotiga sig'maydi. | `service_id` bilan bo'sh slotlarni qayta yuklash |
| `appointment_started` | 400 | `POST .../confirm`, `POST .../cancel` | Uchrashuv vaqti allaqachon boshlangan, amal bajarib bo'lmaydi. | Toast + navbat tafsilotini/ro'yxatini refetch qilish |
| `invalid_status_transition` | 409 | `POST .../confirm`, `POST .../cancel` | Navbatning joriy holati uchun bu amal ruxsat etilmagan. | Toast + navbat ro'yxatini refetch qilish |

## Standart HTTP xatolar (`code` bo'lmaganda)

| HTTP | Holat | UI xabari | Reaksiya |
|---|---|---|---|
| `401` | Login xato (`/auth/login`) | Email yoki parol noto'g'ri. | Formada ko'rsatish (refresh qilinmaydi) |
| `401` | Sessiya tugagan (boshqa yo'llar) | Sessiya muddati tugadi. Qaytadan kiring. | Axios bitta refresh urinib ko'radi; o'xshamasa logout + `/login` |
| `403` | Noto'g'ri rol | Bu bo'limga kirish huquqingiz yo'q. | Foydalanuvchini o'z rol sahifasiga qaytarish |
| `404` | Resurs topilmadi | So'ralgan ma'lumot topilmadi. | Empty/NotFound ko'rinishi |
| `409` | Register'da email band | Bu email allaqachon ro'yxatdan o'tgan. | `email` maydonida xato ko'rsatish |
| `422` | Validatsiya (`HTTPValidationError`) | Ma'lumotlarni tekshirib, qaytadan kiriting. | `detail[]` ni `loc[1..]` bo'yicha `fieldErrors` ga ajratib, maydonlarga bog'lash |
| `5xx` / tarmoq | Server / internet muammosi | Server bilan bog'lanib bo'lmadi. Keyinroq urinib ko'ring. | "Qayta urinish" tugmasi |
