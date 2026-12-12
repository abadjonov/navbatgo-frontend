---
name: plan-first
description: >-
  Loyihani o'zgartiruvchi har qanday ishdan oldin strukturali reja yozish va
  foydalanuvchidan aniq tasdiq olish tartibi. Yangi feature, refactor, paket
  o'rnatish, konfiguratsiya o'zgartirish yoki fayl tahrirlash so'ralganda
  ishlatiladi (01-plan-first.md qoidasiga mos).
---

# Avval reja, keyin ish (Plan-First)

Bu skill o'zgartiruvchi ishni boshlashdan **oldin** reja tayyorlash tartibini belgilaydi.

## Qadamlar

1. **Vazifani o'rganish (faqat o'qish)**
   - Tegishli fayllar, `schema.yml` bo'limlari va mavjud komponentlarni o'qi.
   - Hech qanday faylni tahrirlama va holatni o'zgartiruvchi buyruq berma.
   - Talabda noaniqlik bo'lsa, reja yozishdan oldin foydalanuvchidan so'ra.

2. **Ko'lamni baholash**
   - **Kichik ish (1–2 qatorlik tuzatish: typo, matn, rang):** chatda 2–3 bandli qisqa reja yozish yetarli, fayl yaratish shart emas. Tasdiq baribir majburiy.
   - **Oddiy / katta ish:** reja fayli yaratiladi.

3. **Reja faylini yaratish**
   - Shablonni o'qi: [plan-template.md](./resources/plan-template.md).
   - `docs/plans/YYYY-MM-DD-<kebab-mavzu>.md` faylini yarat (o'zbek tilida).
   - Barcha o'zgaradigan fayllarni `[NEW]`, `[MODIFY]`, `[DELETE]` bilan aniq ko'rsat.
   - O'rnatiladigan paketlar, ishga tushiriladigan buyruqlar, xavflar va tekshirish rejasini yoz.
   - Holat: `⏳ Tasdiq kutilmoqda`.

4. **Tasdiq so'rash va kutish**
   - Reja fayliga kliklanadigan havola ber va 2–4 jumlada asosiy nuqtalarni ayt.
   - **To'xta.** Aniq tasdiq ("ha", "boshla", "tasdiqlayman", "ok", "davom et") kelmaguncha hech narsani o'zgartirma.
   - Foydalanuvchi savol bersa yoki tuzatish so'rasa — rejani yangila va yana tasdiq kut.

5. **Tasdiqdan keyin**
   - Reja faylida holatni `🚧 Bajarilmoqda` ga o'zgartir.
   - Faqat tasdiqlangan reja doirasida ishla. Rejadan tashqariga chiqish kerak bo'lsa — to'xta, rejani yangila va qayta tasdiq ol.
   - Ish va `verify-frontend` tekshiruvi tugagach: holatni `✅ Bajarildi` ga o'zgartir va qisqa hisobot ber.
