# Cinematic V2 source

The HTML template, CSS and motion script are built with the approved site and photo configuration. The HTML includes the static reading layout and the semantic chapter anchors. JavaScript measures the stage, then uses a single native-scroll timeline to paint five photo elements through eight compositions. The first photo is preloaded. Remaining frames are requested as their chapters approach.

The standalone build writes to `dist/cinematic/`. The integrated application publishes the same assets under `public/cinematic/`. See [the application integration](../../CINEMATIC-MIGRATION.md) for the route and CMS settings.
