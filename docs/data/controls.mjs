// The docs render these strings as live examples and escape the same strings for copying.
const figmaNodes = {
  "Button": "3:247",
  "Icon button": "3:308",
  "Text link": "3:349",
  "Badge": "3:370",
  "Filter chip": "3:389",
  "Search field": "3:429",
  "Text field": "3:455",
  "Textarea": "3:476",
  "Select field": "3:522",
  "Multiselect field": "3:544",
  "Checkbox": "3:566",
  "Radio": "3:580",
  "Switch": "3:601",
  "Season selector": "3:638",
  "Date picker": "3:808",
  "Alert": "3:837",
  "Accordion": "3:857",
  "Pagination": "3:915",
  "Progress": "3:934",
  "Toast": "3:953",
  "Skeleton": "3:963",
  "Breadcrumb": "4:345",
  "Section tabs": "4:424",
  "Tooltip": "4:439",
  "Modal": "4:526",
  "Mobile filter sheet": "4:651",
  "Season mode": "4:696",
  "Stepper": "4:745",
  "Search suggestions": "4:824",
  "Resource link": "4:869",
  "Button size": "12:2406"
};
const icon = (name) => `<img class="br-icon" src="assets/controls/${name}.svg" alt="">`;
const field = (label, input) => `<label class="br-field"><span class="br-label">${label}</span>${input}</label>`;
const id = title => title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-$/, '');
const guide = (title, group, description, html, less, usage) => ({
  id: id(title), title, group, description, html: html.trim(), less, usage, figma: figmaNodes[title]
});
const action = 'Actions and navigation';
const forms = 'Fields and choices';
const feedback = 'Messages and progress';
const overlays = 'Disclosures and dialogs';
const searchUrl = 'https://visitmt.com/search';
const itineraryUrl = 'https://visitmt.com/trip-ideas';
const hashUrl = 'https://visitmt.com/things-to-do';
const helpMapUrl = 'https://www.mdt.mt.gov/travinfo/docs/2025-MT-highway-map.pdf';
const itineraryQuery = term => searchUrl + '?keyword=' + encodeURIComponent(term);
const options = ['Hiking', 'Fishing', 'Wildlife watching'];
const checkOptions = (model, values) => values.map(text => `<label class="br-check"><input type="checkbox" name="activities[]" value="${text}" x-model="${model}"> ${text}</label>`).join('\n');
const seasons = (items, name, selected, mode = false) => `<fieldset class="br-group" x-data="{ selected: '${selected}' }" x-id="['choice']">
  <legend>${name}</legend>
  <div class="br-segments${mode ? ' br-segments--mode' : ''}">
    ${items.map(([value, label]) => `<label><input type="radio" :name="$id('choice')" value="${value}" x-model="selected" ${value===selected ? 'checked' : ''}><span>${mode ? icon(value) : ''}${label}</span></label>`).join('\n    ')}
  </div>
  <p class="br-hint" role="status" x-text="${mode ? "selected === 'sun' ? 'Showing warm-weather activities.' : 'Showing snow activities.'" : "'Showing ' + selected.toLowerCase() + ' activities.'"}"></p>
</fieldset>`;
const sizes = [['Compact', 'compact'], ['Standard', ''], ['Roomy', 'roomy']];
const tabs = ['Overview', 'Stops', 'Map'];
const tripStops = ['Fort Benton riverfront', 'Great Falls', 'First Peoples Buffalo Jump', 'Lewistown', 'Judith Gap'];
const suggested = [
  { label:'Fort Benton', kind:'Places', href:itineraryQuery('Fort Benton') },
  { label:'A day in Fort Benton', kind:'Stories', href:itineraryQuery('A day in Fort Benton') },
  { label:'Hot Springs', kind:'Places', href:itineraryQuery('Hot Springs') },
  { label:'Makoshika State Park', kind:'Places', href:itineraryQuery('Makoshika State Park') }
];
const asAttribute = (value) => JSON.stringify(value).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

