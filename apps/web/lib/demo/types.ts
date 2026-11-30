/*
 * Ma'lumotlar modeli. Keyinchalik Prisma sxemasi (apps/api) aynan shu
 * tuzilishga mos yoziladi, shuning uchun nomlarni o'zgartirmaslikka harakat qiling.
 */

export type ID = string;

export type Group = {
  id: ID;
  name: string;
  ageRange: string; // "3–4 yosh"
  room: string;
  teacherId: ID | null;
  capacity: number;
  color: string;
};

export type Gender = "o'g'il" | "qiz";

export type Child = {
  id: ID;
  firstName: string;
  lastName: string;
  birthDate: string; // YYYY-MM-DD
  gender: Gender;
  groupId: ID;
  parentName: string;
  parentPhone: string;
  enrolledAt: string; // YYYY-MM-DD
  monthlyFee: number; // so'm
  /** Allergen kalitlari (lib/demo/allergens.ts) */
  allergies?: string[];
  allergyNote?: string;
};

export type StaffPosition = "tarbiyachi" | "yordamchi tarbiyachi" | "oshpaz" | "hamshira" | "metodist";

export type Staff = {
  id: ID;
  fullName: string;
  position: StaffPosition;
  phone: string;
  groupId: ID | null;
  hiredAt: string;
};

export type AttendanceStatus = "keldi" | "kelmadi" | "kasal" | "sababli";

export type Attendance = {
  childId: ID;
  date: string; // YYYY-MM-DD
  status: AttendanceStatus;
  checkIn?: string; // HH:MM
  checkOut?: string;
};

export type Payment = {
  id: ID;
  childId: ID;
  month: string; // YYYY-MM
  amount: number;
  paidAt: string | null;
  method: "naqd" | "karta" | "click" | "payme" | null;
};

export type Audience = "hammaga" | ID; // ID = guruh

export type Announcement = {
  id: ID;
  title: string;
  text: string;
  audience: Audience;
  createdAt: string; // ISO
};

export type Meal = { nonushta: string; tushlik: string; poldnik: string };
export type WeekDay = "Dushanba" | "Seshanba" | "Chorshanba" | "Payshanba" | "Juma";
export type WeekMenu = Record<WeekDay, Meal>;
export type ScheduleItem = { id: ID; time: string; activity: string };

/* ---------- Tarbiyachi va ota-ona uchun ---------- */

export type MealAmount = "hammasi" | "yarmi" | "oz" | "yemadi";
export type Mood = "a'lo" | "yaxshi" | "o'rtacha" | "xafa";
export type LessonRating = 1 | 2 | 3; // 1 — qiyinchilik, 2 — yaxshi, 3 — a'lo

export type DailyReport = {
  childId: ID;
  date: string; // YYYY-MM-DD
  meals: { nonushta: MealAmount; tushlik: MealAmount; poldnik: MealAmount };
  waterCups: number;
  sleepMinutes: number;
  mood: Mood;
  lessons: { name: string; rating: LessonRating }[];
  note: string;
  updatedAt: string; // ISO
};

export type MediaPost = {
  id: ID;
  groupId: ID;
  childIds: ID[]; // bo‘sh — butun guruh
  caption: string;
  images: string[]; // URL yoki kichraytirilgan data-URL
  createdAt: string; // ISO
};

export type Sender = "tarbiyachi" | "ota-ona" | "direktor";

export type Message = {
  id: ID;
  childId: ID; // suhbat shu bolaning ota-onasi bilan
  from: Sender;
  text: string;
  at: string; // ISO
  read: boolean;
};

export type SkillKey = "nutq" | "motorika" | "ijtimoiy" | "bilish" | "ijodkorlik";

export type Assessment = {
  childId: ID;
  month: string; // YYYY-MM
  scores: Record<SkillKey, number>; // 1–5
  note: string;
};

/** Ota-onaning tarbiyachiga bahosi */
export type Review = {
  id: ID;
  teacherId: ID; // xodim (Staff) IDsi
  childId: ID;
  rating: number; // 1–5
  comment: string;
  createdAt: string;
  updatedAt: string;
  /** Faqat direktorga ko‘rinadi */
  parentName?: string;
  childName?: string;
  /** Joriy ota-onaning o‘z bahosi */
  mine?: boolean;
};
