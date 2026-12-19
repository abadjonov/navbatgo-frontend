# Reja: Dizaynni yaxshilash (brend, tipografiya, katalog, bron, kabinet)

- **Sana:** 2026-12-19
- **Holat:** ✅ Bajarildi

## Maqsad
Funksional jihatdan tayyor ilova vizual jihatdan "shadcn shabloni"ga o'xshaydi: brend rangi yo'q
(primary deyarli qora), shrift ulanmagan, bosh sahifada "nima qilish kerak" tushuntirilmagan,
bron qilish qadamlari ko'rinmaydi. Maqsad — **ko'k (sky/blue) brend**, zamonaviy shrift, aniq
vizual ierarxiya va tushunarli oqim (Xizmat → Sana → Vaqt → Tasdiq). Logika, API, routing
**o'zgarmaydi** — faqat ko'rinish va bir nechta yangi UI matnlari.

## Tahlil: hozirgi muammolar
| # | Muammo | Qayerda | Ta'siri |
|---|---|---|---|
| 1 | Brend rangi yo'q, `--primary` ≈ qora | `src/index.css` | Hamma tugma, aktiv menyu, tanlangan slot qora — "shablon" hissi |
| 2 | Shrift yo'q (tizim shrifti) | `index.css`, `main.tsx` | Tipografiyada xarakter yo'q |
| 3 | Bosh sahifada hero / "qanday ishlaydi" yo'q | `catalog-page.tsx` | Yangi foydalanuvchi oqimni tushunmaydi |
| 4 | Provider kartasi quruq, hammasi bir xil | `provider-card.tsx` | Ko'z ilg'amaydi, kategoriya farqlanmaydi |
| 5 | Bron qadamlari raqamlanmagan | `provider-services-list.tsx`, `provider-slots-picker.tsx` | Tartib noaniq |
| 6 | Empty/Error holatlari 13 faylda qo'lda takrorlangan, kulrang | sahifalar | Bir xil emas, tushuntirmaydi |
| 7 | Kabinet dashboardda progress bar yo'q, layout header monoton | `cabinet-dashboard-page.tsx`, layoutlar | Motivatsiya va orientatsiya past |

## Dizayn yo'nalishi

### 1. Rang palitrasi (light)
| Token | Qiymat | Izoh |
|---|---|---|
| `--primary` | `oklch(0.5 0.134 242.7)` (≈ sky-700) | Oq matn bilan kontrast ≈ 5.9:1 (WCAG AA ✅). sky-500/600 oq matnda AA dan o'tmaydi |
| `--primary-foreground` | `oklch(0.985 0 0)` | |
| `--accent` / `--secondary` | `oklch(0.977 0.013 236.6)` (sky-50) | Hover, tanlangan fon |
| `--accent-foreground` | `oklch(0.391 0.09 240.9)` (sky-900) | |
| `--ring` | `oklch(0.685 0.169 237.3)` (sky-500) | Focus halqasi ko'rinadi |
| `--background` | `oklch(0.985 0.002 247.8)` (juda och kulrang-ko'k) | Kartalar oq bo'lib "ko'tariladi" |
| `--card` | `oklch(1 0 0)` | |
| `--radius` | `0.75rem` | Yumshoqroq burchaklar |
| `--chart-*`, `--sidebar-*` | ko'k palitraga moslanadi | |

Status badge ranglari (amber/emerald/red/slate) **o'zgarmaydi** — 50-ui-ux qoidasiga mos.
`.dark` bloki faqat yangi primary'ga moslanadi (almashtirgich qo'shilmaydi).

### 2. Tipografiya
- Matn: **Inter Variable**, sarlavhalar: **Manrope Variable** (`@fontsource-variable/*`, offline).
- `@theme` ga `--font-sans` va `--font-heading`; `h1,h2,h3` uchun `font-heading` base stil.

### 3. Komponent darajasidagi o'zgarishlar (vizual)
```mermaid
flowchart LR
  A["Tema: rang + shrift + radius"] --> B["Shared: StateMessage, StepHeading, Avatar-initials"]
  B --> C["Mijoz: Hero, ProviderCard, Detail header, Bron qadamlari"]
  B --> D["Kabinet: Dashboard progress, sidebar aktiv holat"]
  C --> E["Layout: header/footer polish"]
  D --> E
```

## O'zgaradigan fayllar

