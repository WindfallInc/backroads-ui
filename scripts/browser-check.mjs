import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFile, readdir } from 'node:fs/promises';
import { chromium } from 'playwright';
import { serveDocs } from './serve.mjs';

const iconManifest = JSON.parse(await readFile(new URL('../src/icons/montana-icons.json', import.meta.url), 'utf8'));
const iconCodes = new Map(iconManifest.groups.flatMap(group => group.icons.map(icon => [icon.name, parseInt(icon.codepoint, 16)])));

async function checkMontanaWebfonts(page, goto) {
  for (const path of ['guides/color.html', 'previews/controls-button.html', 'previews/utility-typography.html']) {
    await goto(page, path);
    for (const [family, range] of [['Montana Sans Variable', '100 1000'], ['Montana Serif Variable', '400 700']]) {
      for (const style of ['normal', 'italic']) {
        const loaded = await page.evaluate(async ({ family, style, range }) => {
          const faces = await document.fonts.load(`${style} 600 24px "${family}"`);
          return faces.some(face => face.status === 'loaded' && face.style === style && face.weight === range);
        }, { family, style, range });
        assert.ok(loaded, `${family} ${style} did not load on ${path}`);
      }
    }
  }
}

async function checkIcon(locator, name, pseudo = '::before') {
  const character = String.fromCodePoint(iconCodes.get(name));
  const result = await locator.evaluate(async (node, { glyph, pseudo }) => {
    const style = getComputedStyle(node, pseudo);
    const loaded = await document.fonts.load('16px "Montana Icons"', glyph);
    return { family: style.fontFamily, content: style.content, loaded: loaded.length > 0 };
  }, { glyph: character, pseudo });
  assert.equal(result.family.replaceAll('"', ''), 'Montana Icons');
  assert.equal(result.content.split(' / ')[0], '"' + character + '"', name);
  assert.ok(result.loaded, 'Montana Icons did not load for ' + name);
}

async function checkIconCatalog(page, goto) {
  await goto(page, 'guides/icons.html');
  const cards = page.locator('.doc-icon-card');
  assert.equal(await cards.count(), iconCodes.size);
  for (const name of ['montana', 'montana-solid', 'instagram', 'facebook', 'youtube', 'pinterest', 'x']) {
    await checkIcon(cards.locator(`.icon.-${name}`), name);
  }
  await page.getByRole('button', { name: /Copy glyph -montana-solid U\+E053/ }).click();
  assert.match(await page.getByRole('status').filter({ hasText: /montana-solid/ }).textContent(), /montana-solid glyph (copied|selected)/);
}

async function checkControlIcons(page, goto) {
  await goto(page, 'previews/controls-select-field.html');
  const region = page.getByRole('combobox', { name: 'Travel region' });
  const disabledRegion = page.getByRole('combobox', { name: 'Region unavailable' });
  assert.ok(await disabledRegion.isDisabled());
  for (const select of [region, disabledRegion]) {
    await checkIcon(select.locator('..'), 'chevron', '::after');
    assert.equal(await styleValue(select, 'backgroundImage'), 'none');
  }
  await region.focus();
  assert.ok(await region.evaluate(el => document.activeElement === el));
  await region.selectOption({ label: 'Central Montana' });
  assert.equal(await region.inputValue(), 'Central Montana');

  await goto(page, 'previews/controls-checkbox.html');
  const group = page.getByRole('checkbox', { name: 'Select all amenities' });
  const mark = group.locator('..').locator('.check-mark');
  await page.getByRole('checkbox', { name: 'Family-friendly' }).press('Space');
  assert.ok(await group.evaluate(el => el.indeterminate));
  await checkIcon(mark, 'minus');
  await group.press('Space');
  assert.ok(await group.isChecked());
  await checkIcon(mark, 'check');

  await goto(page, 'previews/controls-date-picker.html');
  const date = page.getByLabel('Date', { exact: true });
  await checkIcon(date.locator('..'), 'calendar', '::after');
  await date.fill('2026-12-03');
  assert.equal(await date.inputValue(), '2026-12-03');

  await goto(page, 'previews/controls-accordion.html');
  const summary = page.locator('.disclosure > summary');
  await checkIcon(summary, 'plus', '::after');
  await summary.press('Enter');
  await checkIcon(summary, 'minus', '::after');

  await goto(page, 'previews/pilot-site-footer.html');
  for (const [label, name] of [['Facebook', 'facebook'], ['Instagram', 'instagram'], ['YouTube', 'youtube'], ['X', 'x']]) {
    await checkIcon(page.getByRole('link', { name: label, exact: true }).locator('.icon'), name);
  }
}

