"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type Lang = "uz" | "ru" | "en";
export type RoleId = "direktor" | "tarbiyachi" | "otaona" | "bola";

const uz = {
  brandTagline: "Raqamli bog‘cha ekotizimi",
  nav: { home: "Bosh sahifa", features: "Imkoniyatlar", roles: "Kimlar uchun", plans: "Tariflar", about: "Biz haqimizda" },
  login: "Kirish",
  register: "Ro‘yxatdan o‘tish",
  menu: "Menyu",
  close: "Yopish",
  hero: {
    badge: "Maktabgacha ta’lim uchun zamonaviy yechim",
    lead: "Bog‘cha boshqaruvi, ta’lim-tarbiya va ota-ona bilan aloqa — barchasi bitta platformada!",
    points: ["Ish jarayonlarini raqamlashtirish", "Ota-onalar uchun to‘liq ma’lumot", "Bolalar uchun qiziqarli ta’lim olami"],
    start: "Tizimni boshlash",
    video: "Videoni ko‘rish",
  },
  roles: {
    title: "Kimlar uchun",
    items: {
      direktor: { title: "Direktor uchun", text: "Bog‘cha boshqaruvi, nazorat va hisobotlar" },
      tarbiyachi: { title: "Tarbiyachi uchun", text: "Guruh, davomat, mashg‘ulot va rivojlanish" },
      otaona: { title: "Ota-ona uchun", text: "Farzand haqida kundalik ma’lumot va aloqa" },
      bola: { title: "Bola uchun", text: "Qiziqarli o‘yinlar, darslar va ertaklar" },
    },
    open: "Kabinetga o‘tish",
  },
  features: {
    title: "Asosiy imkoniyatlar",
    items: {
      davomat: { title: "Davomat", text: "Bola kelgan va ketgan vaqt bir bosishda belgilanadi." },
      hisobot: { title: "Kunlik hisobot", text: "Tarbiyachi har bir bola haqida kun yakunida hisobot yuboradi." },
      menyu: { title: "Ovqatlanish menyusi", text: "Haftalik menyu va bola bugun nima yegani." },
      rivojlanish: { title: "Rivojlanish monitoringi", text: "Nutq, motorika va bilim ko‘rsatkichlari grafiklarda." },
      media: { title: "Foto va video", text: "Mashg‘ulotlardan lavhalar faqat o‘z ota-onasiga ko‘rinadi." },
      tolov: { title: "To‘lovlar", text: "Oylik to‘lov, qarzdorlik va to‘lov tarixi." },
      xabar: { title: "Xabarlar", text: "Tarbiyachi, direktor va ota-ona o‘rtasida tezkor muloqot." },
      statistika: { title: "Statistika", text: "Bog‘cha bo‘yicha umumiy tahlil va hisobotlar." },
    },
  },
  pillars: {
    eyebrow: "Nega Smart Bog‘cha",
    title: "Faqat davomat dasturi emas",
    items: [
      { title: "Boshqaruv", text: "Direktor bog‘chaning barcha jarayonlarini bitta joydan nazorat qiladi." },
      { title: "Ishonch", text: "Ota-ona farzandining kunini telefonidan bilib boradi." },
      { title: "Rivojlanish", text: "Bola o‘ynash orqali o‘rganadi va rivojlanadi." },
    ],
  },
  kids: {
    eyebrow: "Bolalar uchun interaktiv olam",
    title: "O‘ynab o‘rganamiz, o‘rganib o‘samiz",
    text: "Harflar, raqamlar, ranglar, ertaklar va o‘zbek xalq qo‘shiqlari. Har bir to‘g‘ri javob uchun yulduzcha!",
    tryTitle: "Sinab ko‘ring: qaysi rang yashil?",
    correct: "Barakalla! Yulduzcha sizga!",
    wrong: "Yana urinib ko‘ring",
    stars: "Yulduzchalar",
    colors: { red: "Qizil", green: "Yashil", blue: "Ko‘k", yellow: "Sariq" },
  },
  cta: { title: "Bog‘changizni Smart Bog‘chaga ulang", text: "Biz bilan bog‘laning — platformani bog‘changizda ko‘rsatib beramiz.", button: "Demo so‘rash" },
  footer: "O‘zbekiston bog‘chalari uchun raqamli ekotizim.",
  modal: {
    loginTitle: "Tizimga kirish",
    chooseRole: "Kim sifatida kirasiz?",
    phone: "Telefon raqam",
    password: "Parol",
    submit: "Kirish",
    note: "Kirish tizimi server (backend) qismi tayyor bo‘lgach ishlaydi.",
    videoTitle: "Smart Bog‘cha haqida video",
    videoSoon: "Taqdimot videosi tez orada shu yerda bo‘ladi.",
  },
};