export const controls = [
  guide('Button', action, 'Use one primary action per block. Accent buttons use the darker Construction Orange shade for legible white text.',
    `<div class="br-row">
  <a class="br-btn" href="${itineraryUrl}">Plan your trip ${icon('arrow-light')}</a>
  <a class="br-btn br-btn--secondary" href="${hashUrl}">Things to do ${icon('arrow')}</a>
  <a class="br-btn br-btn--accent" href="https://visitmt.com/events">See events ${icon('arrow-light')}</a>
  <button type="button" class="br-btn" disabled>Unavailable</button>
</div>`, '.booking-action { .br-btn(); }',
    'Use href for navigation and type="button" for an in-page action. Native disabled buttons leave the tab order. Default, hover, pressed and focus-visible styles work on every tone.'),
  guide('Icon button', action, 'A 44-pixel outlined tool for a compact action.',
    `<a class="br-icon-button" href="${helpMapUrl}" aria-label="Open Montana highway map (PDF)">${icon('map')}</a>`,
    '.map-action { .br-icon-button(); }', 'Give the link or button an accessible name. Decorative icon images use an empty alt attribute. For Save, expose the toggle state with aria-pressed.'),
  guide('Text link', action, 'A descriptive, underlined link works in lines of copy and compact navigation.',
    `<a class="br-link" href="${itineraryUrl}">See all itineraries ${icon('arrow')}</a>`,
    '.itinerary-link { .br-link(); }', 'Use the destination as the link text. Underlines persist on previously visited pages. Indicate a new window if the implementation opens one.'),
  guide('Badge', feedback, 'Identify a category, season, location or notice with a short label.',
    `<div class="br-row"><span class="br-badge">${icon('info')} Field notes</span>
  <span class="br-badge br-badge--season">Summer</span>
  <span class="br-badge br-badge--location">Central Montana</span>
  <span class="br-badge br-badge--notice">Seasonal closure</span></div>`,
    '.season-label { .br-badge(); background: @larch-gold-100; }',
    'Badges are static text. Keep the category meaningful in monochrome. Use a filter chip when the visitor can change a selection.'),
  guide('Filter chip', forms, 'Toggle a filter with both a visible checkmark and a programmatic selected state.',
    `<button type="button" class="br-chip" x-data="{ selected: false }" :aria-pressed="selected" @click="selected = !selected">Small towns</button>`,
    '.town-filter { .br-chip(); }', 'Space or Enter toggles the button. For an applied filter removable from a summary, label the action “Remove Small towns filter.”'),
  guide('Search field', forms, 'Submit a labeled site query to the Pilot search route.',
    `<form class="br-stack" role="search" aria-label="Search Montana" action="${searchUrl}" method="get">
  <label class="br-field"><span class="br-label">Search Montana</span><span class="br-search-box">
    ${icon('search')}
    <input class="br-input" type="search" name="keyword" placeholder="Town, region or activity" required>
  </span></label>
  <button class="br-btn" type="submit">Search</button>
</form>`, '.destination-field { .br-field(); }', 'Enter submits the form. A persistent label identifies the search field after the placeholder disappears. The native search input provides its platform clear action where available.'),
  guide('Text field', forms, 'A single-line field with a visible label, hint and corrective validation message.',
    `<div class="br-field" x-data="{ invalid: false }" x-id="['email','email-help']">
  <label class="br-label" :for="$id('email')">Email address</label>
  <input class="br-input" :id="$id('email')" type="email" name="email" autocomplete="email" placeholder="name@example.com"
    :aria-describedby="$id('email-help')" :aria-invalid="invalid"
    @blur="invalid = !$el.validity.valid" @input="if (invalid) invalid = !$el.validity.valid">
  <small :id="$id('email-help')" :class="{ 'br-error': invalid }" aria-live="polite"
    x-text="invalid ? 'Enter an email address such as name@example.com.' : 'Use the address where you want your trip sent.'"></small>
</div>`, '.email-field { .br-field(); }', 'Associate the hint or correction with aria-describedby. Pilot must also validate submitted values on the server. Use the native disabled attribute when needed.'),
  guide('Textarea', forms, 'Give a longer note space to wrap and expose its character limit.',
    `<div class="br-field" x-data="{ note: '' }" x-id="['notes','limit']">
  <label class="br-label" :for="$id('notes')">Trip notes</label>
  <textarea class="br-input" :id="$id('notes')" name="notes" rows="3" maxlength="240" x-model="note" placeholder="Add a note for later." :aria-describedby="$id('limit')"></textarea>
  <small :id="$id('limit')"><span x-text="note.length">0</span> / 240 characters</small>
</div>`, '.trip-notes { .br-field(); }', 'The native maxlength enforces the limit. Keep the counter visible and allow vertical resizing. Avoid announcing a new character count after every keystroke.'),
  guide('Select field', forms, 'Choose one region with the platform’s normal keyboard and touch behavior.',
    field('Travel region', '<select class="br-input" name="region"><option value="">Choose a region</option><option>Central Montana</option><option>Glacier Country</option><option>Southeast Montana</option></select>'),
    '.region-picker { .br-field(); }', 'Keep the empty prompt and a visible label. Native options expose selected, expanded and disabled states without custom key handling.'),
  guide('Multiselect field', forms, 'Choose multiple activities and remove them from the active selection.',
    `<div class="br-stack" x-data="{ selected: [] }">
  <fieldset class="br-group"><legend>Activities</legend>
    <details class="br-disclosure"><summary>Choose activities</summary><div>
      ${checkOptions('selected', options)}
    </div></details>
  </fieldset>
  <div class="br-row"><template x-for="activity in selected" :key="activity">
    <button type="button" class="br-chip" :aria-label="'Remove ' + activity" @click="selected = selected.filter(value => value !== activity); $root.querySelector('summary').focus()" x-text="activity + ' ×'"></button>
  </template></div>
  <small class="br-hint" role="status" x-text="selected.length + ' selected'"></small>
</div>`, '.activity-picker { .br-group(); }', 'Tab into the disclosure and press Space to check activities. Chips wrap as the selection grows. Removing a chip returns focus to the disclosure.'),
  guide('Checkbox', forms, 'One checkbox per independent choice. A group toggle can expose a mixed state.',
    `<fieldset class="br-group" x-data="{ choices: [] }"><legend>Amenities</legend>
  <label class="br-check"><input type="checkbox" x-effect="$el.indeterminate = choices.length === 1; $el.checked = choices.length === 2"
    @change="choices = $el.checked ? ['Family-friendly','Picnic tables'] : []"> Select all amenities</label>
  ${checkOptions('choices', ['Family-friendly','Picnic tables']).replaceAll('activities[]','amenities[]')}
</fieldset>`, '.amenity-choice { .br-check(); }', 'Click the visible label or press Space. The native indeterminate property announces a partially selected group.'),
  guide('Radio', forms, 'Present two or more mutually exclusive options under one visible question.',
    `<fieldset class="br-group" x-data x-id="['distance']"><legend>Search distance</legend>
  <label class="br-check"><input type="radio" :name="$id('distance')" value="25"> Within 25 miles</label>
  <label class="br-check"><input type="radio" :name="$id('distance')" value="50" checked> Within 50 miles</label>
</fieldset>`, '.distance-choice { .br-check(); }', 'Give every radio in one group the same name. The arrow keys move the selection and Tab moves to the next control.'),
  guide('Switch', forms, 'Turn an immediate setting on or off.',
    `<div class="br-stack" x-data="{ show: false }"><label class="br-check"><input type="checkbox" role="switch" x-model="show"> Show on map</label>
  <p class="br-hint" role="status" x-text="show ? 'Map locations are visible.' : 'Map locations are hidden.'"></p></div>`,
    '.map-setting { .br-check(); }', 'Keep the label stable. The switch role exposes the value and Space toggles the native checkbox.'),
  guide('Season selector', forms, 'Choose a single season using a segmented radio group.',
    seasons(['Spring','Summer','Fall','Winter'].map(s=>[s,s]), 'Season', 'Spring'), '.season-options { .br-segments(); }',
    'Season changes update the content in place. The underline and selected radio identify the current season. Use ordinary links when each season has its own URL.'),
  guide('Date picker', forms, 'Use a native date field for event and itinerary dates.',
    field('Date', '<input class="br-input" type="date" name="visit_date">'),
    '.visit-date { .br-field(); }', 'The browser supplies the localized calendar, typed entry and keyboard behavior. Pilot receives the selected date as YYYY-MM-DD. Set real min and max dates when a listing limits availability.'),
  guide('Alert', feedback, 'Put the practical action first when hours, routes or conditions change.',
    `<aside class="br-alert" aria-label="Visitor information">${icon('info-light')}
  <div><strong>Before you go</strong><p>Check opening hours before making the drive.</p></div>
</aside>`, '.closure-notice { .br-alert(); background: @canyon-red; }',
    'Use --success, --caution or --error for other tones. Describe the situation in words. Reserve role="alert" for a time-sensitive error inserted after an interaction.'),
  guide('Accordion', overlays, 'Hide supporting content behind a short, descriptive question or label.',
    `<details class="br-disclosure"><summary>Getting there</summary>
  <p>From downtown Fort Benton, follow Front Street to the riverfront trail.</p>
</details>`, '.visitor-faq { .br-disclosure(); }',
    'The native details element supports Enter and Space, reports expanded state and leaves focus on its summary.'),
  guide('Pagination', action, 'Move through a collection with a current-page marker and clear first and last states.',
    `<div class="br-stack" x-data="{ current: 1, stops: ${asAttribute(tripStops)} }">
  <nav class="br-pagination" aria-label="Itinerary pages">
    <button class="br-page" type="button" aria-label="Previous page" :disabled="current === 1" @click="current--">${icon('previous')}</button>
    <template x-for="(stop, index) in stops" :key="stop"><button class="br-page" type="button" :aria-label="'Page ' + (index + 1)" :aria-current="current === index + 1 ? 'page' : null" @click="current = index + 1" x-text="index + 1"></button></template>
    <button class="br-page" type="button" aria-label="Next page" :disabled="current === stops.length" @click="current++">${icon('arrow')}</button>
  </nav><p class="br-hint" role="status" x-text="'Stop ' + current + ' of ' + stops.length + ': ' + stops[current - 1]"></p>
</div>`, '.directory-pages { .br-pagination(); }', 'Use anchors with real page URLs for server-rendered results. For an in-page result set, keep focus in the pager and announce the updated page.'),
  guide('Progress', feedback, 'Show the current step and total in a short process.',
    `<div class="br-stack" x-data="{ step: 1 }" x-id="['progress']">
  <label class="br-label" :for="$id('progress')">Trip details</label>
  <progress class="br-progress" :id="$id('progress')" :value="step" max="3"></progress>
  <span role="status" x-text="'Step ' + step + ' of 3'"></span>
  <div class="br-row"><button type="button" class="br-btn br-btn--secondary br-btn--compact" :disabled="step === 1" @click="step--">Previous step</button>
  <button type="button" class="br-btn br-btn--compact" :disabled="step === 3" @click="step++">Next step</button></div>
</div>`, '.trip-progress { .br-progress(); }', 'Associate the native progress element with a visible label. The visible step count conveys the same information without color.'),
  guide('Toast', feedback, 'Confirm a save or removal and offer time to undo it.',
    `<div class="br-stack" x-data="{ saved: false, message: '', announcement: '' }">
  <button x-ref="save" type="button" class="br-btn" :aria-pressed="saved" @click="saved = !saved; message = saved ? 'Added to your trip.' : 'Removed from your trip.'; announcement = message">Save this stop</button>
  <div role="status" class="-sr-only" x-text="announcement"></div>
  <div class="br-toast" x-cloak x-show="message.length">${icon('check')}
    <span x-text="message"></span><button type="button" class="br-plain-button"
      @click="saved = !saved; message = ''; announcement = 'Last change undone.'; $refs.save.focus()">Undo</button>
  </div>
</div>`, '.save-confirmation { .br-toast(); }', 'Create the polite live region before updating its text. Keep the initiating control focused. Leave Undo available until the visitor acts.'),
  guide('Skeleton', feedback, 'Match the footprint of a pending row while a collection is loading.',
    `<div class="br-stack" x-data="{ loading: false }">
  <button type="button" class="br-btn br-btn--secondary" @click="loading = !loading" x-text="loading ? 'Show loaded row' : 'Preview loading state'"></button>
  <span role="status" x-text="loading ? 'Loading places.' : 'Places loaded.'"></span>
  <div :aria-busy="loading">
    <div x-cloak x-show="loading" class="br-skeleton" aria-hidden="true"><span class="br-skeleton__image"></span><span class="br-skeleton__lines"><span class="br-skeleton__line"></span><span class="br-skeleton__line"></span></span></div>
    <a x-show="!loading" class="br-link" href="${itineraryQuery('Fort Benton')}">Fort Benton riverfront</a>
  </div>
</div>`, '.loading-row { .br-skeleton(); }', 'Mark the real results container busy while the request runs. Announce completion once. The static placeholder works with reduced motion.'),
  guide('Breadcrumb', action, 'Give visitors a path to the parent section.',
    `<nav aria-label="Breadcrumb"><ol class="br-crumbs">
  <li><a class="br-link" href="https://visitmt.com/">Home</a></li>
  <li><a class="br-link" href="${hashUrl}">Things to do</a></li>
  <li aria-current="page">Fishing</li>
</ol></nav>`, '.listing-path { .br-crumbs(); }', 'On small screens only the parent link is displayed. The current page uses aria-current="page" in the full trail.'),
  guide('Section tabs', action, 'Switch between sections of an itinerary while keeping the rest of the page in place.',
    `<div class="br-tabs" x-data="brTabs()" x-id="['tab','panel']">
  <div role="tablist" aria-label="Itinerary sections" x-ref="list" @keydown="move($event)">
    ${tabs.map((tab,i)=>`<button type="button" class="br-tab" role="tab" :id="$id('tab', ${i+1})" :aria-controls="$id('panel', ${i+1})" :aria-selected="active === ${i}" :tabindex="active === ${i} ? 0 : -1" @click="active = ${i}">${tab}</button>`).join('\n    ')}
  </div>
  ${['Follow the Missouri River through central Montana.', 'Start at the Fort Benton riverfront.', 'The first stop is on Front Street in Fort Benton.'].map((t,i)=>`<div role="tabpanel" tabindex="0" :id="$id('panel', ${i+1})" :aria-labelledby="$id('tab', ${i+1})" x-show="active === ${i}"${i ? ' x-cloak' : ''}>${t}</div>`).join('\n  ')}
</div>`, '.itinerary-tab { .br-tab(); }', 'The active tab is the only one in the Tab sequence. Left and Right cycle through tabs. Home and End jump to the first and last tabs. Use normal links for navigation to another page.'),
  guide('Tooltip', overlays, 'Offer short supplemental help on hover, focus or tap.',
    `<span class="br-tip br-tip--below" x-data="brTooltip()" x-id="['hint']" @mouseenter="enter()" @mouseleave="hovered = false" @click.outside="dismissed = true" @keydown.escape.window="if (shown) dismissed = true">
  <button type="button" class="br-icon-button" aria-label="About saved stops" :aria-describedby="$id('hint')" @focus="focus()" @blur="focused = false" @click="focus()">${icon('help')}</button>
  <span role="tooltip" class="br-tip__body" :id="$id('hint')" x-cloak x-show="shown">Save this stop to your trip.</span>
</span>`, '.help-trigger { .br-icon-button(); }', 'The pointer can move onto the tooltip. Escape dismisses it while focus stays on the trigger. Essential instructions belong in visible page content.'),
  guide('Modal', overlays, 'Name and save a trip inside a focused dialog.',
    `<div class="br-stack" x-data="brDialog()" x-id="['dialog-title']">
  <button class="br-btn" type="button" @click="open($el)">Save your trip</button>
  <dialog class="br-dialog" x-ref="dialog" :aria-labelledby="$id('dialog-title')" @close="restore()">
    <form class="br-stack" method="dialog" @submit="$refs.saved.textContent = 'Saved ' + $refs.trip.value + '.'">
      <div class="br-dialog__heading"><h3 :id="$id('dialog-title')">Save your trip</h3><button class="br-icon-button" type="button" aria-label="Close save trip" @click="close()">${icon('close')}</button></div>
      <p>Give your list of stops a name.</p>
      <label class="br-field"><span class="br-label">Trip name</span><input class="br-input" x-ref="trip" name="trip" required autofocus></label>
      <div class="br-row"><button class="br-btn" value="save">Save trip</button><button type="button" class="br-btn br-btn--secondary" @click="close()">Cancel</button></div>
    </form>
  </dialog><p class="br-hint" x-ref="saved" role="status"></p>
</div>`, '.trip-dialog { .br-dialog(); }', 'showModal() contains keyboard focus and makes the surrounding page inert. Escape or Cancel restores the trigger. Connect the form to Pilot to persist this example’s trip name.'),
  guide('Mobile filter sheet', overlays, 'Stage changes locally and apply them together.',
    `<div class="br-stack" x-data="brDialog()" x-id="['sheet-title']">
  <div class="br-stack" x-data="{ selected: [], draft: [] }">
    <button type="button" class="br-btn" @click="draft = [...selected]; open($el)">Filter places</button>
    <dialog class="br-dialog br-sheet" x-ref="dialog" :aria-labelledby="$id('sheet-title')" @close="restore()">
      <div class="br-stack"><div class="br-dialog__heading"><h3 :id="$id('sheet-title')">Filter places</h3><button class="br-icon-button" type="button" aria-label="Close filters" @click="close()">${icon('close')}</button></div>
      <fieldset class="br-group"><legend>Activities</legend>${checkOptions('draft', options)}</fieldset>
      <button class="br-plain-button" type="button" @click="draft = []">Clear all</button>
      <div class="br-row"><button class="br-btn" type="button" @click="selected = [...draft]; close('apply')">Apply filters</button>
      <button class="br-btn br-btn--secondary" type="button" @click="close()">Cancel</button></div></div>
    </dialog>
    <p role="status" x-text="selected.length ? 'Applied: ' + selected.join(', ') : 'All activities'"></p>
  </div>
</div>`, '.filter-dialog { .br-dialog(); }', 'The dialog sits against the bottom edge on phones. Escape and Cancel discard draft changes. Apply commits them and returns focus to the trigger.'),
  guide('Season mode', forms, 'Switch between warm-weather and snow content.',
    seasons([['sun','In the sun'],['snow','In the snow']],'Travel mode','sun',true), '.climate-selector { .br-segments(); }',
    'Use native radio selection and preserve the visitor’s section when changing seasonal destinations in Pilot. Confirm the new mode with a visible label.'),
  guide('Stepper', forms, 'Increase or decrease an integer within a published range.',
    `<fieldset class="br-group" x-data="brStepper(1, 1, 7)"><legend>Days on the road</legend>
  <div class="br-row"><button type="button" class="br-icon-button" aria-label="Decrease days on the road" :disabled="value <= min" @click="change(-1)">${icon('subtract')}</button>
  <output aria-live="polite" aria-atomic="true" x-text="value">1</output><input type="hidden" name="days" :value="value">
  <button type="button" class="br-icon-button" aria-label="Increase days on the road" :disabled="value >= max" @click="change(1)">${icon('add')}</button></div>
</fieldset>`, '.day-step { .br-icon-button(); }', 'Buttons disable at the configured bounds. Read br-step-change.detail.value to update other components. A labeled native number field also works when visitors need to enter large counts.'),
  guide('Search suggestions', forms, 'Offer matching places and stories as visitors type.',
    `<form class="br-stack br-suggestions" role="search" aria-label="Suggested destinations" method="get" action="${searchUrl}"
    x-data="brSuggestions(${asAttribute(suggested)})" x-id="['matches','option','query']" @submit="close()"
    @focusout="if (!$el.contains($event.relatedTarget)) close()" @click.outside="close()">
  <div class="br-field"><label class="br-label" :for="$id('query')">Search destinations</label>
    <span class="br-search-box">${icon('suggest')}
    <input type="search" class="br-input" name="keyword" required autocomplete="off" :id="$id('query')"
      role="combobox" aria-autocomplete="list" :aria-controls="$id('matches')" :aria-expanded="open && matches.length > 0"
      :aria-activedescendant="open && active >= 0 ? $id('option', active+1) : null" x-model="query" placeholder="Try Fort Benton"
      @input="query = $el.value; update()" @focus="update()" @keydown.down.prevent="move(1)" @keydown.up.prevent="move(-1)" @keydown.enter="accept($event)" @keydown.escape="escape($event)" @keydown.tab="close()">
    </span>
  </div>
  <div role="listbox" aria-label="Matching destinations" :id="$id('matches')" x-cloak x-show="open && matches.length > 0">
    <template x-for="(item, index) in matches" :key="item.href"><div role="option" :id="$id('option',index+1)" :aria-selected="active === index" @mousedown.prevent @click="choose(index)">
      <img class="br-icon" x-show="item.kind === 'Places'" src="assets/controls/pin.svg" alt="">
      <img class="br-icon" x-show="item.kind !== 'Places'" src="assets/controls/route.svg" alt="">
      <span x-text="item.label"></span><small class="br-option-group" x-text="item.kind"></small>
    </div></template>
  </div>
  <small role="status" x-text="open ? (matches.length ? matches.length + ' suggestions.' : 'No suggestions. You can still search all results.') : ''"></small>
  <button type="submit" class="br-btn br-btn--secondary">See all results</button>
</form>`, '.site-suggestions { .br-suggestions(); }', 'Pilot supplies trusted suggestion records with label, kind and href. Up and Down change the active result, Enter opens it and Escape closes the list. Submitting with no active option runs the full search.'),
  guide('Resource link', action, 'Describe the external resource and make the entire row clickable.',
    `<a class="br-resource" href="${helpMapUrl}">${icon('map-resource')}
  <span><strong>Montana highway map</strong><small>Montana Department of Transportation · PDF</small></span>
  ${icon('arrow')}
</a>`, '.visitor-resource { .br-resource(); }',
    'Name the publishing organization for an external resource. A direct document link should identify its format and file size when known.'),
  guide('Button size', action, 'Choose a compact, standard or roomy touch target.',
    `<div class="br-row">${sizes.map(([title,size])=>`<a class="br-btn${size?' br-btn--'+size:''}" href="${itineraryUrl}">${title} ${icon('arrow-light')}</a>`).join('\n  ')}</div>`,
    '.toolbar-action { .br-btn(); min-height: 2.5rem; }',
    'Compact actions have a 40-pixel minimum height. Standard and roomy actions start at 48 and 56 pixels. Each size grows when text wraps or the visitor enlarges text.')
];
