# Reja: Mavjud barcha ishlarni mantiqiy commitlarga bo'lib yozish va `origin/main` ga push qilish

- **Sana:** 2026-12-12
- **Holat:** ✅ Bajarildi

## Maqsad
Loyihada hozirgacha bajarilgan barcha ishlarni (70 ta untracked fayl; `main` branchda hali birorta commit yo'q) **Conventional Commits** uslubida 4 ta mantiqiy, o'zaro mos commitga ajratib yozish va `origin` (`https://github.com/abadjonov/navbatgo-frontend.git`) repozitoriyasining `main` branchiga push qilish. Hech bir kod, `schema.yml` yoki `.agents/` fayllari tahrirlanmaydi — faqat commitlar yoziladi va push qilinadi.

## O'zgaradigan fayllar
- `[NEW]` `docs/plans/2026-12-12-git-commit-va-push.md` — ushbu ish rejasi.
- *(Mavjud loyiha fayllari tahrirlanmaydi, o'chirilmaydi; barcha 70 ta mavjud fayl quyidagi 4 ta commitga bosqichma-bosqich qo'shiladi.)*

### Rejalashtirilgan commitlar ketma-ketligi

1. **`chore: add OpenAPI schema, gitignore, and agent workspace setup`** (27 ta fayl)
   - `schema.yml`
   - `.gitignore`
   - `.agent/` (21 ta fayl: rules, skills, references, resources, scripts, hooks, `navbatgo-dev` plugin)
   - `.agents/` (3 ta fayl: `rtk` plagini — o'zgartirilmagan holda)
   - `agent_plan.md`
2. **`docs: add frontend development roadmap and planning docs`** (3 ta fayl)
   - `README.md`
   - `docs/plans/2026-12-11-readme-frontend-plan.md`
   - `docs/plans/2026-12-11-plan-md-checklist.md`
3. **`chore(scaffold): initialize Vite React TypeScript app with Tailwind and shadcn/ui`** (33 ta fayl)
   - `.env.example`, `.prettierrc`, `.prettierignore`, `components.json`, `eslint.config.js`, `index.html`, `package.json`, `package-lock.json`, `tsconfig.json`, `tsconfig.app.json`, `tsconfig.node.json`, `vite.config.ts`
   - `src/App.tsx`, `src/index.css`, `src/main.tsx`, `src/vite-env.d.ts`, `src/test/setup.ts`
   - `src/shared/lib/cn.ts`, `src/shared/lib/cn.test.ts`
   - `src/shared/ui/*.tsx` (13 ta shadcn/ui komponent)
   - `docs/plans/2026-12-11-bosqich-1-tuzilma-va-paketlar.md`
4. **`feat(api): generate OpenAPI types and add shared axios client and error handler`** (7 ta fayl)
   - `src/shared/api/generated/schema.d.ts`
   - `src/shared/api/errors.ts`, `src/shared/api/errors.test.ts`
   - `src/shared/api/client.ts`, `src/shared/api/client.test.ts`
   - `docs/plans/2026-12-11-bosqich-1-shared-api.md`
   - `PLAN.md` *(Bosqich 1: `7 / 12` holatida — barcha `[x]` bandlar aynan shu commitgacha bajarilgan kodga mos)*

*(Ixtiyoriy 5-commit, default taklif: yuqoridagi 4 ta commit va push muvaffaqiyatli tugagach, ushbu `docs/plans/2026-12-12-git-commit-va-push.md` fayli `✅ Bajarildi` holatiga o'tkazilib `docs(plans): record git commit and push plan` commitida push qilinadi — shunda `git status` to'liq toza qoladi.)*

## Paketlar va buyruqlar
Yangi paket o'rnatilmaydi.

- **Tekshiruv (commitdan oldin):**
  - `npm.cmd run typecheck`
  - `npm.cmd run lint`
  - `npm.cmd run test -- --run`
  - `npm.cmd run build`
- **Git buyruqlari (ketma-ket):**
  1. `git add` + `git commit -m "..."` (1-commit)
  2. `git add` + `git commit -m "..."` (2-commit)
  3. `git add` + `git commit -m "..."` (3-commit)
  4. `git add` + `git commit -m "..."` (4-commit)
  5. `git log --stat --oneline` va `git status` tekshiruvi
  6. `git push -u origin main` *(tarmoq talab qiladi)*
  7. *(Agar default taklif tasdiqlansa)* `docs/plans/2026-12-12-git-commit-va-push.md` ni `✅ Bajarildi` ga yangilab commit + `git push origin main`

## API / Domen tafsilotlari
- API endpointlari yoki biznes logika o'zgarmaydi.
- `schema.yml` va `.agents/` fayllari o'zgartirilmaydi; `dist/` va `node_modules/` `.gitignore` orqali chiqarib tashlanadi; `.env.local` mavjud emas va commitga tushmaydi.

## Xavflar va ochiq savollar
1. **Remote `origin/main` holati:** `https://github.com/abadjonov/navbatgo-frontend.git` bo'sh bo'lsa `git push -u origin main` darhol o'tadi. Agar remote'da oldindan commitlar (masalan, GitHub yaratgan `README.md` / `LICENSE`) mavjud bo'lsa, `--force` push **qilinmaydi** — jarayon to'xtatiladi va birlashtirish usuli siz bilan kelishiladi.
2. **Tarmoq va GitHub autentifikatsiyasi:** `git push` tarmoqqa chiqish ruxsati va mahalliy GitHub credential/token talab qiladi.
3. **`.agents/` (rtk) va `agent_plan.md`:** Hozir reja bo'yicha 1-commitga kiritiladi (repo to'liq va `git status` toza bo'lishi uchun). Agar ularni commit qilmaslikni xohlasangiz, tasdiqdan oldin ayting.
4. **Ushbu reja fayli (`docs/plans/2026-12-12-git-commit-va-push.md`):** Default taklif — yakunida `✅ Bajarildi` qilib alohida kichik `docs(plans)` commit sifatida ham push qilish (`git status` toza bo'lishi uchun). Agar faqat 4 ta asosiy commitni push qilishni xohlasangiz, ayting.

## Tekshirish rejasi
- [x] `npm.cmd run typecheck` (0 xato)
- [x] `npm.cmd run lint` (0 xato)
- [x] `npm.cmd run test -- --run` (barcha 14 test o'tadi)
- [x] `npm.cmd run build` (0 xato)
- [x] `git log --oneline --stat` — barcha commitlar mantiqiy bo'lingan, `node_modules/`/`dist/`/`.env.local` kirmagan
- [x] `git push -u origin main` muvaffaqiyatli yakunlandi
- [x] `git status` — working tree toza (`schema.yml` va `.agents/` tahrirlanmagan)
