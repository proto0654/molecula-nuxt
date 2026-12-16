# Content pipeline (WordPress → Nuxt)

Headless consumption of production WordPress REST. WP remains source of truth; the Nuxt app never invents CMS data.

## Flow

```
pages / composables
  → app/api/*          (ofetch; no REST URLs in components)
  → app/domain/*       (normalize raw → Case / Service / AboutPage / ContactPage / HeroTag[] / NavigationMenu)
  → app/types/wp/*     (raw + domain types)
  → components/archive/* + components/service/*  (editorial listing + detail repeaters)
  → components/case/*     (conditional case blocks)
  → components/about/*    (about photo / skills / CTA on archive layout)
  → components/contact/*  (contact archive rows)
```

Live response notes: [`api-real-response.md`](api-real-response.md).

## API layer (`app/api/`)

| Module | Role |
|--------|------|
| `client.ts` | `wpFetch` / `wpFetchPaginated` + pagination headers; **prod client blocked** (SSG) |
| [`collections.ts`](../app/api/collections.ts) | shared 100-record limit, complete post batches, validated build-time slug pagination |
| `portfolio.ts` | list page, posts by ids, case by slug, categories, slim index, slugs |
| `services.ts` | posts by ids, service by slug, slim index, slugs |
| `options.ts` | ACF theme options (`/acf/v3/options/options`) — RU chrome for services + contacts + hero tag cloud |
| `menus.ts` | `menus/v1` only (core `/wp/v2/menus` is 401) |
| `pages.ts` / `media.ts` | page by slug (`_embed=wp:term` for about tags) / media |

Base URL: `runtimeConfig.public.wpApiBase` (`NUXT_PUBLIC_WP_API_BASE`). Build/prerender falls back to env via `getWpApiBaseFromEnv()`.

## Normalization

Shared media/text helpers live in [`app/domain/wp/`](../app/domain/wp/) (`emptyToNull`, ACF image, featured embed, tag names from `_embedded["wp:term"]`, orphan-preposition glue).

[`fixOrphanPrepositions`](../app/domain/wp/fixOrphanPrepositions.ts) glues short RU/EN particles (1–2 letters RU; short EN words incl. `the`/`and`/`for`) to the next word with `\u00A0`. Lookbehind keeps adjacent shorts (`of the`) in one pass; already-glued NBSP is idempotent. Apply **after** [`htmlToPlainText`](../app/domain/wp/htmlPlain.ts) / `stripTags` — that helper collapses `\s` (including NBSP) back to regular spaces. Wired on: case/service archive + detail titles (`archiveTitlePlain` / `serviceArchiveTitlePlain`), prev/next labels (`DetailNav`), service offer titles (normalize), hero USP (`UspHeadline` after uppercase), atom typewriter blurb (`AtomLabel` before soft-wrap; wrap must not split on NBSP).

[`normalizePortfolioPost`](../app/domain/portfolio/normalizePortfolio.ts) maps `WpPortfolioPost` → `Case`.

[`normalizeServicePost`](../app/domain/services/normalizeService.ts) maps `WpServicePost` → `Service`. Empty `service-repeater` → `[]` (hide offers). Offer titles run through `fixOrphanPrepositions`. Offer anchors: slug from `cf_title`, else `usluga-{n}`, collisions `-2`, `-3`. `cf_features` and `service-thumb` are ignored. Featured image is stored for the archive specimen; service detail does not render it.

[`normalizeAboutPage`](../app/domain/about/normalizeAbout.ts) maps page `about` → `AboutPage`. Empty `about-repeater` → `[]` (hide skills) — **no PHP demo-skill fallback**. Empty photo → no placeholder image.

The About intro introduces the author and the types of projects he takes on.
Use the WordPress repeater for business needs, examples and ways of working.
Keep the technology summary last by ordering the rows in the editor.
Edit the corresponding `about-repeater` and `about-repeater_en` rows together when
changing both languages; each row has its own title and rich-text body. Regenerate and
deploy the static site to publish the changes.

[`normalizeContactPage`](../app/domain/contacts/normalizeContacts.ts) maps ACF options → `ContactPage`. Empty / false `weblaba_contacts` → `[]` (no PHP Telegram+phone fallback). Rows without `label` or `url` are dropped; unknown `icon` → `link`. RU only.

[`normalizeHeroTagCloud`](../app/domain/hero/normalizeHeroTagCloud.ts) maps ACF `hero_tag_cloud` → `HeroTag[]`. Empty / false repeater → `[]`. Rows without `label` are dropped; unknown `tier` → `secondary`. Rendered as a decorative Troika cloud around the molecule ([`TagCloud.ts`](../app/lib/molecular/TagCloud.ts)).

