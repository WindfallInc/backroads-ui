import { icon } from './icon-reference.mjs';

// CMS-facing renderers return semantic HTML used verbatim by the documentation previews.
// Pass text and URLs as data. Render trusted rich text separately after server-side sanitizing.
const VISIT = 'https://visitmt.com';
const photos = {
  rodeo: 'assets/travel/belt-arena-portrait.jpg',
  belt: 'assets/travel/belt-arena.png',
  trip: 'assets/travel/highway.jpg',
  fishing: 'https://a-us.storyblok.com/f/1022578/5472x3648/150ac468a0/fishing_backup_image.jpg/m/720x430/filters:quality(75)',
  symes: 'https://s3-us-west-2.amazonaws.com/montana-surveytoolimages/general/full-size/635857843511765469.jpg',
};
const links = {
  rodeo: VISIT + '/rodeo', story: VISIT + '/stories/belt-rodeo', town: VISIT + '/cities-towns/fort-benton',
  park: 'https://fwp.mt.gov/stateparks/sluice-boxes', trip: VISIT + '/trip-ideas/3-days-in-central-montana',
  events: VISIT + '/events', symes: VISIT + '/listing/symes-hot-springs-hotel-mineral-baths-481',
  hotel: 'https://www.grandunionhotel.com/', map: 'https://www.511mt.net/', guide: VISIT + '/order-guidebooks',
  fishing: VISIT + '/things-to-do/fishing', tower: 'https://fwp.mt.gov/stateparks/tower-rock',
  film: 'https://www.youtube.com/watch?v=ILoyU33C9wY'
};
function escape(value = '') {
  return String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'})[c]);
}
function safeUrl(value) {
  const text = String(value ?? '').trim();
  if (!text) return null;
  try {
    const parsed = new URL(text, 'https://backroads.example/');
    return ['https:', 'http:', 'mailto:', 'tel:'].includes(parsed.protocol) ? text : null;
  } catch { return null; }
}
function image(src, alt = '', classes = 'card-image') {
  const url = safeUrl(src);
  return url ? `<img class="${escape(classes)}" loading="lazy" decoding="async" src="${escape(url)}" alt="${escape(alt)}">` : '';
}
function link(label, href, classes = '') {
  const url = safeUrl(href);
  return url ? `<a${classes ? ` class="${escape(classes)}"` : ''} href="${escape(url)}">${escape(label)}</a>` : escape(label);
}
function eye(text) { return text ? `<span class="card-eye">${escape(text)}</span>` : ''; }
function details(text, classes) { return text ? `<span class="${classes}">${escape(text)}</span>` : ''; }
function anchor(className, href, body, attrs = '') {
  return safeUrl(href) ? `<a class="${className}"${attrs} href="${escape(safeUrl(href))}">\n${body}\n</a>`
    : `<article class="${className}"${attrs}>\n${body}\n</article>`;
}

export function travelCard({kind = 'story', title, href, image: src, mapLocation = '', alt = '', eyebrow = '', meta = '', action = 'Read more', layout = 'grid', body = ''}) {
  const mode = ['row','list','text','grid'].includes(layout) ? layout : 'grid';
  const locator = locatorGeometry[mapLocation];
  const photo = mode === 'text' ? '' : locator && !src ? locatorMap(locator, 'card-image') : image(src, alt);
  const cta = safeUrl(href) ? details(action, 'card-action') : '';
  const heading = `<strong class="card-title">${escape(title)}</strong>`;
  if (kind === 'full-image') {
    return anchor('card -full-image', href, [photo, heading, details(body,'card-summary'), cta].filter(Boolean).join('\n'));
  }
  if (kind === 'image-link') {
    return anchor('card -image-link', href, [photo, details(title,'card-action')].join('\n'));
  }
  if (kind === 'navigation') return anchor('card -navigation', href, photo + '\n' + heading);
  if (kind === 'vertical') {
    const items = layout === 'bottom' ? [photo,heading] : [heading,photo];
    return anchor('card -vertical', href, [...items,details(body,'card-summary'),safeUrl(href) && details(action, 'button -primary')].filter(Boolean).join('\n'));
  }
  const layoutClass = mode === 'text' ? ' -text' : ['row', 'list'].includes(mode) ? ' -row' : '';
  return anchor('card -travel' + layoutClass, href, `${photo}
  <span class="card-body">
    ${[eye(eyebrow), heading, mode === 'text' && details(body,'card-summary'), details(meta,'card-meta'), !['row','list'].includes(mode) && cta].filter(Boolean).join('\n    ')}
  </span>`);
}

export const eventCategories = Object.freeze({
  default: 'Event', featured: 'Featured', music: 'Music', 'arts-culture': 'Arts & Culture',
  outdoors: 'Outdoors', 'food-drink': 'Food & Drink', festivals: 'Festivals', family: 'Family',
  rodeos: 'Rodeos', sports: 'Sports', learning: 'Learning', heritage: 'Heritage',
  markets: 'Markets', community: 'Community', business: 'Business'
});

function parseEventDate(value) {
  const match = /^(\d{4}-\d{2}-\d{2})(?:T|$)/.exec(value || '');
  if (!match) return null;
  const date = new Date(match[1] + 'T12:00:00Z');
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0,10) !== match[1]) return null;
  return {
    iso: match[1], day: date.getUTCDate(), year: date.getUTCFullYear(),
    month: date.toLocaleDateString('en-US', {month:'short',timeZone:'UTC'}),
    label: date.toLocaleDateString('en-US', {dateStyle:'long',timeZone:'UTC'})
  };
}
function oneDate(value) {
  const date = parseEventDate(value);
  if (!date) return escape(value);
  return `<time class="event-date" datetime="${date.iso}"><span class="-sr-only">${date.label}</span><span aria-hidden="true" class="event-date-day">${date.day}</span><span aria-hidden="true" class="event-date-parts"><span>${date.month}</span><span>${date.year}</span></span></time>`;
}
function dateBadge(start, end) {
  const first = parseEventDate(start);
  if (!first) return escape(start);
  const last = parseEventDate(end);
  const day = date => `<time datetime="${date.iso}" aria-label="${date.label}">${date.day}</time>`;
  if (last && first.iso.slice(0,7) !== last.iso.slice(0,7)) {
    return `<span class="event-dates">${dateBadge(start)} – ${dateBadge(end)}</span>`;
  }
  const range = last && first.iso !== last.iso ? day(first) + '–' + day(last) : day(first);
  return `<span class="event-date -badge"><span>${first.month}</span><span class="event-date-range">${range}</span></span>`;
}
export function eventDate(start, end, layout = 'calendar') {
  if (layout === 'badge') return dateBadge(start, end);
  const dates = [oneDate(start)];
  if (end && end !== start) dates.push('<span aria-hidden="true">/</span><span class="-sr-only"> through </span>',oneDate(end));
  return `<span class="event-dates${layout === 'compact' ? ' -compact' : ''}">${dates.join('')}</span>`;
}
export function eventCard({title, href, category = 'community', categoryLabel = '', city, start, end, featured = false, layout = 'calendar'}) {
  const key = Object.hasOwn(eventCategories,category) ? category : 'default';
  const label = categoryLabel || eventCategories[key];
  const badge = featured && key !== 'featured' ? '<span class="card-featured">Featured</span>' : '';
  const inner = `  <span><span class="card-eye">${badge}<span>${escape(label)}</span></span>
    <strong class="card-title">${escape(title)}</strong></span>
  <span class="card-bottom">${eventDate(start,end)}
    <span class="card-meta"><span>${escape(city)}</span>${href ? '<span class="card-action">More info</span>' : ''}</span>
  </span>`;
  const tone = featured ? 'featured' : key;
  if (layout === 'compact') {
    return anchor('card -event -compact', href, eventDate(start, '', 'badge') +
      `<span><strong class="card-title">${escape(title)}</strong><span class="card-meta">${escape(city)}</span></span>`);
  }
  return anchor('card -event' + (tone === 'default' ? '' : ' -' + tone), href, inner);
}
export const renderEventCard = eventCard;

