---
name: form-with-validation
description: >-
  react-hook-form + zod yordamida schema.yml cheklovlariga to'liq mos forma
  yaratish va backend 422 validatsiya xatolarini maydonlarga bog'lash tartibi.
  Login, register, profil, xizmat, ish vaqti, slot, band qilish yoki bekor
  qilish formalarini yozganda ishlatiladi.
---

# Validatsiyali forma yaratish

> Faqat tasdiqlangan reja doirasida ishlatiladi (`01-plan-first.md`).
> Qo'shimcha qoidalar: `.agent/rules/30-api-contract.md`, `.agent/rules/50-ui-ux.md`.

## Malumotnoma
- `schema.yml` dan olingan barcha forma cheklovlari va zod sxemalari:
  [zod-from-schema.md](./references/zod-from-schema.md)

## Qadamlar

1. **Zod sxema (`src/features/<feature>/schemas.ts`)**
   - [zod-from-schema.md](./references/zod-from-schema.md) dan mos sxemani ol yoki `schema.yml` cheklovlariga (min/max, regex, required, enum) aynan mos qilib yoz.
   - Barcha validatsiya xabarlari `src/shared/i18n/uz.ts` orqali o'zbek tilida bo'lsin.
   - `additionalProperties: false` bo'lgan backend sxemalariga ortiqcha maydon yubormaslik uchun submit paytida faqat kerakli maydonlarni shakllantir (bo'sh ixtiyoriy matn → `null` yoki `undefined`).

2. **Forma (`react-hook-form` + `zodResolver`)**
   - `useForm<FormValues>({ resolver: zodResolver(schema), defaultValues })`.
   - Har maydonda `Label`, input, `aria-invalid`, xato matni (`FormMessage`).
   - Maxsus maydonlar:
     - **Telefon**: `+998` prefiksli maska, faqat 9 ta raqam, qiymat `^\+998\d{9}$`.
     - **Parol**: ko'rsatish/yashirish tugmasi (`aria-label` bilan).
     - **Narx**: faqat musbat/0 butun son (`integer >= 0`), so'mda.
     - **Vaqt (`HH:mm`)**: `is_day_off: true` bo'lganda vaqt maydonlari o'chiriladi (`disabled`) va `null` yuboriladi.

3. **Submit va backend xatolari**
   - `isPending` da submit tugmasini `disabled` qil + loading indikatori.
   - `onError` da `ApiError` ni tekshir:
     - `error.fieldErrors` (422) bo'lsa → har bir `[field, msg]` uchun `form.setError(field, { message: msg })` chaqir.
     - Biznes xato (`error.code`) bo'lsa → forma tepasida alert yoki `sonner` toast ko'rsat.
   - `onSuccess` da toast + kerakli navigate / modal yopish / `form.reset()`.

## Tekshirish
- Bo'sh va noto'g'ri qiymatlar bilan validatsiya xabarlari o'zbekcha chiqishini tekshir.
- Sxema uchun unit test (valid va invalid holatlar, ayniqsa telefon regex va 7 kunlik ish vaqti).
- `npm run typecheck`, `npm run lint`, `npm run test -- --run`.
