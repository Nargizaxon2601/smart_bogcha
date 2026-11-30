/*
 * Namuna ma'lumotlar: `npm run db:seed`
 * Bog‘cha, 5 guruh, 10 xodim, ~80 bola va ularning ota-onalari, davomat, to‘lovlar,
 * hisobotlar, baholar, xabarlar, menyu va kun tartibi.
 * DIQQAT: bazadagi mavjud ma'lumotlarni o‘chirib, qaytadan yaratadi.
 */
import { existsSync, readFileSync } from "fs";
import { resolve } from "path";
import { PrismaClient, AttendanceStatus, PayMethod, StaffPosition, Prisma } from "@prisma/client";
import * as bcrypt from "bcryptjs";

const envPath = resolve(__dirname, "..", ".env");
if (existsSync(envPath)) {
  for (const line of readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*"?([^"]*)"?\s*$/);
    if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2];
  }
}

const prisma = new PrismaClient();

function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}
const r = rng(2026);
const pick = <T,>(a: T[]) => a[Math.floor(r() * a.length)];
const pad = (n: number) => String(n).padStart(2, "0");
const iso = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const D = (s: string) => new Date(`${s}T00:00:00.000Z`);

function lastWorkdays(n: number) {
  const out: string[] = [];
  const d = new Date();
  while (out.length < n) {
    if (d.getDay() !== 0 && d.getDay() !== 6) out.unshift(iso(d));
    d.setDate(d.getDate() - 1);
  }
  return out;
}
function prevMonths(n: number) {
  const now = new Date();
  return Array.from({ length: n }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - (n - 1 - i), 1);
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
  });
}

const BOYS = ["Muhammadali", "Abdulloh", "Sardor", "Jasur", "Bobur", "Islom", "Ibrohim", "Asadbek", "Temur", "Diyorbek", "Umar", "Shohjahon", "Behruz", "Javohir", "Ozodbek", "Samandar", "Zafar", "Mirjalol"];
const GIRLS = ["Mohinur", "Sevinch", "Madina", "Zahro", "Oisha", "Shahzoda", "Muslima", "Dildora", "Nilufar", "Farangiz", "Robiya", "Gulnoza", "Malika", "Sabina", "Hadicha", "Asal", "Ruxshona", "Laylo"];
const SURNAMES = ["Karimov", "Rahimov", "Tursunov", "Aliyev", "Yusupov", "Ergashev", "Qodirov", "Nazarov", "Sobirov", "Xolmatov", "Abdullayev", "Ismoilov", "Mirzayev", "Normatov", "Saidov"];
const MOTHERS = ["Dilnoza", "Gulbahor", "Nodira", "Feruza", "Zarina", "Umida", "Shahnoza", "Mavluda", "Kamola", "Barno"];
const FATHERS = ["Aziz", "Rustam", "Sherzod", "Olim", "Botir"];
const ALLERGY_SETS = [["sut"], ["tuxum"], ["yongoq"], ["sitrus"], ["olma"], ["qulupnay", "shokolad"], ["baliq"], ["pomidor"]];
const REVIEW_TEXTS = [
  "Farzandim bog‘chaga xursand boradi, tarbiyachimizdan juda minnatdormiz!",
  "Juda mehribon va e’tiborli. Har kuni hisobot yuborishi juda qulay.",
  "Mashg‘ulotlar qiziqarli, bolam ko‘p narsa o‘rgandi.",
  "Yaxshi, lekin rasmlarni ko‘proq yuborsangiz xursand bo‘lardik.",
  "Bolalarga sabr bilan munosabatda bo‘ladi. Rahmat!",
  "",
];
const LESSONS = ["Nutq o‘stirish", "Matematika", "Rasm chizish", "Musiqa", "Jismoniy tarbiya", "Atrof-olam", "Loydan yasash", "Ertak tinglash", "Ingliz tili"];

