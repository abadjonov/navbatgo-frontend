# Reja: Dizayn o'zgarishlarini commit qilish va `origin/main` ga push qilish

- **Sana:** 2026-12-19
- **Holat:** ✅ Bajarildi

## Maqsad
Yakunlangan va barcha tekshiruvlardan (`typecheck`, `lint`, 144/144 test, `build`) o'tgan dizayn
yangilanishlarini (38 ta fayl) bitta toza **Conventional Commit** sifatida `main` branchga yozish
va `origin/main` (`https://github.com/abadjonov/navbatgo-frontend.git`) ga push qilish.
`?? .env` fayli commitga **kiritilmaydi**.

## O'zgaradigan fayllar
- `[NEW]` `docs/plans/2026-12-19-git-commit-va-push.md` — ushbu commit/push rejasi.
- *(Kod fayllari o'zgartirilmaydi; quyidagi 38 ta fayl faqat `git add` orqali commitga olinadi.)*

### Commitga kiritiladigan fayllar (38 ta)
**Commit xabari:**
`feat(ui): brend dizayni, tipografiya, katalog hero, bron qadamlari va kabinet ko'rinishini yaxshilash`

- **Tema, shrift va konfiguratsiya (6 ta):**
  - `index.html`, `public/favicon.svg`, `package.json`, `package-lock.json`, `src/index.css`, `src/main.tsx`
- **Shared komponentlar va lug'at (7 ta):**
  - `src/shared/i18n/uz.ts`
  - `src/shared/components/state-message.tsx`, `src/shared/components/state-message.test.tsx`
  - `src/shared/components/initials-avatar.tsx`, `src/shared/components/initials-avatar.test.tsx`
  - `src/shared/components/step-heading.tsx`
  - `src/shared/components/date-block.tsx`
- **Katalog, usta sahifasi va mijoz navbatlari (10 ta):**
  - `src/features/catalog/category-meta.ts`
  - `src/features/catalog/components/catalog-hero.tsx`
  - `src/features/catalog/components/catalog-filters.tsx`
  - `src/features/catalog/components/provider-card.tsx`
  - `src/features/catalog/components/provider-profile-header.tsx`
  - `src/features/catalog/components/provider-services-list.tsx`
  - `src/features/catalog/components/provider-slots-picker.tsx`
  - `src/pages/catalog-page.tsx`, `src/pages/provider-detail-page.tsx`
  - `src/features/appointments/components/appointment-card.tsx`, `src/pages/my-appointments-page.tsx`, `src/pages/appointment-detail-page.tsx` *(yuqoridagilar bilan birga 12 ta)*
- **Kabinet (7 ta):**
  - `src/app/layouts/cabinet-layout.tsx`
  - `src/pages/cabinet-dashboard-page.tsx`, `src/pages/cabinet-appointments-page.tsx`, `src/pages/cabinet-services-page.tsx`, `src/pages/cabinet-slots-page.tsx`, `src/pages/cabinet-working-hours-page.tsx`, `src/pages/cabinet-profile-page.tsx`
  - `src/features/provider-cabinet/components/require-provider-profile.tsx`
- **Layoutlar va autentifikatsiya (4 ta):**
  - `src/app/layouts/public-layout.tsx`, `src/app/layouts/client-layout.tsx`
  - `src/features/auth/components/login-form.tsx`, `src/features/auth/components/register-form.tsx`
- **Reja hujjati (1 ta):**
  - `docs/plans/2026-12-19-dizayn-yaxshilash.md`

### Commitga KIRITILMAYDIGAN fayllar
- `.env` *(maxfiy/muhit fayli — stage qilinmaydi)*
- `docs/plans/2026-12-19-git-commit-va-push.md` *(xohlasangiz, commitdan keyin `✅ Bajarildi` qilib bitta commitda yoki alohida `docs(plans)` commitida ham push qilish mumkin — standart holda shu commitga kiritiladi)*

## Paketlar va buyruqlar
Yangi paket o'rnatilmaydi.

1. `git add` — faqat yuqoridagi aniq fayllar (`.env` siz).
2. `git diff --cached --stat` — faqat kerakli fayllar stage bo'lganini va `.env`, `schema.yml`, `.agents/` yo'qligini tekshirish.
3. `git commit -m "feat(ui): brend dizayni, tipografiya, katalog hero, bron qadamlari va kabinet ko'rinishini yaxshilash"`
4. `git push origin main`
5. `git status -sb` va `git log --oneline -n 3` bilan yakuniy tekshiruv.

## API / Domen tafsilotlari
- API, router, `schema.yml` va `.agents/` o'zgarmagan.

## Xavflar va ochiq savollar
1. **`.env` fayli:** `.gitignore` da faqat `.env.local` va `.env.*.local` bor, `.env` yo'q. Shuning uchun `git add .` ishlatilmaydi, faqat aniq fayllar qo'shiladi — `.env` gitga tushmaydi.
2. **Remote holati:** Agar `origin/main` oldinga o'tib ketgan bo'lsa `--force` ishlatilmaydi, jarayon to'xtatiladi va sizga xabar beriladi.
3. **Ushbu reja fayli (`docs/plans/2026-12-19-git-commit-va-push.md`):** Holati `✅ Bajarildi` ga o'tkazilib, shu commitga qo'shilishi rejalashtirilgan (working tree toza qolishi uchun, faqat `.env` untracked qoladi).

## Tekshirish rejasi
- [x] `git diff --cached --stat` (`.env`, `schema.yml`, `.agents/` yo'q)
- [x] `git commit` muvaffaqiyatli yaratildi
- [x] `git push origin main` muvaffaqiyatli yakunlandi
- [x] `git status -sb` va `git log --oneline -n 2` tekshirildi
