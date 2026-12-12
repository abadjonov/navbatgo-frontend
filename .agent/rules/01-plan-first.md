---
trigger: always_on
description: Har qanday o'zgartiruvchi ishdan oldin reja yozish va foydalanuvchidan aniq tasdiq olish majburiy.
---

# Avval reja, keyin ish (MAJBURIY)

Bu loyihadagi eng muhim qoida. Boshqa har qanday ko'rsatmadan ustun turadi.

## Reja majburiy bo'lgan amallar
Loyihani o'zgartiradigan **har qanday** amal:
- fayl yaratish, tahrirlash, ko'chirish, o'chirish;
- paket o'rnatish/o'chirish (`npm install` va h.k.), konfiguratsiyani o'zgartirish;
- kod generatsiyasi (`npm run gen:api`, `npx shadcn add`);
- git `commit`, `push`, `checkout`, `reset` va boshqa holatni o'zgartiruvchi buyruqlar.

## Rejasiz ruxsat etilgan amallar
Faqat o'qish: fayllarni o'qish, qidirish, savollarga javob berish, tahlil,
`git status`, `git diff`, `git log`, `npm run typecheck|lint|test` (natijani ko'rish uchun).

## Tartib
1. **O'rganish** — vazifa va tegishli fayllarni o'qi. Noaniqlik bo'lsa, avval savol ber.
2. **Reja yoz** — `plan-first` skilli va `resources/plan-template.md` shabloni asosida,
   o'zbek tilida, `docs/plans/YYYY-MM-DD-<mavzu>.md` fayliga.
   (Rejani yozish — yagona istisno: reja faylining o'zi tasdiqsiz yoziladi.)
3. **Tasdiq kut** — rejani foydalanuvchiga ko'rsat va **aniq tasdiq** kut:
   "ha", "boshla", "tasdiqlayman", "ok", "davom et".
   Jimlik, savol, izoh yoki "ko'raylik" — tasdiq **EMAS**.
4. **Bajar** — faqat tasdiqlangan reja doirasida. Rejadan tashqari "qo'shimcha yaxshilash" qilma.
5. **O'zgarish bo'lsa to'xta** — yangi fayl, yangi paket yoki boshqa yondashuv kerak bo'lib
   qolsa: to'xta, rejani yangila, qayta tasdiq ol.
6. **Tekshir** — `verify-frontend` skilli bo'yicha.
7. **Hisobot** — nima qilindi, nima tekshirildi, natija; reja faylida holatni
   `✅ Bajarildi` ga o'zgartir va `PLAN.md` dagi bajarilgan `- [ ]` bandlarni
   `- [x]` qilib (progress jadvali bilan birga) yangila.

## Kichik ishlar
1–2 qatorlik tuzatish (typo, rang, matn) uchun 2–3 bandli qisqa reja yetarli
(fayl shart emas, chatda yozish mumkin), lekin **tasdiq baribir majburiy**.
