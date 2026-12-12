# NavbatGo — `.agent/` ni to'liq tayyorlash rejasi

## Maqsad

Frontend kod yozishdan **oldin** agentni loyihaga to'liq moslashtirish. Bu bosqichda **faqat yangi, alohida `.agent/` papkasi ichida** matn/konfiguratsiya fayllari yaratiladi. Mavjud `.agents/` papkasi (rtk plagini) **umuman o'zgartirilmaydi** — konflikt bo'lmasligi uchun. Natijada keyingi har bir sessiyada agent:

- loyiha nima ekanini, stackni va `schema.yml` (backend API) shartnomasini biladi;
- har bir ishdan oldin **reja yozib, tasdiq kutadi**;
- takrorlanuvchi ishlar uchun tayyor runbook (skill) larga ega bo'ladi.

## Qamrov (Scope)

| Kiradi ✅ | Kirmaydi ❌ |
|---|---|
| `.agent/rules/*.md` | `src/`, `package.json`, `vite.config`, `node_modules` |
| `.agent/skills/*/SKILL.md` + `references/`, `resources/` | `npm install`, `npm create vite`, har qanday frontend kod |
| `.agent/hooks.json` (o'chirilgan holatda) | `schema.yml` ni o'zgartirish yoki ko'chirish |
| `.agent/plugins/navbatgo-dev/` (o'chirilgan holatda) | `.agents/` papkasiga **har qanday** o'zgartirish (rtk uchun) |

> [!NOTE]
> Rule va skill matnlarida kelajakdagi kod qoidalari (stack, papka tuzilmasi, API konvensiyalari) **tavsif sifatida** yoziladi — bu agentga "qanday yozish kerak"ni o'rgatadi, lekin hozir hech qanday kod yaratilmaydi.

### Agentga o'rgatiladigan qarorlar

| Mavzu | Qaror |
|---|---|
| Framework | React + Vite + TypeScript (SPA) |
| UI | Tailwind CSS + shadcn/ui |
| API | TanStack Query + axios + `openapi-typescript` (tiplar `schema.yml` dan) |
| Til | O'zbek (lotin), i18n ga tayyor |
| Ish tartibi | **Avval reja → aniq tasdiq → ish → tekshiruv → hisobot** |

---

## User Review Required

> [!WARNING]
> **`.agent/` + `.agents/` birga ishlashi tekshirilishi kerak.** Hujjatlarda customization papkasi sifatida `.agents/` **yoki** `.agent/`, `_agents/`, `_agent/` deb yozilgan, lekin ikkalasi bir vaqtda bo'lsa, ikkalasi ham yuklanishi aniq ko'rsatilmagan. Shuning uchun bajarish tartibida **birinchi qadam — sinov**: `.agent/rules/` ga kichik test qoida qo'yib, yangi sessiyada agent uni ko'rishini tekshiraman. Natija:
> - **Ishlasa** → reja bo'yicha davom etamiz.
> - **Ishlamasa** → to'xtab, sizga zaxira variantlarni taklif qilaman (masalan, loyiha ildizidagi `AGENTS.md` dan `.agent/` fayllariga havola qilish). `.agents/` ga baribir tegmayman.

> [!NOTE]
> Siz yuborgan tuzilmada `01-plan-first.md` qoidasi va `plan-first` skilli yo'q edi (u eski versiyadan olingan bo'lsa kerak). Siz oldin "avval reja, keyin tasdiq" qoidasini so'raganingiz uchun ularni **qoldirdim**. Kerak bo'lmasa, ayting.

> [!IMPORTANT]
> **"Avval reja, keyin ish"** (`01-plan-first.md`) — `always_on` qoida. Agent loyihani o'zgartiradigan har qanday ishdan oldin reja yozadi va aniq tasdiq ("ha", "boshla", "tasdiqlayman") kutadi.

> [!NOTE]
> Hook va MCP plugin fayllari yaratiladi, lekin **`enabled: false`** holatda — frontend loyihasi hali yo'q, ular keyin yoqiladi.

## Open Questions

Javob bermasangiz, **taklif qilingan (default)** variant qo'llanadi:

1. **Rejalar qayerda saqlanadi?** Default: `docs/plans/YYYY-MM-DD-<mavzu>.md` (papka keyinchalik, birinchi rejada yaratiladi; shablon `.agent` ichida turadi).
2. **Kichik ishlar** (1–2 qator): Default — qisqa 2–3 bandli reja, tasdiq baribir majburiy.
3. **Backend xato kodlari ro'yxati** bormi? Default: hozircha faqat `slot_not_available`; noma'lum kodlarda backend `detail` matni ko'rsatiladi. Ro'yxat bo'lsa, `error-codes.md` ga qo'shaman.
4. **Token saqlash** — Default: `access_token` xotirada, `refresh_token` localStorage da.

---

## Yakuniy tuzilma

```text
.agent/
├── rules/
│   ├── 00-project-overview.md        [always_on]
│   ├── 01-plan-first.md              [always_on]   ← avval reja, keyin tasdiq
│   ├── 10-code-style.md              [always_on]
│   ├── 20-architecture.md            [always_on]
│   ├── 30-api-contract.md            [model_decision]
│   ├── 40-domain-business-rules.md   [model_decision]
│   └── 50-ui-ux.md                   [model_decision]
├── skills/
│   ├── plan-first/
│   │   ├── SKILL.md
│   │   └── resources/plan-template.md
│   ├── scaffold-project/SKILL.md
│   ├── api-integration/
│   │   ├── SKILL.md
│   │   └── references/
│   │       ├── endpoints-map.md
│   │       └── error-codes.md
│   ├── feature-page/SKILL.md
│   ├── form-with-validation/
│   │   ├── SKILL.md
│   │   └── references/zod-from-schema.md
│   └── verify-frontend/SKILL.md
├── scripts/
│   └── lint-changed.ps1              (hook uchun, hozir ishlatilmaydi)
├── hooks.json                        [enabled: false]
└── plugins/
    ├── rtk/                          (mavjud, o'zgarmaydi)
    └── navbatgo-dev/                 [keyin yoqiladi]
        ├── plugin.json
        └── mcp_config.json           (Playwright MCP)
```

```mermaid
flowchart LR
    R1["Rules always_on"] --> A["Har sessiyada: loyiha, reja qoidasi, uslub, arxitektura"]
    R2["Rules model_decision"] --> B["Faqat API / domen / UI ishida yuklanadi"]
    SK["Skills"] --> C["Runbook: reja, scaffold, endpoint, sahifa, forma, tekshiruv"]
    HM["Hooks / MCP"] --> D["Keyin yoqiladi: avto-lint, brauzerda tekshirish"]
```

---

## Proposed Changes

### 1. Rules — `.agent/rules/`

Har bir faylda frontmatter (`trigger`, `description`). Always_on fayllar jami ≈ 4 000 tokendan oshmaydi (budjet 20 000).

#### [NEW] 00-project-overview.md — `always_on`
- NavbatGo: sartaroshxona, ustaxona, repetitorlar uchun online navbat. Auditoriya: mehmon, mijoz (`client`), xizmat ko'rsatuvchi (`provider`).
- `schema.yml` — **yagona haqiqat manbai**; serverlar: prod `https://navbatgo.onrender.com`, lokal `http://127.0.0.1:8000`, prefiks `/api/v1`.
- Stack jadvali, kelajakdagi buyruqlar (`dev`, `build`, `lint`, `typecheck`, `test`, `gen:api`), `.env` da `VITE_API_BASE_URL`.
- UI matnlari o'zbek lotin, `src/shared/i18n/uz.ts` orqali.
- Hozirgi holat: "frontend hali scaffold qilinmagan — `scaffold-project` skilli bilan boshlanadi".

#### [NEW] 01-plan-first.md — `always_on` (eng muhim)

```markdown
---
trigger: always_on
description: Har qanday o'zgartiruvchi ishdan oldin reja yozish va aniq tasdiq kutish majburiy.
---
# Avval reja, keyin ish

## Reja majburiy bo'lgan amallar
Fayl yaratish/tahrirlash/o'chirish, paket o'rnatish, konfiguratsiya o'zgartirish,
git commit/push — loyihani o'zgartiradigan HAR QANDAY amal.

## Rejasiz ruxsat etilgan amallar
Fayllarni o'qish, qidirish, savollarga javob berish, `git status`/`git diff`.

## Tartib
1. Vazifani o'rganish (faqat o'qish). Noaniqlik bo'lsa — savol berish.
2. `plan-first` skilli va shablon asosida reja yozish
   (`docs/plans/YYYY-MM-DD-<mavzu>.md`), o'zbek tilida.
3. Rejani ko'rsatib, ANIQ tasdiq kutish ("ha", "boshla", "tasdiqlayman", "ok").
   Jimlik, savol yoki izoh — tasdiq EMAS.
4. Faqat tasdiqlangan reja doirasida ishlash.
5. Reja o'zgarishi kerak bo'lsa (yangi fayl/paket/yondashuv) — TO'XTASH,
   rejani yangilash, qayta tasdiq olish.
6. Tugagach: nima qilindi + tekshiruv natijalari bo'yicha qisqa hisobot.

## Kichik ishlar
1–2 qatorlik tuzatishlar uchun 2–3 bandli qisqa reja yetarli, tasdiq baribir majburiy.
```

#### [NEW] 10-code-style.md — `always_on`
TypeScript `strict`, `any` taqiqlangan; `@/` alias; `kebab-case` fayllar, `PascalCase` komponentlar, `useXxx` hooklar; server ma'lumoti faqat TanStack Query da; API tiplari faqat generated `schema.d.ts` dan; identifikatorlar ingliz tilida.

#### [NEW] 20-architecture.md — `always_on`
Feature-based tuzilma tavsifi (`app/`, `pages/`, `features/<auth|catalog|booking|provider-cabinet|appointments|telegram>/`, `shared/{api,ui,lib,i18n}`), route xaritasi (`/`, `/providers/:id`, `/login`, `/register`, `/me/appointments`, `/cabinet/*`, `/settings`) va `RequireAuth` / `RequireRole` guardlari.

#### [NEW] 30-api-contract.md — `model_decision`
`description: API chaqiruvlari, axios, token, xatolar yoki pagination bilan ishlaganda.`
- Login — `application/x-www-form-urlencoded` (`username`=email); refresh — JSON; 401 da bitta navbatli refresh, muvaffaqiyatsiz bo'lsa logout.
- Xatolar: `{detail, code}` va 422 `detail[]` (`loc`, `msg`) → yagona `ApiError`.
- `Page<T> = {items,total,page,size,pages}`; query key konvensiyasi; generated faylni qo'lda tahrirlash taqiqlangan.
- `POST /telegram/confirm` — faqat bot (`X-Bot-Secret`), frontend chaqirmaydi.

#### [NEW] 40-domain-business-rules.md — `model_decision`
`description: Navbat, slot, ish vaqti, provider kabineti yoki status logikasi bilan ishlaganda.`

```mermaid
stateDiagram-v2
    [*] --> pending: mijoz band qiladi
    pending --> confirmed: provider tasdiqlaydi
    pending --> cancelled: mijoz yoki provider
    confirmed --> cancelled: mijoz yoki provider
    confirmed --> completed
```
- Slot: `available` / `booked` / `blocked`; provider faqat `available ↔ blocked`.
- Ish vaqti: har doim 7 kun, `weekday` 0 = Dushanba, dam olish kunida vaqtlar `null`.
- Provider onboarding: profil → xizmatlar → ish vaqti → slot generatsiya (`slot_minutes` 15–240).
- Validatsiya: telefon `^\+998\d{9}$`, parol 8–128, ism 2–150, izoh/sabab ≤ 500.
- Vaqt `+05:00` (Asia/Tashkent), narx `80 000 so'm` formatida.

#### [NEW] 50-ui-ux.md — `model_decision`
`description: UI komponent, sahifa yoki stil yozganda.`
shadcn/ui, mobile-first, har sahifada loading/empty/error holatlari, status badge ranglari va o'zbekcha nomlari, `+998` telefon maskasi, accessibility, toast (sonner).

---

### 2. Skills — `.agent/skills/`

Har bir `SKILL.md`: frontmatter (`name`, `description` — "qachon ishlatish"), qisqa qadamlar, tekshirish bosqichi va eslatma: *"Faqat tasdiqlangan reja doirasida ishlatiladi."*

#### [NEW] plan-first/SKILL.md + resources/plan-template.md
Reja qanday yoziladi: shablonni to'ldirish → foydalanuvchiga ko'rsatish → tasdiq kutish. Shablon bo'limlari:

```markdown
# Reja: <mavzu>
## Maqsad
## O'zgaradigan fayllar   ([NEW] / [MODIFY] / [DELETE])
## Buyruqlar va paketlar
## Xavflar va ochiq savollar
## Tekshirish rejasi
## Holat: ⏳ Tasdiq kutilmoqda
```

#### [NEW] scaffold-project/SKILL.md
Kelajakdagi frontendni yaratish runbooki (Vite, Tailwind, shadcn, paketlar ro'yxati, alias, `gen:api` scripti, `.env.example`). **Hozir ishga tushirilmaydi** — faqat keyingi bosqich uchun yoziladi.

#### [NEW] api-integration/SKILL.md + references
Endpointni ulash tartibi: `gen:api` → endpoints-map dan topish → `api.ts` → `queries.ts` → invalidatsiya → xato ko'rsatish → typecheck.
- `references/endpoints-map.md` — `schema.yml` dagi **barcha 33 operatsiya (`/health` bilan)**: method, path, tag, auth, rol, request/response sxemasi, mo'ljallangan sahifa.
- `references/error-codes.md` — `code` → o'zbekcha xabar (hozircha `slot_not_available` + fallback qoidasi).

#### [NEW] feature-page/SKILL.md
Sahifa qo'shish: route + guard → sahifa → query hook → skeleton/empty/error → navigatsiya → tekshirish.

#### [NEW] form-with-validation/SKILL.md + references/zod-from-schema.md
react-hook-form + zod; 422 xatolarni maydonlarga bog'lash. Reference — schema cheklovlaridan olingan sxemalar tavsifi (UserCreate, UserUpdate, ProviderCreate/Update, ServiceCreate/Update, WorkingHoursUpdate, SlotGenerateRequest, TimeSlotCreate, AppointmentCreate, Cancel requests).

#### [NEW] verify-frontend/SKILL.md
"Tayyor" deyishdan oldin: typecheck → lint → test → build → (MCP yoqilgan bo'lsa) brauzerda tekshirish.

---

### 3. Hooks va MCP — yaratiladi, lekin o'chirilgan

#### [NEW] hooks.json
```json
{
  "frontend-lint": {
    "enabled": false,
    "PostToolUse": [
      {
        "matcher": "edit_file|write_file",
        "hooks": [
          { "type": "command", "command": "powershell -NoProfile -File .agent/scripts/lint-changed.ps1", "timeout": 20 }
        ]
      }
    ]
  }
}
```

#### [NEW] scripts/lint-changed.ps1
Stdin dagi JSON dan o'zgargan fayl yo'lini oladi; `package.json` yo'q bo'lsa yoki fayl `.ts/.tsx` bo'lmasa — jim chiqadi (fail-open).

#### [NEW] plugins/navbatgo-dev/plugin.json + mcp_config.json
Playwright MCP (`npx @playwright/mcp@latest`). Frontend tayyor bo'lgach yoqiladi.

---

## Bajarish tartibi

```mermaid
flowchart TD
    S0["0. Sinov: .agent/rules/ ga test qoida, yangi sessiyada tekshirish"] -->|ishlasa| S1["1. Rules: 00, 01-plan-first, 10, 20"]
    S0 -->|ishlamasa| X["To'xtash, zaxira variantni kelishish"]
    S1 --> S2["2. Rules: 30, 40, 50"]
    S2 --> S3["3. Skill: plan-first + shablon"]
    S3 --> S4["4. Skills: scaffold, api-integration, feature-page, form, verify"]
    S4 --> S5["5. References: endpoints-map, error-codes, zod-from-schema"]
    S5 --> S6["6. hooks.json, script, navbatgo-dev plugin (o'chirilgan)"]
    S6 --> S7["7. Tekshiruv + walkthrough"]
```

## Verification Plan

### Avtomatik (faqat `.agent` fayllari bo'yicha)
- Fayllar ro'yxati va hajmi (har biri < 24 KB): `Get-ChildItem .agent -Recurse -File | Select FullName, Length`
- Har bir rule/skill da frontmatter (`---`, `name`/`description` yoki `trigger`) borligini tekshiruvchi PowerShell skript.
- `endpoints-map.md` dagi qatorlar soni = `schema.yml` dagi operatsiyalar soni (33).
- `hooks.json`, `plugin.json`, `mcp_config.json` — `ConvertFrom-Json` bilan parse.
- `git status` — o'zgarishlar faqat `.agent/` ichida, `.agents/` umuman o'zgarmaganini tasdiqlash.
- **Yuklanish sinovi**: yangi agent sessiyasi ochilib (conversations API orqali), undan ko'ringan rule va skilllar ro'yxati so'raladi — `.agent/` dagi qoidalar ham, rtk qoidasi ham ko'rinishi kerak. Test qoida keyin o'chiriladi.

### Qo'lda
- Yangi agent sessiyasi ochib "qaysi skilllar bor?" — 6 ta yangi skill ko'rinishi kerak.
- **Plan-first sinovi**: "README fayl yarat" deb yozish → agent fayl yaratmasdan avval reja ko'rsatib, tasdiq so'rashi kerak.
