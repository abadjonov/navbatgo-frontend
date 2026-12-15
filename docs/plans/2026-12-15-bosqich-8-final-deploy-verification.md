# Reja: Bosqich 8 yakuni — Integratsiya testlari, real brauzer/prod API va deploy tayyorgarligi (`PLAN.md` 176–181-bandlar)

- **Sana:** 2026-12-15
- **Holat:** ✅ Bajarildi

## Maqsad
`PLAN.md` dagi **Bosqich 8** ning so'nggi 4 ta bandini (176–177 va 180–181-bandlar) yakunlash: katalog → band qilish → bekor qilish va provider tasdiqlash/bekor qilish ko'p-sahifali integratsiya testlarini yozish, SPA routing fallback (`public/_redirects` va `vercel.json`) sozlash, `VITE_API_BASE_URL=https://navbatgo.onrender.com` bilan production build va real Render API (cold-start ≤ 30s) hamda real Playwright brauzer tekshiruvini (`375×812` va `1280×800`) o'tkazib loyihani 100% (`82 / 82`) yakunlash.

## O'zgaradigan fayllar
- `[NEW]` `src/app/flows.integration.test.tsx` — to'liq ko'p-sahifali holatli (stateful) integratsiya testlari:
  - **Mijoz oqimi:** `/` katalogda kategoriya va debounced qidiruv → `/providers/:id` da xizmat va slot tanlash → mehmon sifatida `/login?redirect=...` ga yo'naltirish → `client` login → qaytib band qilish dialogini tasdiqlash → `/me/appointments/:id` (`pending`) → `AlertDialog` orqali bekor qilish (`cancelled` tarixi + slotning `available` ga qaytishi).
  - **Provider oqimi:** `provider` sifatida `/cabinet/appointments` → `pending` navbatni tasdiqlash (`confirmed`) → majburiy sabab (3–500 belgi) bilan bekor qilish (`cancelled` + `cancel_reason` + slotlar cache invalidatsiyasi).
- `[MODIFY]` `src/shared/api/client.ts` — `VITE_API_BASE_URL` bo'sh satr bo'lganda ham xavfsiz fallback (`import.meta.env.VITE_API_BASE_URL?.trim() || DEFAULT_API_BASE_URL`) va 30s (`API_TIMEOUT_MS = 30_000`) timeout tekshiruvi.
- `[NEW]` `public/_redirects` — Render Static Site, Netlify va Cloudflare Pages uchun SPA fallback (`/* /index.html 200`, `npm run build` paytida `dist/_redirects` ga avtomatik nusxalanadi).
- `[NEW]` `vercel.json` — Vercel uchun SPA rewrite qoidasi (`/(.*)` → `/index.html`).
- `[MODIFY]` `PLAN.md` — barcha tekshiruvlar (shu jumladan real prod API va Playwright brauzer tekshiruvi) muvaffaqiyatli o'tgach 176–177 va 180–181-bandlarni `- [x]` qilib belgilash, Bosqich 8 ni `7 / 7` (`✅ Bajarildi`), umumiy progressni `82 / 82` (`100%`) ga yangilash.

*(Taqiqlangan fayllar: `schema.yml`, `.agent/`, `.agents/` — tegilmaydi. Vaqtinchalik Playwright tekshiruv skripti loyiha ichiga emas, faqat agent `scratch/` papkasiga yoziladi.)*

## Paketlar va buyruqlar
Yangi npm paket o'rnatilmaydi.
- `npm.cmd run format`
- `npm.cmd run typecheck`
- `npm.cmd run lint`
- `npm.cmd run test -- --run`
- `$env:VITE_API_BASE_URL="https://navbatgo.onrender.com"; npm.cmd run build` (va `dist/_redirects` mavjudligini tekshirish)
- Real prod API (`https://navbatgo.onrender.com/health` va `/api/v1/providers`) + `npm.cmd run preview` ustida tizimdagi Playwright + Chromium orqali mobil (`375×812`) va desktop (`1280×800`) brauzer tekshiruvi (console/network xatolari va gorizontal siljish yo'qligi).

## API / Domen tafsilotlari
- **Real prod API:** `https://navbatgo.onrender.com` — Render bepul tarifida cold-start bo'lishi mumkin; `apiClient` timeout'i `30_000 ms` (`30s`) qilib sozlangan.
- **SPA fallback:** chuqur route'lar (`/providers/3`, `/cabinet/slots`, `/settings`) to'g'ridan-to'g'ri ochilganda yoki refresh qilinganda server `index.html` qaytaradi va React Router boshqaradi.

## Xavflar va ochiq savollar
- `.agent/plugins/navbatgo-dev/plugin.json` da Playwright MCP o'chiq (`disabled: true`) va joriy sessiyada ulanmagan; `.agent/` papkasini o'zgartirmasdan tizimdagi tayyor Playwright + Chromium orqali real brauzerda (`375×812` va `1280×800`) tekshiruv o'tkazamiz. (Agar `navbatgo-dev` plaginini ham yoqishni xohlasangiz, tasdiqlashda ayting.)
- Agar Render prod serverida vaqtinchalik uzilish yoki tarmoq cheklovi bo'lsa, natijani aniq hisobot qilamiz va tekshirilmagan bandni yolg'on belgilamaymiz.

## Tekshirish rejasi
- [x] `npm.cmd run typecheck` (0 xato)
- [x] `npm.cmd run lint` (0 xato, 0 ogohlantirish)
- [x] `npm.cmd run test -- --run` (barcha mavjud + yangi `flows.integration.test.tsx` testlari yashil)
- [x] `VITE_API_BASE_URL=https://navbatgo.onrender.com` bilan `npm.cmd run build` (0 xato, `dist/_redirects` mavjud)
- [x] Real prod API (`https://navbatgo.onrender.com`) javobi va cold-start (≤ 30s) tekshiruvi
- [x] Playwright + Chromium bilan `npm.cmd run preview` da mobil (`375×812`) va desktop (`1280×800`) ko'rinish, console/page error va network 5xx yo'qligini tekshirish *(faqat `/favicon.ico` 404 topildi — alohida kichik qo'shimcha sifatida qo'shish mumkin)*
- [x] `git status` — `schema.yml`, `.agent/`, `.agents/` o'zgarmagan; `src/` da `console.log`, `any`, cross-feature import va `/telegram/confirm` yo'q