export function directoryCard({title, href, image: src, address, categories = '', website, alt = ''}) {
  return `<article class="card -directory">
  ${image(src,alt,'inset-media')}
  <div class="card-body">
    ${details(categories,'card-meta')}
    <h3 class="card-title">${escape(title)}</h3>
    ${address ? `<address>${escape(address)}</address>` : ''}
    <div class="card-links">
      ${safeUrl(website) ? `<a href="${escape(safeUrl(website))}">Website<span class="-sr-only"> for ${escape(title)}</span></a>` : ''}
    </div>
  </div>
  ${safeUrl(href) ? `<a class="button -primary" href="${escape(safeUrl(href))}">View listing<span class="-sr-only"> for ${escape(title)}</span></a>` : ''}
</article>`;
}

export function itineraryDay({title, day, description, stops = [], open = true}) {
  const list = stops.map(stop => `<li>${link(stop.title,stop.href)}</li>`).join('\n      ');
  return `<details class="panel -day"${open ? ' open' : ''}>
  <summary class="-with-marker">${day ? `<span class="card-eye">${escape(/^day/i.test(String(day)) ? day : 'Day ' + day)}</span> ` : ''}${escape(title)}</summary>
  ${description ? `<p>${escape(description)}</p>` : ''}
  ${list ? `<ol>\n      ${list}\n  </ol>` : ''}
</details>`;
}

export function practicalInfo({title, rows = [], property = false}) {
  return `<section class="panel -practical${property ? ' -instate-light-bg' : ''}"><h3>${escape(title)}</h3>
  <dl>${rows.filter(row => row[1] !== null && row[1] !== undefined && row[1] !== '').map(([label,value])=>`<div><dt>${escape(label)}</dt><dd>${escape(value)}</dd></div>`).join('\n    ')}</dl>
</section>`;
}

export function gallery({photos: entries, title = 'Photo gallery'}) {
  const items = entries.filter(item => safeUrl(item.src));
  if (!items.length) return '';
  const first = items[0];
  const thumbs = items.map((item,index) => `<a data-photo href="${escape(safeUrl(item.src))}" data-alt="${escape(item.alt)}" data-caption="${escape(item.caption)}" aria-label="Show photo ${index+1}${item.caption ? ', ' + escape(item.caption) : ''}" :aria-current="current === ${index} ? 'true' : null" @click.prevent="select(${index})">${image(item.src,'','gallery-thumbnail')}</a>`).join('\n    ');
  const nav = items.length > 1 ? `<button class="button -secondary" type="button" @click="select(current - 1)">Previous photo</button>
      <button class="button -secondary" type="button" @click="select(current + 1)">Next photo</button>` : '';
  return `<section class="gallery" aria-label="${escape(title)}" x-data="gallery">
  <figure>
    <img class="inset-media" src="${escape(first.src)}" alt="${escape(first.alt)}" :src="active.src || ${escape(JSON.stringify(first.src))}" :alt="active.alt">
    <figcaption><span x-text="active.caption">${escape(first.caption)}</span> <span role="status" :aria-live="viewerOpen ? 'off' : 'polite'" x-text="position">Photo 1 of ${items.length}</span></figcaption>
  </figure>
  <div class="gallery-thumbs" role="group" aria-label="Select a photo">
    ${thumbs}
  </div>
  <div class="gallery-tools" x-cloak><button class="button -secondary" type="button" @click="show($event.currentTarget)">Enlarge photo</button></div>
  <dialog x-ref="viewer" aria-label="${escape(title)}, enlarged view" @close="restore()">
    <header class="gallery-tools"><strong>${escape(title)}</strong>
    <button class="icon-button -close" type="button" aria-label="Close viewer" x-ref="close" @click="$refs.viewer.close()">${icon('close')}</button></header>
    <img class="inset-media" src="${escape(first.src)}" alt="${escape(first.alt)}" :src="active.src" :alt="active.alt">
    <p><span x-text="active.caption"></span> <span role="status" x-text="position"></span></p>
    <div class="gallery-tools">${nav}</div>
    <div class="gallery-thumbs">${items.map((item,index) => `<button type="button" aria-label="Show ${escape(item.caption || 'photo ' + (index+1))}" :aria-pressed="current === ${index}" @click="select(${index})">${image(item.src,'','gallery-thumbnail')}</button>`).join('\n    ')}</div>
  </dialog>
</section>`;
}

