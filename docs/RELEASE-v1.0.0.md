# Smart Bog‘cha v1.0.0 — release izohlari

**Sana:** 17-dekabr 2026 · **Sayt:** https://smart-bogcha.onrender.com

## Imkoniyatlar
- **Direktor:** bosh panel, bolalar, guruhlar, xodimlar, davomat, to‘lovlar va qarzdorlik, menyu, e’lonlar, statistika, tarbiyachilar reytingi.
- **Tarbiyachi:** davomat (bugun, hafta, jurnal), kunlik hisobot, foto, xabarlar, rivojlanish baholari.
- **Ota-ona:** farzandning kuni, hisobotlar, davomat, to‘lovlar, chat, tarbiyachini baholash, bolaga kirishni sozlash.
- **Bola:** rasmli parol bilan kirish, 10 ta ta’lim bo‘limi, yulduzchalar va nishonlar.
- **Allergiya:** menyu bolaning allergiyasiga zid bo‘lsa, ogohlantirish chiqadi.

## Bu versiyada yangi
- GitHub Actions: build, tip tekshiruvi, 28 ta API va xavfsizlik testi, 17 ta skrinshot (`.github/workflows/ci.yml`).
- `scripts/smoke-test.mjs`, `scripts/screenshots.cjs`; natijalar `docs/` papkasida.

## Tuzatilgan xatolar
- Sayt: `store.tsx` dagi TypeScript tip xatosi (CI topdi).
- Server: begona bola hisobotiga so‘rov endi 403 qaytaradi (oldin bo‘sh ro‘yxat).

## Ma’lum cheklovlar
- Kattalar logini uchun urinishlar soni cheklanmagan.
- Sinov akkauntlarida bir xil parol (`parol123`).
- Bepul serverda fotolar qayta ishga tushganda o‘chadi; video yo‘q.
- Click/Payme to‘lovi, SMS orqali parol tiklash va mobil ilova keyingi versiyada.

## Tekshiruv natijasi
28 / 28 test o‘tdi — `docs/test-natijalari.json`.
