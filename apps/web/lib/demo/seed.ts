/*
 * NAMUNA MA'LUMOTLAR. Haqiqiy bog‘chaga oid emas — dizayn va sinov uchun
 * tasodifiy (lekin har safar bir xil) yaratiladi. Backend ulanganda bu fayl
 * o‘rniga API ishlatiladi.
 */
import type { Announcement, Assessment, Attendance, Child, DailyReport, Group, MealAmount, MediaPost, Message, Mood, Payment, Review, ScheduleItem, SkillKey, Staff, WeekMenu } from "./types";
import { isoDate, lastWorkdays, prevMonthKeys, monthKey } from "./format";
import { LESSONS, SKILLS } from "./labels";

function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

const BOYS = ["Muhammadali", "Abdulloh", "Sardor", "Jasur", "Bobur", "Islom", "Ibrohim", "Asadbek", "Temur", "Diyorbek", "Umar", "Shohjahon", "Behruz", "Javohir", "Ozodbek", "Samandar", "Zafar", "Mirjalol"];
const GIRLS = ["Mohinur", "Sevinch", "Madina", "Zahro", "Oisha", "Shahzoda", "Muslima", "Dildora", "Nilufar", "Farangiz", "Robiya", "Gulnoza", "Malika", "Sabina", "Hadicha", "Asal", "Ruxshona", "Laylo"];
const SURNAMES = ["Karimov", "Rahimov", "Tursunov", "Aliyev", "Yusupov", "Ergashev", "Qodirov", "Nazarov", "Sobirov", "Xolmatov", "Abdullayev", "Ismoilov", "Mirzayev", "Normatov", "Saidov"];
const MOTHERS = ["Dilnoza", "Gulbahor", "Nodira", "Feruza", "Zarina", "Umida", "Shahnoza", "Mavluda", "Kamola", "Barno"];
const FATHERS = ["Aziz", "Rustam", "Sherzod", "Olim", "Botir"];

export const SEED_GROUPS: Group[] = [
  { id: "g1", name: "Quyoshcha", ageRange: "2–3 yosh", room: "101-xona", teacherId: "s1", capacity: 15, color: "#FFB020" },
  { id: "g2", name: "Kapalak", ageRange: "3–4 yosh", room: "102-xona", teacherId: "s2", capacity: 18, color: "#E0469C" },
  { id: "g3", name: "Lola", ageRange: "4–5 yosh", room: "201-xona", teacherId: "s3", capacity: 20, color: "#FF5A5F" },
  { id: "g4", name: "Bulbul", ageRange: "5–6 yosh", room: "202-xona", teacherId: "s4", capacity: 20, color: "#2F6BFF" },
  { id: "g5", name: "Yulduzcha", ageRange: "6–7 yosh (tayyorlov)", room: "203-xona", teacherId: "s5", capacity: 22, color: "#1FB97A" },
];

export const SEED_STAFF: Staff[] = [
  { id: "s1", fullName: "Gulnora Ahmedova", position: "tarbiyachi", phone: "+998 90 111 22 01", groupId: "g1", hiredAt: "2019-09-01" },
  { id: "s2", fullName: "Dilfuza Karimova", position: "tarbiyachi", phone: "+998 90 111 22 02", groupId: "g2", hiredAt: "2020-08-15" },
  { id: "s3", fullName: "Mohira Tojiyeva", position: "tarbiyachi", phone: "+998 90 111 22 03", groupId: "g3", hiredAt: "2018-09-01" },
  { id: "s4", fullName: "Nargiza Saidova", position: "tarbiyachi", phone: "+998 90 111 22 04", groupId: "g4", hiredAt: "2021-01-10" },
  { id: "s5", fullName: "Sayyora Rahimova", position: "tarbiyachi", phone: "+998 90 111 22 05", groupId: "g5", hiredAt: "2017-09-01" },
  { id: "s6", fullName: "Muxlisa Ergasheva", position: "yordamchi tarbiyachi", phone: "+998 90 111 22 06", groupId: "g1", hiredAt: "2022-03-01" },
  { id: "s7", fullName: "Shoira Nazarova", position: "yordamchi tarbiyachi", phone: "+998 90 111 22 07", groupId: "g3", hiredAt: "2023-09-01" },
  { id: "s8", fullName: "Mahmuda Qodirova", position: "metodist", phone: "+998 90 111 22 08", groupId: null, hiredAt: "2016-09-01" },
  { id: "s9", fullName: "Zuhra Aliyeva", position: "hamshira", phone: "+998 90 111 22 09", groupId: null, hiredAt: "2019-02-01" },
  { id: "s10", fullName: "Rano Yusupova", position: "oshpaz", phone: "+998 90 111 22 10", groupId: null, hiredAt: "2018-05-01" },
];