const styleValue = (locator, property = 'backgroundColor') =>
  locator.evaluate(async (element, key) => {
    await new Promise(requestAnimationFrame);
    await Promise.all(element.getAnimations().map(animation => animation.finished));
    return getComputedStyle(element)[key];
  }, property);

async function checkLinkUnderlines(page, goto) {
  for (const [url, inline, standalone] of [
    ['guides/first-page.html', '.doc-prose p a', '.doc-desktop-nav a'],
    ['previews/controls-text-link.html', '#doc-specimen p a', '#doc-specimen a.link'],
  ]) {
    await goto(page, url);
    const proseLink = page.locator(inline).first();
    const controlLink = page.locator(standalone).first();
    assert.equal(await styleValue(proseLink, 'textDecorationLine'), 'underline');
    const restingThickness = await styleValue(proseLink, 'textDecorationThickness');
    await proseLink.hover();
    assert.equal(await styleValue(proseLink, 'textDecorationLine'), 'underline');
    assert.notEqual(await styleValue(proseLink, 'textDecorationThickness'), restingThickness);
    await controlLink.hover();
    assert.equal(await styleValue(controlLink, 'textDecorationLine'), 'none');
  }

  await goto(page, 'previews/pilot-site-footer.html');
  const footerLink = page.locator('.site-footer-group a').first();
  await footerLink.hover();
  assert.equal(await styleValue(footerLink, 'textDecorationLine'), 'none');
}

async function checkMauiPreviews(page, goto) {
  await goto(page, 'guides/states.html#maui');
  const hover = page.frameLocator('iframe[title="Maui hover live example"]').getByRole('link', { name: 'See events' });
  const breakpoint = page.frameLocator('iframe[title="Maui breakpoint and hover live example"]').getByRole('link', { name: 'See events' });
  const responsiveExample = page.locator('#maui .doc-example').filter({ has: page.getByTitle('Maui breakpoint and hover live example') });

  await hover.hover();
  const shadow = await styleValue(hover, 'boxShadow');
  assert.notEqual(shadow, 'none');
  await breakpoint.hover();
  assert.equal(await styleValue(breakpoint, 'boxShadow'), shadow);
  assert.equal(await styleValue(hover, 'boxShadow'), 'none');
  assert.equal(await breakpoint.locator('..').getAttribute('class'), 'eight md:six sm:twelve');

  await responsiveExample.getByRole('button', { name: '390 px' }).click();
  await page.waitForFunction(() => document.querySelector('iframe[title="Maui breakpoint and hover live example"]').clientWidth === 390);
  await breakpoint.hover();
  assert.equal(await styleValue(breakpoint, 'boxShadow'), 'none');
}

async function checkButtonVariants(page, goto) {
  await goto(page, 'previews/controls-button.html');
  for (const tone of ['primary', 'secondary', 'accent']) {
    const link = page.locator(`a.button.-${tone}`).first();
    await page.mouse.move(0, 0);
    const resting = await styleValue(link);
    if (tone !== 'secondary') assert.equal(await styleValue(link, 'color'), 'rgb(255, 255, 255)');
    await link.hover();
    const hovered = await styleValue(link);
    assert.notEqual(hovered, resting, tone + ' hover');
    await page.mouse.down();
    assert.notEqual(await styleValue(link), hovered, tone + ' pressed');
    await page.mouse.move(0, 0);
    await page.mouse.up();
    await page.keyboard.press('Tab');
    await link.focus();
    assert.ok(await link.evaluate(el => el.matches(':focus-visible') && parseFloat(getComputedStyle(el).outlineWidth) >= 2));
  }

  // Exercise the documented icon markup with both size modifiers on native buttons.
  await page.locator('#doc-specimen').evaluate(el => {
    el.insertAdjacentHTML('beforeend', ['compact', 'roomy'].map(size =>
      `<button class="button -primary -white -with-icon -${size}">Button Test <i class="arrow-left" aria-hidden="true"></i></button>`
    ).join(''));
  });
  const compact = page.locator('button.-compact').last(), roomy = page.locator('button.-roomy').last();
  assert.ok((await roomy.boundingBox()).height > (await compact.boundingBox()).height);
  await checkIcon(compact.locator('.arrow-left'), 'left');
  await checkIcon(page.getByRole('link', { name: 'Back to trip ideas' }).locator('.icon'), 'left');
  for (const tone of ['primary', 'secondary', 'accent']) {
    await compact.evaluate((el, value) => { el.className = 'button -compact -' + value; el.disabled = true; }, tone);
    assert.equal(await styleValue(compact, 'pointerEvents'), 'none');
    assert.equal(await styleValue(compact), 'rgb(243, 244, 246)');
  }
}