// Simplified Montana highway geometry for the three approved location previews.
const locatorGeometry = {"Fort Benton":{"roads":["M52.6,184.0 38.3,180.4 M38.3,180.4 37.2,179.3 M37.2,179.3 35.5,176.6 M35.5,176.6 29.7,167.1 25.2,153.6 22.0,148.5 M22.0,148.5 11.5,132.5 M11.5,132.5 8.9,128.5 M8.9,128.5 6.8,123.8 6.9,92.2 -1.8,81.2 M-1.8,81.2 -2.0,80.5 M51.7,184.0 39.8,181.3 37.1,179.4 M37.1,179.4 36.8,178.8 M36.8,178.8 36.6,178.5 M36.6,178.5 34.9,175.8 M34.9,175.8 29.6,167.3 25.0,153.6 20.6,146.5 M20.6,146.5 11.4,132.5 M11.4,132.5 10.9,131.7 M10.9,131.7 7.3,126.3 M7.3,126.3 6.8,92.1 -2.0,80.6","M98.4,184.0 98.6,183.5 M98.7,183.5 101.1,179.1 M101.1,179.1 102.1,177.4 M102.1,177.4 103.2,175.4 M103.2,175.4 108.7,165.6 M108.7,165.6 127.4,132.5 M127.5,132.4 131.2,126.3 140.6,120.4 M140.6,120.4 141.4,120.0 M141.4,120.0 170.9,102.8 M170.9,102.8 188.4,95.6 M188.4,95.6 191.8,95.2 M191.8,95.2 230.5,91.3 M230.5,91.3 232.0,89.6 M232.0,89.6 234.0,85.0 M234.0,85.0 234.3,84.4 M234.3,84.4 234.7,83.8 M234.7,83.8 244.9,77.8 M244.9,77.8 245.9,77.3 M245.9,77.3 247.8,76.6 M247.8,76.6 251.7,75.0 256.3,68.9 M256.3,68.9 257.1,68.5 M257.1,68.5 276.1,51.9 M276.2,51.9 277.1,50.7 M277.1,50.7 277.1,50.3 M277.1,50.3 277.1,49.6 M277.1,49.2 277.1,48.4 M277.1,48.2 279.5,34.9 M279.5,34.9 282.5,29.3 M282.5,29.3 295.9,4.1 297.8,3.0 M297.8,3.0 318.3,-2.0","M234.3,84.4 237.6,85.0 239.0,86.6 M239.0,86.6 239.2,87.5 M239.2,87.6 239.0,88.5 M239.0,88.5 238.9,88.8 M238.9,88.8 237.7,90.5 M237.7,90.5 238.5,91.1 M238.5,91.1 239.1,91.5 M239.3,91.7 239.6,91.9 M239.6,91.9 239.9,92.1 M239.9,92.1 240.3,92.4 M240.3,92.4 241.2,92.7 M241.2,92.7 245.8,91.3 M246.0,91.2 247.5,91.2 248.5,93.4 M248.5,93.4 254.2,96.9 258.7,97.6 M258.7,97.6 266.6,102.3 271.8,102.2 M271.8,102.2 273.7,103.4 277.8,112.5 282.4,118.7 285.8,120.1 M285.8,120.1 295.8,120.2 310.6,131.9 M310.6,131.9 326.8,158.1 331.6,162.9 M331.6,162.9 331.9,163.3 M331.9,163.3 332.6,164.0 M332.6,164.0 333.1,164.5 M333.2,164.6 333.6,165.2 M333.6,165.2 334.2,166.3 M334.2,166.3 334.8,167.1 M334.8,167.1 344.1,178.5 345.5,184.0"],"labels":[["US-87",282,29],["MT-80",282,119]],"lat":47.8173,"lon":-110.665},"Sluice Boxes":{"roads":["M-1.2,184.0 -1.9,183.5 M-2.0,164.5 3.8,157.7 5.4,153.5 4.1,148.4 5.6,147.6 M5.6,147.6 7.8,148.2 9.5,146.8 M9.5,146.8 11.0,144.4 M11.0,144.4 11.3,143.1 M11.3,143.1 12.9,141.3 M12.9,141.3 16.1,138.6 20.0,137.8 26.1,129.4 M26.1,129.4 27.1,127.8 M27.1,127.8 32.3,116.6 M32.3,116.6 32.8,113.5 35.8,112.8 M35.8,112.8 37.7,111.5 M37.7,111.5 42.4,109.1 M42.8,109.0 47.6,109.5 49.6,107.3 52.3,107.3 52.9,102.3 M52.9,102.3 55.7,102.9 M55.7,102.9 58.7,100.4 59.7,95.8 M59.7,95.8 60.2,93.0 M60.2,93.0 62.5,90.6 M62.5,90.6 63.4,90.1 M63.4,90.1 66.1,87.1 66.8,83.6 M66.8,83.6 68.7,80.6 80.3,73.9 81.2,71.2 M81.2,71.2 81.4,66.9 M81.4,66.9 82.1,65.2 M82.2,65.2 83.2,64.3 M83.3,64.2 122.1,18.1 M122.1,18.1 123.0,17.5 M123.0,17.5 123.3,17.3 M123.3,17.3 142.9,10.5 M142.9,10.5 146.9,9.2 M147.0,9.1 152.4,6.5 M152.4,6.5 153.2,5.8 M153.2,5.8 153.4,5.6 M153.4,5.6 156.1,2.7 M156.1,2.7 156.5,1.8 M156.5,1.8 156.9,-0.9 M156.9,-0.9 156.9,-2.0 M-1.3,184.0 -1.9,183.5 M-2.0,164.5 3.7,157.7 5.3,153.5 4.2,148.1 7.5,148.1 M7.5,148.1 9.5,146.8 M9.5,146.8 11.3,143.1 M11.3,143.1 11.9,142.2 M11.9,142.2 12.8,141.3 M12.8,141.3 16.1,138.5 20.0,137.8 26.1,129.3 M26.1,129.3 28.3,125.7 M28.3,125.7 32.2,116.6 M32.2,116.6 32.8,113.4 36.3,112.6 M36.3,112.6 38.2,111.1 M38.2,111.1 42.4,109.0 M42.4,109.0 43.2,108.9 M43.2,108.9 43.9,109.0 M43.9,109.0 47.6,109.4 49.6,107.3 52.3,107.3 52.4,102.7 54.9,102.9 M54.9,102.9 56.3,102.5 M56.3,102.5 58.8,100.2 59.8,95.1 M59.8,95.1 60.4,92.4 62.0,90.9 M62.0,90.9 63.1,90.2 M63.1,90.2 66.5,85.2 M66.5,85.2 67.7,81.4 M67.7,81.4 80.3,73.9 81.3,69.0 M81.3,69.0 81.3,66.9 M81.3,66.9 82.0,65.2 M82.0,65.2 83.2,64.2 M83.2,64.2 84.1,63.4 M84.1,63.4 123.0,17.4 M123.0,17.4 123.9,17.0 M123.9,17.0 142.9,10.4 M142.9,10.4 146.9,9.1 M147.0,9.0 153.1,5.7 M153.1,5.7 153.3,5.5 M153.3,5.5 154.2,4.7 M154.2,4.7 156.3,2.2 M156.3,2.2 156.5,1.8 M156.5,1.8 156.8,-0.9 M156.8,-0.9 156.8,-2.0 M156.5,1.8 157.8,1.3 M157.8,1.3 158.7,0.9 M158.7,0.9 159.1,0.7 M159.1,0.7 159.8,0.3","M11.3,143.1 9.9,138.8 11.6,131.2 7.7,123.1 9.1,119.6 6.2,108.3 M6.1,108.1 0.0,95.6 1.5,89.9 -2.0,80.1 M169.6,-0.9 169.6,-2.0 M292.8,184.0 292.0,177.5 286.5,174.3 M286.5,174.3 285.1,173.5 M285.0,173.3 284.7,172.5 M284.7,172.5 283.8,171.4 M283.8,171.4 282.1,169.2 M282.1,169.2 281.1,167.9 M281.1,167.9 278.5,163.4 M278.5,163.3 277.2,156.7 M277.2,156.7 275.3,144.2 270.2,132.8 265.7,128.0 262.3,121.1 M262.3,121.1 261.8,120.2 M261.8,120.2 262.2,118.9 M262.2,118.9 264.9,113.6 264.4,106.4 M264.4,106.1 260.1,99.0 251.4,96.2 250.4,94.2 244.7,91.3 242.3,88.7 M242.3,88.7 242.8,85.9 241.3,83.4 M241.3,83.4 241.3,81.1 M241.3,81.1 242.6,74.8 245.3,70.8 248.6,61.0 M248.6,61.0 248.0,45.0 M248.0,45.0 249.1,43.4","M-2.0,55.0 -0.5,53.6 M-0.5,53.6 2.5,50.9 M2.5,50.9 3.1,50.3 M3.1,50.3 4.1,48.8 M4.1,48.8 11.3,38.5 M11.4,38.2 18.5,28.0 M18.5,28.0 19.3,26.2 M19.3,26.2 21.2,19.9 M21.2,19.9 22.3,17.3 M22.3,17.3 24.6,11.8 M24.6,11.8 26.0,8.4 M26.0,8.4 26.3,7.6 M26.3,7.6 27.7,5.1 M27.7,5.1 29.3,3.4 M29.3,3.4 33.4,-0.9 M33.4,-0.9 33.9,-1.2 M33.9,-1.2 34.2,-1.2 M34.3,-1.2 34.8,-1.2 M34.8,-1.2 37.2,-1.3 M37.2,-1.3 56.4,-1.2 57.4,-2.0 M401.4,-2.0 407.2,5.6 414.8,12.3 411.8,14.6 M411.8,14.6 403.8,19.0 401.3,22.0 M401.3,22.0 401.2,22.2 M401.2,22.2 401.0,22.4 M401.0,22.4 400.5,23.2 M400.5,23.2 396.3,26.9 398.2,30.7 M398.2,30.7 398.7,35.8 M398.7,35.8 399.4,40.2 M399.4,40.3 399.4,57.9 M399.4,57.9 399.4,65.4 395.1,70.1 395.1,84.4 M395.1,84.4 395.1,92.8 393.3,93.7 392.7,101.7 M392.7,101.7 391.0,101.7 M391.0,101.7 390.2,101.7 M390.2,101.7 388.9,101.7 M388.9,101.7 388.9,103.7 M388.9,103.7 388.6,105.1"],"labels":[["US-89",249,43]],"lat":47.19222222,"lon":-110.94138889},"Makoshika":{"roads":["M103.5,184.0 120.1,176.3 M120.1,176.3 123.6,174.0 M123.6,174.0 123.9,173.6 M123.9,173.6 124.1,173.0 M124.1,173.0 130.4,162.8 144.2,154.1 M144.2,154.1 147.3,152.1 M147.3,152.1 152.4,148.9 M152.4,148.9 179.5,132.0 M179.5,132.0 192.3,123.2 199.5,110.4 M199.5,110.4 204.8,99.6 M204.8,99.6 213.2,82.8 M213.2,82.8 213.7,81.6 M213.7,81.6 213.9,80.7 M213.9,80.7 217.8,72.6 M217.8,72.6 223.8,69.6 M223.8,69.6 226.3,68.4 M226.3,68.4 232.8,66.0 M232.8,66.0 233.9,65.9 M233.9,65.9 236.0,65.7 M236.0,65.7 237.0,65.5 M237.0,65.5 242.6,66.7 246.2,69.6 M246.2,69.6 247.5,70.0 M247.5,70.0 250.0,70.5 253.8,74.1 265.5,71.9 275.6,77.6 M275.6,77.6 276.4,78.2 M276.4,78.2 283.5,83.0 311.0,93.8 M311.0,93.8 322.0,98.9 328.4,103.8 M328.4,103.8 331.9,106.6 M331.9,106.6 332.7,107.2 M332.7,107.2 337.3,109.3 351.8,109.5 361.0,113.5 M361.0,113.5 361.6,113.7 M361.6,113.7 364.7,114.6 M364.7,114.6 367.5,115.4 M367.5,115.4 370.8,117.0 M370.8,117.0 373.4,118.3 M373.4,118.3 373.8,118.5 M373.8,118.5 382.9,129.6 386.6,132.4 391.0,133.6 M391.0,133.6 399.3,135.7 M104.2,184.0 117.3,177.2 M117.3,177.2 123.4,174.0 M123.4,174.0 123.7,173.6 M123.7,173.6 125.2,170.8 M125.2,170.8 130.4,162.7 139.3,157.0 M139.3,157.0 147.1,152.1 M147.1,152.1 154.4,147.6 M154.4,147.6 182.0,130.3 M182.0,130.3 192.6,122.8 200.4,108.2 M200.4,108.2 205.8,97.4 M205.8,97.4 211.9,85.3 M211.9,85.3 213.6,81.6 M213.6,81.6 214.2,79.7 M214.2,79.7 217.5,72.7 M217.5,72.7 226.1,68.4 M226.1,68.4 226.4,68.3 M226.4,68.3 232.9,65.9 M232.9,65.9 236.0,65.6 M236.0,65.6 236.8,65.5 M236.8,65.5 243.9,67.6 M243.9,67.6 247.6,69.9 M247.6,69.9 250.0,70.4 253.8,74.0 265.4,71.8 275.6,77.6 M275.6,77.6 278.8,79.8 M278.8,79.8 283.5,82.9 313.3,94.8 M313.3,94.8 327.2,102.8 M327.2,102.8 328.4,103.7 M328.4,103.7 334.9,108.5 M334.9,108.5 351.6,109.4 361.3,113.5 M361.6,113.6 364.7,114.5 M364.7,114.5 367.6,115.4 M367.6,115.4 375.4,119.4 381.7,128.2 385.8,131.8 394.1,133.7 M394.1,133.7 399.3,135.6","","M225.4,72.2 225.1,69.2 M225.1,69.1 225.2,68.5 M225.2,68.5 226.1,66.2 M226.1,66.2 226.9,65.1 M226.9,65.1 228.0,63.5 M228.0,63.5 229.8,60.9 M229.8,60.9 231.7,58.1 M231.7,58.1 231.9,57.8 M231.9,57.8 232.0,57.5 M232.2,57.1 232.9,54.9 M232.9,54.9 232.9,54.4 M232.9,54.4 233.0,53.8 M233.0,53.8 235.2,43.4 242.0,33.0 M242.0,33.0 253.7,14.1 259.0,10.1 276.0,2.7 M276.4,2.5 283.4,-2.0 M354.0,184.0 355.0,175.6 363.2,168.9 M363.2,168.9 363.3,158.9 360.6,155.4 360.5,153.1 360.7,145.2 363.2,141.1 363.3,131.1 M363.3,131.1 363.4,120.3 M363.4,120.2 363.3,119.3 M363.3,119.1 363.4,117.5 M363.4,117.4 363.8,115.9 M363.8,115.9 363.9,115.1 M72.1,-2.0 85.0,7.3 M85.1,7.4 92.7,14.6 116.5,28.1 M116.5,28.1 118.6,29.1 M118.6,29.1 120.3,30.0 M120.3,30.0 120.9,30.4 M120.9,30.4 128.7,34.4 M128.7,34.4 149.8,47.1 157.4,48.9 M157.4,48.9 167.8,54.1 175.9,60.9 M175.9,60.9 187.2,68.8 199.6,74.1 204.9,74.8 M204.9,74.8 211.1,73.7 M211.1,73.7 215.2,73.2 M215.2,73.2 215.7,73.3 M215.7,73.3 216.5,73.7 M216.5,73.7 216.8,73.7 M217.0,73.8 220.2,73.8 M220.2,73.8 221.1,73.8 M221.1,73.8 221.7,73.9"],"labels":[["I-94",322,99],["MT-16",242,33],["MT-200S",176,61]],"lat":47.05555556,"lon":-104.67722222}};

