# Tetri portfolio case · execution plan

Prepared 2026-12-17. This is a handoff for a future executor. Research and a public loading probe are complete. No Tetri screenshots, media uploads, draft, publication or deployment were performed during planning.

## 1. Scope and evidence

Run this plan when assigned the Tetri draft. Deliver seven reviewed production images, seven mapped media IDs and one bilingual WordPress **portfolio draft**. The owner records and attaches the case video later. Leave any video already present untouched. A request to review this plan alone grants no permission to change the CMS.

| Source | What was verified |
|---|---|
| Local sibling `../../laravel/tetri` from the molecule root | `docs/CONTEXT.md` and `docs/tech.md` identify production. `routes/web.php` defines home, menu, category, dish and privacy. `app/Livewire/MenuGrid.php` distinguishes the all-menu and category layouts. |
| [Production homepage](https://tetri-cafe.ru/) and [menu](https://tetri-cafe.ru/menu) | Simferopol family café, playroom, booking, categories, stories and map. The menu lists 12 category groups at research time. The chosen child category and dish are linked on production. All five target page URLs returned HTTP 200. |
| [WebLaba portfolio](https://weblaba.ru/portfolio) and [REST records](https://api.weblaba.ru/wp-json/wp/v2/portfolio?per_page=100&_fields=id,slug,featured_media,portfolio_category) | 59 published records. 23 current and 36 legacy. No Tetri match in public slugs, titles or bodies. Private statuses and existing media need a fresh authorized check. |
| [Eco-hotel 13193](https://api.weblaba.ru/wp-json/wp/v2/portfolio/13193) | Landing 1578×5534 plus two gallery entries, listing and detail. Use this separation of home and inner pages. |
| [Residential development 13322](https://api.weblaba.ru/wp-json/wp/v2/portfolio/13322) and [public case](https://weblaba.ru/portfolio/prezentaczionnyj-mnogostranichnyj-sajt-zhilogo-kompleksa/) | No video. Featured image 13338, four gallery rows including home, no landing, mobile 383×7079, 1/2.3 and a bilingual signature. The Nuxt payload confirms the mobile slices and signature. Use this mobile pattern. |
| [Restaurant 4943](https://api.weblaba.ru/wp-json/wp/v2/portfolio/4943) | Legacy example with category and dish detail, older URL-valued rows. Reuse the page selection idea only. |

All 23 current cases have featured media. Nine combine landing and gallery, six use gallery only, eight use landing only. Seven have a long mobile screenshot. Fourteen have a video. In these examples the body typically introduces the project and goal, then explains design and implementation with concrete features. Use clean paragraphs and lists. Avoid copied HTML attributes from existing posts.

Reviewed featured images 13338 and 13237 are photographic device mockups. No Tetri cover artwork was supplied. Use an actual 16:9 homepage viewport as the proposed cover for the screenshot brief. This is a separate image from the full page. Use a user-supplied cover instead if one arrives before execution.

Read [case composition](../docs/CASES.md), [normalization](../app/domain/portfolio/normalizePortfolio.ts), [presentation](../app/domain/portfolio/presentation.ts), [hero](../app/domain/editorialHero.ts), [archive](../app/domain/portfolio/archive.ts) and [shelf selection](../app/domain/portfolio/shelf.ts) if the frontend changes. The local theme reference `../../archive-work/weblaba-rework/inc/` contains `acf-field-groups.php`, `acf-i18n-helpers.php` and `case-accent-color.php`. Its editor labels are hints. Confirm against live wp-admin. The archived PHP template does not control Nuxt layout.

## 2. Capture list

Use [tetri-shots.json](tetri-shots.json) as the exact manifest. It includes Russian alt text, page identity and zero-based field indices. All names below have the prefix `tetri-` and suffix `.png`. Use CSS pixels, zoom 100%, DPR 1. Viewport height is independent of the final image height.

| File stem | Production page | Viewport and extent | WordPress destination | Visual acceptance |
|---|---|---|---|---|
| 00-cover | [Home](https://tetri-cafe.ru/) | 1920×1080, first viewport only | Featured image | Full header, wordmark, café imagery, a visible frame in the central video, no animation in progress. Inspect a small 16:9 preview. |
| 01-home | [Home](https://tetri-cafe.ru/) | 1440×900, full | `landing_screen` | Hero → kids → menu preview → concept → stories → contacts, map and footer. All sections appear once. |
| 02-menu | [All menu](https://tetri-cafe.ru/menu) | 1440×900, full | Gallery row 1 | “ВСЕ МЕНЮ”, grouped previews, food photography and final group. No filter active beyond all. |
| 03-kids | [Category archive](https://tetri-cafe.ru/menu/detskoe-menyu) | 1440×900, full | Gallery row 2 | “ДЕТСКОЕ МЕНЮ” heading, selected category, four-column desktop grid and prices. |
| 04-dish | [Dish detail](https://tetri-cafe.ru/menu/detskoe-menyu/zaika-s-makaronami) | 1440×900, full | Gallery row 3 | “Зайка с макаронами”, breadcrumbs, photo, price, booking button and “Смотри также”. |
| 05-privacy | [Privacy](https://tetri-cafe.ru/privacy) | 1440×900, full | Gallery row 4 | Policy heading and text, contacts and footer. This is a standalone page. |
| 06-home-mobile | [Home](https://tetri-cafe.ru/) | 390×844, touch, full | `screen-mobile` | Closed mobile menu, booking control, entire continuous page, map and footer. No phone frame or cut-up pieces. |

Coverage is one desktop image per standalone page and one per distinct archive and detail template. The selected family-oriented sequence is menu → children's menu → dish. Other categories and dishes share the same templates. Anchors, sliders, stories, booking and banquet dialogs are states. Exclude pagination duplicates, admin, robots.txt and outbound links. Do not book a table. If a link disappears, follow a current category and a photographed dish in that same category. Update a working copy of the manifest including title, selector, alt and filenames, adjust both languages and record the substitution. Recheck new page types if routing changed.

## 3. Execute capture

1. Read [AGENTS.md](../AGENTS.md). Use `$weblaba-portfolio-case`. Work from the molecule root. Do not start local servers. Both sites are already live. Check the current git status. Keep all working material outside either repository.
2. Open a visible Herdr split. Report its ID and label to the user. Run the following shell commands inside that pane. Reuse a previous work directory only after checking its ledger. Replace the generated directory with that path when resuming.

```bash
ROOT="$PWD"
SKILL="$HOME/.codex/skills/weblaba-portfolio-case"
SHOTS="$ROOT/tasks/tetri-shots.json"
WORK="$(mktemp -d "$HOME/tetri-portfolio.XXXXXXXX")"
OUT="$WORK/originals"
printf '%s\n' "$WORK"
test -f "$SKILL/scripts/screens.cjs" && test -f "$SHOTS"
command -v chromium
export NODE_PATH="$HOME/.npm/_npx/e41f203b7505f1fb/node_modules"
node -p 'require.resolve("playwright")'
```

The Playwright path above worked during research. If absent, use another verified local install or run `npm install --prefix "$WORK/tools" --no-save playwright` followed by `export NODE_PATH="$WORK/tools/node_modules"`. A different Chromium path can be set with `export CHROMIUM="$(command -v chromium)"`. Never change app dependencies. If the skill is unavailable, the manifest and steps below also work with an equivalent browser capture tool.

3. Probe first. Correct errors before capture. The two commands are separate phases.

```bash
node "$SKILL/scripts/screens.cjs" "$SHOTS" --probe
```

```bash
node "$SKILL/scripts/screens.cjs" "$SHOTS" --capture "$OUT"
```

4. The helper uses fresh signed-out contexts and reduced motion before navigation. Tetri's `resources/js/section-entrance.js` finishes sections in that mode. With an alternative tool, wait for fonts, scroll down in overlapping steps, wait for lazy images, videos and the map, then return to the top. Wait for `[data-entrance]`, `[data-header-entrance]`, `[data-hero-entrance]` and `[data-hero-bg]` when present to reach `data-state="done"`. Confirm the top of the document. Capture full pages at the original viewport. Enlarging the viewport to the document height changes hero and sticky geometry.
5. The initial probe measured desktop heights near 4388, 6304, 2121, 2021 and 1260 px in manifest order, mobile near 5855 px. These are comparison points. Re-check actual live heights. Short waits caused incomplete menu photos and hero video. Confirm `badImages=0`, `badVideos=0`, `pending=0`, no horizontal overflow and valid map tiles. Inspect video states as [readyState, error code]. The repeat probe loaded all 39 menu images. On both full homepages one story reported [2,3], a current frame with a decode error. Inspect the story strip visually in both files. If a thumbnail is black, use a browser that can decode the source, then recheck before upload. Never hide a broken asset or change production for a shot.
6. Review all seven originals individually, including mid-page and bottom crops at 100%. On desktop check overlapping sticky `#menu-preview` and `#concept`, then `#stories` and `#contacts`. Check text edges, carousel position, header duplication, food images, blank strips, stale maps and the full footer. Leave the normal privacy notice in the footer. If wrong, reshoot the affected file into a fresh directory, for example `node "$SKILL/scripts/screens.cjs" "$SHOTS" --capture "$WORK/retry-1" tetri-02-menu.png`. Existing names are preserved. Keep only the reviewed version in the upload set.
7. Record the original hashes from `capture.ndjson` and review dimensions via `magick identify -ping -format '%f %wx%h %b\n' "$OUT"/*.png`. Use lossless originals if accepted. For an upload size issue, keep the PNG and make a WebP copy with `magick "$OUT/tetri-02-menu.png" -quality 92 "$WORK/tetri-02-menu.webp"` if the library accepts WebP. Preserve pixel dimensions and review small type. Record any filename change. No device mockup generation, no standalone video export.

## 4. Prepare the draft content

Use these proposed values for a new draft. Preserve owner changes when resuming. Verify the claims against the actual captures. Use one post for both languages. Keep headings and bullet lists semantic. Do not copy existing cases' generated classes, inline styles, tracking attributes or comments.

| Setting | Proposed value |
|---|---|
| Post type / status | `portfolio` / `draft` |
| Title | Сайт семейного кафе «Тетри» с интерактивным меню |
| Slug | `tetri`, provided it is free |
| Page title (EN) / `post_title_en` | Tetri family café website with an interactive menu |
| Order | `0`, keep the default date. Sorted by menu_order ascending, then date descending. |
| Portfolio category | Leave empty for current work. The only observed term was `legacy` (ID 124). Never create a “current” term. |
| Tags | Suggested existing tags Backend, CMS, Frontend, UI/UX as in case 13289. Verify current names, use no new taxonomy entries. WordPress is WebLaba's CMS, not Tetri's stack. |
| `client` / `client_en` | Семейное кафе «Тетри» / Tetri family café |
| `project_url` | `https://tetri-cafe.ru/` |
| `technologies` and `technologies_en` | Laravel, Filament, Livewire, Blade, Alpine.js, Tailwind CSS, GSAP, Swiper |

The structured facts above are an editorial choice. At review time, only four current posts filled Client and none filled Project URL or Technologies. These fields are supported by [CaseFacts](../app/components/case/CaseFacts.vue). They are useful here because the production URL and stack are known. Client denotes the public café brand. Leave it empty if editorial convention requires a confirmed contracting entity. Keep the excerpt empty. Nuxt takes SEO prose from the body.

### RU · post body

Use the following as paragraphs and a native bullet list. Bold labels are formatting instructions. Avoid a second H1.

**Проект** — сайт семейного кафе «Тетри» в Симферополе. Родителям важно заранее увидеть, где будут играть дети, что можно заказать ребёнку и как забронировать стол.

**Задача** — связать знакомство с кафе и выбор блюд так, чтобы к бронированию можно было перейти и с главной, и прямо из меню.

**Как устроен сайт**

- **Знакомство с кафе.** На первом экране название «Тетри» сочетается с вертикальным видео. Ниже гости видят игровую комнату, разделы меню и фотографии зала. В конце страницы собраны карта и контакты.
- **От категории к блюду.** В общем меню показаны подборки из разных разделов. Например, родители могут открыть детское меню, выбрать «Зайку с макаронами», посмотреть фотографию и цену, а затем сравнить блюдо с другими вариантами.
- **Бронирование.** Кнопка в карточке блюда открывает форму поверх страницы. Гость указывает дату и число гостей, оставляет телефон и при желании добавляет комментарий.
- **Редактирование меню.** В панели Filament команда кафе управляет категориями, блюдами и историями. У каждой категории и каждого блюда есть собственная ссылка, которой можно поделиться.

### EN · Intro text (EN) / post_content_en

**Project** — a website for Tetri, a family café in Simferopol. Before a visit, parents want to see the playroom, find something their children will enjoy and reserve a table.

**Goal** — let guests explore the café and book a table from the homepage or while browsing dishes.

**How the site works**

- **A look inside.** The opening screen pairs Tetri’s name with a portrait video. Further down, guests can explore the playroom, browse menu categories and see the dining room. A map and contact details close the page.
- **From category to dish.** The main menu shows selections from each category. Parents can open the children’s menu, choose Bunny with Pasta, check its photo and price, then compare it with other dishes.
- **Reservations.** A button on the dish page opens a booking form over the menu item. Guests can enter their preferred date, party size and phone number and add a note.
- **Menu management.** Café staff use Filament to manage categories, dishes and stories. Each category and dish has its own shareable link.

### Mobile signature · two separate rich-text fields

RU `podpis_vozle_mokapa_mobily_pravo`

На телефоне кнопка бронирования остаётся на виду в шапке, а навигация открывается по нажатию. Карточки разделов меню можно листать свайпом. Внизу страницы рядом с картой собраны адрес и телефон кафе.

EN `podpis_vozle_mokapa_mobily_pravo_en`

On phones, the booking button stays visible in the header while the navigation opens on tap. Guests can swipe through menu categories and find the café’s address and phone number next to the map at the bottom of the page.

## 5. WordPress execution

1. Confirm this run includes permission to upload and save a draft. Open [Portfolio admin](https://api.weblaba.ru/wp-admin/edit.php?post_type=portfolio) in the authorized WebLaba session. Never use Tetri's Filament admin. If login is required, request user sign-in without collecting credentials. Keep all reviewed files and text ready. Never paste secrets into a command or log.
2. Check All, Drafts, Pending, Scheduled, Private and Trash for `tetri`, `Тетри` and `tetri-cafe.ru`. Search [Media](https://api.weblaba.ru/wp-admin/upload.php) for `tetri` and each filename. Public search alone misses drafts. Reconcile any earlier run by ID and content. Do not touch a published case, restore trash or create a suffixed duplicate to bypass a slug collision.
3. For a new record choose Add New under Portfolio. Enter the RU title, save as draft, set the slug, save again. Record the numeric post ID and edit URL in `$WORK/ledger.md`. On resume reopen the verified draft and compare its modified time, media and fields with the ledger. Preserve later human edits. If two records compete, stop only the affected writes and report both IDs.
4. Upload one approved file at a time through Media Library or the editor media picker. For each file record `file | sha256 | role | attachment ID | actual source URL | stored W×H | alt | uploaded/reused`. Use the manifest's alt text on new files. Select via Library for every subsequent use. An “Uploaded to” relationship alone does not populate any ACF field. Avoid editing shared media. If a timeout occurs, check the library and draft before retrying. Never re-upload the entire set.
5. Check every attachment's full file and dimensions. Watch for an automatically scaled tall image, unreadable text or a cropped bottom. Compare its width and aspect to the approved source. If altered, inspect the original and the editor's size choices. Resolve per file without changing CMS settings. Avoid attaching a broken version. Record the issue if unresolved.
6. In the native editor enter the RU body as paragraphs and a list. Fill the English tab's Page title and Intro text with the full English versions. Set the facts and tags above. Use visual rich text in visual mode. Do not paste raw Markdown markers, a second copy of the screenshots, a video embed or a second language into the RU body.
7. Set Featured image to 00. In Case Fields apply the table below. Use actual attachment IDs from the ledger. Do not hardcode reference post IDs or image URLs. After each picker selection check its filename or ID. UI labels come from the local theme. Verify field names in the live editor if labels differ.

| Case Fields control | Exact name | Value |
|---|---|---|
| Desktop / landing screen | `landing_screen` | 01 only |
| Gallery → Add image → Image | `repeater[0].repeater_field` | 02 only |
| Gallery → Add image → Image | `repeater[1].repeater_field` | 03 only |
| Gallery → Add image → Image | `repeater[2].repeater_field` | 04 only |
| Gallery → Add image → Image | `repeater[3].repeater_field` | 05 only |
| Full mobile screenshot (slice grid) | `screen-mobile` | 06 only, one long image with dimensions |
| Slice block ratio | `block_ratio` | Choose `1/2.3` after selecting 06 |
| Mobile mockup | `screenshot_image` | Empty. This control is for a separate finished composite. |
| Mobile mockup signature and EN | `podpis_vozle_mokapa_mobily_pravo` and `_en` variant | Corresponding mobile prose from section 4 |
| Case accent background, Keep custom color | `case_dark_bg_color`, `case_dark_bg_color_lock` | New draft starts empty and unlocked. Check computed color after saving media. Do not copy a locked color from another case. |
| Video | `video` | Owner's field. Skip entirely, including retries. |

8. Save **draft**, wait for completion and reload the edit screen. Recheck all values including English text. If accent is empty after the first save with media, verify the sources, reopen and save once more if the draft has not changed. The theme reference uses `save_post_portfolio`. Report missing auto-color if it persists. Do not introduce a manual color or frontend change to conceal it.
9. Public `OPTIONS /wp-json/wp/v2/portfolio` exposed `acf` with an empty list of writable properties during research. Use wp-admin by default. A GET image object is a read representation. Never replay it as a write payload. If using a separately confirmed writable integration, verify the field types and attachment IDs on the target draft before relying on it. Do not modify the ACF group or REST configuration.

## 6. Acceptance and handoff

- [ ] Exactly one matching `portfolio` draft, expected title and slug, no legacy term. Record edit URL. No public publish, push, deploy or change to either site's code.
- [ ] Seven unique media IDs in the ledger. Reopen each image and confirm file, alt, aspect and stored dimensions. Identify any optimized upload copies. Confirm no visible blank map, stories, menu photos, mobile footer or duplicated headers.
- [ ] Featured 00, landing 01, gallery 02 → 03 → 04 → 05, mobile 06, ratio 1/2.3. No duplicate homepage row, no mockup. Owner's video field untouched.
- [ ] Check the authorized edit response if available via `GET /wp-json/wp/v2/portfolio/<id>?context=edit&_embed=wp:featuredmedia,wp:term`. Verify status, featured_media, tags, category, RU body and saved ACF. Match image objects by ID, legacy strings by resolved URL. Confirm English title priority `meta.weblaba_title_en` → `meta.post_title_en` → `acf.post_title_en` and body `meta.post_content_en` → `acf.post_content_en`. If access or embedding is unavailable verify via reopened editor and library, and label the untested part.
- [ ] Expected Nuxt composition with both signatures and no mockup is hero using featured image → 01 Overview with facts → 02 Interface → 03 Mobile text → 04 Slices → 05 Next. Interface lightbox order is home, full menu, category, dish, privacy. Desktop columns may reorder visually. The mobile image needs positive width and height. For 390×5855, `ceil(5855 / (390 × 2.3))` gives seven cells. Use actual stored dimensions.
- [ ] If an authorized preview exists, test both languages and sizes, archive cover, image navigation, slices and external link. A normal public Nuxt page cannot preview this draft. Do not publish for testing. Public paths after a separately authorized release would be `/portfolio/tetri` and `/en/portfolio/tetri`. WordPress publishing alone cannot refresh [strict SSG](../docs/DEPLOY.md).
- [ ] Return a Russian report with status, edit link, local directory, seven field-to-ID mappings, failed or skipped checks and any deviations. Point the owner to Case Fields → Video. Close only your own Herdr split after completion.

If CMS access is missing, hand off the local assets, ledger, copy and unresolved permission. If an upload or save partially succeeds, keep the known IDs, reread the saved state and retry only missing values. Never delete or overwrite unrelated content.
