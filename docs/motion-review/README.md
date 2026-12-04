# Through the Door

The later [atlas review](../atlas-review/README.md) contains the current homepage preview and motion lab. The captures here document the earlier photographic variation pass.

[Open the local homepage preview](http://127.0.0.1:3000/design/journey). Scroll forwards and backwards to control the opening portrait. On mobile, use **Still view** beside the location before entering the story. On desktop, the control remains available while reading.

[Watch the Chromium walkthrough](scroll-walkthrough.mp4).

| Moment | Desktop | Mobile |
|---|---|---|
| Arrival | [Opening](arrival-1440.jpg) · [Welcome](welcome-1440.jpg) | [Opening](arrival-390.jpg) · [Welcome](welcome-390.jpg) |
| Purpose | [Flower opening](seva-opening-1440.jpg) · [Full bloom](seva-open-1440.jpg) | [Flower opening](seva-opening-390.jpg) · [Full bloom](seva-open-390.jpg) |
| The Shelter | [Foothills](foothills-1440.jpg) | [Foothills](foothills-390.jpg) |
| Daily life | [Collage](collage-1440.jpg) | [Swipe gallery](collage-390.jpg) |
| Invitation | [Drawn contours](invitation-1440.jpg) | [Drawn contours](invitation-390.jpg) |
| Still view | [Full page](still-full-1440.jpg) | [Full page](still-full-390.jpg) |

Arrival starts with a portrait in an arch. Native scroll opens the crop across the viewport as the title gives way to the welcome. The purpose chapter's petals unfold once when the artwork comes into view. Its copy stays readable throughout. The Shelter's photograph and contour lines drift in opposite directions behind the text as the chapter scrolls past. The gallery moves on selection. Select a photo at wide viewports, swipe the frames in the compact layout, or use the slider. The invitation draws its contour lines along the paths once as the links come into view.

The model removal applies to the published local homepage and all three review previews. The active CMS release retains its approved Shelter image and caption. Its eligible desktop layout uses a native-scroll crop and the existing still option. Threshold and Courtyard retain their labelled illustrations. Through the Door uses landscapes, people, type and drawn foliage.

## Visual review

The reference's pinned visual field informed the pacing. The compositions, words, supplied photography and identity are Aashrayalaya's. [Siteforge reference](https://siteforge-roan.vercel.app/)

Antigravity implemented the progress-indicator draft in isolation and reviewed six rendered moments on desktop and mobile. The review and browser inspection prompted earlier completion of the text reveals, an adjusted mobile portrait focal point, a larger initial purpose-photo aperture, a full-frame swipe gallery and moving the mobile motion control away from reading content. Axe also caught a keyboard-focus issue in the gallery, which was corrected.

For the motion variation pass, Antigravity reviewed the original frames and timeline. It identified repeated apertures and text swaps, helping focus the revision on one pinned opening and a distinct behaviour for each later chapter.

The supplied concept imagery remains visibly labelled. Large image plates, particularly the foothills shot, would benefit from the individually composed masters described in the [asset brief](../design-review/asset-briefs.md).

## Local verification

Run `./scripts/npm run qa:journey` while the local site is running. Set `JOURNEY_CAPTURE_DIR` to save the review images. The script checks seven viewport widths, reverse scrub, the one-time bloom and contour line drawing, landscape parallax, direct gallery selection, keyboard access, the still option and live reduced-motion changes. It also runs axe at 390px and 1440px.

The variation pass passed an optimized build, type check, lint, all 18 existing tests and the Journey browser suite at seven viewport widths. The preceding photographic-motion pass also passed the full 100-check local browser suite.

The site-specific layout is available for visual evaluation. The source change does not publish a new CMS release.
