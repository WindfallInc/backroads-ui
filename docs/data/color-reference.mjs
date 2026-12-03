import { readFile } from 'node:fs/promises';

const paletteSource = await readFile(new URL('../../src/less/colors.less', import.meta.url),'utf8');
export const palette = [...paletteSource.matchAll(/^@([a-z-]+)-(\d{3}):\s*(#[\da-f]{6})\s*;/gmi)].map(([,family,shade,value])=>({family,shade,value}));
const optionsSource = await readFile(new URL('../../src/less/options.less', import.meta.url),'utf8');
const colorTokens = new Map([...(`${paletteSource}\n${optionsSource}`).matchAll(/^@([\w-]+):\s*(#[\da-f]{3}(?:[\da-f]{3})?|@[\w-]+)\s*;/gmi)]
    .map(([,name,value]) => [name,value]));
export function color(name) {
    const visited = new Set();
    let token = name;
    while (!visited.has(token)) {
        visited.add(token);
        const value = colorTokens.get(token);
        if (!value) break;
        if (value.startsWith('#')) return value;
        token = value.slice(1);
    }
    throw new Error('Unresolved documentation color: @' + name);
}

export const colorLabel = name => name.split('-').map(word => word[0].toUpperCase() + word.slice(1)).join(' ');

export function colorUtilitySample(value, e) {
    return `<span class="doc-color-sample" style="--swatch:${e(value)}" aria-hidden="true"></span>`;
}

export function colorMatrix(colors, e, familyUrl) {
    const shades = [...new Set(colors.map(item => item.shade))].sort();
    const families = new Map();
    for (const item of colors) {
        if (!families.has(item.family)) families.set(item.family, []);
        families.get(item.family).push(item);
    }
    return `<div class="doc-palette" x-data="copyValues" style="--palette-shades:${shades.length}">
  <p class="doc-palette-instructions doc-js-only">Select a swatch to copy its hex value. Select a family name for its Orca classes.</p>
  <div>
    <div class="doc-palette-labels" aria-hidden="true"><span>Color family</span>${shades.map(shade => `<span>${e(shade)}</span>`).join('')}</div>
    ${[...families].map(([family, items]) => {
        const label = colorLabel(family);
        const byShade = new Map(items.map(item => [item.shade, item.value.toUpperCase()]));
        return `<div class="doc-palette-row" role="group" aria-label="${e(label)}">
      <p class="doc-palette-family"><a href="${e(familyUrl(family))}">${e(label)}</a></p>
      ${shades.map(shade => {
          const hex = byShade.get(shade);
          if (!hex) return '<span aria-hidden="true"></span>';
          return `<button class="doc-palette-swatch" type="button" disabled :disabled="false" @click="copy($el)" :class="{ '-copied': copied === $el }">
        <span class="doc-sr">Copy ${e(label)} ${e(shade)} </span>
        ${colorUtilitySample(hex,e)}
        <span class="doc-palette-shade" aria-hidden="true">${e(shade)}</span>
        <span class="doc-palette-hex" data-copy-value>${hex}</span><span class="doc-palette-done" aria-hidden="true">Copied</span>
      </button>`;
      }).join('')}
    </div>`;
    }).join('')}
  </div>
  <p class="doc-sr" role="status" x-text="announcement"></p>
</div>`;
}
