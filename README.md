# DH Combat Helper

Offline phone app for *Dark Heresy* (1st ed.) players. Tap the situation tiles (fire mode, aim, range,
target, cover, position …) and get the total to-hit modifier, the target number and a breakdown.
Ranged, Melee and Defense screens; acolytes, weapons and saved presets live on your device.

> Unofficial fan tool. Not affiliated with or endorsed by Games Workshop or Fantasy Flight Games.
> *Dark Heresy* and *Warhammer 40,000* belong to their owners. No official artwork is used.

## Install on your phone
1. Open the app URL (GitHub Pages: `https://<user>.github.io/<repo>/`) once while online.
2. Android Chrome: menu → **Install app** / **Add to Home screen**. iOS Safari: Share → **Add to Home Screen**.
3. After the first load it works fully offline (airplane mode).

Data stays on the device (IndexedDB). Use **Armory → Data** to export a JSON backup and import it on another phone.

## Develop
```
npm install
npm run dev        # dev server
npm test           # rules engine + storage tests
npm run lint && npx tsc --noEmit
npm run build && npm run preview   # test the service worker / offline
```
Deploy: pushes to `main` run `.github/workflows/deploy.yml` (tests, build with `BASE_PATH=/<repo>/`, Pages).
Enable it once under *Settings → Pages → Source: GitHub Actions*.

Rules numbers live only in `src/rules/modifiers.ts`, transcribed from `meta/modifier-rules.md` with core
rulebook page references. Credits: see [CREDITS.md](CREDITS.md).
