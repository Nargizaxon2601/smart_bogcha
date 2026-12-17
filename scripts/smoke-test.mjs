/**
 * Smart Bog‘cha — API tutun (smoke) va xavfsizlik testlari.
 * Ishga tushirish: API ishlab turganda  `node scripts/smoke-test.mjs`
 * Manzil: API_URL (standart http://localhost:4000/api), parol: SEED_PASSWORD (standart parol123).
 * Natija: konsolda jadval + test-results.json; xato bo‘lsa chiqish kodi 1.
 */
import { writeFileSync } from "node:fs";

const API = process.env.API_URL ?? "http://localhost:4000/api";
const PASS = process.env.SEED_PASSWORD ?? "parol123";
const PHONES = { director: "998900000001", teacher: "998901112201", parent: "998931007919" };

const results = [];
async function call(method, path, { token, body } = {}) {
  const res = await fetch(API + path, {
    method,
    headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  let data = null;
  try { data = await res.json(); } catch { /* bo‘sh javob */ }
  return { status: res.status, data };
}
async function test(id, area, name, fn) {
  const t0 = Date.now();
  try {
    const detail = await fn();
    results.push({ id, area, name, ok: true, detail: detail ?? "", ms: Date.now() - t0 });
  } catch (e) {
    results.push({ id, area, name, ok: false, detail: String(e.message ?? e), ms: Date.now() - t0 });
  }
}
function expect(actual, wanted, what) {
  const list = Array.isArray(wanted) ? wanted : [wanted];
  if (!list.includes(actual)) throw new Error(`${what}: kutilgan ${list.join("/")}, keldi ${actual}`);
  return `${what} → ${actual}`;
}
const login = async (phone) => (await call("POST", "/auth/login", { body: { phone, password: PASS } })).data?.token;

const tok = {};
let dirKids = [], parKids = [], teaKids = [], device = "";

await test("T01", "Ishlash", "Server ishlayapti (/health)", async () => expect((await call("GET", "/health")).status, 200, "GET /health"));
await test("T02", "Kirish", "Noto‘g‘ri parol rad etiladi", async () =>
  expect((await call("POST", "/auth/login", { body: { phone: PHONES.director, password: "xato-parol" } })).status, 401, "POST /auth/login"));
await test("T03", "Kirish", "Yo‘q telefon raqam rad etiladi", async () =>
  expect((await call("POST", "/auth/login", { body: { phone: "998999999999", password: PASS } })).status, 401, "POST /auth/login"));
await test("T04", "Kirish", "Noto‘g‘ri formatdagi so‘rov (qisqa parol) rad etiladi", async () =>
  expect((await call("POST", "/auth/login", { body: { phone: PHONES.director, password: "1" } })).status, 400, "POST /auth/login"));
for (const [role, phone, n] of [["director", PHONES.director, "T05"], ["teacher", PHONES.teacher, "T06"], ["parent", PHONES.parent, "T07"]]) {
  await test(n, "Kirish", `${role} sinov akkaunti bilan kirish`, async () => {
    tok[role] = await login(phone);
    if (!tok[role]) throw new Error("token kelmadi");
    return "token olindi";
  });
}
await test("T08", "Ruxsat", "Tokensiz so‘rov rad etiladi", async () => expect((await call("GET", "/children")).status, 401, "GET /children"));
await test("T09", "Ruxsat", "Soxta token rad etiladi", async () => expect((await call("GET", "/children", { token: "abc.def.ghi" })).status, 401, "GET /children"));
await test("T10", "Ma’lumot ajratish", "Direktor bog‘chadagi barcha bolalarni ko‘radi", async () => {
  const r = await call("GET", "/children", { token: tok.director });
  dirKids = r.data ?? [];
  if (r.status !== 200 || dirKids.length < 10) throw new Error(`status ${r.status}, bolalar ${dirKids.length}`);
  return `${dirKids.length} ta bola`;
});
await test("T11", "Ma’lumot ajratish", "Tarbiyachi faqat o‘z guruhi bolalarini ko‘radi", async () => {
  const r = await call("GET", "/children", { token: tok.teacher });
  teaKids = r.data ?? [];
  const groups = new Set(teaKids.map((c) => c.groupId));
  if (r.status !== 200 || !teaKids.length || teaKids.length >= dirKids.length) throw new Error(`status ${r.status}, ${teaKids.length} / ${dirKids.length}`);
  return `${teaKids.length} ta bola, ${groups.size} ta guruh (jami ${dirKids.length})`;
});
await test("T12", "Ma’lumot ajratish", "Ota-ona faqat o‘z farzandini ko‘radi", async () => {
  const r = await call("GET", "/children", { token: tok.parent });
  parKids = r.data ?? [];
  if (r.status !== 200 || !parKids.length || parKids.length > 3) throw new Error(`status ${r.status}, ${parKids.length} ta`);
  return `${parKids.length} ta farzand`;
});
const foreign = () => dirKids.find((c) => !parKids.some((p) => p.id === c.id))?.id;
await test("T13", "Ma’lumot ajratish", "Ota-ona begona bolaning hisobotini ocholmaydi", async () =>
  expect((await call("GET", `/reports?childId=${foreign()}`, { token: tok.parent })).status, 403, "GET /reports (begona bola)"));
await test("T14", "Ma’lumot ajratish", "Ota-ona begona bolaning allergiyasini o‘zgartira olmaydi", async () =>
  expect((await call("PATCH", `/children/${foreign()}/allergies`, { token: tok.parent, body: { allergies: [], allergyNote: "" } })).status, 403, "PATCH allergies"));
await test("T15", "Rollar", "Ota-ona guruh yarata olmaydi", async () =>
  expect((await call("POST", "/groups", { token: tok.parent, body: { name: "X" } })).status, 403, "POST /groups"));
await test("T16", "Rollar", "Tarbiyachi to‘lovlarni ko‘rmaydi", async () => expect((await call("GET", "/payments", { token: tok.teacher })).status, 403, "GET /payments"));
await test("T17", "Rollar", "Tarbiyachi e’lon qo‘sha olmaydi (faqat direktor)", async () =>
  expect((await call("POST", "/announcements", { token: tok.teacher, body: { title: "x", text: "x" } })).status, 403, "POST /announcements"));
await test("T18", "Ishlash", "Direktor to‘lovlar ro‘yxatini oladi", async () => expect((await call("GET", "/payments", { token: tok.director })).status, 200, "GET /payments"));
await test("T19", "Ishlash", "Ota-ona menyu va e’lonlarni oladi", async () => {
  const a = await call("GET", "/menu", { token: tok.parent }), b = await call("GET", "/announcements", { token: tok.parent });
  return expect(`${a.status}/${b.status}`, "200/200", "GET /menu, /announcements");
});

/* Bola kirishi: rasmli parol, qurilma tokeni, urinishlar cheklovi */
const kid = () => parKids[0]?.id;
await test("T20", "Bola kirishi", "Ota-ona farzandiga rasmli parol o‘rnatadi", async () =>
  expect((await call("PUT", `/auth/kid-pin/${kid()}`, { token: tok.parent, body: { pin: "1-4-7" } })).status, 200, "PUT /auth/kid-pin"));
await test("T21", "Bola kirishi", "Ota-ona begona bolaga parol o‘rnata olmaydi", async () =>
  expect((await call("PUT", `/auth/kid-pin/${foreign()}`, { token: tok.parent, body: { pin: "1-4-7" } })).status, [403, 404], "PUT /auth/kid-pin (begona)"));
await test("T22", "Bola kirishi", "Qurilmaga ruxsat (device token) beriladi", async () => {
  const r = await call("POST", "/auth/kid-device", { token: tok.parent, body: { childIds: [kid()] } });
  device = r.data?.device ?? "";
  return expect(r.status, [200, 201], "POST /auth/kid-device");
});
await test("T23", "Bola kirishi", "Device token oddiy token o‘rnida ishlamaydi", async () =>
  expect((await call("GET", "/children", { token: device })).status, 401, "GET /children (device token)"));
await test("T24", "Bola kirishi", "To‘g‘ri rasmli parol bilan bola kiradi", async () => {
  const r = await call("POST", "/auth/kid-login", { body: { device, childId: kid(), pin: "1-4-7" } });
  tok.kid = r.data?.token;
  return expect(r.status, [200, 201], "POST /auth/kid-login");
});
await test("T25", "Bola kirishi", "Bola tokeni bilan to‘lovlar yopiq", async () => expect((await call("GET", "/payments", { token: tok.kid })).status, 403, "GET /payments (bola)"));
await test("T26", "Bola kirishi", "Bola yulduzchasi saqlanadi", async () =>
  expect((await call("POST", `/kid/${kid()}/stars`, { token: tok.kid, body: { section: "harflar" } })).status, [200, 201], "POST /kid/:id/stars"));
await test("T27", "Bola kirishi", "5 ta xato urinishdan keyin 10 daqiqaga bloklanadi", async () => {
  const codes = [];
  for (let i = 0; i < 6; i++) codes.push((await call("POST", "/auth/kid-login", { body: { device, childId: kid(), pin: "8-8-8" } })).status);
  const right = (await call("POST", "/auth/kid-login", { body: { device, childId: kid(), pin: "1-4-7" } })).status;
  if (codes.slice(0, 5).some((c) => c !== 401) || codes[5] !== 429 || right !== 429) throw new Error(`kodlar ${codes.join(",")}, keyin to‘g‘ri PIN → ${right}`);
  return `5×401, keyin 429; to‘g‘ri PIN ham → ${right}`;
});
await test("T28", "Fayllar", "Foto fayli tokensiz ochilmaydi", async () => expect((await call("GET", "/media/file/test.jpg")).status, 401, "GET /media/file"));

const passed = results.filter((r) => r.ok).length;
console.log(`\nSmart Bog‘cha API testlari: ${passed}/${results.length} o‘tdi\n`);
for (const r of results) console.log(`${r.ok ? "✔" : "✘"} ${r.id} [${r.area}] ${r.name} — ${r.detail} (${r.ms} ms)`);
writeFileSync("test-results.json", JSON.stringify({ at: new Date().toISOString(), api: API, passed, total: results.length, results }, null, 2));
process.exit(passed === results.length ? 0 : 1);