async function checkToasts(page, goto) {
  await goto(page, 'previews/controls-toast.html');
  const confirmation = page.getByRole('group', { name: 'saved confirmation' }).locator('.toast');
  assert.match(await confirmation.innerText(), /Saved Southwest Montana to your trip/);
  assert.equal(await confirmation.getByRole('button').count(), 0);

  const accents = {
    saved: ['bookmark', 'rgb(224, 71, 36)'],
    removed: ['minus', 'rgb(209, 213, 219)'],
    error: ['info', 'rgb(217, 153, 166)']
  };
  for (const [tone, [glyph, accent]] of Object.entries(accents)) {
    const block = page.getByRole('group', { name: tone + ' toast' });
    const current = block.locator('.toast');
    const toast = block.locator('.toast.-' + tone);
    const currentTrigger = block.getByRole('button', { name: tone === 'removed' ? 'Remove this stop' : 'Save this stop' });
    await toast.waitFor();
    assert.equal(await styleValue(toast), 'rgb(21, 21, 21)');
    const bounds = await toast.boundingBox();
    assert.ok(bounds.width < 320);
    assert.equal(bounds.height, 52);
    assert.equal(await styleValue(toast, 'borderRadius'), '8px');
    assert.notEqual(await styleValue(toast, 'boxShadow'), 'none');
    assert.equal(await styleValue(toast, 'color'), 'rgb(255, 255, 255)');
    const icon = toast.locator('.toast-icon');
    assert.equal(await icon.getAttribute('aria-hidden'), 'true');
    assert.equal(await styleValue(icon, 'color'), accent);
    await checkIcon(icon, glyph);
    await toast.getByRole('button', { name: tone === 'error' ? 'Retry' : 'Undo' }).click();
    assert.ok(await currentTrigger.evaluate(el => el === document.activeElement));
    if (tone === 'error') {
      await current.getByRole('button', { name: 'Undo' }).waitFor();
      assert.ok(await current.evaluate(el => el.classList.contains('-saved') && !el.classList.contains('-error')));
    } else {
      await current.waitFor({ state: 'hidden' });
      const savedBeforeChange = tone === 'removed';
      assert.equal(await currentTrigger.getAttribute('aria-pressed'), String(savedBeforeChange));
      await currentTrigger.click();
      await toast.waitFor();
      assert.equal(await currentTrigger.getAttribute('aria-pressed'), String(!savedBeforeChange));
    }
  }
}

async function checkCardsAndAccents(page, goto) {
  await goto(page, 'previews/travel-base-card.html');
  const geometry = await page.locator('.card.-with-footer').evaluate(async el => {
    el.classList.add('-with-image', '-with-footer', '-rounded', '-stacked');
    el.insertAdjacentHTML('afterbegin','<div class="image"></div>');
    await new Promise(requestAnimationFrame);
    await Promise.all(el.getAnimations().map(animation => animation.finished));
    const card = getComputedStyle(el), image = el.querySelector('.image').getBoundingClientRect();
    return { top: parseFloat(card.paddingTop), image: image.height, round: parseFloat(card.borderRadius),
      clipped: card.overflow, gap: parseFloat(card.marginTop),
      footerBelow: el.querySelector('footer').getBoundingClientRect().top >= image.bottom };
  });
  assert.ok(geometry.top >= geometry.image && geometry.image > 0 && geometry.round > 0 &&
    geometry.clipped === 'hidden' && geometry.gap > 0 && geometry.footerBelow, 'Combined Orca card modifiers');
  await goto(page, 'previews/travel-event-card.html');
  await page.getByText('Preview category colors').click();
  const category = page.getByRole('combobox');
  const surfaces = new Set();
  for (const option of await category.locator('option').evaluateAll(options => options.map(o => o.value))) {
    await category.selectOption(option);
    const card = page.locator('.event-surfaces .card.-event' + (option === 'default' ? '' : '.-' + option));
    const gradient = await styleValue(card, 'backgroundImage');
    assert.match(gradient, /gradient/);
    assert.ok(!surfaces.has(gradient), 'Distinct event category surface for ' + option);
    surfaces.add(gradient);
  }
  for (const [name, selector] of [['travel-advisory', '.panel.-advisory'], ['rich-text', '.rich aside']]) {
    await goto(page, 'previews/travel-' + name + '.html');
    const accent = await page.locator(selector).first().evaluate(el => {
      const base = getComputedStyle(el), before = getComputedStyle(el, '::before');
      return { positioned: before.position === 'absolute', start: before.insetInlineStart,
        width: parseFloat(before.width), clipped: base.overflow === 'hidden',
        uniformBorder: base.borderInlineStartWidth === base.borderInlineEndWidth };
    });
    assert.ok(accent.positioned && accent.start === '0px' && accent.width > 0 && accent.clipped && accent.uniformBorder, name);
  }
}