export type Dict = typeof uz;

const ru: Dict = {
  brandTagline: "Цифровая экосистема детского сада",
  nav: { home: "Главная", features: "Возможности", roles: "Для кого", plans: "Тарифы", about: "О нас" },
  login: "Войти",
  register: "Регистрация",
  menu: "Меню",
  close: "Закрыть",
  hero: {
    badge: "Современное решение для дошкольного образования",
    lead: "Управление садом, обучение и воспитание, связь с родителями — всё на одной платформе!",
    points: ["Цифровизация рабочих процессов", "Полная информация для родителей", "Увлекательный мир обучения для детей"],
    start: "Начать работу",
    video: "Смотреть видео",
  },
  roles: {
    title: "Для кого",
    items: {
      direktor: { title: "Для директора", text: "Управление садом, контроль и отчёты" },
      tarbiyachi: { title: "Для воспитателя", text: "Группа, посещаемость, занятия и развитие" },
      otaona: { title: "Для родителей", text: "Ежедневная информация о ребёнке и связь" },
      bola: { title: "Для ребёнка", text: "Интересные игры, уроки и сказки" },
    },
    open: "Перейти в кабинет",
  },
  features: {
    title: "Основные возможности",
    items: {
      davomat: { title: "Посещаемость", text: "Приход и уход ребёнка отмечаются одним нажатием." },
      hisobot: { title: "Ежедневный отчёт", text: "Воспитатель отправляет отчёт о каждом ребёнке в конце дня." },
      menyu: { title: "Меню питания", text: "Недельное меню и что ребёнок ел сегодня." },
      rivojlanish: { title: "Мониторинг развития", text: "Речь, моторика и знания в наглядных графиках." },
      media: { title: "Фото и видео", text: "Фото с занятий видят только родители ребёнка." },
      tolov: { title: "Оплата", text: "Ежемесячная оплата, задолженность и история." },
      xabar: { title: "Сообщения", text: "Быстрая связь воспитателя, директора и родителей." },
      statistika: { title: "Статистика", text: "Общая аналитика и отчёты по саду." },
    },
  },
  pillars: {
    eyebrow: "Почему Smart Bog‘cha",
    title: "Не просто учёт посещаемости",
    items: [
      { title: "Управление", text: "Директор контролирует все процессы сада из одного места." },
      { title: "Доверие", text: "Родители знают, как прошёл день ребёнка, прямо с телефона." },
      { title: "Развитие", text: "Ребёнок учится и развивается через игру." },
    ],
  },
  kids: {
    eyebrow: "Интерактивный мир для детей",
    title: "Играем — учимся, учимся — растём",
    text: "Буквы, цифры, цвета, сказки и узбекские народные песни. За каждый правильный ответ — звёздочка!",
    tryTitle: "Попробуйте: какой цвет зелёный?",
    correct: "Молодец! Звёздочка твоя!",
    wrong: "Попробуй ещё раз",
    stars: "Звёздочки",
    colors: { red: "Красный", green: "Зелёный", blue: "Синий", yellow: "Жёлтый" },
  },
  cta: { title: "Подключите свой сад к Smart Bog‘cha", text: "Свяжитесь с нами — мы покажем платформу в вашем саду.", button: "Запросить демо" },
  footer: "Цифровая экосистема для детских садов Узбекистана.",
  modal: {
    loginTitle: "Вход в систему",
    chooseRole: "Кто вы?",
    phone: "Номер телефона",
    password: "Пароль",
    submit: "Войти",
    note: "Вход заработает, когда будет готова серверная часть (backend).",
    videoTitle: "Видео о Smart Bog‘cha",
    videoSoon: "Презентационное видео скоро появится здесь.",
  },
};

