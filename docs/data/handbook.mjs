export const firstPageMarkup = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <link rel="stylesheet" href="./css/app.css">
  <script defer src="./js/backroads.js"></script>
  <title>Central Montana itinerary</title>
</head>
<body>
  <main class="row:grid -gap-100">
    <section class="eight md:six sm:twelve -padding-20">
      <h1>Three days in Central Montana</h1>
      <p>Follow the Missouri River through Fort Benton.</p>
      <a class="button -primary -white" href="https://visitmt.com/things-to-do">Find things to do</a>
    </section>
    <aside class="four md:six sm:twelve -instate-light-bg -padding-20">
      <h2>Before you go</h2>
      <p>Check road conditions and hours before leaving.</p>
    </aside>
  </main>
</body>
</html>`;

const mauiRelease = 'cefe493265b5c2cb13d05f8f5ac493b64facb5a8';
const mauiScript = `https://cdn.jsdelivr.net/gh/WindfallInc/Maui@${mauiRelease}/maui.min.js`;

export const mauiExamples = {
    hover: {
        title: 'Maui hover',
        path: 'previews/maui-hover.html',
        html: '<a class="button -secondary -shadow-medium::hover" href="https://visitmt.com/events">See events</a>'
    },
    breakpoint: {
        title: 'Maui breakpoint and hover',
        path: 'previews/maui-breakpoint.html',
        html: `<div class="row:grid">
  <div class="eight md:six sm:twelve">
    <a class="button -secondary -shadow-medium::md::hover" href="https://visitmt.com/events">See events</a>
  </div>
</div>`
    }
};

