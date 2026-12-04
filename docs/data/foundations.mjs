import { colorUtilitySample } from './color-reference.mjs';

const colorRoles = [
    ['In-state light background', 'paper'],
    ['Ink · Gray 900', 'ink'],
    ['White', 'white'],
    ['Construction Orange', 'construction-orange'],
    ['Construction Orange 700', 'rust'],
    ['Timberline Green', 'pine'],
    ['Big Sky Blue', 'sky'],
    ['Sapphire Green', 'forest'],
    ['Huckleberry', 'plum'],
    ['Canyon Red', 'canyon-red'],
    ['Larch Gold', 'gold'],
    ['Camas Blue', 'camas-blue'],
    ['Construction Orange 000', 'blush'],
    ['Border · Gray 300', 'line'],
    ['Secondary text · Gray 600', 'muted']
];

// Desktop sizes, line heights and specimens from Backroads / Foundations.
const typeScale = [
    ['Display', 'serif', 700, 88, 87, 'Backroads UI'],
    ['H1', 'serif', 400, 60, 64, 'Take the long way.'],
    ['H2', 'serif', 400, 42, 46, 'Three days in Central Montana'],
    ['H3', 'serif', 400, 30, 34, 'Along the Missouri'],
    ['H4', 'sans', 700, 21, 26, 'What to know before you go'],
    ['Body', 'sans', 400, 17, 25, 'Fort Benton sits on a bend in the Missouri River.'],
    ['Small', 'sans', 400, 15, 21, 'Give yourself time to stop in town.'],
    ['Label', 'sans', 700, 13, 17, 'See the itinerary'],
    ['Meta', 'sans', 500, 12, 17, 'Central Montana'],
    ['Mono', 'mono', 400, 11, 16, 'FRONTAGE ROAD    /    01']
];

const toHex = value => '#' + (value.length === 4
    ? [...value.slice(1)].map(channel => channel.repeat(2)).join('')
    : value.slice(1)).toUpperCase();

function swatch(label, color, e) {
    const hex = toHex(color);
    return `<li class="doc-swatch">${colorUtilitySample(hex,e)}<strong>${e(label)}</strong><span class="doc-swatch-value">${hex}</span></li>`;
}

export function foundationSamples({ color, e, section, figmaUrl }) {
    return section('Color roles', `
  <ul class="doc-swatches" role="list">${colorRoles.map(([label, token]) => swatch(label, color(token), e)).join('')}</ul>
  <p><a href="${e(figmaUrl)}">View Foundations in Figma</a></p>`, 'color-roles')+
        section('Typography', `
  <dl class="doc-type-scale">${typeScale.map(([label, family, weight, size, leading, example]) => `
    <div class="doc-type-style">
      <dt><span>${label}</span><small>${size} / ${leading} px</small></dt>
      <dd class="doc-type-sample -${family}" style="--type-size:${size / 16}rem;--type-leading:${leading / size};--type-weight:${weight}">${e(example)}</dd>
    </div>`).join('')}
  </dl>
  <p class="doc-font-note">Montana Sans supports weights 100–1000 and Montana Serif supports weights 400–700. Both are available in upright and italic.</p>`, 'typography');
}