**EN fields are typed on raw ACF and resolved on `/en/*` routes** (`pickLocalized`, RU fallback) — see [EN fields](#en-fields-en-uselocale).

Rules:

- Absence stays `null` / `[]` — never placeholder objects that break `v-if`
- ACF media/repeater `false` → `null` / `[]`
- Empty text `""` → `null`
- Image `sizes`: string URL keys only (no invented WebP); `sizeWidths` from ACF `*-width` / embed `media_details` for `srcset`
- [`normalizeAcfImage`](../app/domain/wp/normalizeMedia.ts): ACF image object **or** bare URL string (portfolio `repeater_field` often returns strings). String → `url` only; `id` optional on `CaseImage`
- Display: `caseImageUrl` + optional `caseImageSrcSet` (null if &lt;2 candidates) — hero, gallery, archive specimens, lightbox; CaseSlices CSS background unchanged
- Prev/next: slim index sorted `menu_order ASC`, then `date DESC` ([`getCasePosition`](../app/domain/portfolio/adjacent.ts)) — **within shelf** (`current` vs `legacy` via `portfolio_category`); not archive-page array index. Slim `_fields` include `title` + `portfolio_category` for shelf filter ([`shelf.ts`](../app/domain/portfolio/shelf.ts)).
- Archive listing uses the same slim sort, then `include` + `orderby=include` for the current page. Row numbers are 1-based positions in that index.

## Routes

| Route | Source |
|-------|--------|
| `/` | Molecular hero (`ClientOnly` → `MolecularHero`) |
| `/portfolio` | `usePortfolio({ shelf: 'current' })` — full-shelf SSG payload, client `?page=` slice; editorial rows; cross-link to legacy shelf |
| `/portfolio/legacy` | `usePortfolio({ shelf: 'legacy' })` — same pattern for `portfolio_category: legacy`; cross-link back to current |
| `/portfolio/[slug]` | `CaseShell` + [`usePortfolioCaseNav`](../app/composables/usePortfolioCaseNav.ts) (CASE / NN + prev/next within shelf) + video hero + case accent + Overview / Interface (`landing_screen`+repeater) / Mobile / Slices / NEXT; archive return (Index, footer, hero menu «Портфолио») restores shelf + pagination when opened from archive row |
| `/services` | `useServices(page)` — full-list SSG payload, client `?page=` slice; editorial rows **without** the case visual system; same archive pagination scroll gate |
| `/services/[slug]` | `ArchiveShell` (`SERVICE / NN`) + Index kicker + title/tags + intro + offer repeater (`archive-list` rows: index, price meta, hover line/arrow, body + order CTA) + [`ArchiveDetailNav`](../app/components/archive/DetailNav.vue) |
| `/about` | `ArchiveShell` + Index kicker + title/tags + optional photo + intro + numbered project examples and capabilities (`archive-list`) + CTA → `/contact` |
| `/contact` | `ArchiveShell` + Index kicker «Контакты» + intro (`contact_popup_text`) + optional H2 (`contact_popup_title`) + contacts (`ContactArchiveRow` / `archive-list`) |
| `/privacy-policy` | WP page `privacy-policy` on `ArchiveShell`; linked from footer cookie HTML; prerendered + sitemap |

Hero: video only (flat). Interface = `landing_screen` (index 0) + repeater — desktop always 3 flex cols via `balanceCaseScreenColumns` (first screen pinned in col0; taller stacks prefer earlier cols, then equalize); &lt;1024: 2-col CSS masonry. Section numbers sequential among visible blocks (`getCaseComposition`, including NEXT).

Service detail composition: Index kicker + `SERVICE / NN` when indexed → intro if content → offers if rows (`services_section_heading` H2 only when both heading and rows exist) → NEXT via `ArchiveDetailNav` with `sectionIndex={1}` (case-style `01 / См. также` rail) + service next/prev labels. Price in row meta (`от` + amount); order CTA in row body when `cf_price` is set. Chrome strings from theme options: `services_section_heading`, `services_price_from` (fallback «от»), `hero_order_label` (fallback «Заказать»), `services_nav_next_label` / `services_nav_prev_label` (fallback «Следующая/Предыдущая услуга»).

About rows use the shared [listing reveal](MOTION.md) for the divider, number, title and description. The H2 requires both `about_section_title` and rows. The CTA uses the same reveal sequence when `about_cta_label` is set.

About links to the services archive alongside its contact CTA. Service details link
back to About before detail navigation. These are locale-aware `NuxtLink` routes,
so the persistent molecule receives the same route changes as header navigation.
About intro and repeater text can also contain app-relative service links such as
`/services/web-dev`. The About page localizes these links and routes ordinary clicks
through Nuxt, while modified clicks retain native browser behavior.

Contact order: Index kicker + H1 → intro if text → optional H2 + contacts if rows. Detail repeaters use `archive-row--detail` (dividers between items only — no bottom hairline on last row).

SEO: [`usePageSeo`](../app/composables/usePageSeo.ts) on all routes — title (`— WebLaba` suffix except home full title), description, OG/Twitter, canonical. Home copy in [`homeSeo.ts`](../app/domain/seo/homeSeo.ts) (from live weblaba.ru Yoast). WP titles/excerpts via [`htmlToPlainText`](../app/domain/wp/htmlPlain.ts) (entity decode). Build writes `robots.txt` + `sitemap.xml` — see [`SEO.md`](SEO.md).

## Hero navigation copy

Molecular hero nav labels, atom captions, typewriter blurbs, and USP headlines: structure in [`navStructure.ts`](../app/lib/navigation/navStructure.ts) / empty copy in [`navigationConfig.ts`](../app/lib/navigation/navigationConfig.ts); live merge from the five WP navigation pages via [`useMoleculeHeroNav`](../app/composables/useMoleculeHeroNav.ts). Blurb verbs + HUD chrome strings: Theme Options ([`THEME_OPTIONS.md`](THEME_OPTIONS.md)). `moleculeConfig` atom captions resolve from nav `label` via `getItemByAtomId` — do not duplicate label strings elsewhere.

Decorative tag cloud around the molecule: ACF options `hero_tag_cloud` via [`useHeroTagCloud`](../app/composables/useHeroTagCloud.ts) → [`TagCloud`](../app/lib/molecular/TagCloud.ts). Not interactive.

| Field | Rendered as | Fallback | Live WP |
|-------|-------------|------------------|---------------------|
| `label` | Nav rail, 3D atom caption | `navigationConfig.items[].label` | Page `post_title` |
| `blurb` | Typewriter under atom on commit | part 1 + `blurbCta` in config; verb from [`buildAtomBlurb`](../app/lib/navigation/buildAtomBlurb.ts) | Page ACF `hero_blurb` + `hero_blurb_cta` |
| `usp` | HUD headline after focus settle | hardcode | Page ACF `hero_usp` |

Blurbs: part 1 + Options verb + `blurbCta` via [`buildAtomBlurb`](../app/lib/navigation/buildAtomBlurb.ts) / `navBlurbCta` (punct tails glue; else space). Hub (`home`) leaves CTA empty — no click/tap invite. Other pages author `, чтобы …` + object (~15–22 chars). Live seed + EN pairs: [`HERO_WP_FIELDS.md`](HERO_WP_FIELDS.md).

WP field spec + import: [`HERO_WP_FIELDS.md`](HERO_WP_FIELDS.md).

Hero wiring: [`WEBGL_HERO.md`](WEBGL_HERO.md) § Navigation.

Presentation helpers: [`app/domain/portfolio/presentation.ts`](../app/domain/portfolio/presentation.ts) (hero kind/layout, `getCaseComposition`, image URL, slice layout, `balanceCaseScreenColumns`). Archive row helpers: [`archive.ts`](../app/domain/portfolio/archive.ts) (`NN`, specimen, meta fallback). Service archive: [`app/domain/services/archive.ts`](../app/domain/services/archive.ts) (featured specimen, tags meta or chrome «Услуга»). Does not change the `Case` model shape beyond normalize mapping.

## EN fields (`/en/` + `useLocale`)

On `/en/*` routes, normalizers read `*_en` ACF pairs with RU fallback (`pickLocalized`). RU routes stay RU-only.

| Surface | RU | EN (raw) | Resolve |
|---------|-----|----------|---------|
| Service title | `title.rendered` | `acf.post_title_en` / `meta.weblaba_title_en` | `weblaba_title_en \|\| post_title_en`, else RU |
| Service intro | `content.rendered` | `acf.post_content_en` | EN if non-empty, else RU |
| Offers | `service-repeater` (`cf_title`, `cf_text`, `cf_price`) | `service-repeater_en` (`cf_*_en`) | localized repeater; **price prefers RU `cf_price`** (₽) |
| Service chrome | `services_section_heading`, `services_price_from`, `hero_order_label` | `*_en` on the same options keys | localized option |
| About title / intro | page title / content | `post_title_en`, `post_content_en` | same as service |
| About skills / CTA / H2 | `about-repeater`, `about_cta_label`, `about_section_title` | `about-repeater_en`, `*_en` | localized; photo has no EN pair |
| Contacts | `weblaba_contacts.label`, `contact_popup_title`, `contact_popup_text` | `label_en`, `contact_popup_*_en` | localized option / row |
| Trap | — | EN repeater without `post_title_en` / `post_content_en` | hero stays RU |

Mobile field mapping (cases): slices from `screen-mobile` (`block_ratio` defaults to `1/2.3`); composite mockup from `screenshot_image` whenever set (can coexist with slices); signature `podpis_vozle_mokapa_mobily_pravo` beside mockup, or its own section before slices when slices-only. Filled media/signature is never discarded.

## Prerender / Pages

**Strict SSG for CMS text:** production browser never calls `api…/wp-json`. WordPress REST runs only during `nuxt generate` (and `nuxt dev`). Content updates require push / `workflow_dispatch` → generate → deploy. Media `src`/`srcset` still point at `api.weblaba.ru/wp-content/…` (URLs baked into HTML).

[`nuxt.config.ts`](../nuxt.config.ts) `nitro:config` queues:

- publish slugs → `/portfolio/{slug}`, `/services/{slug}` (+ `/en/…`)
- archive bases `/portfolio`, `/portfolio/legacy`, `/services` (+ EN); `?page=N` slices the **full shelf payload** client-side (Nitro skips query-string prerender routes)

`experimental.sharedPrerenderData` + `preferStaticCachedData` reuse payload across routes. `wpFetch` throws on production client if anything tries a live REST call.

Slug discovery fails the build on network errors, malformed responses, missing pagination
headers, duplicate slugs, or a collection changing between pages. Each request has a 15s
timeout and up to two retries for transient failures. A successful empty collection with
zero pagination totals is valid. Route counts are derived from the current CMS response,
never a historical minimum.

Full archive posts are fetched sequentially in batches of at most 100 by
[`collectPostsByIds`](../app/api/collections.ts), then restored to the requested ID order.
Missing IDs or a failed batch reject the operation; no partial archive is returned as a
success. The fallback without `orderby=include` only applies when WP explicitly rejects
that parameter. A post unpublished between index and content reads requires a new build.

At the end of static prerendering, [`verify-static.mjs`](../lib/verify-static.mjs) verifies
every queued route's HTML and extracted payload. It checks the inline Nuxt payload too:
`useAsyncData` errors live in HTML even when `_payload.json` looks successful. The build
fails on missing files or serialized errors. Successful verification writes
`.output/prerender-routes.json` outside the public directory; `npm run verify:ssg` repeats
the check before deployment. Regression coverage runs with `npm test`.

Deploy: [DEPLOY.md](DEPLOY.md) — production [weblaba.ru](https://weblaba.ru) via [deploy-production.yml](../.github/workflows/deploy-production.yml); preview [proto0654.github.io/molecula-nuxt](https://proto0654.github.io/molecula-nuxt/) via [deploy.yml](../.github/workflows/deploy.yml) (`NUXT_PUBLIC_INDEXABLE=false`). WP API: `https://api.weblaba.ru/wp-json`.

## Gotchas

- Components must not call WordPress URLs directly.
- **Molecule hero copy on production** updates only after `generate` + deploy (strict SSG). Editing WP `hero_*` alone does not change weblaba.ru until the next push / `workflow_dispatch`.
- `footer_cookie_notice` may arrive as a single WYSIWYG `<p>…</p>` — `unwrapOuterParagraph` strips the outer tag before `v-html` in a block host (avoids nested `<p>` hydration mismatches). [`SiteFooterLegal`](../app/components/site/SiteFooterLegal.vue) hosts cookie HTML in a `div`.
- Document scroll is locked only on home (`html.hero-lock`); portfolio/case pages scroll normally. `html` uses `scrollbar-gutter: stable both-edges` ([`main.css`](../app/assets/css/main.css)) so scrollbar appearance does not shift layout on route change.
- Case visual system: [`CASES.md`](CASES.md) / [`case.css`](../app/assets/css/case.css). Archive listing + detail repeaters: [`archive.css`](../app/assets/css/archive.css). Services + about editorial tokens: [`services.css`](../app/assets/css/services.css). About photo: [`about.css`](../app/assets/css/about.css). Shared footer nav: [`DetailNav.vue`](../app/components/archive/DetailNav.vue) auto-imports as **`ArchiveDetailNav`**. Keep conditional rendering; absence stays `null` / `[]`. No Three.js on archive, case, service, about, or contact pages.
- Case/service Index archive href: SSR-stable base path; `sessionStorage` pagination applied after mount ([`CaseShell`](../app/components/case/CaseShell.vue) / [`DetailNav`](../app/components/archive/DetailNav.vue)) — avoids hydration mismatch.
- Service archive return uses session key `wl:archive-return:services` (portfolio keeps `wl:archive-return`).
- `wpFetch` must not call `useRuntimeConfig()` after `await` inside `useAsyncData` (NUXT_E1001). Resolve base via `tryUseNuxtApp()?.$config` with env fallback ([`client.ts`](../app/api/client.ts)).