export function handbook({section, table, code, previewFrame}) {
    return [
        {id:'first-page',category:'Getting started',title:'Build your first page',description:'Start with a static itinerary, then add a component and its behavior.',content:
            section('Link the styles and script',
                '<p>Put this file beside the built <code>css</code>, <code>js</code>, and <code>assets</code> directories. Serve it over HTTP, then visit it in a browser. The styles cover the grid and button. Add the script when you use a component with Alpine state.</p>'+
                code('HTML',firstPageMarkup)+
                '<p><a href="../examples/first-page.html">Open the finished itinerary</a> and resize the browser to watch the columns reflow.</p>')+
            section('Add one interactive component',
                '<p>Copy a working example from the <a href="../components/index.html">component index</a>. For a dialog, keep the trigger, the <code>dialog</code>, and its label together. Open it with Enter, close it with Escape, and confirm focus returns to the trigger.</p>')+
            section('Test with real content',
                '<p>Use a longer heading, check at 320 px, and test the actual links. Move to the <a href="../patterns/index.html">page examples</a> when you need a complete itinerary, listing, or search page.</p>')
        },
        {id:'utilities-in-practice',title:'Style with utilities',description:'Compose Orca classes in HTML, then move repeated combinations into LESS.',content:
            section('Compose a block',
                '<p>Classes beginning with a hyphen are modifiers. Components use a base class such as <code>button</code>, and their variants are added beside it. Generic utilities such as <code>-padding-20</code> also work on semantic HTML elements.</p>'+
                code('HTML',`<aside class="-instate-light-bg -padding-20 -rounded">
  <h2>Check road conditions</h2>
  <a class="button -primary -white" href="https://www.511mt.net/">View the traveler map</a>
</aside>`))+
            section('Choose one utility for each property',
                '<p>CSS source order and selector specificity decide which rule wins. Reordering classes in HTML is not an override. Use one padding utility per side, or combine independent horizontal and vertical utilities.</p>'+
                code('HTML','<div class="-padding-horizontal -padding-vertical-10">Visitor information</div>'))+
            section('Extract repeatable design into LESS',
                '<p>Use a reference import to call Orca mixins inside your own selector. Keep the build path relative to your own entry point.</p>'+
                code('LESS',`@import (reference) "../backroads-ui/src/less/utilities.less";

.road-note {
  .-padding-20();
  .-instate-light-bg();
  .-rounded();
}`)+
                '<p>Use the <a href="../utilities/index.html">utility index</a> to check the rendered CSS, responsive conditions, and available examples.</p>')
        },
        {id:'states',title:'Hover, focus, and state',description:'Match visual changes to native control state and keyboard behavior.',keywords:'Maui class variants double colon runtime',content:
            section('Choose the selector for the job',table(['Pattern','Use it for'],[
                ['<code>-primary-hover</code>','Change foreground color when a pointer hovers.'],
                ['<code>-on-focus</code>','Apply the built-in focus ring when a control receives focus.'],
                ['<code>:focus-visible</code> + <code>.focus-ring()</code>','Give a custom component a keyboard focus treatment.'],
                ['<code>disabled</code>, <code>checked</code>, <code>open</code>','Express native control state in markup.'],
                ['<code>aria-pressed</code> and <code>aria-expanded</code>','Expose toggle and disclosure state when the interaction controls it.']
            ]))+
            section('Keep hover and keyboard focus independent',
                '<p>Hover can add emphasis, but users must still be able to see keyboard focus. Links navigate. Buttons trigger actions.</p>'+
                code('HTML','<a class="-big-sky-blue -primary-hover -on-focus" href="/events">See events</a>')+
                code('LESS',`.event-link {
  &:hover { .-primary(); }
  &:focus-visible { .focus-ring(); }
}`))+
            section('Use Maui class variants',
                '<p>Load Maui alongside Orca when you want to apply existing classes at runtime. The browser bundle starts automatically. In <code>-orange-700::hover</code>, Maui adds the <code>-orange-700</code> class during hover and removes it when hover ends.</p>'+
                '<p>Hover over the link to show its shadow.</p>'+
                previewFrame(mauiExamples.hover.title, '../'+mauiExamples.hover.path)+
                code('HTML',`<link rel="stylesheet" href="/backroads/css/app.css">
<script defer src="${mauiScript}"></script>

${mauiExamples.hover.html}`)+
                '<p>Stack conditions to require each one. <code>-shadow-medium::md::hover</code> adds the shadow while hovered at 768 px and above. Maui’s <code>::md</code> is a minimum-width condition. Orca’s <code>md:six</code> is a literal grid class that applies at 1024 px and below.</p>'+
                `<p>Compare Full and 390 px. If the Full preview is under 768 px, <a href="../${mauiExamples.breakpoint.path}">open the standalone example</a> in a wider window.</p>`+
                previewFrame(mauiExamples.breakpoint.title, '../'+mauiExamples.breakpoint.path)+
                code('HTML',mauiExamples.breakpoint.html)+
                `<p>Keep keyboard focus indicators and use native attributes for control state. If a class is active and its style is overridden, check CSS specificity and stylesheet order. See the <a href="https://github.com/WindfallInc/Maui/blob/${mauiRelease}/README.md#default-variants">Maui variant reference</a> for the supported conditions and configuration.</p>`,
                'maui')+
            section('Test feedback after the action',
                '<p>Open a <a href="../components/controls-toast.html">toast</a> and activate Undo or Retry. For validation, keep the message near the input and link it with <code>aria-describedby</code>. The <a href="../components/controls-text-field.html">text field example</a> shows how to do this.</p>')
        },
        {id:'responsive-design',title:'Responsive design',description:'Choose the right layout family and see when each breakpoint applies.',content:
            section('Choose a layout system',table(['Layout','How widths switch'],[
                ['<code>row:grid</code> or <code>box-grid</code>','Named spans apply above 1024 px. <code>md:</code> applies at 1024 px and below. <code>sm:</code> overrides at 768 px and below. Named cells without an override stack at 1024 px.'],
                ['<code>grid</code> or <code>flex-row</code>','Flex classes use minimum widths. <code>-small-*</code> starts at 480 px, <code>-medium-*</code> at 768 px, <code>-large-*</code> at 1024 px, and <code>-xlarge-*</code> at 1200 px.'],
                ['<code>row</code> / <code>columns</code>','Classic float columns stack at 767 px and below.'],
                ['<code>-only-mobile</code> / <code>-only-desktop</code>','Visibility switches at 1024 px. Put the same essential information within reach at every width.']
            ]))+
            section('Keep the reading order intact',
                '<p>Make the source order logical on narrow screens. Use responsive spans to change column width and let rows wrap. Visual order utilities do not reorder the keyboard or screen-reader sequence.</p><p><a href="../guides/grid.html">Orca grid reference</a> · <a href="../utilities/flex-breakpoints.html">Flex breakpoint classes</a> · <a href="../utilities/responsive-visibility.html">Responsive visibility</a></p>')
        },
        {id:'theme',title:'Theme and tokens',description:'Find the palette, theme aliases, font stacks, and CSS entry points.',content:
            section('Choose a primitive or a role',table(['Token','Use it when'],[
                ['<code>@big-sky-blue-500</code>','You need a specific brand shade. See the <a href="../utilities/colors.html">color matrix</a>.'],
                ['<code>@primary</code> or <code>@paper</code>','A component should follow a project theme role. Backroads resolves these aliases in <code>options.less</code>.'],
                ['<code>--font-sans</code> or <code>--font-serif</code>','Override the supplied Montana font stacks for a host theme.']
            ]))+
            section('Use the Montana webfonts',
                '<p>Both stylesheets load Montana Sans and Montana Serif from <code>assets/fonts/</code>. Keep that directory alongside <code>css/</code> when copying the distribution. The <a href="../guides/color.html#typography">type specimens</a> show the design scale. To change the font stacks, set the corresponding CSS variables after Backroads.</p>'+
                code('CSS',`:root {
  --font-sans: "Montana Sans Variable", Arial, sans-serif;
  --font-serif: "Montana Serif Variable", Georgia, serif;
}`))+
            section('Rebuild after changing LESS',
                '<p>For brand or alias changes in the fork, edit the LESS sources and run <code>npm run build</code>. Test both stylesheets and the component examples that rely on the changed tokens.</p>')
        },
        {id:'base-styles',title:'Base styles and compatibility',description:'Understand what the full stylesheet applies to plain HTML and how to adopt it in an existing site.',content:
            section('Choose your stylesheet',table(['Entry point','Included behavior'],[
                ['<code>css/app.css</code>','Reset, default type and link styles, Orca layouts, utilities, component styles, and animation classes.'],
                ['<code>css/utilities.css</code>','Theme tokens, color and type utilities, layouts, modifiers, and focus helpers. Use it where the host supplies the reset and components.'],
                ['<code>js/backroads.js</code>','Standalone Alpine with registered Backroads behaviors. CSS-only components and utility pages do not require it.']
            ]))+
            section('Defaults for semantic HTML',table(['Element','Default in the full stylesheet'],[
                ['Body','Sans family, ink color, and a unitless 1.5 line height.'],
                ['Headings','Serif family at regular weight. H1 through H3 scale with the viewport, while H4 through H6 use fixed rem sizes.'],
                ['Links','Use the link color role. Links in body copy are underlined, with a thicker underline on hover.'],
                ['Lists','The reset removes default markers. Use <code>-disc</code> or add markers in your prose styles when the list needs them.'],
                ['Images and video','Media is constrained to its container width. Supply dimensions and alternative text in your own markup.']
            ]))+
            section('Keep legacy styling scoped',
                '<p>Wrap older Orca forms, tables, and Gutenberg blocks in <code>.orca-legacy</code> to keep their inherited skins. Use the documented component classes for new blocks.</p>'+
                code('HTML','<div class="orca-legacy"><table><caption>Visitor center hours</caption><tbody><tr><th scope="row">Monday</th><td>9–5</td></tr></tbody></table></div>'))+
            section('Accommodate reduced motion',
                '<p>The full stylesheet includes Animate.css classes, such as <code>animate__animated animate__fadeIn</code>. The distributed styles reduce motion when the visitor asks for it. Make status, focus, and content changes clear even when an animation is skipped.</p>')
        },
        {id:'alpine',category:'Integration',title:'Alpine behavior reference',description:'Find the markup contracts and integration limits for the JavaScript that ships with Backroads.',content:
            section('Register one runtime',
                '<p>Use the standalone bundle, or register Backroads on the consuming app’s Alpine instance. See <a href="./installation.html#register-with-an-existing-alpine-app">registration and imports</a>. Preserve required <code>x-ref</code> values and give repeated IDs local scope with <code>x-id</code>.</p>')+
            section('Controls',table(['Provider','Contract'],[
                ['<code>dialog()</code>','Keep <code>x-ref="dialog"</code>. Call <code>open(trigger)</code> with the initiating control and restore focus on the native close event. See <a href="../components/controls-modal.html">Modal</a>.'],
                ['<code>tabs(initial)</code>','Use a zero-based index, a tablist with <code>x-ref="list"</code>, and real tab controls. Arrow keys and Home/End change the active tab. See <a href="../components/controls-section-tabs.html">Section tabs</a>.'],
                ['<code>stepper(initial, min, max, step)</code>','Values are clamped to the allowed range. The <code>step-change</code> event carries <code>detail.value</code>. See <a href="../components/controls-stepper.html">Stepper</a>.'],
                ['<code>tooltip()</code>','Use a labelled trigger and a tooltip referenced by <code>aria-describedby</code>. Keep the example’s focus, hover, and Escape bindings.'],
                ['<code>suggestions(items)</code>','Pass records with <code>label</code> and optional <code>href</code>. Selection dispatches <code>suggestion</code> with <code>detail.item</code>. The example navigates to valid HTTP(S) destinations.'],
                ['<code>tripToast(initialTone)</code>','The demo supports <code>saved</code>, <code>removed</code>, and <code>error</code>. It demonstrates Undo and Retry. Connect real mutations and retry results to your service.']
            ]))+
            section('Travel and Pilot',table(['Provider','Contract'],[
                ['<code>gallery()</code>','Thumbnail links with <code>data-photo</code> supply a URL plus optional alt text and caption. Keep the viewer and close references. The original links remain useful without script.'],
                ['<code>markerList()</code>','Use <code>data-initial</code> for the starting label. Selecting a marker changes the local selection.'],
                ['<code>$store.savedPlaces</code>','Use stable string IDs with <code>has(id)</code> and <code>toggle(id)</code>. Saved state is browser-local. It is not a signed-in account or server data store.'],
                ['<code>directoryFeedback()</code>','Demonstrates results, loading, empty, and error states using example messages. Drive production feedback from actual results.'],
                ['<code>navigation</code>','Use the site header markup and its native disclosures. Preserve the menu trigger reference for narrow navigation and focus restoration.'],
                ['<code>catalog</code>','Filters the direct list items in the catalog result grid. <code>data-page-size</code> controls local batching. Use the directory and event examples to copy the relevant record attributes.'],
                ['<code>newsletter</code>','Submit a same-origin form with <code>name</code> and <code>email</code>. Demo forms use <code>data-demo</code>; production requires an endpoint that returns success only after signup.']
            ]))
        },
        {id:'troubleshooting',category:'Getting started',title:'Troubleshooting',description:'Identify common installation, asset, responsive, and Alpine issues.',content:
            section('Styles or icons are missing',table(['Symptom','Check'],[
                ['Utilities work but components look unstyled','Load <code>css/app.css</code>. The utility stylesheet excludes component skins.'],
                ['A CSS icon is missing','Keep <code>css/</code> and <code>assets/</code> as sibling directories. Check that the SVG request returns an image.'],
                ['An icon from copied markup is missing','Rebase <code>assets/</code> paths through the site’s asset helper.'],
                ['A documentation edit is absent','Run <code>npm run docs:build</code>. Use <code>npm run build</code> if you changed LESS or the runtime too.']
            ]))+
            section('An interactive example stays hidden',
                '<p>Check the browser console and confirm that the JavaScript bundle loads. If the project already starts Alpine, register Backroads on that same instance before startup, and load only one Alpine bundle. A permanent <code>x-cloak</code> attribute is a sign the instance has not processed the markup.</p>')+
            section('A responsive class has no effect',
                '<p>Check the class spelling and its parent. <code>row:grid</code> uses <code>md:</code> and <code>sm:</code> on direct children. Flex rows use <code>-medium-*</code> and <code>-small-*</code>. See <a href="../guides/responsive-design.html">responsive design</a> for the ranges.</p>')
        }
    ];
}
