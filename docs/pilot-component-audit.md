# Pilot component audit

Audited the 108 live Backroads UI Pilot examples against the [Orca style guide](orca-style-guide.md), the architecture, color and accessibility guides in the [local docs](http://backroads-ui.test/dist/index.html), and the Blade files on `visitmt_pilot` main at `cfcbe6d1`. All 116 files under `resources/views/components` map to example pages. Shared partials are exercised through their parent examples.

## Remediation

- Backroads fixes cover mobile contact visibility, repeatable anchors and vote groups, registered Alpine behavior, slider limits, result announcements, responsive images and the video description. The layout example includes a skip link and one main landmark.
- Component examples show the LESS source they use. Hero, tile, film, slider, map, sticky navigation and other distinct styles have their own plugin files. Examples still reuse the existing Orca grid, stack, control rows and color utilities.
- The shared photo treatment gives white text at least 6.13:1 over a pure white crop using the lightest point of its scrim. The flip-card treatment gives 5.52:1 under the same worst-case calculation. Pointer targets were enlarged for the footer logos, social controls and menu tiles. Inline links and labeled radios are evaluated against their applicable sizing exceptions.
- Chrome checks covered 108 previews at 320 and 1280 CSS pixels. Repeated itinerary and booth links resolved inside their own instances. Separate vote forms retained independent selections. Keyboard and interaction checks covered the mobile menu, film focus return, pagination, announcements, map alternatives and local form validation. A local newsletter fixture verified HTTP 422 field errors, retry after service failure and success.
- Production integration remains open. Chrome rejected the local VisitMT certificate. With writable temporary Laravel storage, 104 Pilot tests passed and one failed. The native footer render test hits an undefined `$errors` variable in the separate VisitMT newsletter Blade template. Live form submissions, published CMS crops and full screen-reader workflows still need verification with the consuming application.

## Audit findings

The table preserves the original findings for traceability. **Fixed** marks the original implementation gaps addressed in Backroads. **Review needed** identifies integration or manual checks from the original audit. The preview checks do not establish WCAG conformance for published pages.

## Existing site patterns

| Component | Status | Finding |
|---|---|---|
| [Site header](http://backroads-ui.test/dist/components/pilot-site-header.html) | Review needed | Desktop Escape behavior verified on the shared header. Check the full mobile keyboard path. Check the pointer-target spacing or inline/label exception. |
| [Mega menu](http://backroads-ui.test/dist/components/pilot-mega-menu.html) | Review needed | Escape closed the panel and returned focus to Things To Do. Review small links and the full keyboard path. Check the pointer-target spacing or inline/label exception. |
| [Site footer](http://backroads-ui.test/dist/components/pilot-site-footer.html) | Review needed | Check the pointer-target spacing or inline/label exception. Check contrast manually where axe returned an incomplete result. |
| [Campaign hero](http://backroads-ui.test/dist/components/pilot-campaign-hero.html) | No issue found | No issue surfaced in the preview markup review and automated checks. |
| [Editorial highlight](http://backroads-ui.test/dist/components/pilot-editorial-highlight.html) | No issue found | No issue surfaced in the preview markup review and automated checks. |
| [Story collection](http://backroads-ui.test/dist/components/pilot-story-collection.html) | No issue found | No issue surfaced in the preview markup review and automated checks. |
| [Directory filters](http://backroads-ui.test/dist/components/pilot-directory-filters.html) | Review needed | Exercise the complete query, empty state, reset and result announcement with real listings. |
| [Directory results](http://backroads-ui.test/dist/components/pilot-directory-results.html) | Review needed | Verify grid-to-map focus, the equivalent text path and load-more focus with real listings. |
| [Events search](http://backroads-ui.test/dist/components/pilot-events-search.html) | Review needed | Verify date range errors, filter announcements and keyboard focus against current events. |
| [Newsletter signup](http://backroads-ui.test/dist/components/pilot-newsletter-signup.html) | Review needed | The preview uses local response handling. Verify invalid input, server errors and successful submission in Pilot. Check contrast manually where axe returned an incomplete result. |
| [Editorial introduction](http://backroads-ui.test/dist/components/pilot-editorial-introduction.html) | Review needed | Check contrast manually where axe returned an incomplete result. |
| [Quick contact bar](http://backroads-ui.test/dist/components/pilot-quick-contact-bar.html) | Fixed | All three actions remain visible at narrow widths. |

## Layout and content

| Component | Status | Finding |
|---|---|---|
| [Row](http://backroads-ui.test/dist/components/pilot-row.html) | Review needed | Uses Orca named spans and responsive variants. The LESS example now calls the existing horizontal padding utility. Check contrast manually where axe returned an incomplete result. |
| [Column](http://backroads-ui.test/dist/components/pilot-column.html) | Review needed | Replaced the unstyled rich-text class with the Backroads rich-text component. Check the pointer-target spacing or inline/label exception. Check contrast manually where axe returned an incomplete result. |
| [Color block](http://backroads-ui.test/dist/components/pilot-colorblock.html) | Review needed | Check contrast manually where axe returned an incomplete result. |
| [Floating box](http://backroads-ui.test/dist/components/pilot-floating-box.html) | No issue found | No issue surfaced in the preview markup review and automated checks. |
| [Heading](http://backroads-ui.test/dist/components/pilot-heading.html) | No issue found | Replaced the unstyled heading-as-text class with existing serif and size utilities. |
| [Heading H1](http://backroads-ui.test/dist/components/pilot-h1.html) | No issue found | Uses a native H1 for the page title. |
| [Heading H2](http://backroads-ui.test/dist/components/pilot-h2.html) | Review needed | Check contrast manually where axe returned an incomplete result. |
| [Heading H3](http://backroads-ui.test/dist/components/pilot-h3.html) | Review needed | Check contrast manually where axe returned an incomplete result. |
| [Heading H4](http://backroads-ui.test/dist/components/pilot-h4.html) | Review needed | Check contrast manually where axe returned an incomplete result. |
| [Rich text block](http://backroads-ui.test/dist/components/pilot-wysiwyg.html) | Review needed | Uses Backroads rich text spacing and link treatment. Check the pointer-target spacing or inline/label exception. Check contrast manually where axe returned an incomplete result. |
| [Pilot button](http://backroads-ui.test/dist/components/pilot-button.html) | No issue found | Uses the shared button base with destination links and Orca variants. |
| [Pilot icons](http://backroads-ui.test/dist/components/pilot-icons.html) | Review needed | Check contrast manually where axe returned an incomplete result. |
| [Large quote](http://backroads-ui.test/dist/components/pilot-large-quote.html) | Review needed | Check contrast manually where axe returned an incomplete result. |
| [Accent list](http://backroads-ui.test/dist/components/pilot-accent-list.html) | Review needed | Check the pointer-target spacing or inline/label exception. |
| [Code partial](http://backroads-ui.test/dist/components/pilot-code-partial.html) | No issue found | Static visitor-resources sample with descriptive link names. |
| [Address fields](http://backroads-ui.test/dist/components/pilot-address-fields.html) | Fixed | Uses a named Alpine provider and native required-field validation. Canada changes the region control to Province. |
| [Form block](http://backroads-ui.test/dist/components/pilot-form.html) | Review needed | The example reuses the local newsletter form. Verify server validation and recoverable errors in Pilot. |
| [Pilot page](http://backroads-ui.test/dist/components/pilot-page.html) | Review needed | Uses the shared rich-text, hero and collection patterns. Check the pointer-target spacing or inline/label exception. Check contrast manually where axe returned an incomplete result. |
| [Pilot story](http://backroads-ui.test/dist/components/pilot-story.html) | Review needed | Uses shared rich text and semantic byline and figure markup. Check the pointer-target spacing or inline/label exception. |

## Regions and itineraries

| Component | Status | Finding |
|---|---|---|
| [Listings block](http://backroads-ui.test/dist/components/pilot-listings.html) | Review needed | Verify current server results, focus and count announcements against the real directory. |
| [Listings position override](http://backroads-ui.test/dist/components/pilot-listings-position-override.html) | Review needed | Validate the insertion point and resulting heading order in a real Pilot page. |
| [Events category](http://backroads-ui.test/dist/components/pilot-events-category.html) | Review needed | Validate the featured section and result order together with native category data. Check contrast manually where axe returned an incomplete result. |

## Site navigation

| Component | Status | Finding |
|---|---|---|
| [Pilot layout](http://backroads-ui.test/dist/components/pilot-layout.html) | Review needed | Verify the composition as a complete page with a skip link, landmarks and logical heading order. Check the pointer-target spacing or inline/label exception. Check contrast manually where axe returned an incomplete result. |
| [Pressroom header](http://backroads-ui.test/dist/components/pilot-pressroom-header.html) | Review needed | Embedded menu sample. Verify its focus and headings in the actual VisitMT header. |

## Cards and collections

| Component | Status | Finding |
|---|---|---|
| [Horizontal card](http://backroads-ui.test/dist/components/pilot-horizontal-card.html) | No issue found | The image is decorative, so reversing its visual position preserves access to the heading and action. |
| [Vertical card](http://backroads-ui.test/dist/components/pilot-vertical-card.html) | No issue found | No issue surfaced in the preview markup review and automated checks. |
| [Empty vertical card](http://backroads-ui.test/dist/components/pilot-empty-vertical-card.html) | No issue found | Uses the shared collection grid with a narrowly scoped empty-card treatment. |
| [Text card](http://backroads-ui.test/dist/components/pilot-text-card.html) | No issue found | No issue surfaced in the preview markup review and automated checks. |
| [Flip card](http://backroads-ui.test/dist/components/pilot-flip-card.html) | Review needed | Check contrast manually where axe returned an incomplete result. |
| [Tile](http://backroads-ui.test/dist/components/pilot-tile.html) | Review needed | Uses position and palette utilities. The overlay and image crop remain component-specific. Inspect contrast at the title and visible focus against the adjacent surface. Check contrast manually where axe returned an incomplete result. |
| [Navigation cards](http://backroads-ui.test/dist/components/pilot-nav-cards.html) | No issue found | No issue surfaced in the preview markup review and automated checks. |
| [Paginated navigation cards](http://backroads-ui.test/dist/components/pilot-navigation-cards.html) | Fixed | Uses a named provider and announces the page number and result count while retaining focus. |
| [Trip ideas](http://backroads-ui.test/dist/components/pilot-trip-ideas.html) | Review needed | Check contrast manually where axe returned an incomplete result. |
| [You may also like](http://backroads-ui.test/dist/components/pilot-you-may-also-like.html) | Review needed | Check contrast manually where axe returned an incomplete result. |

## Heroes and media

| Component | Status | Finding |
|---|---|---|
| [Page hero](http://backroads-ui.test/dist/components/pilot-hero.html) | Review needed | Check overlay contrast with each approved crop. Check contrast manually where axe returned an incomplete result. |
| [Home hero](http://backroads-ui.test/dist/components/pilot-home-hero.html) | Fixed | Uses the reusable film dialog with a timestamped text alternative. |
| [Polaroid header](http://backroads-ui.test/dist/components/pilot-polaroid-header.html) | Review needed | Check contrast manually where axe returned an incomplete result. |
| [Image banner](http://backroads-ui.test/dist/components/pilot-image-banner.html) | Review needed | Check all crops and focus over the image. Check contrast manually where axe returned an incomplete result. |
| [Image block](http://backroads-ui.test/dist/components/pilot-image.html) | No issue found | Uses a meaningful alt description and the existing block utility. |
| [Responsive image](http://backroads-ui.test/dist/components/pilot-media-image.html) | Fixed | Shows 280w and 568w sources and an explicit sizes rule. |
| [Text and image wrap](http://backroads-ui.test/dist/components/pilot-text-image-wrap.html) | No issue found | Uses the shared rich-text component alongside the purpose-built float and mobile stacking. |
| [Masonry gallery](http://backroads-ui.test/dist/components/pilot-gallery.html) | Review needed | Check contrast manually where axe returned an incomplete result. |
| [Image slider](http://backroads-ui.test/dist/components/pilot-image-slider.html) | Fixed | The enlarged image has initial alt text. The thumbnail group has an accessible label and only the active view announces photo changes. |
| [Tile slider](http://backroads-ui.test/dist/components/pilot-tile-slider.html) | Fixed | The buttons reference the scroll track, stop at each end and update when the track scrolls or resizes. |
| [Video block](http://backroads-ui.test/dist/components/pilot-video.html) | Fixed | The silent film includes a timestamped text equivalent linked beside the player. |

## Regions and itineraries

| Component | Status | Finding |
|---|---|---|
| [Region banner](http://backroads-ui.test/dist/components/pilot-region-banner.html) | Review needed | Check contrast manually where axe returned an incomplete result. |
| [Montana map](http://backroads-ui.test/dist/components/pilot-montana-map.html) | Review needed | The example has an accessible overall name. Confirm the intended region information is available as text in the consuming page. Check contrast manually where axe returned an incomplete result. |
| [Region map](http://backroads-ui.test/dist/components/pilot-region-map.html) | Review needed | A caption names the highlighted region. Check the map contrast at the boundary against the adjacent regions. Check contrast manually where axe returned an incomplete result. |
| [Region selector](http://backroads-ui.test/dist/components/pilot-region-selector.html) | Fixed | Uses a named provider. The selected region is announced and its details and map highlight update. |
| [Location map](http://backroads-ui.test/dist/components/pilot-map.html) | Review needed | The preview offers a text map link. Verify the equivalent list and pointer alternatives with the live map. Check contrast manually where axe returned an incomplete result. |
| [Regional guidebooks](http://backroads-ui.test/dist/components/pilot-guidebooks.html) | Review needed | Check contrast manually where axe returned an incomplete result. |
| [Itinerary](http://backroads-ui.test/dist/components/pilot-itinerary.html) | Fixed | Each enhanced route generates its own IDs and keeps the Next stop link within its route. |
| [Itinerary day](http://backroads-ui.test/dist/components/pilot-itinerary-day.html) | Review needed | Check the pointer-target spacing or inline/label exception. |
| [Itinerary stop](http://backroads-ui.test/dist/components/pilot-itinerary-stop.html) | Review needed | Check contrast manually where axe returned an incomplete result. |
| [Simple itinerary stop](http://backroads-ui.test/dist/components/pilot-simple-itinerary-stop.html) | Fixed | The link reaches a focusable stop with an instance-scoped anchor. |
| [Itinerary image slider](http://backroads-ui.test/dist/components/pilot-itinerary-image-slider.html) | Fixed | The captions cover the Fort Benton to Belt route. The enlarged photo has a static alt fallback. |
| [State and national parks](http://backroads-ui.test/dist/components/pilot-state-and-national-parks.html) | Review needed | Check contrast manually where axe returned an incomplete result. |
| [Things to do slider](http://backroads-ui.test/dist/components/pilot-things-to-do-slider.html) | Fixed | The track uses the shared slider behavior. Switching seasons announces the visible activities. |

## Campaign sections

| Component | Status | Finding |
|---|---|---|
| [Campaign video hero](http://backroads-ui.test/dist/components/pilot-ch-hero.html) | Fixed | The sample hunting footage has a text description and returns focus when the named dialog closes. |
| [Campaign introduction](http://backroads-ui.test/dist/components/pilot-ch-intro.html) | Review needed | Check contrast manually where axe returned an incomplete result. |
| [Campaign highlights](http://backroads-ui.test/dist/components/pilot-ch-highlights.html) | No issue found | No issue surfaced in the preview markup review and automated checks. |
| [Campaign gallery](http://backroads-ui.test/dist/components/pilot-ch-gallery.html) | Review needed | Check contrast manually where axe returned an incomplete result. |
| [Campaign quote](http://backroads-ui.test/dist/components/pilot-ch-quote.html) | Review needed | Check contrast manually where axe returned an incomplete result. |
| [Campaign stats](http://backroads-ui.test/dist/components/pilot-ch-stats.html) | No issue found | Uses the existing flex-row, spacing, alignment and palette utilities. |
| [In-state hero](http://backroads-ui.test/dist/components/pilot-instate-hero.html) | Fixed | Uses a named season provider with a visible pressed state and announced copy changes. |
| [In-state events](http://backroads-ui.test/dist/components/pilot-instate-events.html) | Fixed | Uses a named provider and announces the selected period and result count. |
| [In-state interests](http://backroads-ui.test/dist/components/pilot-instate-interests.html) | Review needed | Check contrast manually where axe returned an incomplete result. |
| [In-state stories](http://backroads-ui.test/dist/components/pilot-instate-stories.html) | No issue found | No issue surfaced in the preview markup review and automated checks. |
| [In-state trips](http://backroads-ui.test/dist/components/pilot-instate-trips.html) | No issue found | No issue surfaced in the preview markup review and automated checks. |
| [In-state quote](http://backroads-ui.test/dist/components/pilot-instate-quote.html) | Review needed | Check contrast manually where axe returned an incomplete result. |
| [In-state road trip CTA](http://backroads-ui.test/dist/components/pilot-instate-cta.html) | Review needed | Check contrast manually where axe returned an incomplete result. |
| [In-state brand CTA](http://backroads-ui.test/dist/components/pilot-instate-brand-cta.html) | No issue found | No issue surfaced in the preview markup review and automated checks. |
| [Welcome sign voting](http://backroads-ui.test/dist/components/pilot-welcome-sign.html) | Fixed | Each form owns its radio group. The named provider announces the local selection. |

## SHOT Show sections

| Component | Status | Finding |
|---|---|---|
| [SHOT Show page](http://backroads-ui.test/dist/components/pilot-shot-show.html) | Fixed | The hero and quick links target the booth section in their own page composition. |
| [SHOT Show hero](http://backroads-ui.test/dist/components/pilot-shot-hero.html) | Fixed | The booth link targets the focusable booth section in the same composition. |
| [SHOT Show sticky navigation](http://backroads-ui.test/dist/components/pilot-shot-sticky-nav.html) | Fixed | The booth map link uses an instance-scoped anchor. Sticky positioning falls away below 42rem. |
| [SHOT Show booth location](http://backroads-ui.test/dist/components/pilot-shot-booth-location.html) | Fixed | The booth section uses an instance-scoped anchor and exposes its booth number as text. |
| [SHOT Show booklet](http://backroads-ui.test/dist/components/pilot-shot-download-booklet.html) | No issue found | The action identifies the resource as a PDF. |
| [SHOT Show governor welcome](http://backroads-ui.test/dist/components/pilot-shot-governor-welcome.html) | No issue found | No issue surfaced in the preview markup review and automated checks. |
| [SHOT Show news grid](http://backroads-ui.test/dist/components/pilot-shot-news-grid.html) | No issue found | No issue surfaced in the preview markup review and automated checks. |
| [SHOT Show trip ideas](http://backroads-ui.test/dist/components/pilot-shot-trip-ideas.html) | Review needed | Check contrast manually where axe returned an incomplete result. |
| [SHOT Show outfitters and guides](http://backroads-ui.test/dist/components/pilot-shot-outfitters-guides.html) | Fixed | The provider announces the matching count and the empty state. |
| [SHOT Show footer](http://backroads-ui.test/dist/components/pilot-shot-footer.html) | Review needed | Social icons are 16 × 24 CSS pixels. The spacing exception can apply here. A 24-pixel minimum width would make compliance independent of spacing. Check the pointer-target spacing or inline/label exception. |

## Site navigation

| Component | Status | Finding |
|---|---|---|
| [Mega menu composition](http://backroads-ui.test/dist/components/pilot-nav-mega.html) | Review needed | Embedded menu sample. Verify its focus and headings in the actual VisitMT header. Check contrast manually where axe returned an incomplete result. |
| [Mobile mega menu](http://backroads-ui.test/dist/components/pilot-nav-mega-mobile.html) | Review needed | Embedded menu sample. Verify its focus and headings in the actual VisitMT header. |
| [Simple mobile dropdown](http://backroads-ui.test/dist/components/pilot-mobile-mega-simple.html) | Review needed | Embedded menu sample. Verify its focus and headings in the actual VisitMT header. Check contrast manually where axe returned an incomplete result. |
| [Things to do dropdown](http://backroads-ui.test/dist/components/pilot-things-to-do-dropdown.html) | Review needed | Embedded menu sample. Verify its focus and headings in the actual VisitMT header. Check contrast manually where axe returned an incomplete result. |
| [Where to stay dropdown](http://backroads-ui.test/dist/components/pilot-where-to-stay-dropdown.html) | Review needed | Embedded menu sample. Verify its focus and headings in the actual VisitMT header. Check contrast manually where axe returned an incomplete result. |
| [Plan your trip dropdown](http://backroads-ui.test/dist/components/pilot-plan-your-trip-dropdown.html) | Review needed | Embedded menu sample. Verify its focus and headings in the actual VisitMT header. Check contrast manually where axe returned an incomplete result. |
| [Montana stories dropdown](http://backroads-ui.test/dist/components/pilot-montana-stories-dropdown.html) | Review needed | Embedded menu sample. Verify its focus and headings in the actual VisitMT header. Check contrast manually where axe returned an incomplete result. |
| [Places to go dropdown](http://backroads-ui.test/dist/components/pilot-places-to-go-dropdown.html) | Review needed | Embedded menu sample. Verify its focus and headings in the actual VisitMT header. |
| [Indian Country dropdown](http://backroads-ui.test/dist/components/pilot-indian-country-dropdown.html) | Review needed | Embedded menu sample. Verify its focus and headings in the actual VisitMT header. Check contrast manually where axe returned an incomplete result. |
| [Events dropdown](http://backroads-ui.test/dist/components/pilot-events-dropdown.html) | Review needed | Embedded menu sample. Verify its focus and headings in the actual VisitMT header. |
| [General mega dropdown](http://backroads-ui.test/dist/components/pilot-mega-dropdown.html) | Review needed | Embedded menu sample. Verify its focus and headings in the actual VisitMT header. Check contrast manually where axe returned an incomplete result. |
| [Header navigation item](http://backroads-ui.test/dist/components/pilot-header-nav-item.html) | Review needed | Native disclosure and labeled search link. Check them in the full masthead keyboard order. |
| [Compact footer](http://backroads-ui.test/dist/components/pilot-footer-copy.html) | No issue found | Uses linked contact information with a separate resource list. |
