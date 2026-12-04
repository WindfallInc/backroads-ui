import { tripToastMessages } from '../../src/js/controls.js';
import { icon } from './icon-reference.mjs';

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
const field = (label, input) => `<label class="field"><span class="label">${label}</span>${input}</label>`;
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
const checkBox = attributes => `<span class="check-box"><input type="checkbox" ${attributes}><span class="check-mark" aria-hidden="true"></span></span>`;
const checkOptions = (model, values) => values.map(text => `<label class="check">${checkBox(`name="activities[]" value="${text}" x-model="${model}"`)} ${text}</label>`).join('\n');
const seasons = (items, name, selected, mode = false) => `<fieldset class="group" x-data="{ selected: '${selected}' }" x-id="['choice']">
  <legend>${name}</legend>
  <div class="segments${mode ? ' -mode' : ''}">
    ${items.map(([value, label]) => `<label><input type="radio" :name="$id('choice')" value="${value}" x-model="selected" ${value===selected ? 'checked' : ''}><span>${mode ? icon(value) : ''}${label}</span></label>`).join('\n    ')}
  </div>
  <p class="hint" role="status" x-text="${mode ? "selected === 'sun' ? 'Showing warm-weather activities.' : 'Showing snow activities.'" : "'Showing ' + selected.toLowerCase() + ' activities.'"}"></p>
</fieldset>`;
const searchActivities = [
  ...options,
  'Biking', 'Camping', 'Cross-country skiing', 'Paddling', 'Scenic drives'
].map(label => ({ label, value: id(label) }));

function activityCombobox() {
  return `<div class="field multiselect -combobox" x-data="multiselectCombobox(${asAttribute(searchActivities)})"
    x-id="['activity-search', 'activity-list', 'activity-option']"
    @click.outside="close()" @focusout="if (!$el.contains($event.relatedTarget)) close()">
  <label class="label" :for="$id('activity-search')">Search activities</label>
  <div class="multiselect-control">
    <template x-for="item in selected" :key="item.value">
      <button type="button" class="multiselect-choice" :aria-label="'Remove ' + item.label" @click="remove(item)">
        <span x-text="item.label"></span>${icon('close')}
      </button>
    </template>
    <input type="text" class="multiselect-search" role="combobox" aria-autocomplete="list" autocomplete="off"
      x-ref="input" :id="$id('activity-search')" :aria-controls="$id('activity-list')"
      :aria-expanded="open && matches.length > 0"
      :aria-activedescendant="open && active >= 0 ? $id('activity-option', active) : null"
      :value="query" placeholder="Filter activities" @click="open = true" @input="update($event.target.value)"
      @keydown.down.prevent="move(1)" @keydown.up.prevent="move(-1)" @keydown.enter="accept($event)"
      @keydown.escape="escape($event)" @keydown.tab="close()">
    <button type="button" class="multiselect-toggle" tabindex="-1" aria-label="Toggle activity options"
      @mousedown.prevent @click="toggleList()">${icon('chevron')}</button>
  </div>
  <ul class="multiselect-options" role="listbox" aria-label="Matching activities" aria-multiselectable="true"
    :id="$id('activity-list')" x-ref="list" x-show="open && matches.length" x-cloak>
    <template x-for="(item, index) in matches" :key="item.value">
      <li role="option" :id="$id('activity-option', index)" :aria-selected="isSelected(item.value)"
        :class="{ '-active': active === index }" @mousedown.prevent @click="choose(item)">
        <span x-text="item.label"></span><span x-show="isSelected(item.value)">${icon('check')}</span>
      </li>
    </template>
  </ul>
  <p class="hint" x-show="open && !matches.length" x-cloak>No matching activities.</p>
  <template x-for="item in selected" :key="item.value">
    <input type="hidden" name="activities[]" :value="item.value">
  </template>
  <p class="-sr-only" role="status" x-text="announcement"></p>
</div>`;
}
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

