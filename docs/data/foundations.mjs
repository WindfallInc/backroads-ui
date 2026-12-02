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

function swatch(label, color, e, outlined = false) {
    const hex = toHex(color);
    return `<li class="doc-swatch${outlined ? ' -outlined' : ''}"><span class="doc-swatch-sample" style="--swatch:${hex}" aria-hidden="true"></span><strong>${e(label)}</strong><span class="doc-swatch-value">${hex}</span></li>`;
}

export function foundationSamples(color, e) {
    return `
<section id="color-roles" aria-labelledby="color-roles-title">
  <h2 class="doc-sr" id="color-roles-title">Color roles</h2>
  <ul class="doc-swatches -roles" role="list">${colorRoles.map(([label, token]) => swatch(label, color(token), e, token === 'paper' || token === 'white')).join('')}</ul>
</section>
<section class="doc-type" id="typography" aria-labelledby="typography-title">
  <h2 id="typography-title">Typography</h2>
  <dl class="doc-type-scale">${typeScale.map(([label, family, weight, size, leading, example]) => `
    <div class="doc-type-style">
      <dt><span>${label}</span><small>${size} / ${leading} px</small></dt>
      <dd class="doc-type-sample -${family}" style="--type-size:${size / 16}rem;--type-leading:${leading / size};--type-weight:${weight}">${e(example)}</dd>
    </div>`).join('')}
  </dl>
  <p class="doc-font-note">The specimens use the project’s fallback fonts when licensed Montana webfonts are unavailable. The labels show the Figma sizes and line heights.</p>
</section>`;
}

export function paletteRows(palette, e) {
    const groups = new Map();
    for (const { family, shade, value } of palette) {
        if (!groups.has(family)) groups.set(family, []);
        groups.get(family).push({shade,value});
    }
    return [...groups].map(([family, shades]) => {
        const label = family.split('-').map(word => word[0].toUpperCase()+word.slice(1)).join(' ');
        return `<h3>${e(label)}</h3><ul class="doc-swatches -shades" role="list">${shades.map(({shade,value})=>swatch(shade,value,e)).join('')}</ul>`;
    }).join('');
}