### Asos (tema)
- `[MODIFY]` `src/index.css` — ko'k palitra, `--radius: 0.75rem`, `--font-sans`/`--font-heading`, sarlavha base stili.
- `[MODIFY]` `src/main.tsx` — `@fontsource-variable/inter` va `@fontsource-variable/manrope` importlari.
- `[MODIFY]` `index.html` — `<meta name="theme-color" content="#0369a1">` (mobil brauzer paneli ko'k).
- `[MODIFY]` `public/favicon.svg` — ko'k rangga moslash (agar hozir boshqa rangda bo'lsa).

### Shared
- `[NEW]` `src/shared/components/state-message.tsx` — yagona Empty/Error komponenti:
  ```tsx
  type Props = {
    variant: "empty" | "error" | "info";
    icon: LucideIcon;
    title?: string;
    description: string;
    action?: ReactNode;      // "Qayta urinish" / "Xizmat qo'shish"
    compact?: boolean;       // ichki bo'limlar uchun py-8
  };
  // ikona rangli doira ichida: empty → bg-accent text-primary, error → bg-destructive/10 text-destructive
  ```
- `[NEW]` `src/shared/components/step-heading.tsx` — raqamli qadam sarlavhasi
  (`1` doira + sarlavha + izoh), `done` holatida ✓ belgisi.