const GROUPS = [
  { key: "g1", name: "Quyoshcha", ageRange: "2–3 yosh", room: "101-xona", capacity: 15, color: "#FFB020", age: 3, count: 12, fee: 650000 },
  { key: "g2", name: "Kapalak", ageRange: "3–4 yosh", room: "102-xona", capacity: 18, color: "#E0469C", age: 4, count: 16, fee: 600000 },
  { key: "g3", name: "Lola", ageRange: "4–5 yosh", room: "201-xona", capacity: 20, color: "#FF5A5F", age: 5, count: 18, fee: 600000 },
  { key: "g4", name: "Bulbul", ageRange: "5–6 yosh", room: "202-xona", capacity: 20, color: "#2F6BFF", age: 6, count: 17, fee: 600000 },
  { key: "g5", name: "Yulduzcha", ageRange: "6–7 yosh (tayyorlov)", room: "203-xona", capacity: 22, color: "#1FB97A", age: 7, count: 19, fee: 650000 },
];
const STAFF: { name: string; pos: StaffPosition; group?: string; lead?: boolean }[] = [
  { name: "Gulnora Ahmedova", pos: "TARBIYACHI", group: "g1", lead: true },
  { name: "Dilfuza Karimova", pos: "TARBIYACHI", group: "g2", lead: true },
  { name: "Mohira Tojiyeva", pos: "TARBIYACHI", group: "g3", lead: true },
  { name: "Nargiza Saidova", pos: "TARBIYACHI", group: "g4", lead: true },
  { name: "Sayyora Rahimova", pos: "TARBIYACHI", group: "g5", lead: true },
  { name: "Muxlisa Ergasheva", pos: "YORDAMCHI", group: "g1" },
  { name: "Shoira Nazarova", pos: "YORDAMCHI", group: "g3" },
  { name: "Mahmuda Qodirova", pos: "METODIST" },
  { name: "Zuhra Aliyeva", pos: "HAMSHIRA" },
  { name: "Rano Yusupova", pos: "OSHPAZ" },
];