function locatorMap(known, classes = 'locator-map') {
  if (!known) return '';
  const paths = known.roads.map((d,i)=>`<path d="${d}" fill="none" stroke="#406773" stroke-width="${[3,2,1][i]}"/>`).join('');
  const labels = known.labels.map(([label,x,y])=>`<text x="${x}" y="${y}" fill="#111827" stroke="#e7efed" stroke-width="4" paint-order="stroke" text-anchor="middle" font-size="12">${label}</text>`).join('');
  return `<svg class="${classes}" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false" viewBox="0 0 480 182"><rect width="480" height="182" fill="#e7efed"/>${paths}${labels}<circle cx="240" cy="91" r="8" fill="#a00020" stroke="white" stroke-width="3"/></svg>`;
}

export function locationPreview({name,region,latitude,longitude,href}) {
  const numbers = [latitude,longitude].map(value => value == null || value === '' ? NaN : Number(value));
  const [lat,lon] = numbers;
  const known = Object.values(locatorGeometry).find(place => Math.abs(place.lat - lat) < .035 && Math.abs(place.lon - lon) < .035);
  const map = locatorMap(known);
  const coordinateText = Number.isFinite(lat) && Number.isFinite(lon) ? `${Math.abs(lat).toFixed(2)}° ${lat < 0 ? 'S' : 'N'}, ${Math.abs(lon).toFixed(2)}° ${lon < 0 ? 'W' : 'E'}` : '';
  const mapHref = href || (coordinateText ? `https://www.google.com/maps/search/?api=1&query=${lat}%2C${lon}` : '');
  return `<figure class="locator">
  ${map}
  <figcaption>${eye(region)}<strong>${escape(name)}</strong>
    ${details(coordinateText,'card-meta')}${mapHref ? link('Open map for ' + name,mapHref) : ''}
  </figcaption>
</figure>`;
}

