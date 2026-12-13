# ZIYOQUEST — loyiha eslatmasi

Play. Learn. Explore. Grow. 10–13 yoshli o'zbek bolalari uchun ingliz tili sarguzasht o'yini (PWA).
Keyingi bosqich: 6–9 va 14–17 yosh. Asoschi bilan o'zbek tilida gaplashing.

## Qoidalar
- Birinchi o'rinda: o'yin qiziqarli bo'lsin. Bir sessiya 10–15 daqiqa.
- Bolalar xavfsizligi: chat yo'q, shaxsiy ma'lumot yig'ilmaydi, tashqi havola yo'q, majburlovchi mexanika yo'q.
- Interfeys o'zbekcha, mashqlar inglizcha. Backend va pullik API yo'q.

## O'zgartirish tartibi
1. `src/` da o'zgartiring.
2. `npm run build` (natija `docs/` ga tushadi — GitHub Pages shu papkani ko'rsatadi).
3. `tsx tests/e2e.mjs` — hammasi PASS bo'lsin.
4. `src/` va `docs/` ni birga commit qilib `main` ga push qiling. Telefondagi ilova o'zi yangilanadi.

O'yinchi natijasi `localStorage` kaliti `ziyoquest.save.v1` — formatini o'zgartirsangiz eski natijani saqlab qoling.
