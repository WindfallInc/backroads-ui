import assert from 'node:assert/strict';
import { access, readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Parser } from 'htmlparser2';
import less from 'less';
import { controls } from '../docs/data/controls.mjs';
import { travel } from '../docs/data/travel.mjs';
import { pilot } from '../docs/data/pilot.mjs';
import { utilities } from '../docs/data/utilities.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const dist = path.join(root, 'dist');
const origin = 'https://backroads.example';
const base = '/design-system/';
const retiredPrefix = /\bbr(?:-[\w-]+|[A-Z]\w*)\b/;
const all = [...controls, ...travel, ...pilot];
const manifest = JSON.parse(await readFile(path.join(root, 'docs/data/figma.json'), 'utf8'));
const ids = new Set(all.map(item => item.figma));
const errors = [];
for (const design of manifest) {
  if (!ids.has(design.figma)) errors.push('Missing Figma family ' + design.name + ' (' + design.figma + ')');
  if (design.implementation) {
    for (const state of design.states) {
      for (const [property, value] of Object.entries(state)) {
        if (!design.implementation[property]?.[value]) errors.push(`Missing HTML mapping for ${design.name}: ${property}=${value}`);
      }
    }
  }
}
for (const [group, entries] of Object.entries({ controls, travel, pilot })) {
  assert.equal(new Set(entries.map(i => i.id)).size, entries.length, 'Duplicate IDs in ' + group);
  for (const item of entries) {
    for (const prop of ['title', 'description', 'html', 'usage']) {
      if (!item[prop]?.length) errors.push('Missing ' + prop + ' for ' + item.id);
    }
    if (item.styleFile) await access(path.join(root, 'src/less', item.styleFile));
    if (!item.less && !item.styleFile) errors.push('Missing LESS reference for ' + item.id);
    for (const directory of ['components', 'previews']) {
      await access(path.join(dist, directory, group + '-' + item.id + '.html'));
    }
  }
}
assert.ok(utilities.length > 0);
for (const item of utilities) {
  assert.ok(item.html && (item.css || item.less), 'Missing utility reference for ' + item.name);
}

const css = await readFile(path.join(dist, 'css/app.css'), 'utf8');
assert.ok(!css.includes('construction-orange-550'));
assert.doesNotMatch(css, /assets\/controls\/[^)]+\.svg|Ionicons/i, 'Component CSS must use Montana Icons');
const utilityCss = await readFile(path.join(dist, 'css/utilities.css'), 'utf8');
const bundledJs = await readFile(path.join(dist, 'js/backroads.js'), 'utf8');
for (const [file, contents] of [['app.css', css], ['utilities.css', utilityCss], ['backroads.js', bundledJs]]) {
  assert.doesNotMatch(contents, retiredPrefix, 'Retired prefix in ' + file);
}
assert.ok(utilityCss.includes('.-flex-center') && utilityCss.includes('.-big-sky-blue'));
assert.ok(!/(?:^|[},])\.button(?:[,{.:])/.test(utilityCss), 'The standalone utility CSS should exclude component rules');
const utilityRecipes = utilities.filter(item => item.less);
const recipes = utilityRecipes.map(item => item.less).join('\n');
const renderRecipes = entry => less.render('@import (reference) "src/less/' + entry + '.less";\n' + recipes, { filename: path.join(root, 'recipes.less') });
assert.equal((await renderRecipes('utilities')).css, (await renderRecipes('app')).css, 'Utility recipes should match across both entry points');
const fixture = ['@import (reference) "src/less/app.less";',
  '.check-modifiers { .-flex-center(); .-padding-20(); .-rounded(); .focus-ring(); }',
  '.check-corners { .nested-radius(24px; 8px); }',
  ...all.filter(i => i.less).map(i => '/* ' + i.id + ' */\n' + i.less),
  ...utilityRecipes.map(i => '/* ' + i.name + ' */\n' + i.less)
].join('\n');
const sample = await less.render(fixture, { filename: path.join(root, 'backroads-doc-examples.less') });
assert.match(sample.css, /border-radius:\s*16px/);

async function files(rel = '') {
  const contents = await readdir(path.join(dist, rel), { withFileTypes: true });
  const tree = await Promise.all(contents.map(entry => {
    const name = path.posix.join(rel, entry.name);
    return entry.isDirectory() ? files(name) : [name];
  }));
  return tree.flat();
}

const inventory = new Set(await files());
assert.ok([...inventory].every(name => !/^(examples|patterns)\//.test(name)), 'Retired page routes remain in the distribution');
const searchIndex = await readFile(path.join(dist, 'docs/search-index.js'), 'utf8');
assert.doesNotMatch(searchIndex, /"url":"(?:examples|patterns)\//, 'Retired page routes remain in search');
for (const match of css.matchAll(/url\(\s*["']?([^"'()\s]*assets\/[^"'()\s]+)/g)) {
  const target = new URL(match[1], origin + base + 'css/app.css');
  if (target.origin !== origin) continue;
  if (!target.pathname.startsWith(base) || !inventory.has(decodeURIComponent(target.pathname.slice(base.length)))) {
    errors.push('css/app.css has an unresolved asset: ' + match[1]);
  }
}
const documents = new Map();
for (const filename of [...inventory].filter(n => n.endsWith('.html'))) {
  const html = await readFile(path.join(dist, filename), 'utf8');
  const prefixed = html.match(retiredPrefix);
  if (prefixed) errors.push(filename + ' uses a retired prefix: ' + prefixed[0]);
  const anchors = new Set(), links = [];
  const parser = new Parser({ onopentag(tag, attrs) {
    if (tag === 'img' && /(?:^|\/)assets\/controls\//.test(attrs.src ?? '')) {
      errors.push(filename + ' uses a control icon image: ' + attrs.src);
    }
    if (attrs.class && filename.startsWith('previews/')) {
      for (const name of attrs.class.split(/\s+/)) {
        if (name === 'alert' || /^[a-z][\w-]*--[a-z]/.test(name)) {
          errors.push(filename + ' uses a retired component class: ' + name);
        }
      }
    }
    if (attrs.id) {
      if (anchors.has(attrs.id)) errors.push(filename + ' duplicate id ' + attrs.id);
      anchors.add(attrs.id);
    }
    for (const key of ['src','href','poster']) {
      const value = attrs[key];
      if (!value || value.startsWith('data:') || value.startsWith('mailto:') || value.startsWith('tel:')) continue;
      const target = new URL(value, origin + base + filename);
      if (target.origin === origin) links.push({ value, target, tag });
    }
  } });
  parser.end(html);
  documents.set(filename, { anchors, links });
}
for (const [filename, { links }] of documents) {
  for (const { target, value } of links) {
    if (!target.pathname.startsWith(base)) { errors.push(filename + ' leaves the project base: ' + value); continue; }
    const rel = decodeURIComponent(target.pathname.slice(base.length)).replace(/(^|\/)$/, '$1index.html');
    if (!inventory.has(rel)) { errors.push(filename + ' missing ' + value); continue; }
    const anchor = decodeURIComponent(target.hash.slice(1));
    if (anchor && documents.has(rel) && !documents.get(rel).anchors.has(anchor)) errors.push(filename + ' missing anchor ' + value);
  }
}
if (errors.length) throw new Error([...new Set(errors)].join('\n'));
console.log(all.length + ' component records, ' + manifest.length + ' Figma families, ' + utilities.length +
  ' utility references. Compiled all component LESS examples and verified links across ' + documents.size + ' HTML files.');