async function main() {
  // "--if-empty": baza bo‘sh bo‘lsagina to‘ldiramiz (internetdagi serverda har ishga tushishda ishlaydi)
  if (process.argv.includes("--if-empty") && (await prisma.kindergarten.count()) > 0) {
    console.log("Bazada ma'lumot bor — namuna ma'lumotlar qayta yaratilmaydi.");
    return;
  }
  const password = process.env.SEED_PASSWORD ?? "parol123";
  const hash = await bcrypt.hash(password, 10);

  console.log("Eski ma'lumotlar o‘chirilmoqda…");
  // Bolalar guruhga "Restrict" bilan bog‘langan — avval ularni o‘chiramiz
  await prisma.child.deleteMany();
  await prisma.kindergarten.deleteMany();

  const kg = await prisma.kindergarten.create({ data: { name: "Smart Bog‘cha — namuna bog‘cha", address: "Toshkent sh." } });

  // Direktor
  await prisma.user.create({ data: { kindergartenId: kg.id, role: "DIRECTOR", fullName: "Bog‘cha direktori", phone: "998900000001", passwordHash: hash } });

  // Guruhlar
  const groupId: Record<string, string> = {};
  for (const g of GROUPS) {
    const created = await prisma.group.create({ data: { kindergartenId: kg.id, name: g.name, ageRange: g.ageRange, room: g.room, capacity: g.capacity, color: g.color } });
    groupId[g.key] = created.id;
  }

  // Xodimlar (tarbiyachilarga kirish akkaunti)
  for (const [i, s] of STAFF.entries()) {
    const phone = `9989011122${pad(i + 1)}`;
    const user = s.pos === "TARBIYACHI" ? await prisma.user.create({ data: { kindergartenId: kg.id, role: "TEACHER", fullName: s.name, phone, passwordHash: hash } }) : null;
    const staff = await prisma.staff.create({
      data: { kindergartenId: kg.id, fullName: s.name, position: s.pos, phone: `+${phone}`, groupId: s.group ? groupId[s.group] : null, userId: user?.id, hiredAt: D(`${2016 + (i % 7)}-09-01`) },
    });
    if (s.lead && s.group) await prisma.group.update({ where: { id: groupId[s.group] }, data: { teacherId: staff.id } });
  }

  // Bolalar va ota-onalar
  const now = new Date();
  const children: { id: string; fee: number; parentId: string; group: string }[] = [];
  let n = 0;
  for (const g of GROUPS) {
    for (let i = 0; i < g.count; i++) {
      n++;
      const girl = r() < 0.5;
      const surname = pick(SURNAMES);
      const mother = r() < 0.7;
      const parentName = mother ? `${pick(MOTHERS)} ${surname}a` : `${pick(FATHERS)} ${surname}`;
      const parentPhone = `99893${String(1000000 + n * 7919).slice(-7)}`;
      const parent = await prisma.user.create({ data: { kindergartenId: kg.id, role: "PARENT", fullName: parentName, phone: parentPhone, passwordHash: hash } });
      const birth = new Date(Date.UTC(now.getFullYear() - g.age, Math.floor(r() * 12), 1 + Math.floor(r() * 27)));
      const child = await prisma.child.create({
        data: {
          kindergartenId: kg.id,
          groupId: groupId[g.key],
          firstName: girl ? pick(GIRLS) : pick(BOYS),
          lastName: girl ? `${surname}a` : surname,
          birthDate: birth,
          gender: girl ? "QIZ" : "OGIL",
          monthlyFee: g.fee,
          ...(r() < 0.13 ? { allergies: pick(ALLERGY_SETS), allergyNote: r() < 0.3 ? "Allergiya kuchli — shifokor tavsiyasi bor." : "" } : {}),
          enrolledAt: D(`${now.getFullYear() - (r() < 0.5 ? 1 : 0)}-09-01`),
          guardians: { create: { userId: parent.id, relation: mother ? "ona" : "ota" } },
        },
      });
      children.push({ id: child.id, fee: g.fee, parentId: parent.id, group: g.key });
    }
  }

  // Davomat va hisobotlar (oxirgi 10 ish kuni; bugungi hisobotlarni tarbiyachi yozadi)
  const days = lastWorkdays(10);
  const latest = days[days.length - 1];
  const attendance: Prisma.AttendanceCreateManyInput[] = [];
  const reports: Prisma.DailyReportCreateManyInput[] = [];
  const AMOUNTS = ["hammasi", "hammasi", "hammasi", "yarmi", "yarmi", "oz", "yemadi"];
  const MOODS = ["a'lo", "a'lo", "yaxshi", "yaxshi", "yaxshi", "o'rtacha", "xafa"];
  const NOTES = ["", "", "Bugun rasm chizishda juda faol bo‘ldi.", "Do‘stlari bilan yaxshi o‘ynadi.", "Uyqusi biroz notinch bo‘ldi.", "She’r yodladi, uyda ham takrorlab bering."];
  for (const date of days) {
    for (const c of children) {
      const x = r();
      let status: AttendanceStatus = "KELDI";
      if (x >= 0.86) status = x < 0.92 ? "KASAL" : x < 0.96 ? "SABABLI" : "KELMADI";
      attendance.push({
        childId: c.id,
        date: D(date),
        status,
        checkIn: status === "KELDI" ? `0${7 + Math.floor(r() * 2)}:${pad(Math.floor(r() * 60))}` : null,
        checkOut: status === "KELDI" && date !== latest ? `${17 + Math.floor(r() * 2)}:${pad(Math.floor(r() * 60))}` : null,
      });
      if (status === "KELDI" && date !== latest) {
        reports.push({
          childId: c.id,
          date: D(date),
          meals: { nonushta: pick(AMOUNTS), tushlik: pick(AMOUNTS), poldnik: pick(AMOUNTS) },
          waterCups: 2 + Math.floor(r() * 4),
          sleepMinutes: 60 + Math.floor(r() * 8) * 10,
          mood: pick(MOODS),
          lessons: [{ name: pick(LESSONS), rating: 1 + Math.floor(r() * 3) }, { name: pick(LESSONS), rating: 2 + Math.floor(r() * 2) }],
          note: pick(NOTES),
        });
      }
    }
  }
  await prisma.attendance.createMany({ data: attendance });
  await prisma.dailyReport.createMany({ data: reports });

  // To‘lovlar (6 oy)
  const months = prevMonths(6);
  const thisMonth = months[months.length - 1];
  const methods: PayMethod[] = ["CLICK", "PAYME", "KARTA", "NAQD"];
  await prisma.payment.createMany({
    data: months.flatMap((m) =>
      children.map((c) => {
        const paid = m === thisMonth ? r() < 0.68 : r() < 0.97;
        return { childId: c.id, month: m, amount: c.fee, paidAt: paid ? D(`${m}-${pad(1 + Math.floor(r() * 10))}`) : null, method: paid ? pick(methods) : null };
      }),
    ),
  });

  // Rivojlanish baholari (3 oy)
  const skills = ["nutq", "motorika", "ijtimoiy", "bilish", "ijodkorlik"];
  await prisma.assessment.createMany({
    data: children.flatMap((c) => {
      const base = Object.fromEntries(skills.map((k) => [k, 2 + Math.floor(r() * 2)]));
      return prevMonths(3).map((m, i) => ({ childId: c.id, month: m, scores: Object.fromEntries(skills.map((k) => [k, Math.min(5, base[k] + (r() < 0.45 * i ? 1 : 0))])), note: "" }));
    }),
  });

  // E'lonlar, menyu, kun tartibi
  await prisma.announcement.createMany({
    data: [
      { kindergartenId: kg.id, title: "Ota-onalar majlisi", text: "Juma kuni soat 18:00 da umumiy ota-onalar majlisi bo‘lib o‘tadi." },
      { kindergartenId: kg.id, title: "Tibbiy ko‘rik", text: "Kelasi hafta seshanba kuni bolalar tibbiy ko‘rikdan o‘tkaziladi." },
      { kindergartenId: kg.id, title: "Yangi yil ertaligi", text: "Ertalik kostyumlari ro‘yxati tarbiyachida.", groupId: groupId.g5 },
    ],
  });
  const MENU = [
    ["Sutli guruch bo‘tqa, non, choy", "Mastava, sabzi salat, kompot", "Olma, pechenye, sut"],
    ["Manniy bo‘tqa, sariyog‘li non, kakao", "Tovuq sho‘rva, grechka, kompot", "Qatiq, banan"],
    ["Omlet, non, choy", "Moshxo‘rda, karam salat, sharbat", "Tvorogli zapekanka, sut"],
    ["Suli bo‘tqa, mayiz, choy", "Osh, achchiq-chuchuk, kompot", "Nok, pechenye, kefir"],
    ["Sutli vermishel, non, kakao", "Kartoshkali sho‘rva, kotlet, pyure", "Somsa, choy"],
  ];
  await prisma.menuDay.createMany({ data: MENU.map(([a, b, c], i) => ({ kindergartenId: kg.id, weekday: i + 1, nonushta: a, tushlik: b, poldnik: c })) });
  const SCHEDULE = [
    ["07:30", "Bolalarni qabul qilish"], ["08:15", "Ertalabki badantarbiya"], ["08:30", "Nonushta"], ["09:00", "Mashg‘ulotlar"], ["10:30", "Sayr"],
    ["12:00", "Tushlik"], ["12:45", "Kunduzgi uyqu"], ["15:00", "Poldnik"], ["15:30", "Erkin o‘yinlar, to‘garaklar"], ["17:00", "Uyga kuzatish"],
  ];
  await prisma.scheduleItem.createMany({ data: SCHEDULE.map(([time, activity]) => ({ kindergartenId: kg.id, time, activity })) });

  // Tarbiyachilarga ota-onalar bahosi (har guruhdan bir nechta)
  const leads = await prisma.group.findMany({ select: { id: true, teacherId: true } });
  const keyOf = Object.fromEntries(Object.entries(groupId).map(([k, v]) => [v, k]));
  for (const g of leads) {
    if (!g.teacherId) continue;
    const kids = children.filter((c) => c.group === keyOf[g.id]).slice(0, 3 + Math.floor(r() * 4));
    for (const c of kids) {
      await prisma.teacherReview.create({
        data: { teacherId: g.teacherId, parentId: c.parentId, childId: c.id, rating: r() < 0.75 ? 5 : r() < 0.7 ? 4 : 3, comment: pick(REVIEW_TEXTS) },
      });
    }
  }

  // Bir nechta xabar
  const lola = await prisma.child.findMany({ where: { groupId: groupId.g3 }, take: 2, orderBy: { firstName: "asc" } });
  for (const c of lola) {
    await prisma.message.createMany({
      data: [
        { childId: c.id, sender: "OTA_ONA", text: "Assalomu alaykum! Bugun farzandimni soat 16:00 da olib ketsam bo‘ladimi?", read: true },
        { childId: c.id, sender: "TARBIYACHI", text: "Va alaykum assalom! Albatta, kutib turamiz.", read: true },
        { childId: c.id, sender: "OTA_ONA", text: "Rahmat! Ertaga sport kiyimi kerakmi?", read: false },
      ],
    });
  }

  const firstParent = await prisma.user.findFirst({ where: { role: "PARENT", guardians: { some: { childId: lola[0]?.id } } } });
  console.log("\n✔ Namuna ma'lumotlar yaratildi. Kirish uchun (parol hammasi uchun bir xil):");
  console.log(`  Direktor:   +998 90 000 00 01  /  ${password}`);
  console.log(`  Tarbiyachi: +998 90 111 22 03 (Lola guruhi)  /  ${password}`);
  if (firstParent) console.log(`  Ota-ona:    +${firstParent.phone}  /  ${password}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
