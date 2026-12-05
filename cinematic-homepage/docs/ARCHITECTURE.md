# Cinematic V2 source

The HTML template, CSS and motion script are built with the approved site and photo configuration. The HTML includes the static reading layout and the semantic chapter anchors. JavaScript measures the stage and uses native scroll to paint eight chapter compositions. The first photo is preloaded, and the gallery adapts to the active card list and viewport.

An explicit click, tap or keyboard activation takes priority in the reel. The latest valid hover or focus follows, then the configured default card, then the card nearest the center at the end of reel travel. A click, tap or activation also opens the existing photo details. The outgoing reel keeps its chosen photo and crop through the handoff, the next chapter and reverse scroll. Returning to the interactive part of the reel allows a new choice. Resizing remeasures geometry and applies the device's available cards.

The authenticated Studio preview uses the same chapter markers and native scroller for its timeline. The combined reel preview begins at the handoff and continues into the next chapter. The Studio test-card selector takes priority in that preview. Scroll controls remain available inside the frame, and browsers with reduced motion or a configured static phone layout use the reading layout.

The standalone build writes to `dist/cinematic/`. The integrated application publishes the same assets under `public/cinematic/`. See [the application integration](../../CINEMATIC-MIGRATION.md) for the route and CMS settings.
