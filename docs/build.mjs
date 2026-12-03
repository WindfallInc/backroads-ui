import { mkdir, writeFile, copyFile, cp, access, readFile, rm } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { color, colorLabel, colorMatrix, colorUtilitySample, palette } from './data/color-reference.mjs';
import { describeMarkup } from './data/component-reference.mjs';
import { demoStyles, examples } from './data/examples.mjs';
import { gaps, spans, tracks } from './data/grid-reference.mjs';
import { firstPageMarkup, mauiExamples } from './data/handbook.mjs';
import { icon } from './data/icon-reference.mjs';

import { controls } from './data/controls.mjs';
import { travel } from './data/travel.mjs';
import { pilot } from './data/pilot.mjs';
import { utilities } from './data/utilities.mjs';
import { pages } from './data/pages.mjs';
import { makeGuides, gridMarkup } from './data/guides.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const dist = path.resolve(here, '../dist');
const repo = 'https://github.com/WindfallInc/backroads-ui';
const repoSource = repo+'/tree/feature/backroads-ui';
const figma = 'https://www.figma.com/design/LO0OKk3wyADhBLi4y05B2K/Backroads-UI';
const groups = [
    { title: 'Controls and forms', id: 'controls', description: 'Inputs, actions, feedback and accessible interaction patterns.', items: controls },
    { title: 'Travel components', id: 'travel', description: 'Cards, itineraries, maps and information for travelers.', items: travel },
    { title: 'Pilot modules', id: 'pilot', description: 'Page sections for VisitMT navigation, discovery and publishing.', items: pilot }
];
const componentPath = (group, item) => `components/${group.id}-${item.id}.html`;
const examplePath = item => `examples/${item.id}.html`;
const patternPath = item => `patterns/${item.id}.html`;
const guidePath = item => `guides/${item.id}.html`;
const slug = str => String(str).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const e = val => String(val ?? '').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const rootFrom = file => '../'.repeat(file.split('/').length - 1) || './';
const lookups = new Map();
const listify = (data, key) => {
    const result = new Map();
    for (const item of data) {
        const value = String(item[key] || 'General');
        if (!result.has(value)) result.set(value, []);
        result.get(value).push(item);
    }
    return result;
};
const utilityGroups = listify(utilities, 'group');
const colorsPage = 'utilities/colors.html';
const utilityPage = name => `utilities/${slug(name)}.html`;
const utilityEntries = new Map();
for (const [group, items] of utilityGroups) {
    const ids = new Set();
    utilityEntries.set(group, items.map((item, index) => {
        let id = slug(item.name) || 'utility';
        if (ids.has(id)) id += '-' + index;
        ids.add(id);
        return { ...item, anchor: id };
    }));
}
const utilityCategories = [
    {title:'Layout and spacing', id:'layout', groups:['Layout','Flex layout','Flex breakpoints','Spacing','Alignment','Position','Responsive visibility']},
    {title:'Type and effects', id:'appearance', groups:['Typography','Borders and corners','Effects and media','Transforms']},
    {title:'Interaction and accessibility', id:'interaction', groups:['Feedback and focus','Visibility and pointers','Accessibility']}
];
const categorizedUtilities = new Set(utilityCategories.flatMap(category=>category.groups));
utilityCategories.push({
    title:'Color utilities', id:'color',
    groups:['Colors', ...[...utilityGroups.keys()].filter(name=>!categorizedUtilities.has(name))]
});
const utilityUrl = name => name === 'Colors' ? colorsPage : utilityPage(name);
function designURL(id) {
    if (!id) return '';
    return /^https:\/\//.test(id) ? id : figma + '?node-id=' + String(id).replaceAll(':', '-');
}
function mediaUrls(html, root) {
    // Template authors keep assets relative to the distribution root. Rebase only
    // local asset slots when the same HTML is written to a nested document.
    const asset = value => value.replace(/^(?:\.\/|\/)?assets\//, root + 'assets/');
    return html.replace(/\b(src|href|poster)=(["'])(.*?)\2/gi, (_, attr, quote, value) =>
        attr + '=' + quote + asset(value) + quote
    ).replace(/\bsrcset=(["'])(.*?)\1/gi, (_, quote, value) =>
        'srcset=' + quote + value.replace(/(^|,\s*)((?:\.\/|\/)?assets\/)/g, '$1' + root + 'assets/') + quote
    ).replace(/url\((["']?)((?:\.\/|\/)?assets\/[^)'"\s]+)\1\)/g,
        (_, quote, value) => 'url(' + quote + asset(value) + quote + ')');
}
function code(label, value) {
    return `<div class="doc-code" x-data="copyCode">
    <div class="doc-code-head"><span>${e(label)}</span><button class="doc-copy" type="button" @click="copy" data-label="Copy ${e(label)}" :aria-label="message === 'Copy' ? $el.dataset.label : message" x-text="message">Copy</button></div>
    <span class="doc-sr" role="status" x-text="announcement"></span>
    <pre tabindex="0" aria-label="${e(label)} code"><code x-ref="code">${e(value?.trim())}</code></pre>
    </div>`;
}
function links(items, root, active) {
    return items.map(({ title, url }) => `<a href="${e(root + url)}"${active === url ? ' aria-current="page"' : ''}>${e(title)}</a>`).join('');
}
const inventory = JSON.parse(await readFile(path.join(here,'data/figma.json'),'utf8'));
const guides = makeGuides({ code, e, figma, palette, color, previewFrame });
const guideGroups = ['Getting started', 'Core concepts', 'Integration'].map(title => ({
    title, items:guides.filter(guide => guide.category === title)
}));
function implementationTable(record) {
    const rows = Object.entries(record.implementation).flatMap(([property, values]) =>
        Object.entries(values).map(([value, implementation]) => {
            const markup = implementation.split(/`([^`]+)`/).map((part, index) =>
                index % 2 ? `<code>${e(part)}</code>` : e(part)).join('');
            return `<tr><th scope="row">${e(property)}</th><td>${e(value)}</td><td>${markup}</td></tr>`;
        }));
    return `<h3>Figma to HTML</h3><div class="doc-table"><table aria-label="${e(record.name)} Figma to HTML"><thead><tr><th scope="col">Figma property</th><th scope="col">Design value</th><th scope="col">HTML and behavior</th></tr></thead><tbody>${rows.join('')}</tbody></table></div>`;
}
function propertyTable(item) {
    const ids = [...String(item.figma ?? '').matchAll(/(\d+)[:-](\d+)/g)].map(m=>m[1]+':'+m[2]);
    const records = inventory.filter(r=>ids.includes(r.figma));
    if (!records.length) return '';
    return records.map(r=>{
        if (r.implementation) return implementationTable(r);
        const properties = new Map();
        for (const state of r.states) for (const [key,value] of Object.entries(state)) {
            if (!properties.has(key)) properties.set(key,new Set());
            properties.get(key).add(value);
        }
        const rows=[...properties].map(([key,values])=>`<tr><th scope="row">${e(key)}</th><td>${[...values].map(e).join(' · ')}</td></tr>`).join('');
        return `<details class="doc-properties"><summary>Figma properties${records.length>1?' · '+e(r.name):''}</summary><div class="doc-table"><table><thead><tr><th scope="col">Property</th><th scope="col">Design values</th></tr></thead><tbody>${rows}</tbody></table></div></details>`;
    }).join('');
}
const navGroups = [
    ...guideGroups.map(g => ({title:g.title,items:g.items.map(item=>({title:item.title,url:guidePath(item)}))})),
    ...utilityCategories.map(category=>({
        title:category.title,
        items:category.groups.map(name=>({title:name,url:utilityUrl(name)}))
    })),
    ...groups.map(g => ({title:g.title, url:`collections/${g.id}.html`, items:g.items.map(i=>({title:i.title, url:componentPath(g,i)}))})),
    { title: 'Page examples', url:'patterns/index.html', items:pages.map(i=>({title:i.title,url:patternPath(i)})) }
];
const topNav = [
    {title:'Overview',url:'index.html'},
    {title:'Component index',url:'components/index.html'},
    {title:'Utility index',url:'utilities/index.html'},
    {title:'Page examples',url:'patterns/index.html'}
];
function sidebar(file) {
    const root = rootFrom(file);
    const grouped = navGroups.map(g => {
        const active = g.items.some(i=>i.url===file) || g.url===file;
        return `<details class="doc-nav-group"${active || (file === 'index.html' && g.title==='Getting started') ? ' open':''}><summary>${e(g.title)}</summary><div class="doc-nav-children">${g.url ? links([{title:'View all',url:g.url}],root,file):''}${links(g.items,root,file)}</div></details>`;
    }).join('');
    return `<nav class="doc-nav" aria-label="Documentation"><div class="doc-nav-index">${links(topNav,root,file)}</div>${grouped}</nav>`;
}
function search() {
    return `<dialog class="doc-search" aria-labelledby="doc-search-title" x-ref="searchDialog" @keydown.escape.prevent.stop="dismiss" @close="restoreFocus">
<div class="doc-search-head"><label id="doc-search-title" for="doc-query">Search Backroads</label><button class="doc-plain-button" type="button" @click="dismiss">Close</button></div>
<input type="search" id="doc-query" x-ref="queryInput" x-model="query" placeholder="Component, utility or page…" autocomplete="off" @keydown.down.prevent="moveResult(1)" @keydown.up.prevent="moveResult(-1)">
<p class="doc-search-count" role="status" x-text="resultStatus"></p>
<ul x-ref="results" @keydown.down.prevent="moveResult(1)" @keydown.up.prevent="moveResult(-1)"><template x-for="entry in matches" :key="entry.url"><li><a :href="root + entry.url"><span x-text="entry.title"></span><small x-text="entry.section"></small></a></li></template></ul>
</dialog>`;
}
function head(title, description, root, app = false, preview = false) {
    return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#0f254d"><title>${e(title)} | Backroads UI</title><meta name="description" content="${e(description)}"><link rel="icon" href="data:,">
${app ? `<link rel="stylesheet" href="${root}css/${app === 'utilities' ? 'utilities' : 'app'}.css">` : `<link rel="stylesheet" href="${root}docs/site.css"><script defer src="${root}docs/search-index.js"></script><script defer src="${root}docs/site.js"></script>`}
${preview ? `<link rel="stylesheet" href="${root}docs/preview.css"><script defer src="${root}docs/preview.js"></script>`:''}
${app === 'utilities' ? '' : `<script defer src="${root}js/backroads.js"></script>`}</head>`;
}
function doc(file, title, description, contents, section = '', { isHome = false, appearance = '' } = {}) {
    const root = rootFrom(file);
    const nav = sidebar(file);
    return head(title, description, root) + `
<body class="doc-body" x-data="docsShell" data-docs-root="${root}">
<a class="doc-skip" href="#main-content">Skip to content</a>
<header class="doc-top"><div class="doc-top-inner"><a class="doc-wordmark" href="${root}index.html" aria-label="Backroads UI home">Backroads <span>UI</span></a><span class="doc-top-section">VisitMT</span><div class="doc-top-actions"><button type="button" class="doc-search-trigger doc-js-only" @click="showSearch">${icon('search')} Search <kbd aria-hidden="true">⌘ / Ctrl K</kbd></button><a class="doc-source" href="${repoSource}">GitHub</a></div></div></header>
<div class="doc-layout"><aside class="doc-rail"><details class="doc-mobile-nav"><summary>Documentation menu</summary>${nav}</details><div class="doc-desktop-nav">${nav}</div></aside>
<main class="doc-main${isHome?' doc-home':''}${appearance ? ' doc-' + e(appearance) : ''}" id="main-content" tabindex="-1">${isHome?'':`<div class="doc-crumb"><a href="${root}index.html">Backroads UI</a><span aria-hidden="true">/</span><span>${e(section||'Guide')}</span></div><header class="doc-heading"><h1>${e(title)}</h1></header>`}${contents}</main></div>
<footer class="doc-footer"><span>Backroads UI · VisitMT</span><a href="${repoSource}">Source on GitHub</a><a href="${figma}">Design library</a></footer>${search()}</body></html>`;
}
async function emit(file, html) {
    const target = path.join(dist,file);
    await mkdir(path.dirname(target), {recursive:true});
    await writeFile(target, html);
}
const searchItems = [];
function index(title, url, section, keywords='', aliases=[]) {
    searchItems.push({title,url,section,keywords,aliases});
}
function itemCards(items, root, urlFor) {
    return `<ul class="doc-directory">${items.map(item=>`<li><a href="${e(root+urlFor(item))}"><strong>${e(item.title)}</strong><span>${e(item.description)}</span></a></li>`).join('')}</ul>`;
}
function jumpLinks(items, label) {
    return `<nav class="doc-jump" aria-label="${e(label)}">${items.map(({title,id})=>`<a href="#${e(id)}">${e(title)}</a>`).join('')}</nav>`;
}
function componentList(group, root) {
    const categories = listify(group.items, 'group');
    const list = items => itemCards(items, root, item => componentPath(group, item));
    if (categories.size === 1) return list(group.items);
    return [...categories].map(([title, items])=>`<div class="doc-directory-group"><h3>${e(title)}</h3>${list(items)}</div>`).join('');
}
function linkList(items, root) {
    return `<ul class="doc-shelf">${items.map(({title,url,description,count})=>`<li><a href="${e(root+url)}">${count ? `<small>${count} components</small>` : ''}<strong>${e(title)}</strong><span>${e(description)}</span></a></li>`).join('')}</ul>`;
}
function usageText(value) {
    // Most entries have one sentence; support a short list of authoring checks as well.
    return Array.isArray(value) ? '<ul>'+value.map(v=>'<li>'+e(v)+'</li>').join('')+'</ul>' : '<p>'+e(value)+'</p>';
}
function markupReference(spec) {
    const tags = spec.elements.map(tag => `<code>&lt;${e(tag)}&gt;</code>`).join(', ');
    const providers = spec.providers.map(name => `<code>${e(name)}</code>`).join(', ');
    const classRows = [...spec.classes].map(([name, modifiers]) => `<tr><th scope="row"><code>${e(name)}</code></th><td>${[...modifiers].map(modifier => `<code>${e(modifier)}</code>`).join(' ') || '—'}</td></tr>`);
    return `<section class="doc-section doc-prose" id="markup-reference"><h2>Markup reference</h2>
    ${tags ? `<p>Native controls in this example: ${tags}.</p>` : ''}
    ${spec.usesAlpine ? `<p>This example uses Alpine${providers ? ` (${providers})` : ''}. <a href="../guides/alpine.html">See the behavior reference and registration steps</a>.</p>` : '<p>This example works with the compiled component stylesheet alone.</p>'}
    ${classRows.length ? `<details class="doc-properties"><summary>Classes and modifiers used in this example</summary><div class="doc-table"><table><thead><tr><th scope="col">Class</th><th scope="col">Paired modifiers</th></tr></thead><tbody>${classRows.join('')}</tbody></table></div></details>` : ''}
    </section>`;
}
function previewFrame(title, preview) {
    return `<div class="doc-example" x-data="docsExample">
    <div class="doc-preview-toolbar">
      <div class="doc-preview-width"><span>Preview width</span><div role="group" aria-label="Preview width"><button type="button" :aria-pressed="!narrow" @click="narrow = false">Full</button><button type="button" :aria-pressed="narrow" @click="narrow = true">390 px</button></div></div>
      <button type="button" class="doc-preview-reset" @click="reset">Reset<span class="doc-sr"> preview</span></button>
      <span class="doc-sr" role="status" x-text="announcement"></span>
    </div>
    <div class="doc-frame-rail"><iframe x-ref="frame" @load="previewLoaded" :class="{ 'doc-narrow': narrow }" title="${e(title)} live example" src="${e(preview)}"></iframe></div>
  </div>`;
}
function guideContents(guide, next) {
    const sections = [];
    const content = guide.content.replace(/<section(?: id="([^"]+)")?><h2>([^<]+)<\/h2>/g, (_, oldId, title) => {
        const id = oldId || slug(title);
        sections.push({ title, id });
        return `<section id="${e(id)}"><h2>${title}</h2>`;
    });
    return (guide.appearance === 'foundations' ? '' : jumpLinks(sections, 'On this page')) + content +
        (next ? `<nav class="doc-next" aria-label="Next guide"><a href="../${guidePath(next)}">Next: ${e(next.title)}</a></nav>` : '');
}
function cssSummary(item) {
    if (!item.css) return item.description;
    const values = [...item.css.matchAll(/\{([^{}]+)\}/g)].flatMap(match => match[1].split(';'))
        .map(value => value.trim()).filter(value => value && !value.startsWith('-webkit-') && !value.startsWith('-moz-'));
    const summary = [...new Set(values)];
    return `<code>${e(summary.slice(0, 3).join('; '))}${summary.length > 3 ? ' …' : ''}</code>`;
}
function utilityReference(items) {
    return `<section class="doc-section" aria-labelledby="class-reference"><h2 id="class-reference">Quick reference</h2>
    <div class="doc-table doc-reference-index" tabindex="0" aria-labelledby="class-reference">
      <table><thead><tr><th scope="col">Utility</th><th scope="col">CSS properties</th></tr></thead><tbody>
      ${items.map(item=>`<tr><th scope="row"><a href="#${item.anchor}"><code>${e(item.name)}</code></a></th><td>${cssSummary(item)}</td></tr>`).join('')}
      </tbody></table>
    </div></section>`;
}
const image = 'https://a-us.storyblok.com/f/1022578/1700x1100/073fd69306/hot-springs.jpeg/m/760x760/filters:quality(78)';
function home() {
    const starts = [
        {title:'Installation',description:'Add the compiled files or register components with an existing Alpine app.',url:'guides/installation.html'},
        {title:'Build your first page',description:'Put an itinerary layout and its first component together.',url:'guides/first-page.html'},
        {title:'CSS utilities',description:'Look up a modifier, copy its class or call it from a LESS block.',url:'utilities/index.html'},
        {title:'Pilot integration',description:'Map content fields, asset URLs and repeatable blocks to template markup.',url:'guides/pilot.html'},
        {title:'Colors',description:'Compare swatches and find the Orca classes for each shade.',url:colorsPage}
    ];
    const total = groups.reduce((n,g)=>n+g.items.length,0);
    const hero = `<header class="doc-hero"><div class="doc-hero-copy"><p class="doc-eyebrow">VisitMT design system</p><h1>Backroads UI</h1><p class="doc-lead">Components, CSS utilities, and page patterns for VisitMT.com. Built with Orca, LESS, and Alpine.js.</p><div class="doc-hero-actions"><a class="doc-action" href="./components/index.html">Browse components</a><a class="doc-text-link" href="./guides/installation.html">Install Backroads UI</a></div></div><figure class="doc-hero-media"><img src="${image}" width="760" height="760" alt="" fetchpriority="high"><figcaption><a href="./patterns/hot-springs.html">Hot Springs, Montana</a></figcaption></figure></header>`;
    const library = groups.map(g=>({title:g.title,description:g.description,count:g.items.length,url:'collections/'+g.id+'.html'}));
    const featuredPages = pages.filter(i=>['things-to-do','events','symes-hot-springs'].includes(i.id));
    return hero + `
<section class="doc-section"><div class="doc-section-heading"><h2>Component library</h2><a href="./components/index.html">All ${total} components</a></div>${linkList(library,'./')}</section>
<section class="doc-section"><div class="doc-section-heading"><h2>Start building</h2></div>${itemCards(starts,'./',i=>i.url)}</section>
<section class="doc-section"><div class="doc-section-heading"><h2>Page examples</h2><a href="./patterns/index.html">All ${pages.length} pages</a></div>${itemCards(featuredPages,'./',patternPath)}</section>`;
}
// Remove pages generated by builds that still included the retired Alerts component.
for (const directory of ['previews', 'components']) {
    await rm(path.join(dist, directory, 'controls-alert.html'), {force: true});
}
await mkdir(path.join(dist,'docs'), {recursive:true});
for (const file of ['site.js','preview.js']) await copyFile(path.join(here,file),path.join(dist,'docs',file));
const previewStyles = await readFile(path.join(here,'preview.css'),'utf8');
await emit('docs/preview.css',previewStyles+'\n'+Object.values(demoStyles).join('\n'));
const { default: less } = await import('less');
const source = path.join(here, 'site.less');
const styled = await less.render(await readFile(source,'utf8'), {filename:source});
await writeFile(path.join(dist,'docs/site.css'),styled.css);
const extraAssets = path.join(here,'static');
try { await access(extraAssets); await cp(extraAssets,dist,{recursive:true}); } catch (err) { if (err.code!=='ENOENT') throw err; }
await emit('previews/orca-grid.html',head('Orca grid','A responsive itinerary and visitor information grid.','../',true,true)+`<body class="doc-preview-body"><main id="doc-specimen" aria-label="Orca grid example">${gridMarkup}</main></body></html>`);
for (const { title, path: file, html } of Object.values(mauiExamples)) {
    const root = rootFrom(file);
    await emit(file, head(title, 'Try a Maui class variant with Orca.', root, true, true)+
        `<body class="doc-preview-body"><main id="doc-specimen" aria-label="${e(title)} example">${html}</main>`+
        `<script defer src="${root}docs/vendor/maui.min.js"></script></body></html>`);
}
await emit('examples/first-page.html',firstPageMarkup.replace(/="\.\/(css|js)\//g,'="../$1/'));
await emit('index.html',doc('index.html','Overview','The VisitMT design system built with Orca, LESS and Alpine.js.',home(),'',{isHome:true}));
index('Overview','index.html','Backroads UI','installation introduction design system');
for (const group of guideGroups) {
    for (const [i,g] of group.items.entries()) {
        const url=guidePath(g);
        const next = group.items[i + 1];
        await emit(url,doc(url,g.title,g.description,guideContents(g,next),g.appearance === 'foundations' ? 'Foundations' : group.title,{appearance:g.appearance}));
        index(g.title,url,group.title,[g.description,g.keywords].filter(Boolean).join(' '));
    }
}
index('Orca grid spans','guides/grid.html#span-reference','Grid reference','tracks responsive columns',spans.flatMap(name=>[name,'md:'+name,'sm:'+name]));
index('Orca grid spacing','guides/grid.html#set-the-container-and-gutter','Grid reference','grid gutter width',gaps.map(({name})=>name));
index('Orca grid tracks','guides/grid.html#span-reference','Grid reference','column count',tracks.map(({name})=>name).concat('row:grid','box-grid'));
const componentIndex='components/index.html';
const catalog = jumpLinks(groups, 'Jump to component family') + groups.map(g=>`
<section class="doc-section" id="${g.id}"><div class="doc-section-heading"><h2>${e(g.title)}</h2><span>${g.items.length} components</span></div>${componentList(g,'../')}</section>`).join('');
await emit(componentIndex,doc(componentIndex,'Component index','Try a live example, copy its markup, or inspect the LESS for any component.',catalog,'Components'));
index('Component index',componentIndex,'Components');
for (const g of groups) {
    const collection = 'collections/'+g.id+'.html';
    await emit(collection,doc(collection,g.title,g.description,componentList(g,'../'),'Components'));
    index(g.title,collection,'Component collection');
    for (const item of g.items) {
        const url=componentPath(g,item);
        const preview=`previews/${g.id}-${item.id}.html`;
        if (lookups.has(url)) throw new Error('Duplicate component page: '+url);
        lookups.set(url,item);
        const content = mediaUrls(item.html,'../');
        const limit = Number(item.previewWidth);
        const demo = Number.isFinite(limit) && limit>0
            ? `<div class="doc-specimen-width" style="max-inline-size:${Math.round(limit)}px">${content}</div>` : content;
        await emit(preview,head(item.title,item.description,'../',true,true)+`<body class="doc-preview-body"><main id="doc-specimen" aria-label="${e(item.title)} example">${demo}</main></body></html>`);
        const spec = describeMarkup(item.html);
        const related = g.items.filter(other => other !== item && other.group === item.group).slice(0,3);
        const contents=jumpLinks([{title:'Preview',id:'preview-title'},{title:'Usage',id:'usage'},{title:'Markup',id:'markup-reference'},{title:'Code',id:'implementation'}], 'On this page') + `
<section class="doc-section" aria-labelledby="preview-title">
  <div class="doc-section-heading"><h2 id="preview-title">Live example</h2><a href="../${preview}">Open standalone</a></div>
  ${previewFrame(item.title,'../'+preview)}
</section>
<section class="doc-section doc-prose" id="usage"><div class="doc-section-heading"><h2>Usage</h2>${item.figma?`<a href="${e(designURL(item.figma))}">View in Figma</a>`:''}</div>${usageText(item.usage || item.description)}${propertyTable(item)}</section>
${markupReference(spec)}
<section class="doc-section" id="implementation"><h2>Implementation</h2>${code('HTML',item.html)}${item.less?code('LESS',item.less):''}</section>
${related.length ? `<section class="doc-section"><h2>Related components</h2>${itemCards(related,'../',other=>componentPath(g,other))}</section>` : ''}`;
        await emit(url,doc(url,item.title,item.description,contents,g.title));
        index(item.title,url,g.title,[item.description,item.group,...spec.providers].join(' '));
    }
}
const utilIndex='utilities/index.html';
const utilityDirectory = utilityCategories.map(category => {
    const entries = category.groups.map(name=>({
        title:name,
        description:name === 'Colors' ? 'Compare and copy the full Backroads palette.' : utilityEntries.get(name).length + ' utility entries',
        url:utilityUrl(name)
    }));
    return `<section class="doc-section" id="${category.id}"><h2>${e(category.title)}</h2>${itemCards(entries,'../',item=>item.url)}</section>`;
}).join('');
await emit(utilIndex,doc(utilIndex,'CSS utilities','Find classes, CSS declarations, and live examples for the standalone Orca utility layer.',
    jumpLinks(utilityCategories,'On this page')+`<p class="doc-example-note">Load <code>css/utilities.css</code> by itself, or use <code>css/app.css</code> to include components. See <a href="../guides/utilities-in-practice.html">Style with utilities</a> for examples of class composition and LESS mixins.</p>${utilityDirectory}`,'Utilities'));
index('CSS utilities',utilIndex,'Utilities','modifiers LESS mixins');
const paletteLinks = family => '../' + utilityPage(colorLabel(family) + ' shades');
const colorPageContent = colorMatrix(palette, e, paletteLinks) + `
<section class="doc-section doc-prose">
  <h2>Use color utilities</h2>
  <p>Use the shade name for text and add <code>-bg</code> for a background. For example, <code>-sapphire-green-700</code> sets the text color and <code>-sapphire-green-700-bg</code> fills the background. The unnumbered brand names use shade 500.</p>
  ${code('HTML', '<p class="-sapphire-green-700">Open year-round</p>\n<p class="-sapphire-green-700-bg -white">Open year-round</p>')}
  <p><a href="./brand-colors.html">Brand color utilities</a> · <a href="./theme-colors.html">Theme color utilities</a> · <a href="../guides/color.html">Color roles and typography</a></p>
</section>`;
await emit(colorsPage,doc(colorsPage,'Colors','Compare the Backroads palette by family, from shade 000 to 900.',colorPageContent,'CSS utilities'));
index('Colors',colorsPage,'CSS utilities','palette hex swatches shades background text color');

for(const [name,items] of utilityEntries){
    const url=utilityPage(name);
    const isColorGroup=items.some(item=>item.swatch);
    const quick=isColorGroup ? `<nav aria-label="On this page" class="doc-anchors -colors">${items.map(i=>`<a href="#${i.anchor}">${i.swatch ? colorUtilitySample(i.swatch,e) : ''}<span>${e(i.shade || i.name)}</span></a>`).join('')}</nav>` : '';
    const paletteLink=isColorGroup ? `<div class="doc-palette-back"><a href="./colors.html">See the full color palette</a></div>` : '';
    const demo = examples[name];
    let example = '';
    if (demo) {
        const preview = `previews/utility-${slug(name)}.html`;
        await emit(preview,head(demo.title,demo.description,'../','utilities',true)+`<body class="doc-preview-body doc-utility-preview"><main id="doc-specimen" aria-label="${e(demo.title)}">${mediaUrls(demo.html,'../')}</main></body></html>`);
        const supporting = Object.entries(demoStyles).filter(([className])=>demo.html.includes(className)).map(([,css])=>css).join('\n');
        example = `<section class="doc-section" aria-labelledby="utility-example">
          <div class="doc-section-heading"><h2 id="utility-example">${e(demo.title)}</h2><a href="../${preview}">Open standalone</a></div>
          <p class="doc-example-note">${e(demo.description)}</p>
          ${previewFrame(demo.title,'../'+preview)}
          ${code('HTML',demo.html)}
          ${supporting ? code('Example frame CSS',supporting) : ''}
        </section>`;
    }
    const entries=items.map(i=>`<article class="doc-utility" id="${i.anchor}"><h2>${i.swatch ? colorUtilitySample(i.swatch,e) : ''}${e(i.name)}</h2><p>${e(i.description)}</p>${i.aliases?.length ? `<p class="doc-utility-aliases">Also available: ${i.aliases.map(alias=>`<code>${e(alias)}</code>`).join(' ')}</p>` : ''}${i.css?code('CSS',i.css):''}${i.html?code('HTML',i.html):''}${i.less?code('LESS',i.less):''}</article>`).join('');
    const inPage = demo && !isColorGroup ? jumpLinks([{title:'Quick reference',id:'class-reference'},{title:'Live example',id:'utility-example'}],'On this page') : '';
    const references = isColorGroup ? quick : inPage + utilityReference(items);
    await emit(url,doc(url,name,'Orca utility classes and their CSS for '+name.toLowerCase()+'.',paletteLink+references+example+`<div class="doc-utility-entries">${entries}</div>`,'CSS utilities'));
    index(name,url,'Utility group');
    for(const i of items)index(i.name,url+'#'+i.anchor,'CSS utilities · '+name,i.description,i.aliases);
}
function editorialDate(iso) {
    const date = new Date(iso+'T00:00:00Z');
    const months = ['Jan.','Feb.','March','April','May','June','July','Aug.','Sept.','Oct.','Nov.','Dec.'];
    return months[date.getUTCMonth()] + ' ' + date.getUTCDate() + ', ' + date.getUTCFullYear();
}
const patternIndex='patterns/index.html';
await emit(patternIndex,doc(patternIndex,'Page examples','Seven responsive VisitMT templates with full markup and standalone previews.',itemCards(pages,'../',patternPath),'Page examples'));
index('Page examples',patternIndex,'Patterns');
for(const item of pages) {
    const url=patternPath(item), example=examplePath(item);
    const standalone=head(item.title,item.description,'../',true)+`<body class="example-body">${mediaUrls(item.html,'../')}</body></html>`;
    await emit(example,standalone);
    const checked = item.snapshot ? editorialDate(item.snapshot) : '';
    const citation = item.source ? `<p class="doc-source-note">${checked ? e('Source content checked '+checked)+'. ' : ''}<a href="${e(item.source)}">View source page</a></p>` : '';
    const contents=`<div class="doc-pattern-open"><h2>Responsive page</h2><p>Open the standalone page to test its layout, keyboard order and interactions at full browser width.</p><a class="doc-action" href="../${example}">Open page example</a>${item.figma?`<a class="doc-design-link" href="${e(designURL(item.figma))}">View in Figma</a>`:''}${citation}</div><section class="doc-section"><h2>Page markup</h2><p>Paths in this document are relative to the <code>examples</code> directory inside the distribution.</p>${code('HTML document',standalone)}</section>`;
    await emit(url,doc(url,item.title,item.description,contents,'Page examples'));
    index(item.title,url,'Page example',item.description);
}
await emit('docs/search-index.js','window.BackroadsDocsIndex = '+JSON.stringify(searchItems).replaceAll('<','\\u003c')+';\n');
console.log(`Built ${lookups.size} component references, ${utilities.length} utility entries, ${guides.length} guides and ${pages.length} page examples.`);