async function checkPilotViews(page, goto) {
  for (const width of [320, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    await goto(page, 'previews/pilot-mega-menu.html');
    for (const label of ['Where To Stay', 'Plan Your Trip', 'Montana Stories', 'More', 'Search', 'Things To Do']) {
      const summary = page.locator(`summary[aria-label="${label}"]`);
      await summary.click();
      await page.locator(`details[open] > summary[aria-label="${label}"]`).waitFor();
      await page.waitForFunction(() => document.querySelectorAll('details.nav-item[open]').length === 1);
    }
    await goto(page, 'previews/pilot-directory-results.html');
    const cards = page.locator('.catalog-card .card:visible');
    const measureCards = () => cards.evaluateAll(elements => elements.map(element => {
      const card = element.getBoundingClientRect();
      const action = element.querySelector('.button').getBoundingClientRect();
      return { top: Math.round(card.top), height: Math.round(card.height), action: Math.round(action.bottom) };
    }));
    assert.equal(await cards.count(), 3);
    await page.waitForFunction(() => Array.from(document.querySelectorAll('.catalog-card img'))
      .filter(image => image.getClientRects().length).every(image => image.complete));
    const bounds = await measureCards();
    if (width === 1280) assert.deepEqual(bounds, Array(3).fill(bounds[0]));
    else assert.equal(new Set(bounds.map(card => card.top)).size, bounds.length);
    await page.getByRole('button', { name: 'Map', exact: true }).click();
    await page.locator('.module-grid.-list').waitFor();
    assert.ok(await page.locator('.catalog-map iframe').isVisible());
    await page.getByRole('button', { name: 'Grid', exact: true }).click();
    await page.locator('.module-grid.-list').waitFor({state:'detached'});
    await goto(page, 'previews/pilot-events-search.html');
    const toggle = page.locator('[x-ref="filtersToggle"]');
    const expanded = width >= 720;
    await page.locator('.catalog[data-enhanced]').waitFor();
    assert.equal(await toggle.getAttribute('aria-expanded'), String(expanded));
    if (!expanded) {
      await toggle.click();
      assert.equal(await toggle.getAttribute('aria-expanded'), 'true');
    }
  }
}


async function checkBodyCopy(page, goto) {
  for (const [width, expected] of [[320, 17], [1280, 18]]) {
    await page.setViewportSize({ width, height: 800 });
    await goto(page, 'previews/travel-rich-text.html');
    const copy = page.locator('.rich');
    assert.equal(await styleValue(page.locator('body'), 'lineHeight'), '26px');
    assert.equal(await styleValue(copy, 'fontSize'), expected + 'px');
    assert.equal(await styleValue(copy.locator('ul'), 'listStyleType'), 'disc');
  }
}

async function checkPilotRemediation(page, goto) {
  await page.setViewportSize({ width: 320, height: 800 });
  await goto(page, 'previews/pilot-quick-contact-bar.html');
  await page.getByRole('link', { name: 'Contact Us' }).waitFor();

  await goto(page, 'previews/pilot-address-fields.html');
  const city = page.getByRole('textbox', { name: 'City', exact: true });
  const country = page.getByRole('combobox', { name: 'Country', exact: true });
  for (const control of [city, country]) {
    assert.equal(await styleValue(control, 'minHeight'), '48px');
    assert.equal(await styleValue(control, 'borderRadius'), '8px');
  }
  await page.getByRole('button', { name: 'Check address fields' }).click();
  assert.equal(await city.getAttribute('aria-invalid'), 'true');
  assert.ok(await city.evaluate(element => document.activeElement === element));
  await country.selectOption('CA');
  await page.getByRole('combobox', { name: 'Province' }).waitFor();
  await page.getByRole('textbox', { name: 'Postal code' }).waitFor();

  await goto(page, 'previews/pilot-tile-slider.html');
  const previous = page.getByRole('button', { name: 'Previous', exact: true });
  const next = page.getByRole('button', { name: 'Next', exact: true });
  assert.equal(await previous.getAttribute('aria-disabled'), 'true');
  assert.equal(await next.getAttribute('aria-controls'), await page.locator('.pilot-track').getAttribute('id'));
  await next.click();
  await page.waitForFunction(() => document.querySelector('.pilot-track').scrollLeft > 0);
  assert.notEqual(await previous.getAttribute('aria-disabled'), 'true');

  await goto(page, 'previews/pilot-navigation-cards.html');
  await page.getByRole('button', { name: 'Page 2' }).press('Enter');
  await page.getByRole('status').filter({ hasText: 'Page 2 of 2. One destination.' }).waitFor();

  await goto(page, 'previews/pilot-shot-show.html');
  const anchors = await page.locator('#doc-specimen a[href^="#"]').evaluateAll(links =>
    links.map(link => ({ hash: link.hash, exists: Boolean(document.getElementById(link.hash.slice(1))) })));
  assert.equal(anchors.length, 2);
  assert.ok(anchors.every(anchor => anchor.exists));
  assert.equal(anchors[0].hash, anchors[1].hash);

  await goto(page, 'previews/pilot-ch-hero.html');
  const open = page.getByRole('button', { name: 'Play Montana footage' });
  await open.click();
  const dialog = page.getByRole('dialog');
  await dialog.getByText('Read the video description').click();
  await dialog.getByText(/An aerial view/).waitFor();
  await page.keyboard.press('Escape');
  await dialog.waitFor({ state: 'hidden' });
  assert.ok(await open.evaluate(element => element === document.activeElement));
}

const require = createRequire(import.meta.url);
const { server, url } = await serveDocs({ port: 0, prefix: '/backroads-ui/' });
const issues = [];
let browser;
try {
  browser = await chromium.launch(process.env.CHROME_CHANNEL ? { channel: process.env.CHROME_CHANNEL } : {});
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' });
  // Keep the test repeatable without relying on changing external CMS photos or video players.
  await context.route('**/*', route => {
    const target = route.request().url();
    if (target.startsWith(url) || target.startsWith('data:') || target.startsWith('about:')) return route.continue();
    if (route.request().resourceType() === 'image') return route.fulfill({ contentType: 'image/svg+xml', body: '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500"><rect width="100%" height="100%" fill="white"/></svg>' });
    return route.abort();
  });
  context.on('page', p => p.on('pageerror', err => issues.push(p.url().replace(url,'') + ': ' + err.message)));
  const page = await context.newPage();
  const goto = (p, name) => p.goto(url + name, { waitUntil: 'load' });

  await goto(page, 'index.html');
  const searchTrigger = page.getByRole('button', { name: /search/i }).first();
  await searchTrigger.click();
  const search = page.locator('dialog[open] input[type=search]');
  await search.fill('Full Image Card');
  const result = page.locator('dialog[open]').getByRole('link', { name: /Full Image Card/i }).first();
  await result.waitFor();
  await search.press('ArrowDown');
  await page.waitForFunction(() => document.activeElement?.getAttribute('href')?.endsWith('/travel-full-image-card.html'));
  await page.keyboard.press('Escape');
  await page.locator('dialog[open]').waitFor({ state: 'detached' });
  assert.ok(await searchTrigger.evaluate(el => el === document.activeElement));

  await goto(page, 'components/controls-toast.html');
  const preview = page.frameLocator('.doc-example iframe');
  await page.getByRole('button', { name: '390 px' }).click();
  await page.waitForFunction(() => document.querySelector('.doc-example iframe').clientWidth === 390);
  const retry = preview.getByRole('button', { name: 'Retry' });
  await retry.click();
  await retry.waitFor({ state: 'hidden' });
  await page.getByRole('button', { name: 'Reset preview' }).click();
  await retry.waitFor();
  await page.getByText('Preview reset.', { exact: true }).waitFor();
  assert.equal(await page.getByRole('button', { name: '390 px' }).getAttribute('aria-pressed'), 'true');
  await page.getByRole('link', { name: 'Code', exact: true }).click();
  assert.equal(new URL(page.url()).hash, '#implementation');
  await page.locator('#implementation').getByLabel('LESS code').waitFor();
  const copy = page.getByRole('button', { name: 'Copy HTML' });
  await copy.click();
  await page.getByRole('button', { name: /^(Copied|Selected)$/ }).waitFor();

  await goto(page, 'utilities/colors.html');
  const blue = page.getByRole('button', { name: /^Copy Big Sky Blue 500 #122E60$/ });
  assert.equal(await styleValue(blue.locator('.doc-color-sample')), 'rgb(18, 46, 96)');
  await blue.press('Enter');
  await page.getByText('#122E60 copied.', { exact: true }).waitFor();
  await page.getByRole('link', { name: 'Big Sky Blue', exact: true }).click();
  const shadeLinks = page.getByRole('navigation', { name: 'On this page' });
  await shadeLinks.getByRole('link', { name: '500', exact: true }).click();
  assert.equal(new URL(page.url()).hash, '#big-sky-blue-500');
  assert.equal(await styleValue(page.locator('#big-sky-blue-500 h2 .doc-color-sample')), 'rgb(18, 46, 96)');

  await goto(page, 'utilities/spacing.html');
  const paddingRow = page.getByRole('row', { name: /\.-padding-20 padding: 20px/i });
  await paddingRow.getByRole('link').click();
  const padding = page.locator('#padding-20');
  for (const label of ['CSS', 'HTML', 'LESS']) await padding.getByLabel(label + ' code').waitFor();
  assert.match(await padding.getByLabel('CSS code').innerText(), /padding: 20px/);
  assert.equal(await styleValue(page.frameLocator('.doc-example iframe').getByText('50 px'), 'paddingTop'), '50px');

  await goto(page, 'index.html');
  for (const [query, href] of [
    ['-blue-500-bg', 'utilities/big-sky-blue-shades.html#big-sky-blue-500'],
    ['md:six', 'guides/grid.html#span-reference']
  ]) {
    await page.getByRole('button', { name: /search/i }).first().click();
    await page.locator('dialog[open] input[type=search]').fill(query);
    await page.locator(`dialog[open] ul a[href="./${href}"]`).waitFor();
    const first = page.locator('dialog[open] ul a').first();
    assert.equal(await first.getAttribute('href'), './' + href);
    await page.keyboard.press('Escape');
    await page.locator('dialog[open]').waitFor({state:'detached'});
  }

  await goto(page, 'previews/controls-modal.html');
  const trigger = page.getByRole('button', { name: 'Save your trip' });
  await trigger.click();
  await page.locator('dialog[open]').waitFor();
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => !document.querySelector('dialog').open && document.activeElement?.tagName === 'BUTTON');
  assert.ok(await trigger.evaluate(el => el === document.activeElement));

  await goto(page, 'previews/controls-section-tabs.html');
  await page.getByRole('tab').first().focus();
  await page.keyboard.press('End');
  await page.getByRole('tab', { name: 'Map', selected: true }).waitFor();

  await goto(page, 'previews/controls-stepper.html');
  await page.evaluate(() => document.addEventListener('step-change', event => {
    document.body.dataset.stepValue = event.detail.value;
  }, { once: true }));
  await page.getByRole('button', { name: /increase/i }).click();
  await page.waitForFunction(() => document.querySelector('output')?.textContent === '2');
  assert.equal(await page.locator('body').getAttribute('data-step-value'), '2');

  await goto(page, 'previews/travel-saved-place.html');
  await page.getByRole('button', { name: /Save .*to trip/i, pressed: false }).click();
  await page.getByRole('button', { name: /Save .*to trip/i, pressed: true }).waitFor();
  await page.reload();
  await page.getByRole('button', { name: /Save .*to trip/i, pressed: true }).waitFor();
  await page.getByRole('button', { name: 'Remove Symes Hot Springs' }).click();
  await page.getByRole('button', { name: /Save .*to trip/i, pressed: false }).waitFor();

  await goto(page, 'previews/controls-multiselect-field.html');
  const multiselect = page.getByRole('combobox', { name: 'Search activities' });
  await multiselect.fill('fish');
  await multiselect.press('ArrowDown');
  assert.equal(await multiselect.getAttribute('aria-activedescendant'),
    await page.getByRole('option', { name: 'Fishing' }).getAttribute('id'));
  await multiselect.press('Enter');
  await page.getByRole('button', { name: 'Remove Fishing' }).waitFor();
  await multiselect.fill('camp');
  await page.getByRole('option', { name: 'Camping' }).click();
  const selection = page.locator('.multiselect.-combobox input[type="hidden"]');
  assert.deepEqual(await selection.evaluateAll(fields => fields.map(field => [field.name, field.value])),
    [['activities[]', 'fishing'], ['activities[]', 'camping']]);
  await multiselect.press('Escape');
  assert.equal(await multiselect.getAttribute('aria-expanded'), 'false');
  await page.getByRole('button', { name: 'Remove Fishing' }).click();
  assert.equal(await selection.inputValue(), 'camping');

  await goto(page, 'previews/controls-search-suggestions.html');
  const combo = page.getByRole('combobox');
  await combo.fill('Fort');
  await page.getByRole('option').first().waitFor();
  await page.keyboard.press('ArrowDown');
  assert.ok(await combo.getAttribute('aria-activedescendant'));
  await page.keyboard.press('Escape');
  assert.equal(await combo.getAttribute('aria-expanded'), 'false');

  await goto(page, 'previews/pilot-events-search.html');
  const catalog = page.locator('[data-unit="event"]').first();
  const field = catalog.locator('[x-model="keyword"]');
  await field.fill('zzzzzz');
  await catalog.locator('form').first().evaluate(el => el.requestSubmit());
  await page.waitForFunction(() => !document.querySelector('[data-unit="event"] .catalog-results > .module-grid > li:not([hidden])'));
  const clear = catalog.getByRole('button', { name: /clear|reset/i }).first();
  await clear.click();
  assert.ok(await catalog.locator('.catalog-results > .module-grid > li:not([hidden])').count() > 0);

  await checkMontanaWebfonts(page, goto);
  await checkButtonVariants(page, goto);
  await checkLinkUnderlines(page, goto);
  await checkMauiPreviews(page, goto);
  await checkToasts(page, goto);
  await checkIconCatalog(page, goto);
  await checkControlIcons(page, goto);
  await checkCardsAndAccents(page, goto);
  await checkPilotViews(page, goto);
  await checkPilotRemediation(page, goto);
  await checkBodyCopy(page, goto);

  const directories = ['guides','utilities','collections','components','previews'];
  const sections = await Promise.all(directories.map(async directory => {
    const entries = await readdir(new URL('../dist/' + directory + '/', import.meta.url));
    return entries.filter(name => name.endsWith('.html')).map(name => directory + '/' + name);
  }));
  const names = ['index.html', ...sections.flat()];
  async function checkView(p, name, width, audit) {
    await p.setViewportSize({ width, height: 800 });
    await goto(p, name);
    const overflow = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    if (overflow > 1) {
      const nodes = await p.evaluate(() => [...document.querySelectorAll('body *')].filter(n => n.getBoundingClientRect().right > innerWidth + 1).slice(0,4).map(n => n.className).join(', '));
      issues.push(name + ' overflows at ' + width + 'px by ' + overflow + 'px (' + nodes + ')');
    }
    if (!audit) return;
    await p.addScriptTag({ path: require.resolve('axe-core/axe.min.js') });
    const violations = await p.evaluate(async () => {
      const result = await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22a', 'wcag22aa'] } });
      return result.violations.map(rule => rule.id + ' ' + rule.nodes.slice(0,3).map(n => n.target.join(' ')).join(' | '));
    });
    for (const message of violations) issues.push(name + ' at ' + width + 'px: ' + message);
  }
  const queue = [...names];
  await Promise.all(Array.from({ length: 4 }, async () => {
    const p = await context.newPage();
    for (let name = queue.shift(); name; name = queue.shift()) {
      await checkView(p, name, 320, true);
      await checkView(p, name, 1280, true);
    }
    await p.close();
  }));
  if (issues.length) throw new Error([...new Set(issues)].join('\n'));
  console.log('Tested webfonts, icons, modifier combinations, toast actions, side accents, Pilot views, keyboard navigation, filtering and ' + names.length + ' views at 320px and 1280px.');
} finally {
  server.close();
  server.closeAllConnections();
  if (browser) await browser.close();
}
