# Cinematic V2 verification · 5 December 2026

| Check | Result |
|---|---|
| Next.js production build, TypeScript and ESLint | Passed |
| Cinematic build, configuration and source-copy tests | 5 passed |
| PostgreSQL migrations, release, intake and finance tests | 18 passed with synthetic data |
| Public homepage and CMS integration | Published motion and information links applied. Staff login and authenticated preview passed. Anonymous preview returned 404. |
| Chromium motion | Passed at 1440×900, 1024×600, 768×1024, 390×844 and 360×640. Checked native wheel input, eight chapters, reverse travel, focus, deep links, reduced-motion switching and mobile menu behaviour. |
| Static reading layout | Checked with JavaScript disabled and at 320×568. All chapters and gallery content were present. |
| Legacy previews | Journey and Motion Lab loaded the photographic Shelter without a canvas. |

The [desktop](../../docs/cinematic-review/desktop.jpg) and [mobile](../../docs/cinematic-review/mobile.jpg) contact sheets show the eight chapter compositions in Chromium. The source-copy and browser tests run with `npm run cinematic:test` and `npm run qa:cinematic` from the application root.

Physical mobile devices and other browser engines were outside this test run. Live staff accounts, resident data and production services were outside the test environment.
