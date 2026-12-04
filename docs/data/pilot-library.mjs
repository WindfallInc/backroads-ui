import { icon } from './icon-reference.mjs';
import { directoryCard, eventCard, gallery, itineraryDay, locationPreview, travelCard } from './travel.mjs';

const visit = 'https://visitmt.com';
const pilotAssets = 'assets/pilot/';
const photos = [
  { src: 'assets/travel/highway.jpg', alt: 'A road through open Montana country', caption: 'On the road in Montana' },
  { src: 'assets/travel/ovando.jpg', alt: 'A view of Ovando, Montana', caption: 'Ovando' },
  { src: 'assets/travel/belt-arena.png', alt: 'The arena in Belt, Montana', caption: 'Belt rodeo arena' },
  { src: 'assets/travel/rodeo-gate.jpg', alt: 'A gate at a Montana rodeo arena', caption: 'Behind the chutes' },
];
const trip = visit + '/trip-ideas/3-days-in-central-montana';
const rodeo = visit + '/rodeo';
const booklet = visit + '/files/SHOT2026-Booklet.pdf';

const groups = {
  content: 'Layout and content',
  cards: 'Cards and collections',
  media: 'Heroes and media',
  travel: 'Regions and itineraries',
  campaigns: 'Campaign sections',
  shot: 'SHOT Show sections',
  nav: 'Site navigation'
};

const styleFiles = {
  'row:grid': 'grid',
  rich: 'rich-text',
  panel: 'panels',
  group: 'fields',
  quote: 'quotes',
  'pilot-title': 'pilot-base',
  'module-grid': 'module-grid',
  mega: 'mega-menu',
  gallery: 'galleries',
  card: 'cards',
  catalog: 'catalog',
  newsletter: 'newsletter',
  locator: 'locators',
  'pilot-inset': 'pilot-composition',
  'pilot-band': 'pilot-composition',
  'pilot-pair': 'pilot-composition',
  'pilot-stack': 'pilot-composition',
  'pilot-actions': 'pilot-composition',
  'pilot-picture': 'pilot-media',
  'pilot-image': 'pilot-media',
  'pilot-skip': 'pilot-page-layout',
  'pilot-route-stop': 'pilot-route',
};