// Each example uses the same classes and markup copied into a Pilot template.
function examples(...items) {
  return '<div class="stack -align-stretch">\n' + items.join('\n') + '\n</div>';
}
function cardLayouts(record, layouts) {
  return examples(...layouts.map(layout => travelCard({...record, layout})));
}

const catalog = [];
const previewWidths = {
  '3:1005': 320,
  '3:1047': 320,
  '3:1089': 320,
  '3:1096': 240,
  '3:1126': 373,
  '3:1155': 336,
  '3:1187': 640,
  '3:1211': 360,
  '3:1297': 448,
  '3:1309': 360,
  '3:1330': 400,
  '3:1360': 360,
  '3:1370': 440,
  '3:1381': 552,
  '3:1398': 288,
  '5:400': 336,
  '5:418': 512,
  '5:449': 344,
  '5:471': 336,
  '5:501': 352,
  '5:549': 336,
  '5:573': 560,
  '5:598': 384,
  '5:618': 416,
  '12:842': 320,
  '12:851': 256,
  '12:870': 320,
  '12:891': 320,
  '12:913': 320,
  '14:1024': 480,
  '35:1626': 252,
  '35:1634': 342,
  '35:6122': 236
};
function guide(figma,title,group,description,html,less,usage) {
  catalog.push({id:title.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/-$/,''),title,figma,group,description,previewWidth:previewWidths[figma],html:html.trim(),less,usage});
}
const cards = 'Travel cards', itinerary = 'Trips and maps', place = 'Business listings', editorial = 'Editorial and media';
const selector = (name,style) => `.${name} {\n  ${style}\n}`;
const cardExample = selector('related-story','.-block();\n  .-relative();\n  .-white-bg();');
const story = {kind:'story',eyebrow:'Montana stories',title:'Eight seconds at a time',body:'Meet the people who make a night at the rodeo happen.',meta:'Rodeo in Montana',action:'Read the story',href:links.story,image:photos.belt};
const fort = {kind:'place',mapLocation:'Fort Benton',eyebrow:'Cities and towns',title:'Fort Benton',body:'Walk the levee along the Missouri River, then head into town.',meta:'Central Montana',action:'Visit Fort Benton',href:links.town};
const park = {kind:'listing',mapLocation:'Sluice Boxes',eyebrow:'State park',title:'Sluice Boxes State Park',body:'Find a place to start your day along Belt Creek.',meta:'Belt, Montana',action:'View park details',href:links.park};
const trip = {kind:'trip',mapLocation:'Fort Benton',eyebrow:'Road trip',title:'Three days in Central Montana',meta:'3 days',action:'See the itinerary',href:links.trip};
const symes = {title:'Symes Hot Springs Hotel & Mineral Baths',image:photos.symes,address:'209 Wall St.\nHot Springs, MT 59845',categories:'Hot springs resort · Hotel · Restaurant',website:'http://www.symeshotsprings.com',href:links.symes};
const bigSkyBar = {
  title:'Big Sky Bar', href:VISIT+'/listing/big-sky-bar-21508', image:'assets/travel/montana-listing.png',
  address:'121 N Park Ave\nBroadus, MT 59317', website:'https://www.facebook.com/BigSkyBar/'
};
const editorialPhotos = [
  {src:'assets/travel/ovando.jpg',alt:'A white clapboard museum with a covered porch.',caption:'Brand Bar Museum, Ovando'},
  {src:'assets/travel/rodeo-gate.jpg',alt:'Two mounted riders pass through the Little Belt Cowboys gate.',caption:'At the Belt rodeo'},
  {src:'assets/travel/highway.jpg',alt:'An open highway winds through the hills.',caption:'On the road in Montana'}
];
const vertical = {kind:'vertical',title:'The Judith River',href:links.fishing,image:photos.fishing,body:'Spend a day with a fly rod in Central Montana.',action:'Plan a fishing trip'};
const quoteText = '<blockquote>“The dirt, the wind, the quiet. It all feels like home.”</blockquote><figcaption>Jeff Marn<br>Montana rodeo announcer</figcaption>';
const baseText = '<h3>Before you head out</h3><p>Look up road conditions before you leave. Service can be spotty between towns.</p>';
const locatorPlaces = [
  {name:'Fort Benton',region:'Central Montana',latitude:47.8173,longitude:-110.665},
  {name:'Sluice Boxes',region:'Central Montana',latitude:47.19222222,longitude:-110.94138889},
  {name:'Makoshika',region:'Southeast Montana',latitude:47.05555556,longitude:-104.67722222}
];
const sampleEvent = {title:'Festival of Trees',href:VISIT+'/events/festival-of-trees-our-largest-yearly-event-56136',category:'arts-culture',featured:true,city:'Helena',start:'2026-12-02',end:'2026-12-06'};

