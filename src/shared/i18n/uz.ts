export const uz = {
  app: {
    name: "NavbatGo",
    tagline: "Onlayn navbat olish tizimi",
    copyright: "© {year} NavbatGo",
  },
  nav: {
    catalog: "Katalog",
    myAppointments: "Mening navbatlarim",
    cabinet: "Kabinet",
    dashboard: "Bosh sahifa",
    profile: "Biznes profil",
    services: "Xizmatlar",
    workingHours: "Ish vaqti",
    slots: "Slotlar",
    appointments: "Navbatlar",
    settings: "Sozlamalar",
    login: "Kirish",
    register: "Ro'yxatdan o'tish",
    logout: "Chiqish",
    openMenu: "Menyuni ochish",
    closeMenu: "Menyuni yopish",
    mainNavigation: "Asosiy navigatsiya",
    cabinetNavigation: "Kabinet navigatsiyasi",
    clientNavigation: "Mijoz navigatsiyasi",
  },
  common: {
    retry: "Qayta urinish",
    save: "Saqlash",
    cancel: "Bekor qilish",
    delete: "O'chirish",
    edit: "Tahrirlash",
    add: "Qo'shish",
    close: "Yopish",
    back: "Orqaga",
    loading: "Yuklanmoqda...",
    currency: "so'm",
    minute: "daqiqa",
    hour: "soat",
  },
  categories: {
    all: "Barchasi",
    barbershop: "Sartaroshxona",
    repair: "Ta'mirlash",
    tutor: "Repetitor",
    other: "Boshqa",
  },
  statuses: {
    appointment: {
      pending: "Kutilmoqda",
      confirmed: "Tasdiqlangan",
      cancelled: "Bekor qilingan",
      completed: "Yakunlangan",
    },
    slot: {
      available: "Bo'sh",
      booked: "Band",
      blocked: "Yopiq",
    },
  },
  dates: {
    months: [
      "yanvar",
      "fevral",
      "mart",
      "aprel",
      "may",
      "iyun",
      "iyul",
      "avgust",
      "sentabr",
      "oktabr",
      "noyabr",
      "dekabr",
    ] as const,
    weekdays: [
      "Dushanba",
      "Seshanba",
      "Chorshanba",
      "Payshanba",
      "Juma",
      "Shanba",
      "Yakshanba",
    ] as const,
    weekdaysShort: ["Du", "Se", "Cho", "Pa", "Ju", "Sha", "Ya"] as const,
  },
  errors: {
    business: {
      profile_required: "Avval biznes profilingizni yarating.",
      profile_exists: "Biznes profili allaqachon yaratilgan.",
      service_has_appointments: "Bu xizmatga bog'langan navbatlar bor, o'chirib bo'lmaydi.",
      slot_in_past: "O'tgan vaqtga slot yaratish yoki navbat olish mumkin emas.",
      slot_overlap: "Tanlangan vaqt mavjud slot bilan kesishmoqda.",
      slot_booked: "Band qilingan slotni o'zgartirib yoki o'chirib bo'lmaydi.",
      slot_not_found: "Tanlangan vaqt sloti yoki xizmat topilmadi.",
      slot_not_available: "Bu vaqt allaqachon band qilingan. Boshqa vaqt tanlang.",
      slot_service_mismatch: "Tanlangan xizmat bu ustaga tegishli emas.",
      service_inactive: "Bu xizmat hozircha faol emas.",
      service_too_long: "Xizmat davomiyligi tanlangan vaqt slotiga sig'maydi.",
      appointment_started: "Uchrashuv vaqti allaqachon boshlangan, amal bajarib bo'lmaydi.",
      invalid_status_transition: "Navbatning joriy holati uchun bu amal ruxsat etilmagan.",
    },
    http: {
      loginFailed: "Email yoki parol noto'g'ri.",
      sessionExpired: "Sessiya muddati tugadi. Qaytadan kiring.",
      forbidden: "Bu bo'limga kirish huquqingiz yo'q.",
      notFound: "So'ralgan ma'lumot topilmadi.",
      emailConflict: "Bu email allaqachon ro'yxatdan o'tgan.",
      validation: "Ma'lumotlarni tekshirib, qaytadan kiriting.",
      serverOrNetwork: "Server bilan bog'lanib bo'lmadi. Keyinroq urinib ko'ring.",
    },
  },
  notFound: {
    code: "404",
    title: "Sahifa topilmadi",
    description: "Siz qidirayotgan sahifa mavjud emas yoki boshqa manzilga ko'chirilgan.",
    backHome: "Bosh sahifaga qaytish",
  },
  placeholders: {
    comingSoon: "Ushbu bo'lim keyingi bosqichda to'liq ishga tushiriladi.",
    catalog: "Xizmat ko'rsatuvchilar katalogi",
    providerDetail: "Xizmat ko'rsatuvchi sahifasi",
    login: "Tizimga kirish",
    register: "Ro'yxatdan o'tish",
    myAppointments: "Mening navbatlarim",
    appointmentDetail: "Navbat tafsiloti",
    cabinetDashboard: "Kabinet bosh sahifasi",
    cabinetProfile: "Biznes profili",
    cabinetServices: "Xizmatlar boshqaruvi",
    cabinetWorkingHours: "Haftalik ish vaqti",
    cabinetSlots: "Vaqt slotlari",
    cabinetAppointments: "Kelgan navbatlar",
    settings: "Shaxsiy sozlamalar",
  },
} as const;

type LeafPaths<T, Prefix extends string = ""> = {
  [K in keyof T & string]: T[K] extends string
    ? `${Prefix}${K}`
    : T[K] extends readonly string[]
      ? never
      : T[K] extends Record<string, unknown>
        ? LeafPaths<T[K], `${Prefix}${K}.`>
        : never;
}[keyof T & string];

export type TranslationKey = LeafPaths<typeof uz>;

function resolveTranslation(key: TranslationKey): string {
  let current: unknown = uz;

  for (const segment of key.split(".")) {
    if (typeof current !== "object" || current === null || !(segment in current)) {
      return key;
    }
    current = Object.getOwnPropertyDescriptor(current, segment)?.value;
  }

  return typeof current === "string" ? current : key;
}

export function t(key: TranslationKey, params?: Record<string, string | number>): string {
  const template = resolveTranslation(key);

  if (!params) {
    return template;
  }

  return template.replace(/\{(\w+)\}/g, (match, token: string) => {
    const value = params[token];
    return value === undefined ? match : String(value);
  });
}
