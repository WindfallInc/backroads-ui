# Backroads UI

VisitMT’s utility CSS and component library is a fork of [Windfall Orca](https://github.com/WindfallInc/Orca). It ships LESS source, compiled CSS and Alpine.js behaviors. The documentation runs the same distribution as the VisitMT page examples.

[Documentation and live components](https://backroads-ui.ktm5411.chatgpt.site) · [Figma library](https://www.figma.com/design/LO0OKk3wyADhBLi4y05B2K/Backroads-UI)

## Run the docs

From the local fork, use Node.js 22 or a supported newer LTS release.

```sh
npm ci
npm run build
npm run docs:serve
```

Open the local address printed by the server. The static site lives in `dist/` and works under a project subdirectory. For LESS or JavaScript development, `npm run watch` rebuilds the framework. Run `npm run docs:build` after editing the documentation data or templates.

Start with [Build your first page](http://127.0.0.1:4173/guides/first-page.html) for a complete HTML file. The [utility reference](http://127.0.0.1:4173/utilities/) compares classes and their CSS, and the [component index](http://127.0.0.1:4173/components/) shows working markup and behavior. If this repo is parked in Laravel Herd, open [the built site in Herd](http://backroads-ui.test/dist/) after building.

## Use the utility stylesheet

For grids, colors, typography helpers, spacing and focus styles, include only `dist/css/utilities.css`. This entry can be used without JavaScript. LESS projects can import `src/less/utilities.less` to generate the utilities or use a reference import to compose selected mixins. The full stylesheet already includes these utilities.

## Use the distribution

Copy `dist/css`, `dist/js` and `dist/assets` to your site together. Both stylesheets load Montana Sans and Montana Serif from `dist/assets/fonts`. Include the compiled stylesheet and the deferred standalone bundle once.

```html
<link rel="stylesheet" href="/backroads/css/app.css">
<script defer src="/backroads/js/backroads.js"></script>
```

The standalone script includes Alpine and starts it. In a Pilot app that already owns Alpine, register the behaviors with that instance during startup.

```js
import Alpine from 'alpinejs';
import { registerBackroads } from './vendor/backroads-ui/src/js/register.js';

registerBackroads(Alpine);
window.Alpine = Alpine;
Alpine.start();
```

## Compose with Orca

```html
<section class="row:grid -gap-100">
  <div class="eight sm:twelve">Trip details</div>
  <aside class="four sm:twelve">Visitor information</aside>
</section>
```

Use the same modifiers when composing a named block in LESS.

```less
@import (reference) "path/to/backroads-ui/src/less/app.less";

.trip-summary {
  .-padding-20();
  .-big-sky-blue-bg();
  .-white();
}
```

The primary entry point keeps Orca’s options, base, modifiers, plugins, custom styles and responsive layers. Each component has a LESS file in `src/less/plugins/`, imported by `app.less`. Start with its base class and add modifiers, for example `button -primary -white -with-icon`, `card -travel -row`, or `toast -error`. The Toast component replaces Orca’s Alerts. Stateful behavior lives in `src/js/`. Reusable HTML examples live in `docs/data/`. See the [Orca style guide](docs/orca-style-guide.md) for naming conventions.

When updating a consuming template, copy the current Alpine provider names and markup from the component reference. Use `step-change` and `suggestion` for event listeners, and `--font-sans`, `--font-serif`, or `--font-mono` for CSS font overrides. The `savedPlaces` store uses the existing browser storage key.

## Montana Icons

Use `<i class="icon -montana" aria-hidden="true"></i>` with the component or utility stylesheet. To use live glyphs in Figma, install [the desktop TTF](src/assets/fonts/montana-icons.ttf), apply Montana Icons Regular to a text layer, and copy a glyph from the [local catalog](http://127.0.0.1:4173/guides/icons.html).

Update the Figma SVG exports in [the icon manifest](src/icons/montana-icons.json) when the artwork changes. Add new code points without renumbering existing ones. Run `npm run build:icons` with uv installed to rebuild the fonts and LESS map, then run `npm run build`.

## Figma handoff

The Button, Select field, and Toast references map Figma properties to Orca classes and HTML behavior. Their Code Connect templates live in [docs/code-connect](docs/code-connect). Compile the templates locally with the Figma CLI.

```sh
npx --yes --package @figma/code-connect@2.1.1 figma connect parse --exit-on-unreadable-files
```

## Verify and release

```sh
npm run build
npm run verify
npx playwright install chromium
npm run test:browser
```

The checks compile LESS recipes, validate documentation links and test the generated pages at 320 px and 1280 px. The guides include WCAG 2.2 Level AA criteria for acceptance in Pilot, including manual keyboard and screen reader checks with published content. The example pages use sample records and link to public VisitMT media. Connect live CMS queries, forms and service endpoints in the consuming project. Supply licensed brand webfonts through the project’s own asset pipeline.

The Pages workflow builds and checks pull requests. Successful pushes to `master` publish the site. Pull changes from the `upstream` remote when updating Orca.