// The sampler is independent of the published event record shown above it.
function eventSurfaces() {
  const options = Object.entries(eventCategories).map(([value, label]) => `<option value="${escape(value)}">${escape(label)}</option>`).join('');
  return `<details class="event-surfaces" x-data="{ category: 'default', label: 'Event' }">
  <summary class="-with-marker">Preview category colors</summary>
  <label>Category <span class="field-control -select"><select x-model="category" @change="label = $event.target.selectedOptions[0].text">${options}</select></span></label>
  <div class="card -event" :class="category === 'default' ? '' : '-' + category">
    <span class="card-eye" x-text="label">Event</span><strong>Category surface preview</strong>
  </div>
</details>`;
}

guide('3:1005','Story card',cards,'Link to a Montana story with its editorial category, title and topic.',cardLayouts(story, ['grid','row','text']),cardExample,'Use -row in search results and -text when no image is available. The entire card has one destination. A decorative image in that link has an empty alt attribute.');
guide('3:1047','Place card',cards,'Introduce a city, town or destination with its tourism region.',cardLayouts(fort, ['grid','row','text']),selector('place-collection','.travel-stack(1rem);'),'Set the href to the town page. Keep the region visible in both row and grid layouts.');
guide('3:1089','Listing card',cards,'Pair an official place name with its category and town.',cardLayouts(park, ['grid','row','text']),selector('listing-surface','.travel-surface(20px; 8px);'),'Use the text layout when Pilot has no approved image. Keep location metadata in the same link.');
guide('3:1096','Event date','Calendar','Calendar dates retain their local calendar day and distinguish single dates from ranges.',examples(eventDate('2026-12-03','','badge'), eventDate('2026-12-02','2026-12-06','badge'),
  eventDate('2026-12-02','2026-12-06'), eventDate('2026-12-02','2026-12-06','compact')),selector('date-row','.-inline-flex();\n  align-items: center;\n  gap: .5rem;'),'Pass ISO local calendar dates from the event record. Omit end for a single day. Each time element contains the full date for screen readers.');
guide('3:1126','Event card','Calendar','The VisitMT calendar uses a category gradient, large dates, an event name and a town.',examples(eventCard(sampleEvent), eventCard({...sampleEvent,layout:'compact',title:'Bigfork Shopping Spectacular',city:'Bigfork',start:'2026-12-03'}), eventSurfaces()),selector('regional-event','.event-surface(@timberline-green-700; @timberline-green-400);'),'Compose the category modifier with card -event and keep the actual category in visible text. A separate Featured label can appear on any category. Supported surfaces: '+Object.keys(eventCategories).join(', ')+'. Use -compact in a narrow results list.');
guide('3:1155','Trip card',cards,'Lead into a route with a cover photograph, duration and descriptive destination.',cardLayouts(trip, ['grid','list']),selector('trip-summary','.travel-stack(.75rem);'),'Use -row for the horizontal itinerary card. Include a distance only when the itinerary supplies one.');
guide('3:1187','Route overview',itinerary,'Summarize the route before its first day.',examples(`<section class="panel -route">${locatorMap(locatorGeometry['Fort Benton'])}<div>
  ${eye('Trip ideas')}<h3 class="card-title">Three days in Central Montana</h3>
  <div class="travel-chips"><span>3 days</span><span>Central Montana</span></div>
  <p>Follow the Missouri River to Fort Benton and spend a day at Sluice Boxes State Park.</p>
  ${link('Read the itinerary',links.trip)}</div>
</section>`,`<section class="panel -route -compact">${eye('Trip ideas')}<h3 class="card-title">Three days in Central Montana</h3><div class="travel-chips"><span>427 miles</span><span>3 days</span></div>${link('View day one',links.trip)}</section>`),selector('route-summary','.travel-surface(20px; 20px);\n  .travel-stack(1rem);'),'Use a link to the first day on the itinerary page. Allow the metadata chips to wrap at narrow widths.');
guide('3:1211','Itinerary stop',itinerary,'Show a numbered stop with a text alternative to selecting its marker.',examples(`<article class="panel -stop">
  <h3><span class="stop-number">2</span>Tower Rock State Park</h3>
  ${link('View Tower Rock State Park',links.tower)}
  ${link('Show Tower Rock on the map','https://www.google.com/maps/search/?api=1&query=Tower+Rock+State+Park+Montana')}
</article>`, `<a class="panel -stop -compact" href="${links.tower}"><span class="stop-number">2</span>Tower Rock State Park</a>`,
  '<div class="panel -stop -compact -instate-light-bg"><span class="stop-number">3</span>Augusta</div>'),selector('stop-number','.-inline-flex();\n  .-rounded-full();'),'Keep stops in route order. A compact or text-only entry can omit the map link.');
guide('3:1297','Itinerary day',itinerary,'Group the stops for one day under a keyboard-operable disclosure.',examples(itineraryDay({day:1,title:'Helena to Augusta',description:'Start in Helena and follow the Missouri north to Tower Rock before turning west.',stops:[{title:'Helena',href:VISIT+'/cities-towns/helena'},{title:'Tower Rock State Park',href:links.tower}]}),
  itineraryDay({day:2,title:'Choteau to Fort Benton',stops:[{title:'Fort Benton',href:links.town}],open:false})),selector('day-content','.travel-stack(1rem);'),'Enter and Space expand the native summary. Set the open attribute on the initial day. The ordered list remains usable without a map.');
