# Cinematic V2 homepage

This directory contains the editable landing page for the independent Aashrayalaya Seva Foundation application.

```sh
PORT=3002 npm run dev
npm test
```

The standalone preview uses bundled content and photographs with no framework dependencies. From the application root, `npm run cinematic:sync` updates the homepage served by Next.js. The root [README](../README.md) covers running the CMS, staff workspace and local database.

- `config/site.json` holds the approved chapter copy, palette, order and scroll distances.
- `config/photos.json` holds the five stable photo slots, object positions and credits.
- `src/` contains the semantic templates, responsive CSS and native scroll timeline.
- `public/assets/` contains the illustrative photos used by both layouts.

The original source importer remains available for copying a separate compatible Next.js tree. The current application is already integrated with Payload. See the [integration notes](../CINEMATIC-MIGRATION.md) for the current behaviour.
