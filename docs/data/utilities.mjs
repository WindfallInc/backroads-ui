// Read the actual Orca selectors and compile their mixins. A broken name fails the
// docs build, keeping examples in sync with the package consumed by Pilot.
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import less from 'less';
import { color, colorLabel, palette } from './color-reference.mjs';
import { cssRules, formatRules } from './css-reference.mjs';

const directory = fileURLToPath(new URL('../../src/less/', import.meta.url));
const source = await readFile(new URL('../../src/less/modifiers.less', import.meta.url), 'utf8');
const tree = await less.parse(source);
const sectionLabels = {
  'BASIC COLORS': 'Theme colors',
  NOTIFIERS: 'Feedback and focus',
  LAYOUT: 'Layout',
  TYPOGRAPHY: 'Typography',
  ALIGNMENT: 'Alignment',
  POSITION: 'Position',
  'ELEMENT STYLES': 'Effects and media',
  SPACING: 'Spacing',
  'EVENT MODIFIERS': 'Visibility and pointers',
  BORDERS: 'Borders and corners',
  TRANSFORMS: 'Transforms',
  WIDTH: 'Layout',
  OVERLAYS: 'Effects and media',
  ACCESSIBILITY: 'Accessibility',
  RESPONSIVE: 'Responsive visibility',
  LISTS: 'Typography'
};
const sections = Array.from(source.matchAll(/\/\* -+ ([A-Z ]+) -+ \*\//g), match => ({
  offset: match.index,
  name: sectionLabels[match[1]]
}));
const selectors = new Map();
for (const rule of tree.rules.filter(rule => rule.type === 'Ruleset')) {
  for (const selector of rule.selectors) {
    const name = selector.toCSS().trim();
    if (!/^\.-[a-z0-9-]+$/.test(name) || selectors.has(name)) continue;
    const group = sections.filter(section => section.offset <= selector.getIndex()).at(-1).name;
    selectors.set(name, group);
  }
}
const pairs = Array.from(selectors);
const probes = pairs.map(([name], index) => `.entry-${index} { ${name}(); }`).join('\n');
const { css } = await less.render(
  '@import (reference) "options"; @import (reference) "modifiers";\n' + probes,
  { paths: [directory] }
);
// A simple declaration list supplies the exact value for ordinary modifiers.
// Conditional and multi-rule modifiers have explicit usage descriptions below.
const declarations = new Map();
const rulesByProbe = new Map();
for (const rule of await cssRules(css)) {
  const index = Number(/\.entry-(\d+)/.exec(rule.selectors[0])?.[1]);
  if (!Number.isInteger(index)) continue;
  if (!rulesByProbe.has(index)) rulesByProbe.set(index, []);
  rulesByProbe.get(index).push({
    ...rule,
    selectors: rule.selectors.map(selector => selector.replace(/\.entry-\d+/g, pairs[index][0]))
  });
}
for (const match of css.matchAll(/\.entry-(\d+)(?::hover)?\s*\{([^{}]+)\}/g)) {
  const index = Number(match[1]);
  if (!declarations.has(index)) {
    const items = match[2].trim().split(';').map(x => x.trim()).filter(Boolean);
    declarations.set(index, items.filter(x => !x.startsWith('-webkit-') && !x.startsWith('-moz-')));
  }
}

