import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readdir } from 'node:fs/promises';
import { chromium } from 'playwright';
import { serveDocs } from './serve.mjs';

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
  await page.getByRole('button', { name: /search/i }).first().click();
  const search = page.locator('dialog[open] input[type=search]');
  await search.fill('Full Image Card');
  await page.locator('dialog[open]').getByRole('link', { name: /Full Image Card/i }).first().waitFor();
  await page.keyboard.press('Escape');
  await page.locator('dialog[open]').waitFor({ state: 'detached' });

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
  await page.getByRole('button', { name: /increase/i }).click();
  await page.waitForFunction(() => document.querySelector('output')?.textContent === '2');

  await goto(page, 'previews/controls-search-suggestions.html');
  const combo = page.getByRole('combobox');
  await combo.fill('Fort');
  await page.getByRole('option').first().waitFor();
  await page.keyboard.press('ArrowDown');
  assert.ok(await combo.getAttribute('aria-activedescendant'));
  await page.keyboard.press('Escape');
  assert.equal(await combo.getAttribute('aria-expanded'), 'false');

  await goto(page, 'examples/events.html');
  const catalog = page.locator('[data-unit="event"]').first();
  const field = catalog.locator('[x-model="keyword"]');
  await field.fill('zzzzzz');
  await catalog.locator('form').first().evaluate(el => el.requestSubmit());
  await page.waitForFunction(() => !document.querySelector('[data-unit="event"] [data-br-result]:not([hidden])'));
  const clear = catalog.getByRole('button', { name: /clear|reset/i }).first();
  await clear.click();
  assert.ok(await catalog.locator('[data-br-result]:not([hidden])').count() > 0);

  const previews = await readdir(new URL('../dist/previews/', import.meta.url));
  const pages = await readdir(new URL('../dist/examples/', import.meta.url));
  const names = ['index.html', 'guides/installation.html', 'utilities/index.html', 'components/controls-modal.html',
    ...previews.filter(x => x.endsWith('.html')).map(x => 'previews/' + x), ...pages.filter(x => x.endsWith('.html')).map(x => 'examples/' + x)];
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
  await Promise.all(Array.from({ length: 3 }, async () => {
    const p = await context.newPage();
    for (let name = queue.shift(); name; name = queue.shift()) {
      await checkView(p, name, 320, true);
      if (name.startsWith('examples/') || name === 'index.html') await checkView(p, name, 1280, true);
    }
    await p.close();
  }));
  console.log('Tested search, modal focus, keyboard tabs, suggestions, stepper, event filtering and ' + names.length + ' responsive views.');
  if (issues.length) throw new Error([...new Set(issues)].join('\n'));
} finally {
  if (browser) await browser.close();
  server.close();
}