const BIRTH_YEAR_BY_GROUP: Record<string, number> = { g1: 3, g2: 4, g3: 5, g4: 6, g5: 7 };
const COUNT_BY_GROUP: Record<string, number> = { g1: 12, g2: 16, g3: 18, g4: 17, g5: 19 };
const FEE_BY_GROUP: Record<string, number> = { g1: 650000, g2: 600000, g3: 600000, g4: 600000, g5: 650000 };

export function buildSeed(now = new Date()) {
  const r = rng(2026);
  const pick = <T,>(arr: T[]) => arr[Math.floor(r() * arr.length)];

  const children: Child[] = [];
  let n = 0;
  for (const g of SEED_GROUPS) {
    for (let i = 0; i < COUNT_BY_GROUP[g.id]; i++) {
      n++;
      const girl = r() < 0.5;
      const surname = pick(SURNAMES);
      const y = now.getFullYear() - BIRTH_YEAR_BY_GROUP[g.id];
      const birth = new Date(y, Math.floor(r() * 12), 1 + Math.floor(r() * 27));
      const mother = r() < 0.7;
      children.push({
        id: `c${n}`,
        firstName: girl ? pick(GIRLS) : pick(BOYS),
        lastName: girl ? `${surname}a` : surname,
        birthDate: isoDate(birth),
        gender: girl ? "qiz" : "o'g'il",
        groupId: g.id,
        parentName: mother ? `${pick(MOTHERS)} ${surname}a` : `${pick(FATHERS)} ${surname}`,
        parentPhone: `+998 9${Math.floor(r() * 10)} ${100 + Math.floor(r() * 899)} ${10 + Math.floor(r() * 89)} ${10 + Math.floor(r() * 89)}`,
        enrolledAt: `${now.getFullYear() - (r() < 0.5 ? 1 : 0)}-09-01`,
        monthlyFee: FEE_BY_GROUP[g.id],
        allergies: [],
        allergyNote: "",
      });
    }
  }

  const attendance: Attendance[] = [];
  for (const date of lastWorkdays(10, now)) {
    for (const c of children) {
      const x = r();
      if (x < 0.86) {
        const inH = 7 + Math.floor(r() * 2);
        const inM = Math.floor(r() * 60);
        attendance.push({
          childId: c.id,
          date,
          status: "keldi",
          checkIn: `${String(inH).padStart(2, "0")}:${String(inM).padStart(2, "0")}`,
          checkOut: `${17 + Math.floor(r() * 2)}:${String(Math.floor(r() * 60)).padStart(2, "0")}`,
        });
      } else if (x < 0.92) attendance.push({ childId: c.id, date, status: "kasal" });
      else if (x < 0.96) attendance.push({ childId: c.id, date, status: "sababli" });
      else attendance.push({ childId: c.id, date, status: "kelmadi" });
    }
  }

  const payments: Payment[] = [];
  const thisMonth = monthKey(now);
  const methods: Payment["method"][] = ["click", "payme", "karta", "naqd"];
  for (const m of prevMonthKeys(6, now)) {
    for (const c of children) {
      const paid = m === thisMonth ? r() < 0.68 : r() < 0.97;
      const [yy, mm] = m.split("-").map(Number);
      payments.push({
        id: `p_${m}_${c.id}`,
        childId: c.id,
        month: m,
        amount: c.monthlyFee,
        paidAt: paid ? isoDate(new Date(yy, mm - 1, 1 + Math.floor(r() * 10))) : null,
        method: paid ? pick(methods) : null,
      });
    }
  }

  const announcements: Announcement[] = [
    { id: "a1", title: "Ota-onalar majlisi", text: "Juma kuni soat 18:00 da umumiy ota-onalar majlisi bo‘lib o‘tadi. Ishtirokingizni so‘raymiz.", audience: "hammaga", createdAt: new Date(now.getTime() - 86400000 * 2).toISOString() },
    { id: "a2", title: "Tibbiy ko‘rik", text: "Kelasi hafta seshanba kuni bolalar tibbiy ko‘rikdan o‘tkaziladi.", audience: "hammaga", createdAt: new Date(now.getTime() - 86400000 * 5).toISOString() },
    { id: "a3", title: "Yangi yil ertaligi", text: "Yulduzcha guruhi uchun ertalik kostyumlari ro‘yxati tarbiyachida.", audience: "g5", createdAt: new Date(now.getTime() - 86400000 * 7).toISOString() },
  ];

  /* Kunlik hisobotlar: bugungi (oxirgi ish kuni) hisobotlarni tarbiyachi o‘zi to‘ldiradi */
  const days = lastWorkdays(10, now);
  const latest = days[days.length - 1];
  const AMOUNTS: MealAmount[] = ["hammasi", "hammasi", "hammasi", "yarmi", "yarmi", "oz", "yemadi"];
  const MOODS: Mood[] = ["a'lo", "a'lo", "yaxshi", "yaxshi", "yaxshi", "o'rtacha", "xafa"];
  const NOTES = ["", "", "Bugun rasm chizishda juda faol bo‘ldi.", "Do‘stlari bilan yaxshi o‘ynadi.", "Uyqusi biroz notinch bo‘ldi.", "She’r yodladi, uyda ham takrorlab bering.", "Ovqatni o‘zi mustaqil yedi."];
  const reports: DailyReport[] = [];
  for (const a of attendance) {
    if (a.status !== "keldi" || a.date === latest) continue;
    const l1 = pick(LESSONS);
    let l2 = pick(LESSONS);
    if (l2 === l1) l2 = LESSONS[(LESSONS.indexOf(l1) + 3) % LESSONS.length];
    reports.push({
      childId: a.childId,
      date: a.date,
      meals: { nonushta: pick(AMOUNTS), tushlik: pick(AMOUNTS), poldnik: pick(AMOUNTS) },
      waterCups: 2 + Math.floor(r() * 4),
      sleepMinutes: 60 + Math.floor(r() * 8) * 10,
      mood: pick(MOODS),
      lessons: [
        { name: l1, rating: (1 + Math.floor(r() * 3)) as 1 | 2 | 3 },
        { name: l2, rating: (2 + Math.floor(r() * 2)) as 2 | 3 },
      ],
      note: pick(NOTES),
      updatedAt: `${a.date}T16:${String(10 + Math.floor(r() * 40))}:00`,
    });
  }

  /* Rivojlanish baholari: oxirgi 3 oy, asta-sekin o‘sib boradi */
  const assessments: Assessment[] = [];
  const skillKeys = SKILLS.map((x) => x.key);
  for (const c of children) {
    const base: Record<string, number> = {};
    for (const k of skillKeys) base[k] = 2 + Math.floor(r() * 2);
    prevMonthKeys(3, now).forEach((m, i) => {
      const scores = {} as Record<SkillKey, number>;
      for (const k of skillKeys) scores[k] = Math.min(5, base[k] + (r() < 0.45 * i ? 1 : 0) + (i === 2 && r() < 0.2 ? 1 : 0));
      assessments.push({ childId: c.id, month: m, scores, note: "" });
    });
  }

  /* Foto lavhalar (namuna sifatida illyustratsiyalar) */
  const ago = (h: number) => new Date(now.getTime() - h * 3600000).toISOString();
  const media: MediaPost[] = SEED_GROUPS.flatMap((g, i) => [
    { id: `m${g.id}a`, groupId: g.id, childIds: [], caption: "Ertalabki badantarbiya — hammamiz tetik!", images: ["/images/hero.png"], createdAt: ago(20 + i) },
    { id: `m${g.id}b`, groupId: g.id, childIds: [], caption: "Rasm chizish mashg‘uloti: “Mening oilam”", images: ["/images/rollar/bola.png", "/images/rollar/otaona.png"], createdAt: ago(46 + i) },
  ]);

  /* Xabarlar: har guruhdan bir nechta suhbat */
  const messages: Message[] = [];
  for (const g of SEED_GROUPS) {
    const kids = children.filter((c) => c.groupId === g.id).slice(0, 3);
    kids.forEach((c, i) => {
      messages.push(
        { id: `msg_${c.id}_1`, childId: c.id, from: "ota-ona", text: "Assalomu alaykum! Bugun farzandimni soat 16:00 da olib ketsam bo‘ladimi?", at: ago(5 + i * 3), read: true },
        { id: `msg_${c.id}_2`, childId: c.id, from: "tarbiyachi", text: "Va alaykum assalom! Albatta bo‘ladi, kutib turamiz.", at: ago(4.5 + i * 3), read: true },
      );
      if (i < 2) messages.push({ id: `msg_${c.id}_3`, childId: c.id, from: "ota-ona", text: i === 0 ? "Rahmat! Yana bir savol: ertaga sport kiyimi kerakmi?" : "Bugun ovqatini yedimi? Ertalab ishtahasi yo‘q edi.", at: ago(1 + i), read: false });
    });
  }

  /* Allergiyalar (namuna): har guruhda bir-ikki bola */
  const ALLERGY_SETS = [["sut"], ["tuxum"], ["yongoq"], ["sitrus"], ["olma"], ["qulupnay", "shokolad"], ["baliq"], ["pomidor"]];
  children.forEach((c, i) => {
    if (i % 8 === 3) c.allergies = ALLERGY_SETS[i % ALLERGY_SETS.length];
    if (i % 24 === 3) c.allergyNote = "Allergiya kuchli — shifokor tavsiyasi bor.";
  });

  /* Tarbiyachilarga baholar */
  const REVIEW_TEXTS = ["Farzandim bog‘chaga xursand boradi, rahmat!", "Juda mehribon va e’tiborli. Hisobotlar juda qulay.", "Mashg‘ulotlar qiziqarli, bolam ko‘p narsa o‘rgandi.", "Yaxshi, lekin rasmlarni ko‘proq yuborsangiz.", ""];
  const reviews: Review[] = [];
  for (const g of SEED_GROUPS) {
    if (!g.teacherId) continue;
    children.filter((c) => c.groupId === g.id).slice(1, 5).forEach((c, i) => {
      reviews.push({ id: `r_${c.id}`, teacherId: g.teacherId!, childId: c.id, rating: i === 3 ? 4 : 5, comment: REVIEW_TEXTS[i % REVIEW_TEXTS.length], createdAt: ago(30 + i * 20), updatedAt: ago(30 + i * 20), parentName: c.parentName, childName: `${c.firstName} ${c.lastName}` });
    });
  }

  return { groups: SEED_GROUPS, staff: SEED_STAFF, children, reviews, attendance, payments, announcements, menu: SEED_MENU, schedule: SEED_SCHEDULE, reports, assessments, media, messages };
}