const en: Dict = {
  brandTagline: "Digital kindergarten ecosystem",
  nav: { home: "Home", features: "Features", roles: "Who it’s for", plans: "Pricing", about: "About us" },
  login: "Log in",
  register: "Sign up",
  menu: "Menu",
  close: "Close",
  hero: {
    badge: "A modern solution for preschool education",
    lead: "Kindergarten management, learning and parent communication — all in one platform!",
    points: ["Digitize daily operations", "Complete information for parents", "A fun learning world for children"],
    start: "Get started",
    video: "Watch video",
  },
  roles: {
    title: "Who it’s for",
    items: {
      direktor: { title: "For directors", text: "Management, oversight and reports" },
      tarbiyachi: { title: "For teachers", text: "Groups, attendance, lessons and progress" },
      otaona: { title: "For parents", text: "Daily updates about your child and messaging" },
      bola: { title: "For children", text: "Fun games, lessons and fairy tales" },
    },
    open: "Open dashboard",
  },
  features: {
    title: "Key features",
    items: {
      davomat: { title: "Attendance", text: "Check-in and check-out in one tap." },
      hisobot: { title: "Daily report", text: "Teachers send an end-of-day report for every child." },
      menyu: { title: "Meal menu", text: "The weekly menu and what your child ate today." },
      rivojlanish: { title: "Progress tracking", text: "Speech, motor skills and learning in clear charts." },
      media: { title: "Photos & video", text: "Only a child’s own parents see their photos." },
      tolov: { title: "Payments", text: "Monthly fees, balance due and payment history." },
      xabar: { title: "Messages", text: "Fast chat between teachers, director and parents." },
      statistika: { title: "Analytics", text: "Kindergarten-wide analytics and reports." },
    },
  },
  pillars: {
    eyebrow: "Why Smart Bog‘cha",
    title: "More than an attendance app",
    items: [
      { title: "Management", text: "The director oversees every process from one place." },
      { title: "Trust", text: "Parents follow their child’s day from their phone." },
      { title: "Growth", text: "Children learn and grow through play." },
    ],
  },
  kids: {
    eyebrow: "An interactive world for children",
    title: "We play to learn, we learn to grow",
    text: "Letters, numbers, colors, fairy tales and Uzbek folk songs. A star for every right answer!",
    tryTitle: "Try it: which color is green?",
    correct: "Well done! A star for you!",
    wrong: "Try again",
    stars: "Stars",
    colors: { red: "Red", green: "Green", blue: "Blue", yellow: "Yellow" },
  },
  cta: { title: "Connect your kindergarten to Smart Bog‘cha", text: "Get in touch — we’ll show the platform in your kindergarten.", button: "Request a demo" },
  footer: "A digital ecosystem for Uzbekistan’s kindergartens.",
  modal: {
    loginTitle: "Log in",
    chooseRole: "Who are you?",
    phone: "Phone number",
    password: "Password",
    submit: "Log in",
    note: "Login will work once the server (backend) is ready.",
    videoTitle: "Smart Bog‘cha video",
    videoSoon: "The presentation video will appear here soon.",
  },
};

const dicts: Record<Lang, Dict> = { uz, ru, en };

type Ctx = { lang: Lang; setLang: (l: Lang) => void; t: Dict };
const LangContext = createContext<Ctx | null>(null);

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("uz");

  useEffect(() => {
    try {
      const saved = localStorage.getItem("sb-lang") as Lang | null;
      if (saved && saved in dicts) setLangState(saved);
    } catch {}
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = (l: Lang) => {
    setLangState(l);
    try {
      localStorage.setItem("sb-lang", l);
    } catch {}
  };

  return <LangContext.Provider value={{ lang, setLang, t: dicts[lang] }}>{children}</LangContext.Provider>;
}

export function useLang() {
  const ctx = useContext(LangContext);
  if (!ctx) throw new Error("useLang must be used inside LangProvider");
  return ctx;
}
