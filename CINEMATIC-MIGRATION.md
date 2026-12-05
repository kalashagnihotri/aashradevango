# Cinematic V2 integration

The independent project combines the editable Cinematic V2 source archive with the previous website at Git revision `a9b0a3fb7b20551a7e835e943ff72a553834a0ed`. The reference checkout was used read-only.

## Public homepage

The original Next.js configuration is composed with a root rewrite to the cinematic route handler. The handler reads the local HTML generated from the templates, then applies the motion setting and two information links from the latest published Payload release. The links only appear when their destination pages are published. The bundled HTML is available directly at `/cinematic/index.html` and serves as the fallback when a published release is unavailable.

The authenticated `/?preview=1` path remains with the existing CMS renderer. Drafts keep their previous access controls. Admissions, visits, volunteering, enquiries, the admin panel and the local giving simulator keep their existing backend routes. The cinematic page links to information pages and uses the approved copy and palette from source. The original CMS home record currently previews the legacy layout. Cinematic chapters and media slots can be edited in `cinematic-homepage/`.

## Motion

The stage follows native scroll and calculates each frame from the current scroll position. Reversing direction retraces the same animation. Photograph elements are reused as they fill the stage, gather into cards, slide through the reel and frame the closing postcard. Card and reel geometry is calculated when the viewport is measured. The photo carried out of the reel stays behind the incoming image through the values dissolve.

Reduced motion, the published **Off** setting and compact viewports use the regular reading layout. The normal HTML includes all copy, links and gallery photographs for browsers with JavaScript disabled. Chapter hashes work in both layouts. The previous experimental Shelter uses a still photograph and the independent app no longer depends on Three.js.

## Local data

Use the setup in [README.md](README.md) to generate private development credentials and seed a new PostgreSQL instance. The existing PostgreSQL adapter, migration history, staff permissions, CMS release model and local-only operational policies are reused. The source package contains example settings and migrations. Each clone generates its own connection settings and data. Next.js uses port 3001 and PostgreSQL uses port 55438 so the previous project can run beside this one.

## Vercel project

The GitHub repository is `kalashagnihotri/aashradevango`. Its Vercel project is `aashradevango` and builds on Node 24 with `npm run build`. The public hostname is `aashradevango.vercel.app`.

The standalone homepage and bundled assets can serve as a review deployment while the CMS database is provisioned. The full application requires a separate PostgreSQL database, `PAYLOAD_SECRET` and the deployed `APP_ORIGIN`. Use the existing migrations before publishing the initial CMS release. Production uploads require a durable storage adapter. The embedded database and sample staff accounts are for local development.

The hosted build uses the isolated Neon PostgreSQL database and its private S3-compatible media bucket in Singapore. On the first deployment, the Vercel build runs the versioned migrations and publishes the bundled content when `AASHRAYALAYA_INITIALIZE_CMS=1` and the temporary administrator variables are present. Subsequent builds use the existing release and administrator. Operational intake and giving use their existing authorization gates.

## Homepage photo cards

Open the staff workspace and choose **Website settings → Homepage**. The card-count dropdown controls how many cards appear in the collage and reel. **Show all available cards** uses the complete list, and **Hide collage and reel** hides both card chapters. An empty card list uses the four original photographs. Add and reorder up to eight cards with an image, title and pop-up description. The card layout shows the current order, which cards will appear, and their pop-up text. The default postcard remains part of the last chapter.

Save the working settings, then open **Preview saved homepage** from Website settings or the staff dashboard. Choose Phone, Tablet or Desktop and jump directly to the collage, reel or the following chapter. The preview renders the saved draft with the real public layout and scroll animation. Publish the reviewed site to apply it to the public homepage. Media Library images require approval to appear in a release.

The card sizes, reveal timings, and reel travel are calculated from the displayed list. The photo dialog uses the same card data in the animated and reduced-motion layouts. The migration adds settings and versioned card rows. Apply the migration during the hosted build with the one-time `AASHRAYALAYA_MIGRATE_CMS=1` build variable.

Media Library shows a **Homepage crop preview** as soon as staff choose a photo. The collage, reel and expanded frames share their sizing with the homepage. Switch devices and change the preview card count to compare framing. Choose the subject on the source photo by clicking or using the arrow keys. Open **Precise focal point coordinates** to enter numeric values. These controls preview the selected file before saving and remain available on saved images.

During the reel, the photo under the mouse pointer at the start of the expansion carries into the following chapter. Keyboard focus or the card nearest the center supplies the choice when the pointer leaves the cards. A single choice persists through the handoff and reverse scroll until the visitor returns to the reel before the expansion.
