import { readFile } from 'node:fs/promises';

const manifest = JSON.parse(await readFile(new URL('../../src/icons/montana-icons.json', import.meta.url), 'utf8'));

export const iconNames = manifest.groups.flatMap(group => group.icons.map(icon => icon.name));
const glyphs = new Set(iconNames);

export function icon(name, attributes = '') {
    if (!glyphs.has(name)) throw new Error(`Unknown Montana Icons glyph: ${name}`);
    return `<i class="icon -${name}" aria-hidden="true"${attributes ? ' ' + attributes : ''}></i>`;
}

export function iconGallery(e) {
    return `<div x-data="copyValues">
  <p>Choose a glyph to copy its character for Figma. The class and Unicode code point are shown below each icon.</p>
  <p class="doc-sr" role="status" x-text="announcement"></p>
  ${manifest.groups.map(({category,icons}) => `<h3>${e(category)}</h3><div class="doc-icon-grid">${icons.map(({name,codepoint}) => `
    <button class="doc-icon-card" type="button" data-copy-label="${e(name)} glyph" @click="copy($el)" :class="{ 'doc-icon-copied': copied === $el }">
      <span class="doc-sr">Copy glyph </span>${icon(name)}
      <code>-${e(name)}</code><span class="doc-icon-point">U+${e(codepoint)}</span>
      <span class="doc-sr" data-copy-value aria-hidden="true">${String.fromCodePoint(parseInt(codepoint, 16))}</span>
      <span class="doc-icon-feedback" aria-hidden="true">Copied</span>
    </button>`).join('')}</div>`).join('')}
</div>`;
}
