# ZIYOQUEST — first playable MVP
Play. Learn. Explore. Grow. An English adventure for Uzbek children aged 10–13 (interface in Uzbek).

## Run
    npm install
    npm run build      # docs/ = the installable app, preview/ = single-file preview
    npm start          # http://localhost:4173
    npm test           # full play-through in a phone-sized Chromium (needs: npx playwright install chromium)

## Publish and install on Android
1. Open https://app.netlify.com/drop, sign in, and drop `ziyoquest-deploy.zip` (or the `dist/` folder).
   Any HTTPS static host also works. From a Git repository, `netlify.toml` already holds the build settings.
2. Make sure the site is public (no password), then open its address in Chrome on the phone.
3. Chrome menu ⋮ → "Add to Home screen" → "Install" (the wording varies by Chrome version).
4. Open ZIYOQUEST from its icon. After the first load it also works offline.

## Where things are
- `src/data/content.ts` — words and sentences (edit here to add content)
- `src/lib/store.ts`    — XP, levels, missions, streak, badges, saving
- `src/screens/`        — home, map, village, avatar, three games
- `src/components/`     — avatar and illustrations (SVG, drawn for this project)

## Rules
Quiz +10 XP per correct answer · sentence +15 (+8 on second try) · match +5 per pair, +10 if flawless ·
all 3 daily missions +30. Level N → N+1 needs 80 + 20×N XP.

## Not an APK
This is a Progressive Web App. For a Play Store / APK build later: publish it first, then package the address
with https://www.pwabuilder.com (Trusted Web Activity). Children's apps on Google Play also need a privacy
policy and compliance with the Families policy.