- `[NEW]` `src/shared/components/initials-avatar.tsx` — biznes nomidan 1–2 harf, nomdan hisoblangan
  barqaror fon rangi (ko'k/indigo/teal/... palitradan), `aria-hidden`.
- `[NEW]` `src/shared/components/date-block.tsx` — navbat kartasi va tafsiloti uchun kun/oy vizual bloki (`aria-hidden`).
- `[NEW]` `src/shared/components/state-message.test.tsx`, `initials-avatar.test.tsx` — kichik unit testlar.
- `[MODIFY]` `src/shared/i18n/uz.ts` — yangi kalitlar: `catalog.heroBadge`, `catalog.howItWorksTitle`,
  `catalog.howStep1..3Title/Desc`, `catalog.step1Label`, `catalog.step2Label`, `cabinet.progressLabel`,
  `common.errorTitle` va h.k. (mavjud kalitlar o'zgarmaydi — testlar ularga tayanadi).

### Mijoz tomoni (katalog va bron)
- `[NEW]` `src/features/catalog/components/catalog-hero.tsx` — katalog hero bloki va "Qanday ishlaydi" 3 qadami (`catalog-page.tsx` 200 qatordan oshmasligi uchun ajratilgan).
- `[MODIFY]` `src/pages/catalog-page.tsx` — **Hero bo'lim**: ko'k gradient fon (`bg-gradient-to-br from-sky-50 to-white`),
  kichik badge, `h1` (`catalog.title` — test uchun saqlanadi), subtitle, qidiruv hero ichida;
  ostida **"Qanday ishlaydi" 3 qadam** (Tanlang → Vaqtni belgilang → Tasdiqni oling, lucide ikonalar).
  Empty/Error → `StateMessage`.
- `[MODIFY]` `src/features/catalog/components/catalog-filters.tsx` — kategoriya chip'larida ikona
  (Scissors / Wrench / GraduationCap / Store), qidiruv inputi `h-12`, soya.
- `[NEW]` `src/features/catalog/category-meta.ts` — kategoriya → `labelKey` + `icon` + rang; hozir 3 faylda
  takrorlangan `CATEGORY_LABEL_KEYS` shu yerga ko'chadi.
- `[MODIFY]` `src/features/catalog/components/provider-card.tsx` — chapda `InitialsAvatar`, kategoriya badge
  ikonali va rangli, hover'da `-translate-y-0.5 shadow-lg` + border ko'k; butun karta bosiladigan
  (Link ichida, bitta fokus nuqtasi), pastki tugma o'rniga "Navbat olish →" ko'k matn.
- `[MODIFY]` `src/features/catalog/components/provider-profile-header.tsx` — katta avatar, ko'k gradient
  "cover" chiziq, manzil/telefon "pill" ko'rinishida.
- `[MODIFY]` `src/features/catalog/components/provider-services-list.tsx` — `StepHeading` (1-qadam),
  narx ko'k va kattaroq, tanlangan karta `ring-2 ring-primary`.
- `[MODIFY]` `src/features/catalog/components/provider-slots-picker.tsx` — `StepHeading` (2-qadam),
  kunlar lentasida bugun uchun nuqta-indikator, slot chip'lari `rounded-full`, Empty/Error → `StateMessage`.
- `[MODIFY]` `src/pages/provider-detail-page.tsx` — desktop'da 2 ustun (`lg:grid-cols-[1fr_380px]`):
  chapda xizmatlar, o'ngda sticky slot tanlash; mobil'da hozirgidek ketma-ket.
- `[MODIFY]` `src/features/appointments/components/appointment-card.tsx`,
  `src/pages/my-appointments-page.tsx`, `src/pages/appointment-detail-page.tsx` — chapda sana "blok"i
  (kun raqami + oy), status rangiga mos chap chegara (`border-l-4`), `StateMessage`.

### Kabinet
- `[MODIFY]` `src/pages/cabinet-dashboard-page.tsx` — salomlashuv sarlavhasi, **progress bar**
  (`completedCount/total`, `role="progressbar"` + aria qiymatlari), qadamlar `StepHeading` uslubida
  raqamlangan; bajarilgan qadam yashil fon.
- `[MODIFY]` `src/app/layouts/cabinet-layout.tsx` — aktiv menyu `bg-accent text-primary` + chap ko'k chiziq
  (qora fon o'rniga), sidebar pastida user avatar (`InitialsAvatar`).
- `[MODIFY]` `src/pages/cabinet-{appointments,services,slots,working-hours,profile}-page.tsx`,
  `src/features/provider-cabinet/components/require-provider-profile.tsx` — Empty/Error → `StateMessage`
  (mexanik almashtirish, logika o'zgarmaydi).

### Layoutlar
- `[MODIFY]` `src/app/layouts/public-layout.tsx` — logo: ko'k kvadrat ichida oq ikona + "Navbat**Go**"
  (Go ko'k), footer'da 3 ustun (brend + tagline / katalog havolasi / kontakt), aktiv nav `text-primary`.
- `[MODIFY]` `src/app/layouts/client-layout.tsx` — xuddi shu header uslubi.
- `[MODIFY]` `src/features/auth/components/login-form.tsx`, `register-form.tsx` — karta ustida logo +
  qisqa tagline, fon `bg-gradient` (faqat className o'zgarishi).

## Paketlar va buyruqlar
- `npm install @fontsource-variable/inter @fontsource-variable/manrope`
- shadcn komponent qo'shilmaydi (`Progress` o'rniga oddiy div + aria — paketsiz).
- `npm run gen:api` — **yo'q**.

## API / Domen tafsilotlari
- Yo'q. `schema.yml`, `api.ts`, `queries.ts`, router va guardlar o'zgarmaydi.
- Status badge ranglari 50-ui-ux jadvaliga mos qoladi.

## Xavflar va ochiq savollar
- **Testlar** — mavjud testlar class nomlarini tekshirmaydi (grep bilan tasdiqlandi), lekin
  `heading` nomlari va `t(...)` matnlariga tayanadi → mavjud kalitlar saqlanadi. `ProviderCard` butun
  karta Link bo'lsa, "Batafsil" link testlari yangilanishi mumkin — kerak bo'lsa test **faqat selektor**
  darajasida moslanadi.
- **Kontrast** — sky-500/600 oq matn bilan AA dan o'tmaydi, shuning uchun primary = sky-700.
  Agar ustoz yorqinroq ko'k xohlasa, primary'ni sky-600 ga ko'tarib, matnni qalinroq qilish mumkin.
- **Fayl hajmi** — `catalog-page.tsx` (181 qator) hero bilan 200 dan oshsa, hero
  `features/catalog/components/catalog-hero.tsx` ga ajratiladi `[NEW]`.
- Dark mode — bu rejada yo'q (keyingi bosqich).
- Bundle: 2 ta variable shrift ≈ +60–90 KB (woff2, faqat latin subset import qilinadi).

## Bajarish tartibi
1. Tema + shriftlar (ko'rinish darhol hamma joyda o'zgaradi) → tekshiruv.
2. Shared komponentlar + `uz.ts` kalitlari + ularning testlari.
3. Katalog (hero, filtrlar, karta).
4. Provider detail + bron qadamlari.
5. Mijoz navbatlari.
6. Kabinet (dashboard, layout, StateMessage almashtirish).
7. Public/client layout, auth sahifalari.
8. `verify-frontend` + brauzerda skrinshotlar (oldin/keyin).

## Tekshirish rejasi
- [x] `npm run typecheck`
- [x] `npm run lint`
- [x] `npm run test -- --run` (37 fayl, 144 test — barchasi o'tdi)
- [x] `npm run build` (1.07s, xatosiz)
- [x] `git diff --stat schema.yml` — bo'sh (`schema.yml` o'zgarmagan)
- [ ] Brauzerda (`npm run dev`): 375px (mobil) va 1280px (desktop) da katalog, provider detail,
      bron dialogi, mening navbatlarim, kabinet dashboard; klaviatura bilan Tab — focus halqasi ko'k va ko'rinadi.
- [ ] Qo'lda vizual tekshiruv (foydalanuvchi tomonidan).