const notes = {
  '-flex': 'Creates a flex container. Descendant Orca columns have auto margins. Use -just-flex for children that manage their own spacing.',
  '-just-flex': 'Creates a flex container and leaves child margins as authored.',
  '-hidden': 'Hides the element. Add active to the same element to display it as a block. Use a real hidden attribute when a panel is unavailable.',
  '-focus': 'Draws the focus treatment immediately: a Camas Blue border and 2px outline with a white separator. Use -on-focus on an interactive control.',
  '-on-focus': 'Applies the Camas Blue focus treatment while the control has focus, including in forced-colors mode.',
  '-on-hover': 'On hover, adds a 1px primary border and a 4px glow at 50% opacity. Pair it with a visible keyboard focus state.',
  '-on-hover-success': 'On hover, adds a 1px success border and a 4px glow at 25% opacity.',
  '-on-hover-warning': 'On hover, adds a 1px warning border and a 4px glow at 25% opacity.',
  '-sticky': 'Keeps a block 175px from the top while scrolling on larger screens. At 1024px and below it returns to the reading order.',
  '-sr-only': 'Visually hides a short label while keeping it available to assistive technology. For a skip link, reveal it when it receives focus.',
  '-overlay': 'Covers the nearest positioned parent in a 25% black scrim. Measure contrast over the actual image underneath text.',
  '-circle': 'Rounds the box by 50%. Use equal width and height for a circle.',
  '-border-small': 'Draws a 0.25px light border for decorative rules. Use a darker 1px border for a required input boundary.',
  '-opacity-0': 'Makes the element fully transparent. Its focus and pointer behavior remain active.',
  '-pointer': 'Shows a pointer cursor. Use a native link or button for keyboard operation and semantics.',
  '-gradient-fade': 'Paints a horizontal black gradient, from 31% opacity at the left edge to transparent at the right.',
  '-weight-300': 'Uses Orca’s light weight of 200. The name is retained for compatibility with VisitMT templates.',
  '-weight-light': 'Uses Orca’s light weight of 200.',
  '-weight-700': 'Uses the Backroads semibold mixin at weight 600, matching the VisitMT modifier.',
  '-bold': 'Uses the Backroads semibold mixin at weight 600.',
  '-weight-bold': 'Uses the Backroads semibold mixin at weight 600.',
  '-wide': 'Allows a maximum width of 2200px. On an Orca CSS grid this selects its own 1800px wide layout.',
  '-center': 'Centers inline content and turns a span using the modifier into a block.'
};
function explain(name, index, group) {
  const cls = name.slice(1);
  if (notes[cls]) return notes[cls];
  if (group === 'Responsive visibility') {
    const isMobile = /only-mobile|no-desktop|hidden-desktop/.test(cls);
    return `Displays as ${cls.endsWith('-flex') ? 'flex' : 'block'} ${isMobile ? 'at 1024px and below' : 'above 1024px'}. It is hidden at other widths.`;
  }
  if (/^-space-[xy](?:-\d+)?$/.test(cls)) {
    const amount = cls.endsWith('-5') ? 2.5 : cls.endsWith('-10') ? 5 : 10;
    return `Applies ${amount}px to both ${cls.includes('-x') ? 'horizontal' : 'vertical'} margins of descendants, clearing each first and last outer edge. In a flat flex group adjacent margins total ${amount * 2}px. Nested groups also match the descendant selector.`;
  }
  if (cls.endsWith('-hover')) {
    const token = cls.split('-')[1];
    return `Changes the ${cls.includes('-bg-') ? 'background' : 'text color'} to the @${token} role while hovered. Retain an independent keyboard focus indicator.`;
  }
  const values = declarations.get(index);
  if (!values?.length) throw new Error('Missing documentation value for ' + name);
  return values.map(line => {
    const colon = line.indexOf(':');
    return line.slice(0, colon).replaceAll('-', ' ') + ' ' + line.slice(colon + 1).trim();
  }).join('. ').replace(/^./, first => first.toUpperCase()) + '.';
}
function exampleElement(name, group) {
  const cls = name.slice(1);
  if (group === 'Position' && cls.startsWith('-absolute')) {
    return `<div class="-relative -padding-50">Trail map<span class="${cls} -padding-5">Start</span></div>`;
  }
  if (/^-space-[xy]/.test(cls)) {
    return `<div class="${cls}${cls.startsWith('-space-x') ? ' -flex' : ''}"><span>Trail</span><span>Parking</span><span>Visitor center</span></div>`;
  }
  if (['-flex','-just-flex','-flex-top','-flex-center','-inline-flex'].includes(cls)) {
    return `<div class="${cls}"><span>Trail</span><span>Parking</span></div>`;
  }
  if (cls === '-disc') return '<ul class="-disc"><li>Hot Springs</li></ul>';
  if (cls === '-white' || cls === '-light') return `<p class="${cls} -big-sky-blue-bg">Visit Montana</p>`;
  if (cls === '-primary-bg' || cls === '-dark-bg' || cls === '-primary-grad-bg' ||
      ['-success-bg', '-danger-bg', '-warning-bg'].includes(cls)) {
    return `<p class="${cls} -white">Visit Montana</p>`;
  }
  if (name === '.-sr-only') return '<button type="button">Save<span class="-sr-only"> this itinerary</span></button>';
  if (group === 'Feedback and focus' || cls.endsWith('-hover') || cls === '-pointer') return `<button type="button" class="${cls}">Save trip</button>`;
  if (group === 'Typography' || group === 'Alignment') return `<p class="${cls}">Hot Springs, Montana</p>`;
  if (cls.startsWith('-object-')) return `<img class="${cls}" src="assets/travel/highway.jpg" width="320" height="180" alt="A highway through Montana.">`;
  if (cls === '-overlay') return '<div class="-relative"><img src="assets/travel/highway.jpg" alt="A highway through Montana."><span class="-overlay" aria-hidden="true"></span></div>';
  return `<div class="${cls}">Plan your visit</div>`;
}
export const utilities = pairs.map(([name, group], index) => ({
  group, name, description: explain(name, index, group), html: exampleElement(name, group),
  less: `.visit-summary {\n  ${name}();\n}`,
  css: formatRules(rulesByProbe.get(index) || []),
  swatch: group === 'Theme colors'
    ? declarations.get(index)?.findLast(value => /^(?:background|color):/.test(value))?.replace(/^[^:]+:\s*/, '')
    : undefined
}));

