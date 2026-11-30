# Smart Bog‘cha

Maktabgacha ta’lim tashkilotlari faoliyatini raqamlashtiradigan platforma: bog‘cha rahbari, tarbiyachi, ota-ona va bolani yagona tizimda birlashtiradi.

## Tuzilish

```
smart-bogcha/
├── apps/
│   ├── web/      ← Next.js + React + TypeScript (veb-platforma)
│   ├── api/      ← NestJS + Prisma + PostgreSQL (keyingi bosqich)
│   └── mobile/   ← Flutter (keyingi bosqich)
└── docs/
    └── dizayn-namuna.png   ← bosh sahifa dizayn namunasi
```

## Backend (server)

`apps/api` — NestJS + Prisma + PostgreSQL. Ishga tushirish yo‘riqnomasi: [apps/api/README.md](apps/api/README.md).

## Tez ishga tushirish (Windows)

- **`ishga-tushirish.bat`** — ikki marta bosing: server va sayt ishga tushadi, brauzer o‘zi ochiladi. To‘xtatish — ochilgan ikki oynani yoping.
- **`yangilash.bat`** — yangi kodni GitHub’dan olish va kutubxonalarni yangilash.

## Internetga joylash (Render.com)

Repozitoriyda `render.yaml` bor: sayt va server bitta veb-xizmatda, PostgreSQL bazasi bilan.
Render → **New → Blueprint** → shu repozitoriy → **Apply**. Birinchi ishga tushishda bo‘sh bazaga namuna ma’lumotlar avtomatik yoziladi (parol: `parol123`).

Bepul tarif cheklovlari: 15 daqiqa foydalanilmasa xizmat “uxlaydi” (keyingi ochilish ~1 daqiqa), yuklangan rasmlar qayta ishga tushganda o‘chadi, bepul baza muddati cheklangan.

## Tizimga kirish

Server (`npm run dev:api`) va sayt (`npm run dev`) ikkalasi ishlab turganda, sayt **haqiqiy server bilan** ishlaydi: “Kirish” oynasida telefon va parol kiritiladi (namuna akkauntlar — `apps/api/README.md` da).
Server ishlamasa, kirish oynasidagi **“Serversiz ko‘rish — namuna rejimi”** orqali namuna ma’lumotlar bilan ko‘rish mumkin.

Server manzili boshqa bo‘lsa, `apps/web/.env.local` faylida: `NEXT_PUBLIC_API_URL=http://manzil:4000/api`.

## Ishga tushirish (veb)

Kerak: **Node.js 18.18+** (tavsiya: 20 yoki 22).

```bash
npm install
npm run dev
```

Brauzerda oching: http://localhost:3000

## Hozir tayyor

- **Bosh sahifa** (`/`): menyu, hero bloki, 4 ta rol kartasi, asosiy imkoniyatlar, ustunliklar, bolalar bo‘limi va aloqa bloki.
- **Kirish sahifasi** (`/kirish?rol=direktor|tarbiyachi|otaona|bola`).
- **Direktor kabineti** (`/direktor`): bosh panel, bolalar, guruhlar, xodimlar, davomat, to‘lovlar, menyu va kun tartibi, e’lonlar, statistika. Hozircha namuna ma’lumotlar bilan ishlaydi (`apps/web/lib/demo`), o‘zgarishlar brauzerda saqlanadi.
- **Tarbiyachi kabineti** (`/tarbiyachi`): bosh sahifa (kun tartibi, hozirgi mashg‘ulot), davomat (kelish/ketish vaqti), kunlik hisobot (ovqat, suv, uyqu, kayfiyat, mashg‘ulotlar, izoh), foto lavhalar, ota-onalar bilan xabarlar, rivojlanish baholari, guruh ro‘yxati.
- **Ota-ona kabineti** (`/otaona`): bugungi kun (kelgan-ketgan vaqti, kunlik hisobot), hisobotlar tarixi, davomat kalendari va oldindan “kelmaydi” deb xabar berish, foto lavhalar, rivojlanish, to‘lovlar (namuna), tarbiyachi bilan chat, e’lonlar, farzand profili va menyu. Ota-ona faqat o‘z farzandini ko‘radi.
- **Allergiyalar:** har bir bolaga allergenlar (sut, tuxum, yong‘oq, sitrus, olma…) va izoh; menyu avtomatik tekshiriladi — xavfli taom bo‘lsa direktor, tarbiyachi va ota-onaga ogohlantirish.
- **Tarbiyachilar reytingi:** ota-ona farzandi guruhidagi tarbiyachilarga 1–5 yulduz va sharh qoldiradi; direktor hammasini ismi bilan, tarbiyachi o‘zinikini ismsiz ko‘radi.
- **Bolalar olami** (`/bola`): harflar, raqamlar va sanash, ranglar va shakllar, mantiqiy o‘yinlar (ortiqchasini top, xotira), ovozli ertaklar, rasm chizish, ksilofon va “tingla-takrorla”, odob va mehr bo‘yicha vaziyatlar, hayvonlar (kimning bolasi, qayerda yashaydi), Vatanim (bayroqni bo‘yash, qadriyatlar, bayramlar, savollar), harflarni chizish, qo‘shish, “keyingisi nima?” naqsh o‘yini; yo‘lboshchi personaj “Quyoshcha”, kunlik maqsad va ketma-ket kunlar, yulduzchalar va nishonlar. Ovoz brauzerning nutq sintezi va Web Audio orqali (qo‘shimcha kutubxonasiz).
- **Interaktivlik:**
  - til almashtirish (UZ / RU / EN), tanlangan til eslab qolinadi;
  - telefonda ochiladigan menyu;
  - "Kirish" va "Videoni ko‘rish" oynalari (modal);
  - imkoniyatlar bo‘yicha tablar;
  - bolalar uchun "rangni top" mini o‘yini va yulduzchalar;
  - hover va paydo bo‘lish animatsiyalari.

## Bosqichlar

1. ✅ Bosh sahifa dizayni
2. ✅ Kabinetlar: ✅ direktor · ✅ tarbiyachi · ✅ ota-ona · ✅ bola
3. ✅ Backend: NestJS API, Prisma, PostgreSQL — kabinetlar ulangan
4. ✅ Rollar va ruxsatlar (ota-ona faqat o‘z farzandini ko‘radi)
5. 🟡 Himoyalangan foto saqlash (video — keyin)
6. ⬜ Mobil ilova (Flutter)
7. ⬜ Sinov va ishga tushirish

## Rasmlar

`apps/web/public/images/` ichidagi personajlar dizayn namunasidan qirqib olingan va vaqtinchalik. Keyinroq yuqori sifatli, shaffof fonli (PNG/WebP) variantlar bilan almashtiriladi. Fayl nomlari o‘zgarmasa, kodni o‘zgartirish shart emas.
