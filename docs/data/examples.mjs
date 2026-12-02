// These snippets run verbatim in a utility-only preview and double as copyable HTML.
export const examples = {
    'Spacing': {
        title: 'Compare padding sizes',
        description: 'Padding changes the space inside each border. Use horizontal and vertical modifiers when the two axes need different values.',
        html: `<div class="demo-columns">
  <div class="-border -padding-5 -instate-light-bg">5 px</div>
  <div class="-border -padding-10 -instate-light-bg">10 px</div>
  <div class="-border -padding-20 -instate-light-bg">20 px</div>
  <div class="-border -padding-50 -instate-light-bg">50 px</div>
</div>`
    },
    'Layout': {
        title: 'Center both axes',
        description: 'Apply -flex-center to the parent. Its child stays centered vertically and horizontally as the frame changes width.',
        html: '<div class="demo-stage -flex-center -instate-light-bg">Visitor center</div>'
    },
    'Flex layout': {
        title: 'Size cells by content',
        description: 'Use -fit for the short label and -fill for the cell that takes the remaining space.',
        html: `<div class="grid">
  <div class="cell -fit -padding-10 -instate-light-bg">Trail</div>
  <div class="cell -fill -padding-10 -big-sky-blue-bg -white">Missouri River</div>
</div>`
    },
    'Flex breakpoints': {
        title: 'Stack first, then split',
        description: 'The cards start full width and sit side by side from 768 px. These flex breakpoints use minimum widths.',
        html: `<div class="grid">
  <div class="cell _twelve -medium-six -padding-10 -instate-light-bg">Trail map</div>
  <div class="cell _twelve -medium-six -padding-10 -big-sky-blue-bg -white">Visitor center</div>
</div>`
    },
    'Typography': {
        title: 'Compare text treatments',
        description: 'Use type modifiers to change presentation while keeping the element’s meaning in the document.',
        html: `<p class="-size-150">Across the Continental Divide</p>
<p class="-weight-medium">East Glacier Park</p>
<p class="-small -italic">Road conditions vary by season.</p>`
    },
    'Alignment': {
        title: 'Align text within a block',
        description: 'Text alignment changes inline content without changing the order or width of its parent.',
        html: `<p class="-align-left -padding-10 -instate-light-bg">Start of trail</p>
<p class="-align-center -padding-10 -instate-light-bg">Halfway point</p>
<p class="-align-right -padding-10 -instate-light-bg">End of trail</p>`
    },
    'Position': {
        title: 'Pin a label to its container',
        description: 'The relative parent defines the containing block. Absolute children are taken out of the normal flow.',
        html: `<div class="demo-stage -relative -border -instate-light-bg">
  <span class="-absolute-top -padding-10 -big-sky-blue-bg -white">Trailhead</span>
  <span class="-absolute-bottom -padding-10">Parking</span>
</div>`
    },
    'Effects and media': {
        title: 'Compare cover and contain',
        description: 'Cover fills the same frame by cropping. Contain fits the complete photo and can leave space around it.',
        html: `<div class="demo-columns">
  <figure><img class="demo-photo -object-cover" src="assets/travel/highway.jpg" alt="A highway through Montana."><figcaption>Cover</figcaption></figure>
  <figure><img class="demo-photo -object-contain" src="assets/travel/highway.jpg" alt="The same highway in a frame that preserves the full photo."><figcaption>Contain</figcaption></figure>
</div>`
    },
    'Visibility and pointers': {
        title: 'Show an active item',
        description: 'The hidden class removes an element from the layout. A separate active class restores its display.',
        html: `<p>Both notices are present in the markup.</p>
<p class="-hidden">Trail closed</p>
<p class="-hidden active">Trail open</p>`
    },
    'Borders and corners': {
        title: 'Compare corner shapes',
        description: 'Apply the radius to the same element as an even border. Use a pseudo-element for a decorative accent on one edge.',
        html: `<div class="demo-columns">
  <span class="-border -rounded -padding-20">Rounded</span>
  <span class="-border -rounded-top -padding-20">Top corners</span>
  <span class="-border -rounded-full -padding-20">Pill</span>
</div>`
    },
    'Transforms': {
        title: 'Compare rotation',
        description: 'A transform rotates the visual shape while the element keeps its original space in the layout.',
        html: `<div class="demo-columns">
  <span class="demo-direction -rotate-45" aria-label="45 degrees">↑</span>
  <span class="demo-direction -rotate-90" aria-label="90 degrees">↑</span>
  <span class="demo-direction -rotate-180" aria-label="180 degrees">↑</span>
</div>`
    },
    'Accessibility': {
        title: 'Add a useful accessible name',
        description: 'The extra text is visually hidden and stays part of the button’s accessible name. Press Tab to see the focus treatment.',
        html: '<button type="button" class="-on-focus">Save<span class="-sr-only"> this itinerary</span></button>'
    },
    'Responsive visibility': {
        title: 'Switch content at 1024 px',
        description: 'The wide and narrow labels swap at the utility stylesheet’s viewport breakpoint. Resize the standalone example to compare.',
        html: `<p class="-only-desktop -padding-10 -instate-light-bg">Wide layout</p>
<p class="-only-mobile -padding-10 -instate-light-bg">Narrow layout</p>`
    },
    'Theme colors': {
        title: 'Use semantic roles',
        description: 'A theme role is an alias resolved by options.less. The primary background uses the theme’s rust value.',
        html: `<p class="-primary -padding-10">Contact the visitor center</p>
<p class="-primary-bg -white -padding-10">Contact the visitor center</p>`
    },
    'Brand colors': {
        title: 'Use a base color or a shade',
        description: 'The unnumbered name uses shade 500. Add a shade number when you need a distinct contrast or visual weight.',
        html: `<div class="demo-columns">
  <p class="-big-sky-blue-bg -white -padding-10">Big Sky Blue</p>
  <p class="-big-sky-blue-100-bg -big-sky-blue-900 -padding-10">Big Sky Blue 100</p>
</div>`
    },
    'Feedback and focus': {
        title: 'Pair visible text with a state',
        description: 'Use a meaningful message for each status, then use color for emphasis. Tab to the button to see the focus ring.',
        html: `<p class="-padding-10 -success-bg -white">Trail open</p>
<p class="-padding-10 -danger-bg -white">Trail closed</p>
<button type="button" class="-on-focus">Check conditions</button>`
    }
};


export const demoStyles = {
    'demo-columns': `.demo-columns {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 8rem), 1fr));
  align-items: start;
  gap: 1rem;
}
.demo-columns figure { margin: 0; }`,
    'demo-stage': '.demo-stage { min-height: 9rem; }',
    'demo-photo': '.demo-photo { display: block; width: 100%; height: 8rem; background: #e8ebf0; }',
    'demo-direction': '.demo-direction { display: inline-grid; place-items: center; width: 3rem; height: 3rem; margin: .85rem; color: #122e60; font-size: 1.7rem; }'
};