export const SEED_MENU: WeekMenu = {
  Dushanba: { nonushta: "Sutli guruch bo‘tqa, non, choy", tushlik: "Mastava, sabzi salat, kompot", poldnik: "Olma, pechenye, sut" },
  Seshanba: { nonushta: "Manniy bo‘tqa, sariyog‘li non, kakao", tushlik: "Tovuq sho‘rva, grechka, kompot", poldnik: "Qatiq, banan" },
  Chorshanba: { nonushta: "Omlet, non, choy", tushlik: "Moshxo‘rda, karam salat, sharbat", poldnik: "Tvorogli zapekanka, sut" },
  Payshanba: { nonushta: "Suli bo‘tqa, mayiz, choy", tushlik: "Osh, achchiq-chuchuk, kompot", poldnik: "Nok, pechenye, kefir" },
  Juma: { nonushta: "Sutli vermishel, non, kakao", tushlik: "Kartoshkali sho‘rva, kotlet, pyure", poldnik: "Somsa, choy" },
};

export const SEED_SCHEDULE: ScheduleItem[] = [
  { id: "t1", time: "07:30", activity: "Bolalarni qabul qilish" },
  { id: "t2", time: "08:15", activity: "Ertalabki badantarbiya" },
  { id: "t3", time: "08:30", activity: "Nonushta" },
  { id: "t4", time: "09:00", activity: "Mashg‘ulotlar" },
  { id: "t5", time: "10:30", activity: "Sayr" },
  { id: "t6", time: "12:00", activity: "Tushlik" },
  { id: "t7", time: "12:45", activity: "Kunduzgi uyqu" },
  { id: "t8", time: "15:00", activity: "Poldnik" },
  { id: "t9", time: "15:30", activity: "Erkin o‘yinlar, to‘garaklar" },
  { id: "t10", time: "17:00", activity: "Uyga kuzatish" },
];
