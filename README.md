# The Memory Archive (React + Vite)

Needs Node.js 18 or newer.

    npm install
    npm run dev

Production build: `npm run build` (output in `dist/`).

## Your memories
- Add and edit under **Manage**: photos (several at once), descriptions, dates, locations, albums, order, cover, title and music.
- Everything is saved in IndexedDB, in **this browser on this device only**. Clearing site data erases it, and other devices or visitors do not see it.
- Export a backup often. Restore it on another device with "Restore from backup" (uploaded music is not included).
- Manage has no password, because the data stays in your own browser.

## GitHub Pages
Push to the `main` branch, then set Settings > Pages > Source to **GitHub Actions**.
The sample photos in `public/` are published with the site, so replace or remove them first if they are private.

## Supabase later
Replace `src/data/store.js` with a version exporting the same functions. `supabase/schema.sql` is a starting schema;
its column names need matching to the app's fields (`date`, `order`), and login must be added.