guide('3:1309','Map marker',itinerary,'Expose map selections as named buttons with the same destinations in a text list.',`<section class="panel" x-data="markerList" x-id="['map-cluster']" data-initial="Fort Benton" aria-label="Select a place">
  <div class="map-controls">
    <button type="button" class="button -marker" aria-label="1. Fort Benton" :aria-pressed="selected === 'Fort Benton'" @click="choose('Fort Benton')">1</button>
    <button type="button" class="button -marker" aria-label="2. Sluice Boxes" :aria-pressed="selected === 'Sluice Boxes'" @click="choose('Sluice Boxes')">2</button>
    <button type="button" class="button -marker -cluster" aria-label="2 places in this cluster" :aria-controls="$id('map-cluster')" :aria-expanded="expanded" @click="expanded = !expanded">2</button>
  </div>
  <p role="status" x-text="'Selected place: ' + selected">Selected place: Fort Benton</p>
  <ul :id="$id('map-cluster')" x-show="expanded"><li>${link('1. Fort Benton',links.town)}</li><li>${link('2. Sluice Boxes State Park',links.park)}</li></ul>
</section>`,selector('marker-controls','.-inline-flex();\n  flex-wrap: wrap;\n  gap: .5rem;'),'Give each marker a place name. For a cluster, use a button named with the number of places and reveal its list. Do not require dragging the map to reach a place.');
guide('3:1330','Saved place',itinerary,'Save a business in the current browser and keep multiple instances in sync.',`<div x-data x-cloak>
  <button type="button" class="button -saved" :aria-pressed="$store.savedPlaces.has('symes-481')" @click="$store.savedPlaces.toggle('symes-481')">Save <span class="-sr-only">Symes Hot Springs Hotel</span>to trip</button>
  <article class="card -saved-entry" x-show="$store.savedPlaces.has('symes-481')">
    ${image(photos.symes,'','card-image')}
    <div><strong>Symes Hot Springs</strong><p>Hot Springs</p></div>
    <button type="button" class="button -saved" aria-label="Remove Symes Hot Springs" @click="$store.savedPlaces.toggle('symes-481'); $root.querySelector('button').focus()">${icon('close')}</button>
  </article>
  <span role="status" x-text="$store.savedPlaces.has('symes-481') ? 'Saved to this trip.' : ''"></span>
</div>`,selector('saved-action','.travel-action();'),'Use an immutable listing ID. The toggle keeps the same accessible name in both states. Offer a Remove button with the listing name in a saved-place list. Storage is local to the visitor’s browser.');
guide('3:1360','Directory feedback',place,'Announce results, loading, an empty selection or a service error.',`<section class="stack" x-data="directoryFeedback">
  <label>Preview directory state
    <span class="field-control -select"><select x-model="state"><option value="results">Results</option><option value="empty">No results</option><option value="loading">Loading</option><option value="error">Error</option></select></span>
  </label>
  <div class="panel -feedback" :class="'-' + state">
    <h3 x-text="{results:'Places near Fort Benton',empty:'No places match those filters.',loading:'Loading places…',error:'Places could not be loaded.'}[state]">Places near Fort Benton</h3>
    <p role="status" aria-live="polite" x-text="messages[state]">12 places near Fort Benton.</p>
    <div class="skeleton -text" x-show="state === 'loading'" aria-hidden="true"><span class="skeleton-line"></span><span class="skeleton-line"></span></div>
  <button class="button -primary" type="button" x-cloak x-show="state === 'empty' || state === 'error'" @click="state = 'results'; $root.querySelector('select').focus()" x-text="state === 'error' ? 'Retry directory' : 'Clear filters'">Clear filters</button></div>
</section>`,selector('directory-feedback','.travel-stack(.75rem);\n  .-padding-15();'),'In production, bind state to the fetch lifecycle. Keep the live region mounted, announce one useful result count and leave focus with the initiating control.');
guide('3:1370','Local quote',editorial,'Keep a person’s words together with their attribution.',examples(`<figure class="quote">${quoteText}</figure>`, `<figure class="quote -pine">${quoteText}</figure>`),selector('quote-band','.-timberline-green-bg();\n  .-white();'),'Add -pine for the dark treatment. Preserve the speaker’s wording and keep the attribution visible.');
guide('3:1381','Photo highlights',editorial,'Show one or two editorial photographs with one shared caption.',examples(`<figure class="photo-highlights"><div>
  ${image(editorialPhotos[0].src,editorialPhotos[0].alt,'inset-media')}
  ${image(editorialPhotos[1].src,editorialPhotos[1].alt,'inset-media')}</div>
  <figcaption>Brand Bar Museum in Ovando and the rodeo in Belt.</figcaption>
</figure>`, `<figure class="photo-highlights"><div>${image(editorialPhotos[1].src,editorialPhotos[1].alt,'inset-media')}</div><figcaption>Riders at the Belt rodeo.</figcaption></figure>`),selector('photo-pair','.-just-flex();\n  gap: .5rem;\n  flex-wrap: wrap;'),'Add one image for the single treatment. Describe what is meaningful in each image when the shared caption does not already convey it.');
guide('3:1398','Topic link',editorial,'Send a visitor to an activity page using its recognizable topic name.',examples(`<a class="panel -topic" href="${links.fishing}">${eye('On the water')}<strong>Fishing</strong></a>`,
  `<a class="panel -topic -utility" href="${links.map}">Travel alerts</a>`),selector('topic-card','.travel-surface(12px; 16px);'),'Use a short category for context. The visible topic is the link name.');
guide('5:400','Photo gallery',editorial,'Build a thumbnail gallery with an enlarged native dialog.',gallery({photos:editorialPhotos,title:'Montana in photographs'}),selector('gallery-frame','.travel-surface(20px; 8px);'),'Choose a thumbnail to change the photo. Enlarge photo opens a dialog. Previous and Next wrap through the set. Escape or Close returns focus to the opener. The thumbnails remain image links without JavaScript.');
guide('5:418','Rich text',editorial,'Style an editorial lead, readable body copy and a related aside.',`<div class="rich">
  ${eye('Central Montana')}<h3>Follow the Missouri to Fort Benton.</h3>
  <p>Start at the riverfront. The levee runs past the old bridge, the hotel and the storefronts along Front Street. Walk it first thing in the morning, when the streets are quiet and the river is the busiest thing in town.</p>
  <p>Leave yourself enough time to get sidetracked. A stop for coffee can turn into a conversation about which road to take out of town. Take that road if you can.</p>
  <h4>A night on the river</h4>
  <p>The <a href="${links.hotel}">Grand Union Hotel</a> opened in 1882. It overlooks the Missouri River at the corner of 14th and Front streets.</p>
  <ul><li>Walk the levee from downtown.</li><li>Cross the old bridge for a view back toward town.</li><li>Leave time for a stop along Front Street.</li></ul>
  <aside><strong>Along the way</strong><p>Make time for a walk along the levee in Fort Benton.</p>${link('Visit Fort Benton',links.town)}</aside>
</div>`,selector('editorial-aside','.travel-side-accent(@timberline-green; .25rem);\n  padding-inline-start: 1rem;'),'Wrap long-form CMS content in .rich to use the reading width and paragraph rhythm. Choose heading levels that fit the page outline, sanitize the authored HTML and keep link text descriptive.');
guide('5:449','Practical information',place,'Pair short field labels with the corresponding trip or property details.',examples(practicalInfo({title:'Trip at a glance',rows:[['Duration','3 days'],['Region','Central Montana'],['Interests','Hot springs, food and dinosaurs']]}),
  practicalInfo({title:'Property details', property:true, rows:[['Property','Hotel'],['Town','Fort Benton'],['Amenities','Restaurant, parking and Wi-Fi']]})),selector('fact-list','.travel-stack(.5rem);'),'Use a definition list for facts. Suppress empty rows before rendering. The same layout works for a property’s published amenities.');
guide('5:471','Partner contact',place,'Make a property’s address, phone, email and website easy to act on.',examples(`<section class="panel -partner"><h3>Contact the hotel</h3>
  <address>1 Grand Union Square<br>Fort Benton, MT 59442</address>
  <div>${link('406-622-1882','tel:+14066221882')}<br>${link('info@grandunionhotel.com','mailto:info@grandunionhotel.com')}<br>${link('Grand Union Hotel website',links.hotel)}</div>
</section>`, `<section class="panel -partner -compact" aria-label="Contact the hotel">${link('406-622-1882','tel:+14066221882')}${link('Hotel website',links.hotel)}</section>`),selector('contact-links','.travel-stack(.25rem);'),'Only render contact methods supplied by the partner. Include the country code in tel links. Let long email addresses wrap.');
guide('5:501','Lodging card',place,'Introduce a lodging partner with a property name, town and short summary.',examples(`<article class="card -lodging">${eye('Where to stay')}<h3>Grand Union Hotel</h3>
  <p>Fort Benton</p><p>An 1882 hotel on the Missouri River, with a dining room on the ground floor.</p>
  ${link('Visit the Grand Union Hotel website',links.hotel)}
</article>`, `<article class="card -lodging -compact"><span>Hotel</span><h3>Grand Union Hotel</h3><p>Fort Benton</p>${link('View lodging details',links.hotel)}</article>`),selector('lodging-details','.travel-surface(20px; 20px);'),'Use the compact directory result where several lodging partners appear together. Keep a separate link for the operator’s website.');
const regions = ['Glacier Country','Yellowstone Country','Southeast Montana','Central Montana','Southwest Montana','Missouri River Country'];
const regionList = '<ol class="region-list">' + regions.map(name =>
  `<li${name === 'Central Montana' ? ' aria-current="location"' : ''}>${name}</li>`).join('') + '</ol>';
