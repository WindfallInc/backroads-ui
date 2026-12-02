// Editorial guidance for people integrating the shipped framework.
export const gridMarkup = `<div class="row:grid -gap-100">
  <section class="eight md:six sm:twelve -padding-20 -big-sky-blue-bg -white">
    Trip itinerary
  </section>
  <aside class="four md:six sm:twelve -padding-20 -instate-light-bg">
    Visitor information
  </aside>
</div>`;

function paletteRows(palette, escape) {
    const groups = new Map();
    for (const { family, shade, value } of palette) {
        if (!groups.has(family)) groups.set(family, []);
        groups.get(family).push({shade,value});
    }
    return [...groups].map(([family, shades]) => {
        const label = family.split('-').map(word => word[0].toUpperCase()+word.slice(1)).join(' ');
        return `<h3>${escape(label)}</h3><div class="doc-chip-grid">${shades.map(({shade,value})=>`<div class="doc-swatch"><i style="background-color:${value}" aria-hidden="true"></i><span>${escape(shade)}</span><small>${escape(value.toUpperCase())}</small></div>`).join('')}</div>`;
    }).join('');
}

export function makeGuides({code,e,repo,figma,palette}) {
    const f = id => figma + '?node-id=' + id;
    const section = (title, body) => `<section><h2>${title}</h2>${body}</section>`;
    const table = (headers,rows) => `<div class="doc-table"><table><thead><tr>${headers.map(h=>'<th scope="col">'+h+'</th>').join('')}</tr></thead><tbody>${rows.map(row=>'<tr>'+row.map((cell,i)=>i?'<td>'+cell+'</td>':'<th scope="row">'+cell+'</th>').join('')+'</tr>').join('')}</tbody></table></div>`;
    const guides = [
        {id:'installation',title:'Installation',description:'Build the fork locally and connect it to a static page or an existing Pilot application.',content:
            section('Build and run the guide','<p>Clone the Windfall fork. Use the Node version declared in the package manifest and the committed lockfile.</p>'+code('Terminal',`git clone --branch feature/backroads-ui ${repo}.git
cd backroads-ui
npm ci
npm run build
npm run docs:serve`)+ '<p>The local documentation opens at <a href="http://127.0.0.1:4173/">127.0.0.1:4173</a>. Run <code>npm run build</code> after changing a component or documentation example.</p>')+
            section('Use the compiled distribution','<p>Copy <code>dist/css</code>, <code>dist/js</code> and <code>dist/assets</code> into your public asset directory. The standalone JavaScript bundle registers the Backroads behaviors and starts Alpine.</p>'+code('HTML',`<link rel="stylesheet" href="/backroads/css/app.css">
<script defer src="/backroads/js/backroads.js"></script>

<a class="br-btn" href="/events">See events</a>`)+ '<p>Change the public prefix to match the host. A copied component that references <code>assets/controls/</code> should resolve that path through your template’s asset helper.</p>')+
            section('Use only the utilities','<p><a href="../css/utilities.css" download="utilities.css">Download the utility CSS</a> · <a href="https://github.com/WindfallInc/backroads-ui/archive/refs/heads/feature/backroads-ui.zip">Download the complete source and distribution</a></p><p>For a Pilot template that already supplies its own components and base typography, load the standalone utility bundle. It includes the palette, grids, modifiers, responsive rules and focus treatments. It has no JavaScript dependency. The full stylesheet already includes these utilities, so choose one stylesheet for a given page.</p>'+code('HTML','<link rel="stylesheet" href="/backroads/css/utilities.css">')+code('JavaScript',"import '@windfall/backroads-ui/css/utilities';")+ '<p>To call a modifier from a custom component without emitting the entire utility sheet, import the LESS source by reference from a path relative to your own LESS entry. The package also exports <code>@windfall/backroads-ui/less/utilities</code> for bundlers that resolve package exports.</p>'+code('LESS',`@import (reference) "../node_modules/@windfall/backroads-ui/src/less/utilities.less";

.visitor-note {
  .-padding-20();
  .-instate-light-bg();
}`))+
            section('Register with an existing Alpine app','<p>When Pilot already starts Alpine, import the registration entry in its existing bootstrap file before its single call to <code>Alpine.start()</code>. Install the Git dependency in the consuming project and use the compiled stylesheet from the distribution.</p>'+code('Terminal','npm install github:WindfallInc/backroads-ui#feature/backroads-ui')+code('JavaScript',`import Alpine from 'alpinejs';
import { registerBackroads } from '@windfall/backroads-ui/register';
import '@windfall/backroads-ui/css';

registerBackroads(Alpine);
window.Alpine = Alpine;
Alpine.start();`))+
            section('Pick an implementation','<p>Open a <a href="../components/index.html">component reference</a> for its live behavior, HTML, LESS and Figma properties. The <a href="../patterns/index.html">page examples</a> show components composed into complete visitor tasks.</p>')
        },
        {id:'architecture',title:'Orca architecture',description:'Follow Orca’s directory structure, modifier conventions and plugin boundaries when extending Backroads.',content:
            section('How the build fits together',table(['Source','Responsibility'],[
                ['<code>src/less/app.less</code>','Primary LESS entry. It orders the foundations, modifiers, Orca plugins and Backroads components.'],
                ['<code>options.less</code>, <code>colors.less</code> and <code>shades.less</code>','Theme choices, semantic aliases and brand shades.'],
                ['<code>base/</code> and <code>base.less</code>','Reset, default typography and the classic row and column system.'],
                ['<code>modifiers.less</code>','Small, reusable declarations. Reach for an existing modifier before adding a component rule.'],
                ['<code>utilities.less</code>','Standalone entry for the utility-only stylesheet. Use it in an existing application that owns its base and component styles.'],
                ['<code>plugins/</code>','Orca layout and UI plugins, then Backroads controls, travel components and Pilot modules.'],
                ['<code>src/js/register.js</code>','Registers named behavior factories on the Alpine instance supplied by the host.'],
                ['<code>docs/data/</code>','The HTML shown in each component reference also runs in its live preview.']
            ]))+
            section('Use the modifier twice','<p>A direct class works for a single use. A named block can call the same LESS modifier to keep repeated template markup shorter. The following examples give an editor note the same padding, background and text color.</p>'+code('HTML',`<aside class="-padding-20 -instate-light-bg -big-sky-blue">
  Seasonal hours may change.
</aside>`)+code('LESS',`.editor-note {
  .-padding-20();
  .-instate-light-bg();
  .-big-sky-blue();
}`)+code('HTML','<aside class="editor-note">Seasonal hours may change.</aside>'))+
            section('Keep state and layout predictable','<p>The inherited Orca button, table and form skins are scoped inside <code>.orca-legacy</code>. Existing templates can opt in to those styles; the Orca grid classes and Backroads components work in the normal document.</p><p>Name a reusable block with a <code>br-</code> prefix. Use <code>__element</code> for its parts and <code>--variation</code> for a named variation. Use the leading hyphen for Orca utilities. Select existing semantic HTML before introducing Alpine state.</p><p>Register reusable interactions with <code>Alpine.data()</code>. Use a real button for an action, bind its state to the relevant ARIA attribute and scope its IDs with <code>x-id</code> when a block can repeat.</p><p><a href="https://github.com/WindfallInc/Orca">Upstream Orca</a> · <a href="https://lesscss.org/features/#mixins-feature">LESS mixins</a> · <a href="https://alpinejs.dev/globals/alpine-data">Alpine data providers</a></p>')
        },
        {id:'grid',title:'Orca grid',description:'Build responsive sections with Orca’s named spans, gutters and container widths.',content:
            section('Start with a 12-track row','<p>Put <code>row:grid</code> or <code>box-grid</code> on the container. Give each direct child a named span. In HTML the responsive class is written literally, for example <code>md:six</code>. Orca escapes the colon in its stylesheet.</p>'+code('HTML',gridMarkup)+ '<p><a href="../previews/orca-grid.html">Open the working grid and resize your browser</a>.</p>')+
            section('Choose widths at each breakpoint',table(['Viewport','Example spans','Result'],[
                ['Above 1024 px','<code>eight</code> and <code>four</code>','The itinerary takes two-thirds of the row. Visitor information takes one-third.'],
                ['769 to 1024 px','<code>md:six</code> and <code>md:six</code>','The two columns share the row. Without an override, named cells in the default grid stack.'],
                ['768 px and below','<code>sm:twelve</code> on both','The main section appears before visitor information in the same DOM order.']
            ]))+
            section('Set the container and gutter','<p>The grid’s standard maximum width is 1500 px. Use <code>-narrow</code> for 1200 px or <code>-wide</code> for 1800 px. The default track gutter is 0.25 em. On desktop, <code>-gap-50</code> uses 0.5 em and <code>-gap-100</code> uses 1 em. Orca resets its named gaps at 1024 px. Use a vertical spacing utility on the block when a stacked section needs separation.</p><p>At 1220 px and below the grid includes 20 px of horizontal padding. A wide grid receives that inset earlier. For two-dimensional content, keep controls, instructions and equivalent text usable at 320 CSS pixels.</p>')+
            section('Use the classic grid in existing templates','<p>The inherited <code>.row</code> grid has a 1200 px maximum, a 20 px side inset and a 2.12766% gutter between columns. Use <code>.six.columns</code> for a half-width column. The classic layout stacks at 767 px. The separate <code>.grid</code> and <code>.cell</code> helpers support flex layouts.</p>'+code('HTML',`<div class="row">
  <div class="six columns">Trail information</div>
  <div class="six columns">Visitor center</div>
</div>`))
        },
        {id:'color',title:'Color and nested corners',description:'Look up all approved Backroads shades and keep nested card edges concentric.',content:
            section('Brand palette','<p>Use the family name and shade to form a LESS token, for example <code>@sapphire-green-700</code>. Each unqualified family name uses its 500 shade. The in-state section background is <code>@instate-light-bg</code>, #FAF6F0.</p>'+paletteRows(palette,e))+
            section('Readability on real surfaces','<p>Normal text needs a 4.5:1 contrast ratio against its background. Large text uses 3:1. Required control boundaries and visual states generally use 3:1 against adjacent colors. Choose pairs based on their measured contrast. A palette shade alone cannot establish a pass.</p>'+code('LESS',`.event-category {
  background: @treasure-state-gold-500;
  color: @gray-900;
}

.event-category:focus-visible {
  .focus-ring();
}`)+`<p><a href="${f('77-4648')}">Figma color and focus pairings</a></p>`)+
            section('Nest rounded surfaces','<p>Subtract the inset between the outer and inner edges from the outer radius. An outer radius of 20 px and an 8 px inset gives the child a 12 px radius. Include a parent border in the inset when measuring from its outer edge.</p>'+code('LESS',`.lodging-photo {
  padding: 8px;
  border-radius: 20px;

  img {
    display: block;
    .nested-radius(20px; 8px);
  }
}`)+ '<p><a href="https://cloudfour.com/thinks/the-math-behind-nesting-rounded-corners/">The math behind nesting rounded corners</a></p>')
        },
        {id:'pilot',title:'Pilot integration',description:'Render repeatable CMS content into the same markup used in the live components.',content:
            section('Map the block before styling it',table(['Content field','Template output'],[
                ['Title and destination','Use a heading at the right level and a real anchor with a validated destination URL.'],
                ['Image and alt text','Provide image dimensions when known. Describe a meaningful gallery image. Give redundant imagery in a named card link an empty alt attribute.'],
                ['Date and time','Render a readable local date and a machine-readable <code>datetime</code> on <code>&lt;time&gt;</code>.'],
                ['Optional contact fields','Render a telephone or website link only when a valid destination exists. Omit an empty field and its label together.'],
                ['Categories and results','Render real options and results server-side. Enhance them with the event and directory controllers when Alpine starts.']
            ]))+
            section('Bind safe content at the template boundary','<p>This Blade-style example shows the field mapping for a linked business name. Replace the field names with the variables exposed by your Pilot block. Pass only a URL validated by the server. The escaped double braces keep the editor’s title and alt text as text.</p>'+code('Pilot template example',`<article>
  <h2><a class="br-link" href="{{ $listingUrl }}">{{ $listingTitle }}</a></h2>
  @if ($town)
    <p>{{ $town }}</p>
  @endif
</article>`)+ '<p>When an editor can add several blocks to a page, keep every input ID and its label unique. Preserve source order and pass dates, labels and images as data. Keep JavaScript expressions in trusted templates.</p>')+
            section('Connect the real service','<p>Page examples use sample listings and events. Connect live results, pagination and form submissions to your Pilot routes. Validate fields and destinations on the server, preserve input on errors and announce the final result in the page. Check the usage notes for the behavior of each demo.</p><p>Start with the <a href="../patterns/hot-springs.html">Hot Springs directory</a>, <a href="../patterns/symes-hot-springs.html">Symes listing</a> or <a href="../patterns/events.html">Events calendar</a> to see how the blocks fit together.</p>')
        },
        {id:'accessibility',title:'Accessibility',description:'Use WCAG 2.2 Level AA as the release target for each component, template and complete visitor task.',content:
            section('Check the finished journey','<p>Test the rendered page with real content at narrow and wide viewport sizes. Include every step needed to finish the task, from the first link to the final confirmation. Record the browser, assistive technology, template, result and any fix.</p>'+table(['Task','Acceptance check'],[
                ['Find an event','Tab to the filter, change a value and apply it. Keep focus predictable and announce the updated result count once. Try the empty state and reset the filter.'],
                ['Navigate on a phone','Operate the menu with a keyboard. Check the expanded state, Escape behavior and return focus when a panel closes.'],
                ['Reach contact details','At 320 CSS pixels and with enlarged text, reach the last control without sticky content hiding the focused element.'],
                ['Use a gallery','Read each image’s purpose. Move between photos with named controls and close the dialog with Escape.'],
                ['Correct a form','Submit an incomplete form. Read the error message, locate the affected field and submit the corrected value.'],
                ['Use a map','Complete the same location task using the accessible list. Offer single-pointer alternatives to dragging.']
            ]))+
            section('Check the principles in context','<p>Use visible focus indicators, descriptive link names and persistent field labels. Avoid color-only selected or error states. Ensure pointer targets meet the 24 by 24 CSS pixel minimum or a documented exception under criterion 2.5.8. Check text resizing to 200%, applicable reflow at 320 CSS pixels and full keyboard operation.</p><p>Check image contrast at the lightest part of every approved crop. Review editor-selected imagery, captions, transcripts and audio description in the final production content.</p>')+
            section('Record conformance evidence',`<p>The <a href="${f('90-283')}">release verification guide</a> maps all applicable Level A and AA checks. A component preview gives the team a place to test its behavior. A conformance claim requires assessment of the complete rendered implementation.</p><p><a href="https://www.w3.org/TR/WCAG22/">WCAG 2.2 standard</a> · <a href="https://www.w3.org/WAI/WCAG22/quickref/">W3C quick reference</a> · <a href="${f('102-3949')}">Backroads accessibility guide in Figma</a></p>`)
        }
    ];
    return guides.map(item=>({...item,content:'<div class="doc-prose">'+item.content+'</div>'}));
}