function toastExample(tone, { message = tripToastMessages[tone], showAction = true } = {}) {
  const trigger = tone === 'removed' ? 'Remove this stop' : 'Save this stop';
  const copy = message === tripToastMessages[tone] ? '' : ', ' + asAttribute({ message });
  const action = showAction ? `
    <button class="plain-button" type="button" @click="act()" x-text="actionLabel">${tone === 'error' ? 'Retry' : 'Undo'}</button>` : '';
  return `<div class="stack" role="group" aria-label="${tone} ${showAction ? 'toast' : 'confirmation'}" x-data="tripToast('${tone}'${copy})">
  <button class="button -secondary" type="button" x-ref="trigger" :aria-pressed="saved" @click="show('${tone}')">${trigger}</button>
  <div class="-sr-only" role="status" x-text="announcement"></div>
  <div class="toast" :class="tone && '-' + tone" x-show="tone" x-cloak>
    <span class="toast-icon" aria-hidden="true"></span>
    <span x-text="message">${message}</span>${action}
  </div>
</div>`;
}

export const controls = [
  guide('Button', action, 'Use one primary action per block. Accent buttons use the darker Construction Orange shade for legible white text.',
    `<div class="control-row">
  <a class="button -primary -white -with-icon" href="${itineraryUrl}">Plan your trip ${icon('arrow')}</a>
  <a class="button -secondary -with-icon" href="${hashUrl}">Things to do ${icon('arrow')}</a>
  <a class="button -accent -white -with-icon" href="https://visitmt.com/events">See events ${icon('arrow')}</a>
  <a class="button -primary -white -with-icon" href="${itineraryUrl}">${icon('left')} Back to trip ideas</a>
  <a class="button -secondary -rounded -border-under -shadow-hover" href="${helpMapUrl}">View the highway map</a>
  <button type="button" class="button -primary -white" disabled>Unavailable</button>
</div>`, '.booking-action { .button(); }',
    'Use href for navigation and type="button" for an in-page action. Choose a text link for an inline reference. With -with-icon, put the icon before or after the label in the HTML. Native disabled buttons leave the tab order. Default, hover, pressed and focus-visible styles work on every tone.'),
  guide('Icon button', action, 'A 44-pixel outlined tool for a compact action.',
    `<div class="control-row" x-data="{ saved: false, open: true }">
  <a class="icon-button -map" href="${helpMapUrl}" aria-label="Open Montana highway map (PDF)">${icon('map')}</a>
  <button class="icon-button -save" type="button" aria-label="Save this stop" :aria-pressed="saved" @click="saved = !saved">${icon('bookmark')}</button>
  <button class="icon-button -close" type="button" aria-label="Dismiss stop details" x-show="open" @click="open = false; $nextTick(() => $refs.reopen.focus())">${icon('close')}</button>
  <button class="plain-button" type="button" x-ref="reopen" x-show="!open" x-cloak @click="open = true; $nextTick(() => $root.querySelector('.-close').focus())">Show stop details</button>
  <button class="icon-button -save" type="button" aria-label="Saving unavailable" disabled>${icon('bookmark')}</button>
  <span class="hint" role="status" x-text="open ? 'Fort Benton riverfront' : ''"></span>
</div>`,
    '.map-action { .icon-button(); }', 'Give the link or button an accessible name. Hide decorative glyphs with aria-hidden="true". For Save, expose the toggle state with aria-pressed.'),
  guide('Text link', action, 'Use an inline link in body copy or a standalone link for a destination.',
    `<div class="stack">
  <p>Check <a href="https://www.511mt.net/">Montana road conditions</a> before leaving.</p>
  <div class="control-row">
    <a class="link" href="${itineraryUrl}">See all itineraries ${icon('arrow')}</a>
    <a class="link -external" href="${helpMapUrl}">Montana highway map ${icon('external')}</a>
  </div>
</div>`,
    '.itinerary-link { .link(); }', 'Use a plain anchor in body copy and the link class for standalone destinations. Inline links have a thicker underline on hover. Indicate a new window if the implementation opens one.'),
  guide('Badge', feedback, 'Identify a category, season, location or notice with a short label.',
    `<div class="control-row"><span class="badge">${icon('info')} Field notes</span>
  <span class="badge -season">${icon('sun')} Summer</span>
  <span class="badge -location">${icon('pin')} Central Montana</span>
  <span class="badge -notice">${icon('info')} Seasonal closure</span></div>`,
    '.season-label { .badge(); background: @larch-gold-100; }',
    'Badges are static text. Keep the category meaningful in monochrome. Use a filter chip when the visitor can change a selection.'),
  guide('Filter chip', forms, 'Toggle a filter with both a visible checkmark and a programmatic selected state.',
    `<div class="control-row" x-data="{ selected: false, applied: true }">
  <button type="button" class="chip" :aria-pressed="selected" @click="selected = !selected">Small towns</button>
  <button type="button" class="chip -removable" x-show="applied" aria-label="Remove wildlife filter" @click="applied = false; $nextTick(() => $refs.add.focus())">Wildlife ${icon('close')}</button>
  <button type="button" class="chip" x-ref="add" x-cloak x-show="!applied" @click="applied = true; $nextTick(() => $root.querySelector('.-removable').focus())">Add wildlife filter</button>
  <button type="button" class="chip" disabled>Winter access</button>
</div>`,
    '.town-filter { .chip(); }', 'Space or Enter toggles the button. For an applied filter removable from a summary, label the action “Remove Small towns filter.”'),
  guide('Search field', forms, 'Submit a labeled site query to the Pilot search route.',
    `<div class="stack">
<form class="stack" x-data="{ query: '' }" x-id="['search-input']" role="search" aria-label="Search Montana" action="${searchUrl}" method="get">
  <div class="field"><label class="label" :for="$id('search-input')">Search Montana</label><span class="search-box">
    ${icon('search')}
    <input class="input" type="search" name="keyword" :id="$id('search-input')" x-model="query" x-ref="input" placeholder="Town, region or activity" required>
    <button type="button" class="search-clear" aria-label="Clear search" x-show="query" x-cloak @click="query = ''; $refs.input.focus()">${icon('close')}</button>
  </span></div>
  <button class="button -primary -white" type="submit">Search</button>
</form>
  <label class="field"><span class="label">Search in progress</span><span class="search-box -loading">${icon('search')}<input class="input" type="search" value="Lewistown" aria-busy="true" readonly></span></label>
  <label class="field"><span class="label">Search unavailable</span><span class="search-box">${icon('search')}<input class="input" type="search" disabled placeholder="Town, region or activity"></span></label>
</div>`, '.destination-field { .field(); }', 'Enter submits the form. A persistent label identifies the search field after the placeholder disappears. Clear search restores focus to the field.'),
  guide('Text field', forms, 'A single-line field with a visible label, hint and corrective validation message.',
    `<div class="stack"><div class="field" x-data="{ invalid: false }" x-id="['email','email-help']">
  <label class="label" :for="$id('email')">Email address</label>
  <input class="input" :id="$id('email')" type="email" name="email" autocomplete="email" placeholder="name@example.com"
    :aria-describedby="$id('email-help')" :aria-invalid="invalid"
    @blur="invalid = !$el.validity.valid" @input="if (invalid) invalid = !$el.validity.valid">
  <small :id="$id('email-help')" :class="{ 'error': invalid }" aria-live="polite"
    x-text="invalid ? 'Enter an email address such as name@example.com.' : 'Use the address where you want your trip sent.'"></small>
</div>
  ${field('Email address unavailable', '<input class="input" type="email" placeholder="name@example.com" disabled>')}
</div>`, '.email-field { .field(); }', 'Associate the hint or correction with aria-describedby. Pilot must also validate submitted values on the server. Use the native disabled attribute when needed.'),
  guide('Textarea', forms, 'Give a longer note space to wrap and expose its character limit.',
    `<div class="field" x-data="{ note: '' }" x-id="['notes','limit']">
  <label class="label" :for="$id('notes')">Trip notes</label>
  <textarea class="input" :id="$id('notes')" name="notes" rows="3" x-model="note" x-effect="$el.setCustomValidity(note.length > 240 ? 'Shorten your note to 240 characters.' : '')" :aria-invalid="note.length > 240" placeholder="Add a note for later." :aria-describedby="$id('limit')"></textarea>
  <small :id="$id('limit')" :class="{ 'error': note.length > 240 }"><span x-text="note.length">0</span> / 240 characters<span x-show="note.length > 240" x-cloak> · Shorten your note to 240 characters.</span></small>
</div>`, '.trip-notes { .field(); }', 'Flag notes longer than 240 characters and keep the counter visible and allow vertical resizing. Avoid announcing a new character count after every keystroke.'),
  guide('Select field', forms, 'Choose one region with the platform’s normal keyboard and touch behavior.',
    `<div class="stack">${field('Travel region', '<span class="field-control -select"><select class="input" name="region"><option value="">Choose a region</option><option>Central Montana</option><option>Glacier Country</option><option>Southeast Montana</option></select></span>')}
  ${field('Region unavailable', '<span class="field-control -select"><select class="input" disabled><option>Choose a region</option></select></span>')}
</div>`,
    '.region-picker { .field(); }', 'Use a native select for one choice from a list. Use radios when all choices should stay visible, or the Multiselect field when visitors can choose more than one. Keep the empty prompt and a visible label. The browser manages the picker and its keyboard behavior.'),
  guide('Multiselect field', forms, 'Choose multiple activities with a checkbox list or a searchable combobox.',
    `<div class="stack">
<fieldset class="group multiselect" x-data="{ selected: [], open: false }" x-id="['choices']"
    @click.outside="open = false" @keydown.escape.stop="if (open) { open = false; $refs.toggle.focus() }">
  <legend>Activities</legend>
  <div class="multiselect-control">
    <template x-for="activity in selected" :key="activity">
      <button type="button" class="multiselect-choice" :aria-label="'Remove ' + activity"
        @click="selected = selected.filter(value => value !== activity); $refs.toggle.focus()">
        <span x-text="activity"></span>${icon('close')}
      </button>
    </template>
    <button type="button" class="multiselect-toggle" x-ref="toggle" :aria-controls="$id('choices')" :aria-expanded="open" @click="open = !open">
      <span :class="{ '-sr-only': selected.length }">Choose activities</span>
    </button>
  </div>
  <div class="multiselect-options" :id="$id('choices')" x-show="open" x-cloak>
    ${checkOptions('selected', options)}
  </div>
  <small class="-sr-only" role="status" x-text="selected.length + ' selected'"></small>
</fieldset>
${activityCombobox()}
</div>`, '.activity-picker { .multiselect(); }', 'Use one variant per field. The checkbox list suits a short set of options. In the combobox, type to filter, use Up and Down to move and press Enter to toggle a match. Escape closes the list. Remove a selection with its chip. In a form, the hidden activities[] fields submit the selected values. Validate them in Pilot.'),
  guide('Checkbox', forms, 'One checkbox per independent choice. A group toggle can expose a mixed state.',
    `<fieldset class="group" x-data="{ choices: [] }"><legend>Amenities</legend>
  <label class="check">${checkBox(`x-effect="$el.indeterminate = choices.length === 1; $el.checked = choices.length === 2"
    @change="choices = $el.checked ? ['Family-friendly','Picnic tables'] : []"`)} Select all amenities</label>
  ${checkOptions('choices', ['Family-friendly','Picnic tables']).replaceAll('activities[]','amenities[]')}
  <label class="check">${checkBox('disabled')} Seasonal amenities unavailable</label>
</fieldset>`, '.amenity-choice { .check(); }', 'Click the visible label or press Space. The native indeterminate property announces a partially selected group.'),
  guide('Radio', forms, 'Present two or more mutually exclusive options under one visible question.',
    `<fieldset class="group" x-data x-id="['distance']"><legend>Search distance</legend>
  <label class="check"><input type="radio" :name="$id('distance')" value="25"> Within 25 miles</label>
  <label class="check"><input type="radio" :name="$id('distance')" value="50" checked> Within 50 miles</label>
  <label class="check"><input type="radio" :name="$id('distance')" disabled> Beyond 50 miles</label>
</fieldset>`, '.distance-choice { .check(); }', 'Give every radio in one group the same name. The arrow keys move the selection and Tab moves to the next control.'),
  guide('Switch', forms, 'Turn an immediate setting on or off.',
    `<div class="stack" x-data="{ show: false }"><label class="check -switch"><input type="checkbox" role="switch" x-model="show"> Show on map</label>
  <p class="hint" role="status" x-text="show ? 'Map locations are visible.' : 'Map locations are hidden.'"></p>
  <label class="check -switch"><input type="checkbox" role="switch" disabled> Offline map unavailable</label>
</div>`,
    '.map-setting { .check(); }', 'Keep the label stable. The switch role exposes the value and Space toggles the native checkbox.'),
  guide('Season selector', forms, 'Choose a single season using a segmented radio group.',
    seasons(['Spring','Summer','Fall','Winter'].map(s=>[s,s]), 'Season', 'Spring'), '.season-options { .segments(); }',
    'Season changes update the content in place. The underline and selected radio identify the current season. Use ordinary links when each season has its own URL.'),
  guide('Date picker', forms, 'Use a native date field for event and itinerary dates.',
    field('Date', '<span class="field-control -date"><input class="input" type="date" name="visit_date"></span>'),
    '.visit-date { .field(); }', 'The browser supplies the localized calendar, typed entry and keyboard behavior. Pilot receives the selected date as YYYY-MM-DD. Set real min and max dates when a listing limits availability.'),
  guide('Accordion', overlays, 'Hide supporting content behind a short, descriptive question or label.',
    `<details class="disclosure"><summary>Getting there</summary>
  <p>From downtown Fort Benton, follow Front Street to the riverfront trail.</p>
</details>`, '.visitor-faq { .disclosure(); }',
    'The native details element supports Enter and Space, reports expanded state and leaves focus on its summary.'),
  guide('Pagination', action, 'Move through a collection with a current-page marker and clear first and last states.',
    `<div class="stack" x-data="{ current: 1, stops: ${asAttribute(tripStops)} }">
  <nav class="pagination" aria-label="Itinerary pages">
    <button class="page-button -previous" type="button" aria-label="Previous page" :disabled="current === 1" @click="current--">${icon('left')}</button>
    <template x-for="(stop, index) in stops" :key="stop"><button class="page-button" type="button" :aria-label="'Page ' + (index + 1)" :aria-current="current === index + 1 ? 'page' : null" @click="current = index + 1" x-text="index + 1"></button></template>
    <button class="page-button -next" type="button" aria-label="Next page" :disabled="current === stops.length" @click="current++">${icon('chevron-right')}</button>
  </nav><p class="hint" role="status" x-text="'Stop ' + current + ' of ' + stops.length + ': ' + stops[current - 1]"></p>
</div>`, '.directory-pages { .pagination(); }', 'Use anchors with real page URLs for server-rendered results. For an in-page result set, keep focus in the pager and announce the updated page.'),
  guide('Progress', feedback, 'Show the current step and total in a short process.',
    `<div class="stack" x-data="{ step: 1 }" x-id="['progress']">
  <div class="progress">
    <div class="progress-label"><label class="label" :for="$id('progress')">Trip details</label><span class="hint" role="status" x-text="step + ' of 3'"></span></div>
  <progress class="progress-bar" :id="$id('progress')" :value="step" max="3"></progress>
  </div>
  <div class="control-row"><button type="button" class="button -secondary -compact" :disabled="step === 1" @click="step--">Previous step</button>
  <button type="button" class="button -primary -white -compact" :disabled="step === 3" @click="step++">Next step</button></div>
</div>`, '.trip-progress { .progress(); }', 'Associate the native progress element with a visible label. The visible step count conveys the same information without color.'),
  guide('Toast', feedback, 'Confirm a change or offer a way to recover when saving fails.',
    `<div class="control-row">${[
      toastExample('saved', { message: 'Saved Southwest Montana to your trip', showAction: false }),
      ...['saved', 'removed', 'error'].map(tone => toastExample(tone))
    ].join('\n')}</div>`,
    '.save-confirmation { .toast(); }',
    'Use an inline error for field corrections or an advisory for information visitors need before acting. Saved, Removed, and Error share the charcoal surface and use distinct icons. Omit the action for a simple confirmation. Offer Undo when saving or removing is reversible, and Retry when an operation fails. Announce updates politely and return focus to the initiating control after Undo or Retry.'),
  guide('Skeleton', feedback, 'Match the footprint of a pending row while a collection is loading.',
    `<div class="stack" x-data="{ loading: true }">
  <button type="button" class="button -secondary" @click="loading = !loading" x-text="loading ? 'Show loaded row' : 'Preview loading state'"></button>
  <span role="status" x-text="loading ? 'Loading places.' : 'Places loaded.'"></span>
  <div :aria-busy="loading">
    <div x-cloak x-show="loading" class="skeleton" aria-hidden="true"><span class="skeleton-image"></span><span class="skeleton-lines"><span class="skeleton-line"></span><span class="skeleton-line"></span></span></div>
    <div x-cloak x-show="loading" class="skeleton -text" aria-hidden="true"><span class="skeleton-line"></span><span class="skeleton-line"></span><span class="skeleton-line"></span></div>
    <a x-show="!loading" class="link" href="${itineraryQuery('Fort Benton')}">Fort Benton riverfront</a>
  </div>
</div>`, '.loading-row { .skeleton(); }', 'Mark the real results container busy while the request runs. Announce completion once. The static placeholder works with reduced motion.'),
  guide('Breadcrumb', action, 'Give visitors a path to the parent section.',
    `<nav aria-label="Breadcrumb"><ol class="crumbs">
  <li><a href="https://visitmt.com/">Home</a></li>
  <li><a href="${hashUrl}">Things to do</a></li>
  <li aria-current="page">Fishing</li>
</ol></nav>`, '.listing-path { .crumbs(); }', 'On small screens only the parent link is displayed. The current page uses aria-current="page" in the full trail.'),
  guide('Section tabs', action, 'Switch between sections of an itinerary while keeping the rest of the page in place.',
    `<div class="tabs" x-data="tabs()" x-id="['tab','panel']">
  <div role="tablist" aria-label="Itinerary sections" x-ref="list" @keydown="move($event)">
    ${tabs.map((tab,i)=>`<button type="button" class="tab" role="tab" :id="$id('tab', ${i+1})" :aria-controls="$id('panel', ${i+1})" :aria-selected="active === ${i}" :tabindex="active === ${i} ? 0 : -1" @click="active = ${i}">${tab}</button>`).join('\n    ')}
  </div>
  ${['Follow the Missouri River through central Montana.', 'Start at the Fort Benton riverfront.', 'The first stop is on Front Street in Fort Benton.'].map((t,i)=>`<div role="tabpanel" tabindex="0" :id="$id('panel', ${i+1})" :aria-labelledby="$id('tab', ${i+1})" x-show="active === ${i}"${i ? ' x-cloak' : ''}>${t}</div>`).join('\n  ')}
</div>`, '.itinerary-tab { .tab(); }', 'The active tab is the only one in the Tab sequence. Left and Right cycle through tabs. Home and End jump to the first and last tabs. Use normal links for navigation to another page.'),
  guide('Tooltip', overlays, 'Offer short supplemental help on hover, focus or tap.',
    `<div class="control-row -padding-top-50 -padding-bottom-50">${[false, true].map(below => `<span class="tip${below ? ' -below' : ''}" x-data="tooltip()" x-id="['hint']" @mouseenter="enter()" @mouseleave="hovered = false" @click.outside="dismissed = true" @keydown.escape.window="if (shown) dismissed = true">
  <button type="button" class="icon-button" aria-label="${below ? 'About removing stops' : 'About saved stops'}" :aria-describedby="$id('hint')" @focus="focus()" @blur="focused = false" @click="focus()">${icon('help')}</button>
  <span role="tooltip" class="tip-body" :id="$id('hint')" x-cloak x-show="shown">${below ? 'Remove this stop from your trip.' : 'Save this stop to your trip.'}</span>
</span>`).join('\n')}</div>`, '.help-trigger { .icon-button(); }', 'The pointer can move onto the tooltip. Escape dismisses it while focus stays on the trigger. Essential instructions belong in visible page content.'),
  guide('Modal', overlays, 'Name and save a trip inside a focused dialog.',
    `<div class="stack" x-data="dialog()" x-id="['dialog-title']">
  <button class="button -primary -white" type="button" @click="open($el)">Save your trip</button>
  <dialog class="dialog" x-ref="dialog" :aria-labelledby="$id('dialog-title')" @close="restore()">
    <form class="stack" method="dialog" @submit="$refs.saved.textContent = 'Saved ' + $refs.trip.value + '.'">
      <div class="dialog-heading"><h3 :id="$id('dialog-title')">Save your trip</h3><button class="icon-button -close" type="button" aria-label="Close save trip" @click="close()">${icon('close')}</button></div>
      <p>Give your list of stops a name.</p>
      <label class="field"><span class="label">Trip name</span><input class="input" x-ref="trip" name="trip" required autofocus></label>
      <div class="control-row"><button class="button -primary -white" value="save">Save trip</button><button type="button" class="button -secondary" @click="close()">Cancel</button></div>
    </form>
  </dialog><p class="hint" x-ref="saved" role="status"></p>
</div>
<div class="stack" x-data="dialog()" x-id="['remove-title']">
  <button class="button -secondary" type="button" @click="open($el)">Remove a stop</button>
  <dialog class="dialog" x-ref="dialog" :aria-labelledby="$id('remove-title')" @close="restore()">
    <form class="stack" method="dialog" @submit="$refs.result.textContent = 'Stop removed from your trip.'">
      <div class="dialog-heading"><h3 :id="$id('remove-title')">Remove this stop?</h3><button class="icon-button -close" type="button" aria-label="Close remove stop" @click="close()">${icon('close')}</button></div>
      <p>This stop will be removed from your trip.</p>
      <div class="control-row"><button class="button -primary -white" value="remove">Remove stop</button><button class="button -secondary" type="button" autofocus @click="close()">Cancel</button></div>
    </form>
  </dialog><p class="hint" x-ref="result" role="status"></p>
</div>`, '.trip-dialog { .dialog(); }', 'showModal() contains keyboard focus and makes the surrounding page inert. Escape or Cancel restores the trigger. Connect the form to Pilot to persist this example’s trip name.'),
  guide('Mobile filter sheet', overlays, 'Stage changes locally and apply them together.',
    `<div class="stack" x-data="dialog()" x-id="['sheet-title']">
  <div class="stack" x-data="{ selected: [], draft: [] }">
    <button type="button" class="button -primary -white" @click="draft = [...selected]; open($el)">Filter places</button>
    <dialog class="dialog -sheet" x-ref="dialog" :aria-labelledby="$id('sheet-title')" @close="restore()">
      <div class="stack"><div class="dialog-heading"><h3 :id="$id('sheet-title')">Filter places</h3><button class="icon-button -close" type="button" aria-label="Close filters" @click="close()">${icon('close')}</button></div>
      <fieldset class="group"><legend>Activities</legend>${checkOptions('draft', options)}</fieldset>
      <button class="plain-button" type="button" @click="draft = []">Clear all</button>
      <div class="control-row"><button class="button -primary -white" type="button" @click="selected = [...draft]; close('apply')">Apply filters</button>
      <button class="button -secondary" type="button" @click="close()">Cancel</button></div></div>
    </dialog>
    <p role="status" x-text="selected.length ? 'Applied: ' + selected.join(', ') : 'All activities'"></p>
  </div>
</div>`, '.filter-dialog { .dialog(); }', 'The dialog sits against the bottom edge on phones. Escape and Cancel discard draft changes. Apply commits them and returns focus to the trigger.'),
  guide('Season mode', forms, 'Switch between warm-weather and snow content.',
    seasons([['sun','In the sun'],['snow','In the snow']],'Travel mode','sun',true), '.climate-selector { .segments(); }',
    'Use native radio selection and preserve the visitor’s section when changing seasonal destinations in Pilot. Confirm the new mode with a visible label.'),
  guide('Stepper', forms, 'Increase or decrease an integer within a published range.',
    `<fieldset class="group" x-data="stepper(1, 1, 14)"><legend>Days on the road</legend>
  <div class="stepper"><button type="button" class="icon-button -decrease" aria-label="Decrease days on the road" :disabled="value <= min" @click="change(-1)">${icon('minus')}</button>
  <output aria-live="polite" aria-atomic="true" x-text="value">1</output><input type="hidden" name="days" :value="value">
  <button type="button" class="icon-button -increase" aria-label="Increase days on the road" :disabled="value >= max" @click="change(1)">${icon('plus')}</button></div>
</fieldset>
<fieldset class="group" disabled><legend>Days on this fixed itinerary</legend>
  <div class="stepper"><button class="icon-button" type="button" aria-label="Subtract one fixed day">${icon('minus')}</button>
  <output>3</output><button class="icon-button" type="button" aria-label="Add one fixed day">${icon('plus')}</button></div>
</fieldset>`, '.day-step { .icon-button(); }', 'Buttons disable at the configured bounds. Read step-change.detail.value to update other components. A labeled native number field also works when visitors need to enter large counts.'),
  guide('Search suggestions', forms, 'Offer matching places and stories as visitors type.',
    `<form class="stack suggestions" role="search" aria-label="Suggested destinations" method="get" action="${searchUrl}"
    x-data="suggestions(${asAttribute(suggested)})" x-id="['matches','option','query']" @submit="close()"
    @focusout="if (!$el.contains($event.relatedTarget)) close()" @click.outside="close()">
  <div class="field"><label class="-sr-only" :for="$id('query')">Search destinations</label>
    <span class="search-box">${icon('search')}
    <input type="search" class="input" name="keyword" required autocomplete="off" :id="$id('query')"
      role="combobox" aria-autocomplete="list" :aria-controls="$id('matches')" :aria-expanded="open && matches.length > 0"
      :aria-activedescendant="open && active >= 0 ? $id('option', active+1) : null" x-model="query" placeholder="Try Fort Benton"
      @input="query = $el.value; update()" @focus="update()" @keydown.down.prevent="move(1)" @keydown.up.prevent="move(-1)" @keydown.enter="accept($event)" @keydown.escape="escape($event)" @keydown.tab="close()">
    </span>
  </div>
  <div role="listbox" aria-label="Matching destinations" :id="$id('matches')" x-cloak x-show="open && matches.length > 0">
    <template x-for="(item, index) in matches" :key="item.href"><div role="option" :id="$id('option',index+1)" :aria-selected="active === index" @mousedown.prevent @click="choose(index)">
      ${icon('pin', "x-show=\"item.kind === 'Places'\"")}
      ${icon('route', "x-show=\"item.kind !== 'Places'\"")}
      <span x-text="item.label"></span><small class="option-group" x-text="item.kind"></small>
    </div></template>
  </div>
  <small role="status" x-text="open ? (matches.length ? matches.length + ' suggestions.' : 'No suggestions. You can still search all results.') : ''"></small>
  <button type="submit" class="suggestions-submit">See all results ${icon('arrow')}</button>
</form>`, '.site-suggestions { .suggestions(); }', 'Pilot supplies trusted suggestion records with label, kind and href. Up and Down change the active result, Enter opens it and Escape closes the list. Submitting with no active option runs the full search.'),
  guide('Resource link', action, 'Describe the external resource and make the entire row clickable.',
    `<div class="stack">
  <a class="resource" href="${helpMapUrl}"><span class="resource-mark">${icon('map')}</span>
    <span><strong>Montana highway map</strong><small>Printable map · PDF</small></span>
    ${icon('arrow')}
  </a>
  <a class="resource" href="https://www.511mt.net/"><span class="resource-mark">${icon('external')}</span>
    <span><strong>Montana road conditions</strong><small>Montana Department of Transportation</small></span>
    ${icon('external')}
  </a>
</div>`, '.visitor-resource { .resource(); }',
    'Name the publishing organization for an external resource. A direct document link should identify its format and file size when known.'),
  guide('Button size', action, 'Choose a compact, standard or roomy touch target.',
    `<div class="control-row">${sizes.map(([title,size])=>`<a class="button -primary -white${size?' -'+size:''} -with-icon" href="${itineraryUrl}">${title} ${icon('arrow')}</a>`).join('\n  ')}</div>`,
    '.toolbar-action { .button(); min-height: 2.5rem; }',
    'Compact actions have a 40-pixel minimum height. Standard and roomy actions start at 48 and 56 pixels. Each size grows when text wraps or the visitor enlarges text.')
];