function luminance(hex) {
  const channels = hex.match(/\w\w/g).map(channel => parseInt(channel, 16) / 255)
    .map(value => value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4);
  return channels[0] * .2126 + channels[1] * .7152 + channels[2] * .0722;
}
function ratio(a, b) {
  const [darker, lighter] = [luminance(a), luminance(b)].sort((a, b) => a - b);
  return (lighter + .05) / (darker + .05);
}
const aliases = { 'big-sky-blue':'blue', 'sapphire-green':'green', huckleberry:'purple', 'canyon-red':'red', 'construction-orange':'orange', 'treasure-state-gold':'yellow' };
for (const { family, shade, value } of palette) {
  const hex = value.slice(1);
  const alias = aliases[family];
  const name = family + '-' + shade;
  const pair = ['white','gray-900','black'].map((color, index) => ({color, contrast: ratio(hex, ['ffffff','111827','000000'][index])}))
    .find(pair => pair.contrast >= 4.5);
  const shorthand = alias ? ` Short forms: -${alias}-${shade} and -${alias}-${shade}-bg.` : '';
  utilities.push({
    group: colorLabel(family) + ' shades', name: '.-' + name, shade, swatch: value,
    aliases: ['-' + name + '-bg', ...(alias ? ['-' + alias + '-' + shade, '-' + alias + '-' + shade + '-bg'] : [])],
    css: `.-${name} { color: ${value}; }\n.-${name}-bg { background: ${value}; }`,
    description: `#${hex.toUpperCase()} sets the text color. Add -bg for a solid background. On this background -${pair.color} text measures ${pair.contrast.toFixed(2)}:1.` + shorthand,
    html: `<p class="-${name}-bg -${pair.color}">Hot Springs, Montana</p>`,
    less: `.visit-summary {\n  .-${name}-bg();\n  .-${pair.color}();\n}`
  });
  if (shade === '500') {
    utilities.push({
      group: 'Brand colors', name: '.-' + family, swatch: value,
      aliases: ['-' + family + '-bg', ...(alias ? ['-' + alias, '-' + alias + '-bg'] : [])],
      css: `.-${family} { color: ${value}; }\n.-${family}-bg { background: ${value}; }`,
      description: `The @${family} color is the 500 shade, #${hex.toUpperCase()}.${alias ? ' The short alias is -'+alias+'.' : ''} Add -bg to either supported name to set the background.`,
      html: `<p class="-${family}-bg -${pair.color}">Hot Springs, Montana</p>`,
      less: `.visit-summary {\n  .-${family}-bg();\n  .-${pair.color}();\n}`
    });
  }
}
utilities.push(
  {group:'Brand colors',name:'.-instate-light-bg',swatch:color('instate-light-bg'),css:`.-instate-light-bg { background: ${color('instate-light-bg')}; }`,description:'Sets the in-state campaign paper background.',html:'<section class="-instate-light-bg -padding">Plan your weekend</section>',less:'.visit-summary { .-instate-light-bg(); }'},
  {group:'Borders and corners',name:'.nested-radius()',description:'Subtract the total inset, including borders and padding, from the outer radius. The result stops at zero. A 20px corner with an 8px inset gives a 12px inner corner.',html:'<div class="photo-frame"><img src="pool.jpg" alt="Steam rising from the pool"></div>',less:'.photo-frame { padding: 8px; border-radius: 20px; }\n.photo-frame img { .nested-radius(20px; 8px); }'},
  {group:'Accessibility',name:'.focus-ring()',description:'Sets a 2px Camas Blue outline with a 2px white separator. Pass a color, width and offset to customize it. In forced colors the outline follows the system highlight.',html:'<a class="trip-link" href="/things-to-do">Things To Do</a>',less:'.trip-link:focus-visible { .focus-ring(@camas-blue; 2px; 2px); }'},
  {group:'Accessibility',name:'.skip-link',description:'The main-content link appears when focused. Place it first in DOM order and give its target a programmatic focus destination.',html:'<a class="skip-link" href="#main">Skip to main content</a>\n<main id="main" tabindex="-1">...</main>',less:'.site-skip:not(:focus) { .-sr-only(); }\n.site-skip:focus-visible { .focus-ring(); }'},
  {group:'Layout',name:'hr.clearfix',description:'Hides an Orca row separator by clearing its border and setting its opacity to zero. The hr remains in the layout.',html:'<hr class="clearfix" aria-hidden="true">',less:'.grid-divider { border: none; .-opacity-0(); }'}
);
export const gridNotes = 'Orca CSS grid (.row:grid or .box-grid) has 12 tracks, a .25em gap and a 1500px maximum width. Use md: spans at 1024px and below and sm: spans at 768px and below. Classic .row / .columns uses a 1200px maximum, a 2.12766% gutter and stacks at 767px.';

