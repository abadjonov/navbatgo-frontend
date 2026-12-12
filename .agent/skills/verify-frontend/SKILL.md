---
name: verify-frontend
description: >-
  Har qanday kod o'zgarishini yakunlashdan oldin majburiy sifat tekshiruvi:
  typecheck, lint, test, production build, schema.yml himoyasi va (mavjud
  bo'lsa) brauzerda tekshirish. "Tayyor" deb hisobot berishdan oldin har doim
  ishlatiladi.
---

# Frontend tekshiruvi (Verification)

> Har bir tasdiqlangan reja bajarilgach, hisobot berishdan **oldin** bajariladi.

## Qadamlar

1. **Kodni statik tekshirish (PowerShell'da `;` bilan)**
   ```powershell
   npm run typecheck; if ($LASTEXITCODE -ne 0) { exit 1 }
   npm run lint; if ($LASTEXITCODE -ne 0) { exit 1 }
   npm run test -- --run; if ($LASTEXITCODE -ne 0) { exit 1 }
   npm run build; if ($LASTEXITCODE -ne 0) { exit 1 }
   ```
   - Har qanday bosqich xato bersa — tuzat va qayta ishga tushir. Xatoni chetlab o'tish (`@ts-ignore`, `eslint-disable`, `any`) taqiqlangan.

2. **Loyiha qoidalari tekshiruvi**
   - `git status` va `git diff --stat` ni ko'r:
     - `schema.yml` o'zgarmagan bo'lishi shart.
     - `.agents/` papkasi o'zgarmagan bo'lishi shart.
     - O'zgargan fayllar tasdiqlangan reja ro'yxatiga mos bo'lishi kerak.
   - Yangi kodda `console.log`, `any`, hardcode qilingan UI matnlari va `/telegram/confirm` chaqiruvi yo'qligini tekshir.

3. **Brauzerda tekshirish (UI o'zgarishi bo'lsa)**
   - Agar Playwright MCP (`navbatgo-dev` plagini) yoqilgan bo'lsa:
     - Dev serverni ishga tushir (`npm run dev`).
     - O'zgargan sahifalarni mobil (375×812) va desktop (1280×800) o'lchamda och.
     - Console error va network 4xx/5xx yo'qligini tekshir.
   - Agar MCP o'chirilgan bo'lsa: foydalanuvchi qo'lda tekshirishi uchun qisqa qadamlar ro'yxatini yoz.

4. **Hisobot**
   - Har bir buyruq natijasini (o'tdi/soni) va o'zgargan fayllar ro'yxatini foydalanuvchiga qisqa ko'rinishda ber.
   - Tegishli reja faylida holatni `✅ Bajarildi` ga o'zgartir.
   - `PLAN.md` dagi bajarilgan bo'lim bandlarini `- [ ]` → `- [x]` qilib belgilab, yuqoridagi umumiy progress jadvalini yangila.
