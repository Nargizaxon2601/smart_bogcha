# Smart Bog‘cha — API (backend)

**NestJS + TypeScript + Prisma + PostgreSQL**. Barcha yo‘llar `/api` bilan boshlanadi.

## Ishga tushirish

### 1. PostgreSQL

Uch yo‘ldan birini tanlang:

- **Docker** (eng oson, agar Docker Desktop o‘rnatilgan bo‘lsa) — loyiha ildizida:
  ```bash
  docker compose up -d
  ```
- **Windows'ga o‘rnatish**: postgresql.org saytidan PostgreSQL 16 ni o‘rnating, `smartbogcha` nomli baza yarating.
- **Bulutda bepul**: Neon yoki Supabase'da baza oching va ulanish satrini (connection string) oling.

### 2. Sozlamalar

```bash
cd apps/api
copy .env.example .env      # Windows (macOS/Linux: cp)
```
`.env` ichida `DATABASE_URL` va `JWT_SECRET` ni to‘g‘rilang.

### 3. Baza jadvallari va namuna ma'lumotlar

Loyiha ildizida:
```bash
npm install
npm run db:migrate      # birinchi marta nom so‘raydi: masalan "init"
npm run db:seed
```

### 4. Serverni ishga tushirish

```bash
npm run dev:api
```
Tekshirish: http://localhost:4000/api/health

## Namuna akkauntlar (seed’dan keyin)

| Rol | Telefon | Parol |
|---|---|---|
| Direktor | +998 90 000 00 01 | `parol123` |
| Tarbiyachi (Lola) | +998 90 111 22 03 | `parol123` |
| Ota-ona | seed oxirida chiqariladi | `parol123` |

Parol `.env` dagi `SEED_PASSWORD` dan olinadi.

## Ruxsatlar

Qoidalar `src/common/access.ts` da:

- **Direktor** — o‘z bog‘chasidagi hamma narsa.
- **Tarbiyachi** — faqat o‘zi tarbiyachi bo‘lgan guruh(lar).
- **Ota-ona** — faqat o‘z farzand(lar)i; foto lavhalardan faqat umumiylari va farzandi belgilanganlari.

Davomat: tarbiyachi bugungi kunni belgilaydi, o‘tgan kunlarni faqat direktor o‘zgartiradi; kelgusi kunlar uchun faqat “sababli” (ota-ona ham qo‘ya oladi).

Rasmlar `uploads/` papkasida saqlanadi va **ochiq havola orqali emas**, faqat ruxsati bor foydalanuvchiga `/api/media/file/:nom` orqali beriladi.

## Bolalar kirishi

Bola telefon/parol yozmaydi. Ota-ona “Farzandim” sahifasida:
1. bolaga **rasmli parol** (9 ta rasmdan 3 tasi) o‘rnatadi — `PUT /auth/kid-pin/:childId`;
2. bola o‘ynaydigan qurilmada **bolalar kirishini yoqadi** — `POST /auth/kid-device` (1 yillik qurilma tokeni, faqat shu qurilmada saqlanadi).

Bola `/bola-kirish` sahifasida o‘z rasmini va 3 ta rasmni bosadi — `POST /auth/kid-login` → 12 soatlik **KID** tokeni.
KID tokeni bilan faqat `@KidAllowed()` belgilangan yo‘llar ochiq (o‘z profili, guruhi, yulduzchalar). 5 marta xato — 10 daqiqa bloklash.

> Sxemaga `Child.kidPin` qo‘shilgan: yangilagandan keyin `npm run db:migrate` (nom: `kid_pin`).

## API qisqacha

| Usul | Yo‘l | Kim |
|---|---|---|
| POST | `/auth/login` `{phone, password}` → `{token, user}` | hamma |
| GET | `/auth/me` | kirgan foydalanuvchi |
| GET/POST/PATCH | `/groups` | ko‘rish — hamma (o‘z doirasida), o‘zgartirish — direktor |
| GET/POST | `/staff` | direktor (ko‘rish — tarbiyachi ham) |
| GET/POST/DELETE | `/children` | ko‘rish — o‘z doirasida, qo‘shish/o‘chirish — direktor |
| GET/PUT/DELETE | `/attendance`, PATCH `/attendance/checkout` | qoidalar yuqorida |
| GET/PUT | `/reports` | ko‘rish — o‘z doirasida, yozish — tarbiyachi/direktor |
| GET/PUT | `/assessments` | xuddi shunday |
| GET, POST `/payments/:id/pay` | `/payments` | direktor, ota-ona |
| GET/POST/DELETE | `/announcements` | ko‘rish — hamma, yozish — direktor |
| GET/POST, POST `/messages/read` | `/messages` | o‘z doirasida |
| GET/POST(multipart)/DELETE | `/media`, GET `/media/file/:nom` | yuklash — tarbiyachi/direktor |
| GET/PUT | `/menu`, `/schedule` | o‘zgartirish — direktor |
| GET/POST | `/kid/:childId/stars` | yulduzcha qo‘shish — ota-ona (bola bo‘limi) |

So‘rovlarda sarlavha: `Authorization: Bearer <token>`.

## Keyingi qadamlar

- Frontend kabinetlarini shu API’ga ulash (hozir ular namuna ma'lumotlar bilan ishlaydi).
- Click/Payme to‘lov integratsiyasi (hozir “to‘landi” belgilash — namuna).
- Parolni tiklash (SMS), video yuklash, push-bildirishnomalar.