// Breakpoint flex classes aren't callable as global LESS mixins. Document
// their shipped selectors directly and show how they fit into the flex grid.
const flexSource = await readFile(new URL('../../src/less/plugins/flex.less', import.meta.url), 'utf8');
const flex = new Map();
for (const rule of await cssRules((await less.render(flexSource)).css)) {
  for (const selector of rule.selectors) {
    if (!/^\.[\w-]+(?:\.[\w-]+)*$/.test(selector) || selectors.has(selector)) continue;
    if (!flex.has(selector)) flex.set(selector, []);
    flex.get(selector).push({ ...rule, selectors: [selector] });
  }
}
for (const [name, rules] of flex) {
  const group = rules.every(rule => rule.conditions.length) ? 'Flex breakpoints' : 'Flex layout';
  const classes = name.slice(1).replaceAll('.', ' ');
  const root = ['.grid','.flex-row'].includes(name);
  const container = root || rules.some(rule =>
    rule.declarations.some(value => /^(flex-(flow|direction|wrap)|justify-content):/.test(value)));
  const description = container ? 'Apply to a flex container.' : 'Use with the Orca flex grid.';
  const conditions = [...new Set(rules.flatMap(rule => rule.conditions))];
  const when = conditions.length ? ' Active rules: ' + conditions.join(', ') + '.' : '';
  utilities.push({
    group, name, css: formatRules(rules), description: description + when,
    html: container
      ? `<div class="${root ? classes : 'grid ' + classes}"><div class="cell">Trail map</div><div class="cell">Visitor center</div></div>`
      : `<div class="grid"><div class="${classes.split(' ').includes('cell') ? classes : 'cell ' + classes}">Trail map</div><div class="cell">Visitor center</div></div>`
  });
}