function component(source, title, group, description, usage, html, selector, style) {
  const base = selector.replaceAll('\\', '').split('.')[1];
  const names = typeof source === 'string' ? [source] : source;
  const sources = names.map(name => 'resources/views/components/' + name + '.blade.php');
  return {
    id: names[0].replace(/^(?:common|menus)\//, '').replaceAll('/', '-').replaceAll('_', '-'),
    title, group: groups[group], description, usage, html, sources,
    less: style ? `${selector} {\n  ${style}\n}` : '',
    styleFile: 'plugins/' + (styleFiles[base] || base) + '.less'
  };
}

const button = (label, href, modifier = '-primary -white', attributes = '') =>
  `<a class="button ${modifier} -with-icon" ${href ? `href="${href}"` : ''}${attributes ? ` ${attributes}` : ''}>${label} ${icon('arrow')}</a>`;
const img = ({src, alt}, className = '') =>
  `<img${className ? ` class="${className}"` : ''} src="${src}" alt="${alt}" loading="lazy" decoding="async">`;
const picture = (photo, ratioClass = '') =>
  `<figure class="pilot-picture ${ratioClass}">${img(photo)}<figcaption>${photo.caption}</figcaption></figure>`;
const title = (text, level = 2) => `<h${level} class="pilot-title">${text}</h${level}>`;
const copy = '<p>Follow the Missouri River to Fort Benton, then head south to Belt for a stop in town.</p>';
const richText = `<div class="rich"><p>Start in <strong>Fort Benton</strong> and leave time to walk the riverfront.</p>
  <ul><li>Visit the levee and old fort.</li><li>Take the backroad to Belt.</li></ul>
  <p><a href="${trip}">See the full Central Montana itinerary</a>.</p></div>`;
const headingSamples = [
  ['h1', 'Three days in Central Montana'],
  ['h2', 'Day one in Fort Benton'],
  ['h3', 'Start at the levee'],
  ['h4', 'Parking and access']
];
const content = [
  component('row', 'Row', 'content', 'A responsive row of two or three Pilot columns.',
    'Place native child blocks in their assigned column using the Pilot _column field.',
    `<div class="row:grid -gap-100"><div class="six md:six sm:twelve -padding-20 -instate-light-bg">${title('Fort Benton', 3)}<p>Walk the levee.</p></div>
    <div class="six md:six sm:twelve -padding-20 -instate-light-bg">${title('Belt', 3)}<p>Stop downtown.</p></div></div>`, '.row\\:grid', '.-padding-horizontal();'),
  component('column', 'Column', 'content', 'A column with its own background and padding.',
    'Nest headings, rich text and actions inside the column. Set padding independently of the parent grid.',
    `<div class="row:grid"><div class="eight md:eight sm:twelve -padding-20 -instate-light-bg">${title('Before you go', 3)}${richText}</div></div>`, '.rich'),
  component('colorblock', 'Color block', 'content', 'A full-width color band with nested content.',
    'Set surface and text colors together. In Pilot, render its native children inside the band.',
    `<section class="pilot-band -center -big-sky-blue-900-bg -white">${title('The road through Central Montana')}${copy}${button('See the route', trip)}</section>`, '.pilot-band', '.-padding-20();'),
  component('floating_box', 'Floating box', 'content', 'An inset box for a group of editorial blocks.',
    'Use the box to group a title, short description and action inside the page flow.',
    `<div class="pilot-band -instate-light-bg"><section class="panel pilot-inset">${title('Make time for a side trip', 3)}${copy}${button('Read the itinerary', trip)}</section></div>`, '.pilot-inset'),
  component('heading', 'Heading', 'content', 'The shared heading primitive used by the four Pilot heading blocks.',
    'Set the element from the page hierarchy. Apply a type style independently when the content is a paragraph.',
    `<div class="pilot-stack">${headingSamples.map(([tag, label]) => title(label, tag[1])).join('\n')}
    <p class="-serif -size-150">Central Montana by road</p></div>`, '.pilot-stack', '.-padding-20();'),
  ...headingSamples.map(([tag, label], index) => component(tag, `Heading ${tag.toUpperCase()}`, 'content',
    `A level ${tag[1]} heading using the shared Pilot heading primitive.`,
    index === 0 ? 'Use as the title for the page.' : 'Choose the level that follows the surrounding outline.',
    `<div class="pilot-stack">${headingSamples.slice(0, index + 1).map(([parent, text]) => title(text, parent[1])).join('\n')}</div>`, '.pilot-title')),
  component('wysiwyg', 'Rich text block', 'content', 'Formatted editorial text with links, lists and emphasis.',
    'Pass the CMS value through Pilot rich rendering before inserting it into the template.', richText, '.rich'),
  component('button', 'Pilot button', 'content', 'A destination link that accepts Orca button modifiers.',
    'Use the CMS URL and label fields. Choose a label that names the destination.',
    `<div class="pilot-actions">${button('See the Central Montana route', trip)}${button('Order guidebooks', visit + '/order-guidebooks', '-secondary')}</div>`, '.pilot-actions'),
  component('icons', 'Pilot icons', 'content', 'Montana Icons paired with readable travel labels.',
    'Hide decorative icons from assistive technology and supply a label for any icon-only control.',
    `<ul class="pilot-links pilot-stack"><li>${icon('pin')} Fort Benton</li><li>${icon('calendar')} Summer events</li><li>${icon('document')} State travel guide</li></ul>`, '.pilot-stack'),
  component('large_quote', 'Large quote', 'content', 'A standalone statement set in large editorial type.',
    'Use blockquote for quoted text. Choose the alignment and text color to fit the surrounding content.',
    '<figure class="quote -pine -align-center"><blockquote><p>Montana still is the last best place.</p></blockquote></figure>', '.quote.-pine'),
  component('accent_list', 'Accent list', 'content', 'A titled list of destination links with plain and boxed treatments.',
    'Use the box treatment when the resource list needs its own surface.',
    `<div class="pilot-pair"><section class="pilot-stack">${title('Plan your trip',3)}<ul><li><a href="${trip}">Central Montana itinerary</a></li><li><a href="${visit}/order-guidebooks">Montana guidebooks</a></li></ul></section>
    <section class="panel pilot-stack">${title('On the road',3)}<ul><li><a href="https://www.511mt.net/">Road conditions</a></li><li><a href="${visit}/travel-alerts">Travel alerts</a></li></ul></section></div>`, '.pilot-pair'),
  component('code_partial', 'Code partial', 'content', 'A server-selected partial rendered inside the content flow.',
    'Resolve the partial from a configured directory. This example shows a rendered visitor resources partial.',
    `<aside class="panel pilot-stack" aria-label="Visitor resources">${title('Visitor resources',3)}<a href="https://www.511mt.net/">Check road conditions</a><a href="${visit}/order-guidebooks">Order a guidebook</a></aside>`, '.panel'),
];

const destinations = [
  { title: 'Fort Benton', href: visit + '/cities-towns/fort-benton', image: photos[0].src, body: 'Take a walk along the Missouri River.' },
  { title: 'Ovando', href: visit + '/cities-towns/ovando', image: photos[1].src, body: 'Slow down in the Blackfoot Valley.' },
  { title: 'Belt rodeo', href: rodeo, image: photos[2].src, body: 'Catch the action at the arena in Belt.' }
];
const cards = (items = destinations) => `<ul class="module-grid">${items.map(item => `<li>${travelCard(item)}</li>`).join('\n')}</ul>`;
const horizontalCard = (reverse = false) => `<article class="panel pilot-pair -flush${reverse ? ' -reverse' : ''}">
  ${img({...photos[1], alt: ''}, 'pilot-cover')}
  <div class="pilot-stack -padding-20">${title('A stop in Ovando', 3)}<p>Make time for a walk around town.</p>${button('Visit Ovando', destinations[1].href)}</div>
</article>`;
const tile = ({title, href, image}) => `<a class="pilot-tile -relative -white -big-sky-blue-900-bg" href="${href}">${img({src:image, alt:''})}<span>${title}</span></a>`;
const tiles = (items = destinations) => `<div class="module-grid">${items.map(tile).join('\n')}</div>`;
const navigationCard = item => `<article class="card -story">${img({src:item.image, alt:''}, 'card-image')}
  <div class="pilot-stack -padding-20">${title(item.title,3)}<p>${item.body}</p>${button(`Visit ${item.title}`,item.href,'-secondary')}</div></article>`;

const collectionEntries = [
  component('horizontal_card', 'Horizontal card', 'cards', 'A left- or right-aligned image beside nested card content.',
    'At narrow widths the image moves above the copy. Preserve the reading order in both orientations.',
    `<div class="pilot-stack">${horizontalCard()}${horizontalCard(true)}</div>`, '.pilot-pair'),
  component('vertical_card', 'Vertical card', 'cards', 'A photo, heading, body and destination action stacked in one card.',
    'Keep actions in the card body so the card can contain multiple distinct links.',
    navigationCard(destinations[0]), '.card.-story'),
  component('empty_vertical_card', 'Empty vertical card', 'cards', 'An empty layout slot used alongside vertical cards.',
    'Keep an intentionally empty slot out of the reading and focus order.',
    `<div class="module-grid">${navigationCard(destinations[0])}<div class="card -empty" aria-hidden="true"></div>${navigationCard(destinations[1])}</div>`, '.card.-empty'),
  component('text_card', 'Text card', 'cards', 'A colored heading above a rich body and action.',
    'Choose a header color with adequate contrast against the title.',
    `<article class="panel -flush"><header class="-padding-20 -timberline-green-bg -white">${title('Travel conditions',3)}</header>
    <div class="pilot-stack -padding-20"><p>Check current conditions before heading out.</p>${button('Check Montana roads', 'https://www.511mt.net/', '-secondary')}</div></article>`, '.panel'),
  component('flip_card', 'Flip card', 'cards', 'An image-led card that reveals a description and action.',
    'Keep the disclosure available to both keyboard and touch. Open the card to reveal the second face.',
    `<details class="pilot-flip"><summary>${img({...photos[2],alt:''})}<span>Belt rodeo</span><span class="pilot-flip-action">Details</span></summary>
    <div class="pilot-stack -padding-20"><p>Head to Belt for a weekend of rodeo.</p>${button('See Montana rodeos', rodeo)}</div></details>`, '.pilot-flip'),
  component('tile', 'Tile', 'cards', 'A full-image link with a title over the photo.',
    'Use one link per tile. The text title supplies the accessible name.',
    tile(destinations[1]), '.pilot-tile'),
  component('nav_cards', 'Navigation cards', 'cards', 'A grid of destination cards from curated Pilot link fields.',
    'Supply a title and destination for each card. Use one primary action per item.',
    `<div class="module-grid">${destinations.map(navigationCard).join('\n')}</div>`, '.module-grid'),
  component('navigation_cards', 'Paginated navigation cards', 'cards', 'A folder collection of destination cards with page controls.',
    'Use Pilot pagination for production cards. The preview switches between two sample pages.',
    `<section class="pilot-stack" x-data="pilotPanels('first')" aria-label="Montana destinations">
      <div x-show="active === 'first'" data-panel="first" data-announcement="Page 1 of 2. Two destinations.">${cards(destinations.slice(0,2))}</div>
      <div x-show="active === 'second'" data-panel="second" data-announcement="Page 2 of 2. One destination." x-cloak>${cards(destinations.slice(2))}</div>
      <nav class="pilot-actions" aria-label="Result pages"><button type="button" class="button -pilot" :aria-current="active === 'first' ? 'page' : null" @click="show('first')">Page 1</button>
      <button type="button" class="button -pilot" :aria-current="active === 'second' ? 'page' : null" @click="show('second')">Page 2</button></nav>
      <p class="-sr-only" role="status" x-text="announcement"></p>
    </section>`, '.module-grid'),
  component('trip_ideas', 'Trip ideas', 'cards', 'A featured collection of itinerary cards.',
    'Use Pilot’s trip collection and link to the full itinerary from each card.',
    `<section class="pilot-stack">${title('Trip ideas')}${cards([
      { ...destinations[0], title:'Three days in Central Montana', href:trip },
      { ...destinations[1], title:'Four days west to east', href:visit + '/trip-ideas/4-days-west-to-east' }
    ])}</section>`, '.module-grid'),
  component('you_may_also_like', 'You may also like', 'cards', 'A short related-content strip for the end of a page.',
    'Choose related pages with useful onward paths and descriptive titles.',
    `<section class="pilot-stack">${title('You may also like')}${tiles()}</section>`, '.module-grid'),
];

const hero = ({heading, body = '', media = img({...photos[0], alt:''}, 'pilot-hero-media'), actions = '', modifier = '', level = 1}) =>
  `<section class="pilot-hero -relative -white -big-sky-blue-900-bg ${modifier}">
  ${media}
  <div class="pilot-hero-copy">
    ${title(heading, level)}
    ${body ? `<p>${body}</p>` : ''}
    ${actions ? `<div class="pilot-actions">${actions}</div>` : ''}
  </div>
</section>`;
const filmDescription = `<details class="pilot-stack">
  <summary class="-with-marker">Read the video description</summary>
  <ol>
    <li>0:00 to 0:03. A person stands at a workbench in a dim room. The scene cuts to a close-up of hands inside a vehicle.</li>
    <li>0:03 to 0:07. A hunter crosses a dry, grassy hillside. A long shadow moves over the grass.</li>
    <li>0:07 to 0:11. A dog runs past the hunter’s boots. The hunter walks with the dog, then raises a shotgun toward the sky.</li>
    <li>0:11 to 0:15. An aerial view looks out across dark hills toward a broad body of water reflecting the sun.</li>
  </ol>
</details>`;
const video = () => `<video class="pilot-video -block -gray-900-bg" playsinline controls preload="none" poster="${pilotAssets}video-poster.jpg" aria-label="Silent Montana hunting footage">
  <source src="${pilotAssets}shotshow.mp4" type="video/mp4">
  <a href="${pilotAssets}shotshow.mp4">Open the Montana hunting footage</a>
</video>${filmDescription}`;
const film = `<div x-data="pilotFilm">
  <button type="button" class="button -primary -white" x-ref="trigger" aria-haspopup="dialog" @click="open()" x-cloak>Play Montana footage</button>
  <noscript>${video()}</noscript>
  <dialog class="pilot-film" x-ref="film" aria-label="Silent Montana hunting footage" @close="restore()">
    <form method="dialog"><button class="button -pilot" autofocus>Close video</button></form>
    ${video()}
  </dialog>
</div>`;
const mosaic = (entries = photos.slice(0, 3)) =>
  `<div class="pilot-masonry">${entries.map(photo => `<a href="${photo.src}" aria-label="Open photo: ${photo.caption}">${img(photo)}</a>`).join('\n')}</div>`;
const slider = (items, label) => `<section class="pilot-stack" aria-label="${label}" x-data="pilotTrack" x-id="['tile-track']">
  <div class="pilot-actions" x-cloak>
    <button class="button -pilot" type="button" :aria-controls="$id('tile-track')" :aria-disabled="atStart" @click="move(-1)">Previous</button>
    <button class="button -pilot" type="button" :aria-controls="$id('tile-track')" :aria-disabled="atEnd" @click="move(1)">Next</button>
  </div>
  <ul class="pilot-track" tabindex="0" aria-label="${label} slides" x-ref="track" :id="$id('tile-track')" @scroll.passive="measure()">${items.map(item => `<li>${item}</li>`).join('\n')}</ul>
</section>`;

const mediaEntries = [
  component('hero','Page hero','media','A Montana image with overlay copy and destination buttons.',
    'Use the page’s main heading and a short priority action. Choose an image with room for the headline.',
    hero({heading:'Three days in Central Montana',body:'From the Missouri River to the backroads around Belt.',actions:button('Read the itinerary',trip)}), '.pilot-hero'),
  component('home_hero','Home hero','media','A full-width homepage poster with visitor-controlled video.',
    'Use a poster for the first paint and keep video playback optional.',
    `<div class="pilot-stack">${hero({heading:'Montana still is the last best place.',media:img({src:pilotAssets+'video-poster.jpg',alt:''},'pilot-hero-media'),actions:button('Plan your trip',visit+'/plan-your-trip')})}${film}</div>`, '.pilot-hero'),
  component('polaroid_header','Polaroid header','media','A framed photo layered over a backdrop beside the page title.',
    'Keep the image and headline in normal reading order on narrow screens. This preview uses a still composition.',
    `<header class="pilot-pair -polaroid"><div class="pilot-stack">${title('Small towns of Montana',1)}<p>A little time in Ovando.</p></div>${picture(photos[1])}</header>`, '.pilot-pair.-polaroid'),
  component('image_banner','Image banner','media','An image banner with a subtitle and a row of destination links.',
    'Supply a seasonal image and readable text. Keep buttons in source order when they wrap.',
    hero({heading:'Go somewhere in Montana',body:'Take a two-lane road through the center of the state.',level:2,modifier:'-center',actions:button('See trip ideas',visit+'/trip-ideas')+button('Order guidebooks',visit+'/order-guidebooks','-secondary')}), '.pilot-hero.-center'),
  component('image','Image block','media','A single CMS image within the editorial flow.',
    'Supply descriptive alternative text for a picture that adds information.',
    `<div class="pilot-image">${img(photos[1], '-block')}</div>`, '.pilot-image'),
  component('media/image','Responsive image','media','The shared image wrapper with a ratio and caption.',
    'Pilot supplies the image URL and width variants. In production match sizes to the component’s actual column width.',
    `<figure class="pilot-picture -responsive"><img src="${photos[1].src}" srcset="${pilotAssets}ovando-280.jpg 280w, ${photos[1].src} 568w" sizes="(max-width: 37rem) calc(100vw - 2rem), 568px" width="568" height="319" alt="${photos[1].alt}" loading="lazy" decoding="async"><figcaption>${photos[1].caption}</figcaption></figure>`, '.pilot-picture'),
  component('text_image_wrap','Text and image wrap','media','A captioned photo alongside flowing rich text.',
    'Place the photo before the adjacent copy and let it stack at small widths.',
    `<div class="rich pilot-text-wrap">${picture(photos[1])}${title('Ovando',2)}${copy}
    <p>Turn off the highway and take a walk around town. Leave some time for lunch before heading back out.</p>
    <p>From here the road follows the Blackfoot River toward Missoula.</p></div>`, '.pilot-text-wrap'),
  component('gallery','Masonry gallery','media','A collage of linked photos with a larger lead image.',
    'Pilot selects a layout based on image count. Supply at least three images and meaningful text alternatives.',
    mosaic(), '.pilot-masonry'),
  component('image_slider','Image slider','media','A photo sequence with thumbnail selection and an enlarged view.',
    'Select a thumbnail or open the viewer to move through the photos with the previous and next controls.',
    gallery({photos, title:'Around Central Montana'}), '.gallery'),
  component('tile_slider','Tile slider','media','A horizontally scrollable row of linked destination tiles.',
    'Keep a native scrollable track available to touch and keyboard. Controls move the track by one viewport.',
    slider(destinations.map(tile),'Destination tiles'), '.pilot-track'),
  component('video','Video block','media','An inline video player with a poster and native playback controls.',
    'Keep sound under visitor control. Provide captions for meaningful audio and a text equivalent for silent footage.',
    `<section class="pilot-stack">${title('Montana by road')}${video()}</section>`, '.pilot-video'),
];

const regions = [
  ['glacier','Glacier Country','https://glaciermt.com/','Take the backroads through northwest Montana.'],
  ['central','Central Montana','https://centralmontana.com/','Follow the Missouri River through the middle of the state.'],
  ['southwest','Southwest Montana','https://southwestmt.com/','Spend a day in the valleys between mountain ranges.'],
  ['yellowstone','Yellowstone Country','https://visityellowstonecountry.com/','Start in a small town and head toward the park.'],
  ['southeast','Southeast Montana','https://southeastmontana.com/','Make time for the badlands, rivers and small towns.'],
  ['mrc','Missouri River Country','https://missouririvermt.com/','Follow the river and cut across the northeast prairie.'],
];
const regionHrefs = regions.map(([,name,href]) => button(name, href, '-secondary')).join('\n');
const regionMap = (active = '', interactive = false) =>
  `<svg class="pilot-region-map -block" viewBox="0 0 318 192" role="img" aria-label="Map of Montana’s six tourism regions">
  ${regions.map(([key]) => `<use href="${pilotAssets}regions.svg#${key}"${key === active ? ' class="-active"' : ''}${interactive ? ` :class="{ '-active': active === '${key}' }"` : ''}></use>`).join('\n')}
</svg>`;
const regionSelector = `<section class="pilot-stack" x-data="pilotPanels('central')">
  ${title('Which region will you visit?')}
  <div class="pilot-pair">
    <div class="pilot-stack">
      <label>Montana region <span class="field-control -select"><select @change="show($event.target.value)">
        ${regions.map(([key,name]) => `<option value="${key}"${key === 'central' ? ' selected' : ''}>${name}</option>`).join('\n')}
      </select></span></label>
      ${regions.map(([key,name,href,body]) => `<div class="pilot-stack" data-panel="${key}" data-announcement="${name} selected." x-show="active === '${key}'"${key !== 'central' ? ' x-cloak' : ''}>${title(name,3)}<p>${body}</p>${button(`Visit ${name}`,href)}</div>`).join('\n')}
      <p class="-sr-only" role="status" x-text="announcement"></p>
    </div>${regionMap('central',true)}
  </div>
</section>`;
const stops = [destinations[0], destinations[2]];
const stop = (name, lat, lng) => `<section class="panel -stop">${title(name,3)}
  <dl class="pilot-coordinates"><div><dt>Latitude</dt><dd>${lat}</dd></div><div><dt>Longitude</dt><dd>${lng}</dd></div></dl>
</section>`;
const simpleStop = (item, number, next) => `<li :id="$id('route-stop', ${number})" tabindex="-1" class="pilot-route-stop">
  <span class="stop-number" aria-hidden="true">${number}</span><article class="pilot-stack">
    ${title(item.title,3)}${img({src:item.image,alt:''},'pilot-cover')}<p>${item.body}</p>
    ${next ? button('Next stop: '+next.title,'','-secondary', `x-cloak :href="'#' + $id('route-stop', ${number+1})"`) : button('Read the full route',trip,'-secondary')}
  </article>
</li>`;
const route = `<ol class="pilot-stack pilot-route" x-data x-id="['route-stop']">${stops.map((item,index) => simpleStop(item,index+1,stops[index+1])).join('\n')}</ol>`;
const day = itineraryDay({title:'Fort Benton to Belt', day:1, description:'Take the backroads and leave room for an extra stop.', stops});
const parkTiles = [
  {...destinations[0],title:'Tower Rock State Park',href:'https://fwp.mt.gov/stateparks/tower-rock/'},
  {...destinations[2],title:'Sluice Boxes State Park',href:'https://fwp.mt.gov/stateparks/sluice-boxes/'},
  {...destinations[1],title:'Glacier National Park',href:'https://www.nps.gov/glac/'}
];

const travelEntries = [
  component('region_banner','Region banner','travel','A photo banner with links to all six tourism regions.',
    'Use for regional referrals. Keep every destination visible when the buttons wrap.',
    hero({heading:'Learn more about the regions',level:2,modifier:'-center',actions:regionHrefs}), '.pilot-hero'),
  component('montana-map','Montana map','travel','The Pilot outline with separate geometry for the six tourism regions.',
    'Use the regional SVG shapes to highlight a region. Supply readable names outside the graphic.',
    `<figure class="pilot-picture">${regionMap()}<figcaption>${regions.map(([,name]) => name).join(' · ')}</figcaption></figure>`, '.pilot-region-map'),
  component('region_map','Region map','travel','A Montana map with selected regions highlighted.',
    'Pass the selected region identifiers from Pilot. The caption identifies the selection without relying on color.',
    `<figure class="pilot-picture">${regionMap('central')}<figcaption>Central Montana highlighted</figcaption></figure>`, '.pilot-region-map'),
  component('region_selector','Region selector','travel','A regional map paired with selectable details and destination links.',
    'Change the region using the labeled control to update the map and description.',
    regionSelector, '.pilot-region-map'),
  component('map','Location map','travel','A location marker with an addressable destination and map link.',
    'Pilot supplies coordinates to the production map. The standalone preview uses the Backroads location panel with local geometry.',
    locationPreview({name:'Fort Benton',region:'Central Montana',latitude:47.8173,longitude:-110.665,href:'https://www.openstreetmap.org/?mlat=47.8173&mlon=-110.665#map=14/47.8173/-110.665'}), '.locator'),
  component('guidebooks','Regional guidebooks','travel','A strip of regional guide covers linked to their ordering pages.',
    'Use the guide title as the link name. In Pilot the cover art and ordering URL can be updated separately.',
    `<section class="pilot-stack">${title('Regional guidebooks')}<ul class="pilot-guide-grid">${[
      ['central','Central Montana','https://centralmontana.com/ordertravelplanner/'],
      ['glacier','Glacier Country','https://glaciermt.com/order-guide'],
      ['indian','Indian Country',visit+'/indian-country/indian-country-guidebook'],
      ['mrc','Missouri River Country','https://missouririvermt.com/order-guide'],
      ['southeast','Southeast Montana','https://southeastmontana.com/free-travel-guide'],
      ['southwest','Southwest Montana','https://southwestmt.com/orderatravelplanner/'],
      ['yellowstone','Yellowstone Country','https://visityellowstonecountry.com/guide']
    ].map(([key,name,href]) => `<li><a href="${href}">${img({src:pilotAssets+'guides/'+key+'.png',alt:''})}<span>${name}</span></a></li>`).join('\n')}</ul></section>`, '.pilot-guide-grid'),
  component('itinerary','Itinerary','travel','An itinerary that can render as grouped days or a sequential route.',
    'Choose the format from Pilot. Use grouped days for a schedule and ordered stops for a route.',
    `<div class="pilot-stack"><section class="pilot-stack">${title('Daily itinerary')}${day}</section><section class="pilot-stack">${title('Route itinerary')}${route}</section></div>`, '.pilot-route'),
  component('itinerary_day','Itinerary day','travel','A labeled day with its description and ordered stops.',
    'Open or collapse the day to show its itinerary stops.', day, '.panel.-day'),
  component('itinerary_stop','Itinerary stop','travel','A place title followed by its latitude and longitude.',
    'Show the coordinate pair together and use consistent precision.', stop('Fort Benton', '47.8173', '−110.6650'), '.pilot-coordinates'),
  component(['simple_itinerary_stop','itinerary-stop-context'],'Simple itinerary stop','travel','A numbered route stop with a photo and a link to the next stop.',
    'Pilot supplies the stop number and next stop ID through the context wrapper. The final stop closes the route.',
    route, '.pilot-route-stop'),
  component('itinerary_image_slider','Itinerary image slider','travel','A photo sequence labeled with the stops along an itinerary.',
    'Keep captions tied to their stop so visitors can connect each photograph to the route.',
    `<section class="pilot-stack">${title('Fort Benton to Belt')}${gallery({photos:[{...photos[0],caption:'On the road to Fort Benton'},photos[2]],title:'Itinerary photos'})}</section>`, '.gallery'),
  component('state-and-national-parks','State and national parks','travel','A grouped set of park links displayed as photo tiles.',
    'Use distinct state and national park labels when both collections appear on the page.',
    `<div class="pilot-stack"><section class="pilot-stack">${title('State parks')}${tiles(parkTiles.slice(0,2))}</section><section class="pilot-stack">${title('National parks')}${tiles(parkTiles.slice(2))}</section></div>`, '.module-grid'),
  component('things_to_do_slider','Things to do slider','travel','Season-specific activity photos and links.',
    'Choose a season to show its activity cards. Pilot determines which items belong to each season.',
    `<section class="pilot-stack" x-data="pilotPanels('summer')">${title('Things to do by season')}
    <label>Season <span class="field-control -select"><select @change="show($event.target.value)"><option value="summer">Summer</option><option value="winter">Winter</option></select></span></label>
    <div x-show="active === 'summer'" data-panel="summer" data-announcement="Three summer activities.">${slider(destinations.map(tile),'Summer activities')}</div>
    <div x-show="active === 'winter'" data-panel="winter" data-announcement="One winter activity." x-cloak>${tiles([{...destinations[1],title:'Winter road trips',href:visit+'/seasons/winter'}])}</div><p class="-sr-only" role="status" x-text="announcement"></p></section>`, '.pilot-track'),
];

const quote = (text, attribution, modifier = '') =>
  `<figure class="quote ${modifier}"><blockquote><p>${text}</p></blockquote>${attribution ? `<figcaption>${attribution}</figcaption>` : ''}</figure>`;
const section = (heading, content, modifier = '') =>
  `<section class="pilot-stack pilot-band ${modifier}">${title(heading)}${content}</section>`;
const rodeoHighlights = cards([
  {...destinations[2],title:'Rodeo in Belt'},
  {...destinations[0],title:'Plan a rodeo road trip',href:trip}
]);
const eventSamples = [
  {title:'First Friday in Missoula',href:visit+'/events',city:'Missoula',start:'2026-12-04',category:'community'},
  {title:'Winter opening day in Whitefish',href:visit+'/events',city:'Whitefish',start:'2026-12-04',category:'community'},
  {title:'Downtown winter market',href:visit+'/events',city:'Bozeman',start:'2026-12-12',category:'community'},
  {title:'New Year’s First Friday',href:visit+'/events',city:'Missoula',start:'2027-01-01',category:'community'}
];
const eventCards = items => `<ul class="module-grid">${items.map(item => `<li>${eventCard(item)}</li>`).join('\n')}</ul>`;
const periodEvents = `<div class="pilot-stack" x-data="pilotPanels('this')">
  <div class="pilot-actions" role="group" aria-label="Event period">
    ${[['this','This weekend'],['next','Next weekend'],['later','Coming up']].map(([key,name]) => `<button type="button" class="button -pilot" :aria-pressed="active === '${key}'" @click="show('${key}')">${name}</button>`).join('\n')}
  </div>
  <div x-show="active === 'this'" data-panel="this" data-announcement="This weekend. Two events.">${eventCards(eventSamples.slice(0,2))}</div>
  <div x-show="active === 'next'" data-panel="next" data-announcement="Next weekend. One event." x-cloak>${eventCards(eventSamples.slice(2,3))}</div>
  <div x-show="active === 'later'" data-panel="later" data-announcement="Coming up. One event." x-cloak>${eventCards(eventSamples.slice(3))}</div>
  <p class="-sr-only" role="status" x-text="announcement"></p>
</div>`;
const tripCards = [
  {...destinations[0], title:'Three days in Central Montana', href:trip},
  {...destinations[1], title:'Four days west to east', href:visit+'/trip-ideas/4-days-west-to-east'}
];
const linksList = items => `<ul class="pilot-links pilot-stack">${items.map(([label,href])=>`<li><a href="${href}">${label}</a></li>`).join('\n')}</ul>`;
const featureList = (feature, items) => `<div class="pilot-pair"><div>${navigationCard(feature)}</div>${linksList(items.map(({title,href})=>[title,href]))}</div>`;
const campaignEntries = [
  component('ch_hero','Campaign video hero','campaigns','An overlay hero with a visitor-controlled film dialog.',
    'Bind hero title, description and poster from Pilot. The modal returns focus to Play on close. The sample clip shows hunting and includes a text description.',
    `<div class="pilot-stack">${hero({heading:'Montana rodeo',body:'Take a seat close to the dirt.',media:img({...photos[2],alt:''},'pilot-hero-media'),actions:button('Find Montana rodeos',rodeo)})}${film}</div>`, '.pilot-hero'),
  component('ch_intro','Campaign introduction','campaigns','A lead editorial section paired with supporting points and actions.',
    'Use intro points for concise supporting details. Keep the lead heading first in source order.',
    `<section class="pilot-pair pilot-band -instate-light-bg"><div class="pilot-stack">${title('The rodeo is in town')}<p>From the first chute to the last ride, take in a Montana tradition.</p></div>
    <div class="panel pilot-stack">${title('Make a weekend of it',3)}<p>Check the schedule and leave time for a stop downtown.</p>${button('See the rodeo calendar',rodeo,'-secondary')}</div></section>`, '.pilot-band'),
  component('ch_highlights','Campaign highlights','campaigns','A heading and supporting editorial cards with images and links.',
    'Keep card descriptions short and give each item its own destination.',
    section('Rodeo highlights',rodeoHighlights), '.module-grid'),
  component('ch_gallery','Campaign gallery','campaigns','A grid of campaign photos with an expandable set and onward link.',
    'Use the gallery for linked campaign photography. Additional photos are revealed on request.',
    section('Around the arena', `${mosaic()}<details><summary class="-with-marker">More rodeo photos</summary>${mosaic(photos.slice(3))}</details>${button('Plan a rodeo trip',rodeo,'-secondary')}`), '.pilot-masonry'),
  component('ch_quote','Campaign quote','campaigns','A centered quotation with a visible attribution and optional photo.',
    'Keep the attribution with its quote. Give supplementary photography appropriate alternative text.',
    `<div class="pilot-pair">${quote('There’s a place for you in the grandstand.','Montana rodeo campaign','-pine')}${picture(photos[3])}</div>`, '.quote.-pine'),
  component('ch_stats','Campaign stats','campaigns','A line of prominent values and supporting labels.',
    'Use short values and labels. Keep the underlying fact readable as a pair.',
    '<dl class="pilot-stats flex-row -align-center -white -big-sky-blue-900-bg -padding-15"><div><dt>Days on the road</dt><dd>3</dd></div><div><dt>Town stops</dt><dd>2</dd></div><div><dt>Rodeo arena</dt><dd>1</dd></div></dl>', '.pilot-stats'),
  component('instate_hero','In-state hero','campaigns','The Montana resident hero with sunshine and snow choices.',
    'Pilot normally persists the season across the site. This preview switches the headline context and poster locally.',
    `<section class="pilot-hero -relative -white -big-sky-blue-900-bg -center" x-data="pilotSeason">
    ${img({...photos[0],alt:''},'pilot-hero-media')}
    <template x-if="winter">${img({src:pilotAssets+'video-poster.jpg',alt:''},'pilot-hero-media')}</template>
    <div class="pilot-hero-copy"><p>For Montanans</p>${title('There’s more to see, Montana.',1)}
    <p role="status" x-text="winter ? 'It’s go somewhere season, even in the snow.' : 'It’s go somewhere season.'">It’s go somewhere season.</p>
    <div class="pilot-actions" role="group" aria-label="Choose a season">
    <button type="button" class="button -pilot" :aria-pressed="!winter" @click="winter = false">${icon('sun')} In the Sunshine</button>
    <button type="button" class="button -pilot" :aria-pressed="winter" @click="winter = true">${icon('snow')} In the Snow</button></div></div></section>`, '.pilot-hero'),
  component('instate_events','In-state events','campaigns','Local event cards grouped by when they take place.',
    'Use explicit period labels. The dates and periods shown here are sample data.',
    section('Find an event near you',periodEvents+button('See all Montana events',visit+'/events','-secondary'),'-instate-light-bg'), '.module-grid'),
  component('instate_interests','In-state interests','campaigns','A set of image-led activity cards and a link to more ideas.',
    'Use a recognizable image and a short activity title for each interest.',
    section('What sounds good?',tiles([
      {...destinations[2],title:'Rodeo'},
      {...destinations[0],title:'Road trips',href:trip},
      {...destinations[1],title:'Small towns',href:visit+'/cities-towns'}
    ])+button('See more things to do',visit+'/things-to-do','-secondary')), '.module-grid'),
  component('instate_stories','In-state stories','campaigns','A featured Montana story paired with a short reading list.',
    'Choose one lead story and include related editorial destinations beside it.',
    section('Montana stories',featureList({...destinations[1],title:'Small towns of Montana',href:visit+'/stories'},[
      {title:'Keeping Montana history alive',href:visit+'/stories/keeping-montana-history-alive'},
      {title:'Biking in state parks',href:visit+'/stories/biking-in-state-parks'}
    ])), '.pilot-pair'),
  component('instate_trips','In-state trips','campaigns','A featured itinerary paired with links to other trips.',
    'Use one featured trip with a destination photo and direct links for the supporting itineraries.',
    section('Go somewhere this weekend',featureList(tripCards[0],tripCards.slice(1))+button('See all trip ideas',visit+'/trip-ideas','-secondary')), '.pilot-pair'),
  component('instate_quote','In-state quote','campaigns','A full-width quote over a seasonal photo.',
    'Keep text readable over both seasonal photos and keep the attribution with the quote.',
    `<div class="pilot-hero -relative -white -big-sky-blue-900-bg -center">${img({...photos[0],alt:''},'pilot-hero-media')}<div class="pilot-hero-copy">${quote('The radio still crackles just past town.','Visit Montana','-pine')}</div></div>`, '.pilot-hero'),
  component('instate_cta','In-state road trip CTA','campaigns','A photo-backed action to plan a road trip.',
    'Use one priority action. The banner can swap its photo with the active season.',
    hero({heading:'Take the long way',level:2,body:'Find a place to get out and stretch your legs.',actions:button('Plan a Montana road trip',visit+'/trip-ideas')}), '.pilot-hero'),
  component('instate_brand_cta','In-state brand CTA','campaigns','An editorial link to the Montana brand beside a state graphic.',
    'Keep the graphic decorative and give the brand link a clear destination.',
    `<section class="pilot-band -instate-light-bg pilot-pair"><div class="pilot-stack">${title('The Montana brand')}<p>A brand built around the people, the place and the stories.</p>${button('See the Montana brand',visit+'/montana-brand')}</div>${img({src:pilotAssets+'logo.svg',alt:''})}</section>`, '.pilot-band'),
  component('welcome_sign','Welcome sign voting','campaigns','A campaign hero followed by a choice among sign designs.',
    'The preview keeps a selection in the page. The production vote is recorded by Livewire.',
    `<div class="pilot-stack">${hero({heading:'Help choose the next sign that says “You’re home.”'})}
    <form x-data="pilotVote" @submit.prevent="previewVote()"><fieldset class="panel pilot-stack"><legend>Choose a sample sign</legend>
    <div class="pilot-pair">${['-big-sky-blue-900-bg','-timberline-green-bg','-gray-900-bg'].map((theme,index)=>`<label class="pilot-vote"><span class="${theme} -white">${icon('montana')} Welcome to Montana</span>
    <span><input type="radio" name="sign" x-model="choice" value="Design ${index+1}"> Design ${index+1}</span></label>`).join('\n')}</div>
    <div class="pilot-actions"><button type="submit" class="button -primary -white" :disabled="!choice">Preview vote</button><p role="status" x-text="vote ? vote + ' selected for this preview.' : ''"></p></div>
    </fieldset></form></div>`, '.pilot-vote'),
];

const boothMap = img({src:pilotAssets+'shotshow_map.png',alt:'SHOT Show exhibitor map with the Montana booth marked'});
const boothInfo = `<section class="pilot-stack" :id="$id('booth-location')" tabindex="-1">${title('At the Montana booth')}
  <p><strong>Booth #41513</strong></p>${boothMap}</section>`;
const shotHero = hero({heading:'Find Montana at SHOT Show',body:'Visit the Montana team at booth #41513.',
  modifier:'-center',media:img({src:pilotAssets+'video-poster.jpg',alt:''},'pilot-hero-media'),
  actions:button('Find the booth','','-primary -white', `x-cloak :href="'#' + $id('booth-location')"`)+button('Get the booklet',booklet,'-secondary')});
const shotFooter = `<footer class="pilot-band pilot-stack -center -big-sky-blue-900-bg -white">
  <strong>State of Montana</strong><p>Montana Department of Commerce</p>
  <div class="pilot-actions"><a class="pilot-social-link -white" href="https://www.facebook.com/visitmontana" aria-label="Visit Montana on Facebook">${icon('facebook')}</a>
  <a class="pilot-social-link -white" href="https://www.instagram.com/visitmontana/" aria-label="Visit Montana on Instagram">${icon('instagram')}</a></div>
</footer>`;
const shotQuickNav = `<nav class="panel pilot-stack pilot-sticky" aria-label="SHOT Show quick links"><strong>Booth #41513</strong>
  ${button('Open the booth map','','-secondary', `x-cloak :href="'#' + $id('booth-location')"`)}${button('Download the booklet',booklet,'-secondary')}
  <a href="${visit}/contact-us">Contact Visit Montana</a></nav>`;
const outfitterSamples = [
  {title:'Montana fishing guides', category:'Fishing', address:'Montana', href:visit+'/things-to-do/fishing'},
  {title:'Montana hunting outfitters', category:'Hunting', address:'Montana', href:visit+'/things-to-do/hunting'},
  {title:'Montana river guides', category:'Fishing', address:'Montana', href:visit+'/things-to-do/water-recreation'}
];
const outfitters = `<section class="pilot-stack" x-data="pilotOutfitters">
  ${title('Outfitters and guides')}
  <div class="pilot-pair">
    <label>Activity <span class="field-control -select"><select x-model="category" @change="$nextTick(() => update())"><option value="">All activities</option><option>Fishing</option><option>Hunting</option></select></span></label>
    <label>Search guides <span class="field-control -search"><input type="search" x-model="query" @input.debounce.250ms="update()"></span></label>
  </div>
  <ul class="module-grid" x-ref="results">${outfitterSamples.map(item => `<li data-category="${item.category}" data-title="${item.title.toLowerCase()}" x-show="matches($el)">${directoryCard({...item,categories:[item.category]})}</li>`).join('\n')}</ul>
  <p role="status" x-text="announcement"></p>
</section>`;
const shotEntries = [
  component('shot_show','SHOT Show page','shot','A page composition of the campaign hero, quick links, booth details and footer.',
    'Pilot passes the campaign configuration through to each section. The preview uses the 2026 booth fixture.',
    `<div class="pilot-stack" x-data x-id="['booth-location']">${shotHero}<div class="pilot-pair">${shotQuickNav}${boothInfo}</div>${shotFooter}</div>`, '.pilot-stack'),
  component('shot-hero','SHOT Show hero','shot','A campaign title, booth number and booklet action over a media poster.',
    'Pair the booth anchor with the booth section. This preview uses the campaign poster as its background.',
    `<div class="pilot-stack" x-data x-id="['booth-location']">${shotHero}${boothInfo}</div>`, '.pilot-hero'),
  component('shot-sticky-nav','SHOT Show sticky navigation','shot','A compact booth and booklet navigation panel.',
    'Place beside the campaign content on wide screens. The panel returns to normal flow on narrow layouts.',
    `<div class="pilot-pair" x-data x-id="['booth-location']">${shotQuickNav}${boothInfo}</div>`, '.pilot-sticky'),
  component('shot-booth-location','SHOT Show booth location','shot','The booth number, exhibitor map and a short visitor note.',
    'Keep the booth number in surrounding text so it is available independently of the map.',
    `<div class="pilot-stack" x-data x-id="['booth-location']">${boothInfo}<aside class="panel"><h3>Montana business resources</h3><p>Stop by to talk with the Montana team.</p></aside></div>`, '.pilot-stack'),
  component('shot-download-booklet','SHOT Show booklet','shot','A dedicated call to action for the campaign PDF.',
    'Label the document type in the link and update the URL when the booklet changes.',
    section('Download the booklet',`<p>Montana’s guide for SHOT Show attendees.</p>${button('Open the SHOT Show booklet (PDF)',booklet)}`,'-instate-light-bg'), '.pilot-band'),
  component('shot-governor-welcome','SHOT Show governor welcome','shot','A portrait and short welcome letter in a two-column layout.',
    'Keep the complete welcome message in HTML and pair it with its portrait.',
    `<section class="pilot-pair pilot-band -instate-light-bg">${img({src:pilotAssets+'shotshow_gov.jpg',alt:'Montana governor’s portrait'},'pilot-cover')}
    <div class="pilot-stack">${title('Welcome from Montana')}<p>Welcome to the show. Stop by the Montana booth to meet the team and learn about the businesses that call our state home.</p><p>Office of the Governor</p></div></section>`, '.pilot-band'),
  component('shot-news-grid','SHOT Show news grid','shot','An editorial card grid for campaign news and stories.',
    'Choose an image, a headline and a short summary for each story.',
    section('Montana stories from the show',cards([
      {...destinations[0],title:'Montana manufacturing',href:'https://commerce.mt.gov/'},
      {...destinations[1],title:'Stories from Montana',href:visit+'/stories'}
    ])), '.module-grid'),
  component('shot-trip-ideas','SHOT Show trip ideas','shot','A set of image-led itineraries within the campaign page.',
    'Link each photo and title to a full trip itinerary.',
    section('Extend your Montana trip',tiles(tripCards)), '.module-grid'),
  component('shot-outfitters-guides','SHOT Show outfitters and guides','shot','An activity selector and search field above outfitter listings.',
    'The preview filters the example links locally. Pilot queries the live listings directory.',
    outfitters, '.module-grid'),
  component('shot-footer','SHOT Show footer','shot','The campaign agency credit and social links.',
    'Use the campaign footer at the end of the SHOT Show page.',
    shotFooter, '.pilot-band'),
];

const address = `<form class="stack -align-stretch" x-data="pilotAddress"
  x-id="['address-city', 'address-state', 'address-province', 'address-postal', 'city-error', 'region-error', 'postal-error']"
  @submit.prevent="validateAddress()" @input="updateAddress($event.target)">
  <fieldset class="group -address">
    <legend>Mailing address</legend>
    <div class="pilot-pair">
      <div class="field">
        <label class="label" :for="$id('address-city')">City</label>
        <input class="input" :id="$id('address-city')" name="city" autocomplete="address-level2"
          required data-required-message="Enter a city."
          :aria-invalid="!!errors.city" :aria-describedby="errors.city ? $id('city-error') : null">
        <small class="error" :id="$id('city-error')" x-show="errors.city" x-cloak x-text="errors.city"></small>
      </div>
      <label class="field">
        <span class="label">Country</span>
        <span class="field-control -select"><select class="input" name="country" autocomplete="country" x-model="country">
          <option value="US">United States</option><option value="CA">Canada</option><option value="GB">United Kingdom</option>
        </select></span>
      </label>
      <div class="field" x-show="country === 'US'">
        <label class="label" :for="$id('address-state')">State</label>
        <span class="field-control -select"><select class="input" :id="$id('address-state')" name="state"
          autocomplete="address-level1" :disabled="country !== 'US'" required data-required-message="Choose a state."
          :aria-invalid="!!errors.state" :aria-describedby="errors.state ? $id('region-error', 'us') : null">
          <option value="">Select a state</option><option>Idaho</option><option>Montana</option><option>Wyoming</option>
        </select></span>
        <small class="error" :id="$id('region-error', 'us')" x-show="errors.state" x-cloak x-text="errors.state"></small>
      </div>
      <div class="field" x-show="country === 'CA'" x-cloak>
        <label class="label" :for="$id('address-province')">Province</label>
        <span class="field-control -select"><select class="input" :id="$id('address-province')" name="state"
          autocomplete="address-level1" disabled :disabled="country !== 'CA'" required data-required-message="Choose a province."
          :aria-invalid="!!errors.state" :aria-describedby="errors.state ? $id('region-error', 'ca') : null">
          <option value="">Select a province</option><option>Alberta</option><option>British Columbia</option><option>Saskatchewan</option>
        </select></span>
        <small class="error" :id="$id('region-error', 'ca')" x-show="errors.state" x-cloak x-text="errors.state"></small>
      </div>
      <div class="field">
        <label class="label" :for="$id('address-postal')" x-text="country === 'US' ? 'ZIP code' : 'Postal code'">ZIP code</label>
        <input class="input" :id="$id('address-postal')" name="zip" autocomplete="postal-code"
          :inputmode="country === 'US' ? 'numeric' : 'text'" :pattern="country === 'US' ? '[0-9]{5}(-[0-9]{4})?' : null"
          required :data-required-message="country === 'US' ? 'Enter a ZIP code.' : 'Enter a postal code.'"
          data-pattern-message="Enter a five-digit ZIP code or ZIP+4."
          :aria-invalid="!!errors.zip" :aria-describedby="errors.zip ? $id('postal-error') : null">
        <small class="error" :id="$id('postal-error')" x-show="errors.zip" x-cloak x-text="errors.zip"></small>
      </div>
    </div>
  </fieldset>
  <div class="control-row">
    <button type="submit" class="button -primary -white" x-cloak>Check address fields</button>
    <p role="status" x-text="announcement"></p>
  </div>
</form>`;
const story = `<article class="pilot-stack"><header class="pilot-stack">${title('Small towns of Montana: Ovando',1)}
  <p>Turn off the highway in the Blackfoot Valley.</p><p>By Visit Montana</p></header>
  ${picture(photos[1])}${richText}</article>`;

const menuPanel = (heading, featured, asideLabel, aside) => `<nav class="mega" aria-label="${heading}">
  ${title(heading)}<div class="pilot-pair"><div class="pilot-stack"><p class="pilot-kicker">Featured</p>${tiles(featured)}</div>
  <section class="mega-aside pilot-stack"><h3>${asideLabel}</h3>${aside}</section></div></nav>`;
const mobileMenu = (heading, items) => `<nav class="panel pilot-stack" aria-label="${heading} mobile navigation"><details open>
  <summary class="-with-marker">${heading}</summary>${linksList(items)}</details></nav>`;
const eventsLinks = eventSamples.slice(0,2).map(item=>[item.title,item.href]);
const storiesLinks = [['Montana stories',visit+'/stories'],['Keeping Montana history alive',visit+'/stories/keeping-montana-history-alive']];
const planLinks = [['Getting to Montana',visit+'/plan-your-trip/getting-to-montana'],['Order guidebooks',visit+'/order-guidebooks'],['View flight connections','https://www.flightconnections.com/']];
const stayLinks = [['Ranches',visit+'/where-to-stay/ranches'],['Cabins',visit+'/where-to-stay/cabins'],['Campgrounds',visit+'/where-to-stay/campgrounds']];
const navigationEntries = [
  component(['menus/nav-mega','menus/partials/nav-mega-header','menus/partials/nav-mega-featured-section','menus/partials/nav-mega-featured-card'],
    'Mega menu composition','nav','A desktop menu header and linked feature cards next to context-specific navigation.',
    'Build the menu from its title and feature slots. The relevant links belong alongside the feature cards.',
    menuPanel('Montana travel',destinations.slice(0,2),'Travel links',linksList(planLinks)),'.mega'),
  component(['menus/nav-mega-mobile','menus/partials/nav-mega-mobile-featured','menus/partials/nav-mega-mobile-links','menus/partials/nav-mega-mobile-link'],
    'Mobile mega menu','nav','A compact disclosure with labeled mobile navigation rows.',
    'Use text names for destinations and keep the panel reachable with touch and keyboard.',
    mobileMenu('Plan your trip',planLinks),'.panel'),
  component('menus/mobile-mega-simple','Simple mobile dropdown','nav','A compact menu with a heading and a flat list of links.',
    'Use when the category has one short list of destinations.',
    mobileMenu('Where to stay',stayLinks),'.panel'),
  component(['menus/things-to-do-dropdown','menus/partials/nav-mega-events-aside','menus/partials/nav-mega-mobile-events'],
    'Things to do dropdown','nav','Featured activities alongside upcoming events.',
    'Keep featured activity links separate from calendar links within the dropdown.',
    menuPanel('Things to do',destinations.slice(2),'Montana events',linksList(eventsLinks)),'.mega'),
  component(['menus/where-to-stay-dropdown','menus/partials/nav-mega-link-columns'],
    'Where to stay dropdown','nav','Featured lodging categories alongside columns of lodging links.',
    'Group the lodging links so visitors can scan the available types.',
    menuPanel('Where to stay',stayLinks.slice(0,2).map(([title,href],index)=>({...destinations[index],title,href})),'Lodging',`<div class="pilot-pair">${linksList(stayLinks.slice(0,2))}${linksList(stayLinks.slice(2))}</div>`),'.mega'),
  component(['menus/plan-your-trip-dropdown','menus/partials/nav-mega-vertical-links','menus/partials/nav-mega-flights-map'],
    'Plan your trip dropdown','nav','Travel resources and itinerary cards with a flight map entry.',
    'Keep the flight map optional. The example links to the flight map provider without loading its widget.',
    menuPanel('Plan your trip',tripCards,'Trip planning',linksList(planLinks)),'.mega'),
  component(['menus/montana-stories-dropdown','menus/partials/nav-mega-aside-serif-list','menus/partials/nav-mega-mobile-stories-more'],
    'Montana stories dropdown','nav','Story tiles with a supporting reading list.',
    'Choose distinct story titles and supply a path to the complete story index.',
    menuPanel('Montana stories',[{...destinations[1],title:'Small towns of Montana',href:visit+'/stories'}],'More stories',`<div class="-serif">${linksList(storiesLinks)}</div>`),'.mega'),
  component('menus/places-to-go-dropdown','Places to go dropdown','nav','A city search and destination menu paired with the Montana region map.',
    'Keep named destination links available alongside the map. The search submits to Visit Montana.',
    `<div class="mega pilot-pair"><div class="pilot-stack">${title('Places to go')}
    <form role="search" class="pilot-stack" action="${visit}/search"><label>City or town <span class="field-control"><input type="search" name="keyword" required></span></label>
    <button type="submit" class="button -primary -white">Find a place</button></form>${linksList([['Cities and towns',visit+'/cities-towns'],['Tourism regions',visit+'/places-to-go'],['State and national parks',visit+'/things-to-do/state-and-national-parks']])}</div>${regionMap()}</div>`,'.mega'),
  component('menus/indian-country-dropdown','Indian Country dropdown','nav','A group of links to tribal nations and visitor resources.',
    'Use direct destination labels and keep the Indian Country guidebook easy to find.',
    `<nav class="mega pilot-stack" aria-label="Indian Country">${title('Indian Country')}
    <div class="pilot-pair">${linksList([['Tribes',visit+'/indian-country/tribes'],['Guides and tours',visit+'/indian-country/indian-country-guides-and-tours']])}
    ${linksList([['Powwows and more',visit+'/indian-country/indian-country-events'],['Indian Country guidebook',visit+'/indian-country/indian-country-guidebook']])}</div></nav>`,'.mega'),
  component('menus/events-dropdown','Events dropdown','nav','A short menu of events and seasonal calendar links.',
    'Use location and timing in event labels when names alone are ambiguous.',
    `<nav class="mega pilot-stack" aria-label="Events">${title('Montana events')}${linksList(eventsLinks)}${button('See the event calendar',visit+'/events','-secondary')}</nav>`,'.mega'),
  component('menus/mega_dropdown','General mega dropdown','nav','A general category panel with tiles, grouped links and a footer action.',
    'Use this composition when a category needs both a feature and additional text links.',
    menuPanel('Explore Montana',destinations.slice(0,2),'More places',linksList([['Regions',visit+'/places-to-go'],['Cities and towns',visit+'/cities-towns']])+button('See the Montana map',visit+'/places-to-go','-secondary')),'.mega'),
  component(['common/header-nav-item','common/menu_item','common/search-icon'],'Header navigation item','nav','A top-level item with a simple disclosure and a search link.',
    'Use a disclosure for a submenu and a link for a destination. Give the search glyph an accessible name.',
    `<nav class="panel pilot-stack" aria-label="Header navigation">
    <details><summary class="-with-marker">Plan your trip</summary>${linksList(planLinks)}</details>
    <a href="${visit}/search">${icon('search')} Search Visit Montana</a></nav>`,'.panel'),
  component('common/footer-copy','Compact footer','nav','A footer composition with the agency identity, travel help and related resources.',
    'Use a footer landmark and give its resource and contact links descriptive labels.',
    `<footer class="pilot-band pilot-pair -instate-light-bg"><div class="pilot-stack">${img({src:pilotAssets+'logo.svg',alt:'Visit Montana'})}<a href="tel:8008474868">(800) 847-4868</a></div>
    ${linksList([['Contact us',visit+'/contact-us'],['Montana guidebooks',visit+'/order-guidebooks'],['Travel alerts',visit+'/travel-alerts']])}</footer>`,'.pilot-band'),
];

export function buildPilotLibrary({renderHeader, renderFooter, renderNewsletter, renderDirectory, renderEvents, directoryFixtures}) {
  const page = `<div class="pilot-stack">${hero({heading:'Central Montana',actions:button('Read the itinerary',trip)})}
    ${richText}${cards(destinations.slice(0,2))}</div>`;
  const integration = [
    component('address-fields','Address fields','content','Country-aware mailing fields for city, region and postal code.',
      'Use the Backroads field, label and input classes for the group. Switch countries to see the region control and postal label change. The preview checks required fields locally and includes sample states and provinces.',address,'.group.-address'),
    component('form','Form block','content','A Pilot-selected form with labels, validation and a response.',
      'Pilot chooses a form partial. This preview validates a newsletter form locally.',renderNewsletter(),'.newsletter'),
    component(['page','content-context'],'Pilot page','content','An editorial page composed from native blocks and related-page navigation.',
      'The content context passes page metadata and siblings to the Blade children. Render the page’s blocks in authored order.',page,'.pilot-stack'),
    component('story','Pilot story','content','A story fallback header with a title, summary, byline and lead image.',
      'The fallback supplies the title when the page does not contain a hero block.',story,'.pilot-stack'),
    component('listings','Listings block','travel','Searchable directories rendered from Pilot’s listings configuration.',
      'Pilot runs the production query through Livewire. This example filters local directory records.',renderDirectory(),'.catalog'),
    component('listings_position_override','Listings position override','travel','A directory inserted at the author-selected spot inside an editorial page.',
      'Use an override to place the listing block within the content flow when listings are enabled for the page.',
      `<div class="pilot-stack">${title('Things to do in Hot Springs')}${copy}${renderDirectory({items:directoryFixtures.slice(0,2),showFilters:false})}${button('See more places to go',visit+'/places-to-go','-secondary')}</div>`,'.catalog'),
    component('events_category','Events category','travel','Featured events followed by a filtered calendar results list.',
      'Pin editorially featured events first and keep the normal category tools available in the results.',
      `<div class="pilot-stack">${title('Featured events')}${eventCards(eventSamples.slice(0,2).map(event=>({...event,featured:true})))}${renderEvents()}</div>`,'.catalog'),
    {...component(['common/layout','config'],'Pilot layout','nav','A complete layout with the configured header, page content and footer.',
      'Use the configuration navigation once and pass the page context to the content area.',
      `<div class="pilot-stack"><a class="pilot-skip button -primary -white" href="#pilot-main">Skip to content</a>${renderHeader()}<main id="pilot-main" tabindex="-1">${page}</main>${renderFooter()}</div>`,'.pilot-skip'), page: true},
    {...component('pressroom-header','Pressroom header','nav','A dedicated navigation header for media contacts and press resources.',
      'Use the press menu slot for newsroom links.',
      `<header class="pilot-band pilot-stack -instate-light-bg">${title('Montana press room',1)}
      <nav aria-label="Press room">${linksList([['Press releases',visit+'/press-room'],['Digital assets','https://content.commercemt.gov/login.php?url=%2F&nocookies=true'],['Media contacts',visit+'/contact-us']])}</nav></header>`,'.pilot-band'),
      sources:['resources/views/pressroom/pressroom-header.blade.php','app/View/Components/PressroomHeader.php']},
  ];
  return [...content,...integration,...collectionEntries,...mediaEntries,...travelEntries,...campaignEntries,...shotEntries,...navigationEntries];
}
