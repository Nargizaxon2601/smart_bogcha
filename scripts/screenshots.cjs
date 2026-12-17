/**
 * Smart Bog‘cha — sahifalarning skrinshotlari (CI ichida, Playwright bilan).
 * API va sayt http://localhost:4000 da ishlab turgan bo‘lishi kerak.
 * Natija: docs/screenshots/*.png
 */
const { chromium } = require("playwright");
const { mkdirSync } = require("node:fs");

const BASE = process.env.BASE_URL ?? "http://localhost:4000";
const PASS = process.env.SEED_PASSWORD ?? "parol123";
const OUT = "docs/screenshots";
mkdirSync(OUT, { recursive: true });

async function api(method, path, body, token) {
  const r = await fetch(`${BASE}/api${path}`, {
    method,
    headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  return r.json();
}

(async () => {
  const browser = await chromium.launch();
  const shot = async (name, path, session, opts = {}) => {
    const ctx = await browser.newContext({ viewport: opts.mobile ? { width: 390, height: 844 } : { width: 1440, height: 900 }, deviceScaleFactor: opts.mobile ? 2 : 1, locale: "uz-UZ" });
    const page = await ctx.newPage();
    await page.goto(BASE + "/");
    await page.evaluate(([s, d]) => {
      localStorage.clear();
      if (s) localStorage.setItem("sb-session", JSON.stringify(s));
      if (d) localStorage.setItem("sb-kid-device", d);
    }, [session ?? null, opts.device ?? null]);
    await page.goto(BASE + path, { waitUntil: "networkidle" });
    await page.waitForTimeout(1500);
    await page.screenshot({ path: `${OUT}/${name}.png`, fullPage: false });
    console.log("✔", name, path);
    await ctx.close();
  };
  const login = async (phone) => {
    const r = await api("POST", "/auth/login", { phone, password: PASS });
    return { token: r.token, user: r.user };
  };

  const dir = await login("998900000001");
  const tea = await login("998901112201");
  const par = await login("998931007919");

  await shot("01-bosh-sahifa", "/");
  await shot("02-kirish", "/kirish/");
  await shot("03-direktor-bosh", "/direktor/", dir);
  await shot("04-direktor-tolovlar", "/direktor/tolovlar/", dir);
  await shot("05-direktor-menyu-allergiya", "/direktor/menyu/", dir);
  await shot("06-direktor-reyting", "/direktor/reyting/", dir);
  await shot("07-tarbiyachi-bosh", "/tarbiyachi/", tea);
  await shot("08-tarbiyachi-davomat", "/tarbiyachi/davomat/", tea);
  await shot("09-tarbiyachi-hisobot", "/tarbiyachi/hisobot/", tea);
  await shot("10-otaona-bosh", "/otaona/", par);
  await shot("11-otaona-hisobotlar", "/otaona/hisobotlar/", par);
  await shot("12-otaona-baholash", "/otaona/baholash/", par);
  await shot("13-otaona-telefonda", "/otaona/", par, { mobile: true });

  // Bola: ota-ona rasmli parol va qurilma ruxsatini beradi, bola kiradi
  const kids = await api("GET", "/children", null, par.token);
  const kidId = kids[0].id;
  await api("PUT", `/auth/kid-pin/${kidId}`, { pin: "2-5-8" }, par.token);
  const { device } = await api("POST", "/auth/kid-device", { childIds: [kidId] }, par.token);
  await shot("14-bola-kirish", "/bola-kirish/", null, { device });
  const kl = await api("POST", "/auth/kid-login", { device, childId: kidId, pin: "2-5-8" });
  const kid = { token: kl.token, user: kl.user };
  await shot("15-bolalar-olami", "/bola/", kid, { device });
  await shot("16-bola-harflar", "/bola/harflar/", kid, { device });
  await shot("17-bola-mukofotlar", "/bola/mukofotlar/", kid, { device });

  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