guide('5:549','Region legend',itinerary,'Read the map key as an ordered list of Montana’s six tourism regions.',examples(`<details open class="panel -legend"><summary class="-with-marker">Montana tourism regions</summary>
  ${regionList}
  ${link('Visit Indian Country',VISIT+'/indian-country')}
</details>`, `<details class="panel -legend -instate-light-bg"><summary class="-with-marker">Travel region · Central Montana</summary>${regionList}</details>`),selector('legend-list','.travel-stack(.35rem);'),'Omit open for the compact legend. Include names alongside region numbers and colors.');
guide('5:573','Guidebook callout',editorial,'Send visitors to the official guidebook order form.',examples(`<aside class="panel -guidebook">${image(photos.trip,'','inset-media')}<div>${eye('Trip planning')}<h3 class="card-title">Get the road trip pack.</h3>
  <p>Order a free Montana Highway Map and a guide to take along.</p>
  ${link('Order a guidebook',links.guide)}</div></aside>`, `<aside class="panel -guidebook -compact"><h3>Order a road trip pack</h3><p>A Montana Highway Map and road trip guide, delivered by mail.</p>${link('Order a guidebook',links.guide)}</aside>`),selector('guidebook-band','.-instate-light-bg();\n  .-padding-20();'),'Use the compact treatment in an itinerary sidebar. Link directly to the published order form.');
guide('5:598','Travel advisory',itinerary,'Provide the official road information source, including when live data is unavailable.',examples(`<aside class="panel -advisory"><h3>Check road conditions</h3>
  <p>See current road conditions and closures on the Montana Department of Transportation’s traveler map.</p>
  ${link('Open the MDT traveler map',links.map)}</aside>`,
  `<aside class="panel -advisory -unavailable"><h3>Road updates are unavailable.</h3><p>Check the official traveler map for the latest conditions.</p>${link('Check MDT updates',links.map)}</aside>`),selector('advisory-message','.travel-side-accent(@timberline-green; .25rem);\n  padding-inline-start: 1rem;'),'Set -unavailable when a feed fails and say when the information was last updated. Keep the official source link usable.');
guide('5:618','Video poster',editorial,'Offer a visitor-initiated link to the official Montana rodeo film.',examples(`<article class="panel -video">
  ${image(photos.belt,'','inset-media')}${eye('Montana films')}
  <h3>Rodeo in Montana</h3>${link('Watch the Montana rodeo film on YouTube',links.film)}
</article>`,`<article class="panel -video -instate-light-bg">${eye('Montana films')}<h3>Montana rodeo season</h3><p>This video is currently unavailable.</p>${link('Find a Montana rodeo',links.rodeo)}</article>`),selector('film-poster','.-relative();\n  .-block();'),'Use an available, captioned film and provide audio description when essential visual information needs it. If a source is unavailable, replace the action with a status and transcript link when available.');
guide('12:842','Base card',cards,'A neutral surface for a short piece of content and an optional footer.',examples(
  `<article class="card">${baseText}</article>`,
  `<article class="card -with-image">${image(photos.trip,'','image')}<h3>Montana by road</h3><p>Pick a highway and see which towns are along the way.</p></article>`,
  `<article class="card -with-footer">${baseText}<footer class="card-footer">${link('Check road conditions',links.map)}</footer></article>`),selector('planning-card','.travel-surface(20px; 20px);\n  .travel-stack(.75rem);'),'Plain, media and footer versions share the same surface. Place interactive children inside a noninteractive article.');
guide('12:851','Navigation card',cards,'Link a photograph and a short destination title as one navigation item.',travelCard({...trip,kind:'navigation',title:'Road trips',image:photos.trip}),selector('nav-card-group','.-just-flex();\n  flex-wrap: wrap;\n  gap: 1rem;'),'The visible destination names the link. Keep one focus stop per destination.');
guide('12:870','Vertical card',cards,'Arrange a title, image and short introduction in one vertical card.',cardLayouts(vertical, ['top','bottom']),selector('vertical-feature','.travel-surface(20px; 12px);\n  .travel-stack(.875rem);'),'Use heading-first or image-first order to match the content hierarchy. The renderer accepts layout="bottom" for the second option.');
guide('12:891','Full Image Card',cards,'The larger rodeo example places its title and action over the photograph.',travelCard({kind:'full-image',title:'Rodeo in Belt',href:links.rodeo,image:photos.rodeo,body:'Pull up a seat and watch the action from the rail.',action:'Find a rodeo'}),selector('rodeo-feature','.-relative();\n  .-white();\n  .-dark-bg();'),'Keep the text in the shaded lower portion. Check every editor-selected crop with longer titles at 320 CSS pixels. Keep one focus ring around the whole card.');
guide('12:913','Image Link Card',cards,'A compact rodeo image with a descriptive link below the photograph.',travelCard({kind:'image-link',title:'Belt rodeo',href:links.story,image:photos.belt}),selector('linked-figure','.-block();\n  .-relative();'),'The image and its visible caption are one link. Leave alt empty when the caption fully communicates the link purpose.');
guide('14:1024','Location preview',itinerary,'Locate a place using its regional highway map, coordinates and map link.',examples(...locatorPlaces.map(locationPreview)),selector('location-caption','.travel-stack(.4rem);\n  .-padding-15();'),'The three built-in locator plates cover Fort Benton, Sluice Boxes and Makoshika. Supply the coordinates for a named map link at other locations. The text caption carries the same destination.');
guide('35:1626','Directory listing result',place,'Present a responsive business result with independent listing and partner actions.',directoryCard(bigSkyBar),selector('directory-result','.travel-surface(16px; 8px);'),'The desktop and mobile masters share one fluid article. Each link includes the business name for screen reader link lists. The companion mobile master is 35:1634.');
guide('35:6122','Town directory result',place,'Show the town-specific business category, name, address and destinations.',directoryCard(symes),selector('business-meta','.travel-caption();'),'Let the full business name wrap. Use the primary photo supplied with the listing. Hide missing websites and address fields.');
guide('35:1634','Directory listing result on mobile',place,'Preview the shared business listing at the width of the mobile Figma master.',`<div class="directory-mobile-preview">
${directoryCard(bigSkyBar)}
</div>`,selector('directory-card-column','max-inline-size: 21.375rem;\n  inline-size: 100%;'),'The same responsive article serves both sizes. The example caps the preview at 342 pixels and allows it to shrink to 320 pixels and below. Every business name, address and contact action wraps.');
export const travel = catalog;
