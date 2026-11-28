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
