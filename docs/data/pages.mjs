// Responsive compositions used in the Pilot handoff. Listings and events are a Dec. 2, 2026 snapshot.
// The page helpers compose the same renderers used by the component reference.
import { renderHeader, renderFooter, renderContact, renderCampaignHero, renderEditorialHighlight,
  renderStoryCollection, renderNewsletter, renderEvents, renderDirectory } from './pilot.mjs';
import { travelCard, gallery, itineraryDay, locationPreview, practicalInfo } from './travel.mjs';
import { media } from './page-media.mjs';
import { activityListings, townListings } from './page-listings.mjs';

const mt = 'https://visitmt.com';
const sources = {
  home: mt + '/',
  'things-to-do': mt + '/things-to-do',
  'central-montana-itinerary': mt + '/trip-ideas/3-days-in-central-montana',
  'makoshika-state-park': 'https://fwp.mt.gov/stateparks/makoshika',
  events: mt + '/events',
  'hot-springs': mt + '/cities-towns/hot-springs',
  'symes-hot-springs': mt + '/listing/symes-hot-springs-hotel-mineral-baths-481'
};
// Operator sites stay external, including the park’s Montana FWP link.
const localPages = new Map(Object.entries(sources).filter(([, href]) => href.startsWith(mt + '/')).map(([slug, href]) => [href, slug]));
const escape = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const link = ([title, href]) => `<a href="${escape(href)}">${escape(title)}</a>`;
const links = items => `<ul class="br-page-links">${items.map(item => '<li>' + link(item) + '</li>').join('')}</ul>`;
const section = (html, classes = '') => `<section class="br-page-band ${classes}"><div class="br-page-wrap">${html}</div></section>`;
const mainHeading = (title, eyebrow = '', description = '') => section(
  (eyebrow ? `<p class="br-pilot-kicker">${escape(eyebrow)}</p>` : '') +
  `<h1 class="br-page-title">${escape(title)}</h1>` +
  (description ? `<p class="br-page-lead">${escape(description)}</p>` : ''), 'br-page-band--paper');
const heading = title => `<h2 class="br-page-heading">${escape(title)}</h2>`;
const photograph = (src, alt = '') => `<img src="${escape(src)}" alt="${escape(alt)}" loading="lazy" decoding="async">`;
const hero = (title, src, subhead = '', tag = 'h1') => `<section class="br-page-hero">${photograph(src)}<div class="br-page-wrap"><${tag} class="br-page-title">${escape(title)}</${tag}>${subhead ? `<p>${escape(subhead)}</p>` : ''}</div></section>`;
const resourceLinks = [
  ['Getting around Montana', mt + '/plan-your-trip/getting-around'], ['Trip ideas', mt + '/trip-ideas'],
  ['Travel alerts', mt + '/plan-your-trip/travel-alerts'], ['EV charging stations', mt + '/plan-your-trip/ev-charging-stations'],
  ['Fire warnings and information', mt + '/plan-your-trip/fire-information-for-travelers']
];
const resources = () => section(heading('Plan your adventure') + links(resourceLinks), 'br-page-band--compact');
const newsletter = () => renderNewsletter({title:'Get Montana in your inbox',description:'Get seasonal itineraries, upcoming events and travel tips.',button:'Subscribe'});
const cardGrid = (cards, columns = 3) => `<div class="br-page-card-grid br-page-card-grid--${columns}">${cards.join('\n')}</div>`;

// Local links join the seven templates. Production resource links keep their original destinations.
function page(id, title, description, figma, content) {
  const fragment = `<div class="br-dock-layout"><div class="br-page-scroll"><a class="br-skip-link" href="#main-content">Skip to main content</a>
${renderHeader()}
<main id="main-content" tabindex="-1" class="br-example br-example--${id}">${content}</main>
${renderFooter()}</div>${renderContact()}</div>`;
  const html = fragment.replace(/href="([^"]+)"/g, (attribute, href) => {
    const slug = localPages.get(href);
    return slug ? `href="./${slug}.html"` : attribute;
  });
  return {id,title,description,figma,html,source:sources[id],snapshot:'2026-12-02'};
}

function home() {
  const stories = [
    {eyebrow:'Ovando',title:'The Brand Bar Museum',href:mt + '/stories/small-towns-of-montana-ovando-and-marysville',image:'https://a-us.storyblok.com/f/1022578/3467x2492/ce5fc69404/dsc_5065-16.jpg/m/800x600/filters:quality(75)',alt:''},
    {eyebrow:'Rodeo',title:'A seat by the rail',href:mt + '/stories/belt-rodeo',image:'https://a-us.storyblok.com/f/1022578/2000x3000/183036dd72/250703_leslie-hittmeier-commerce-spring-belt-526.jpg/m/800x600/filters:quality(75)',alt:''},
    {eyebrow:'On the water',title:'A day on the Judith',href:mt + '/things-to-do/fishing',image:'https://a-us.storyblok.com/f/1022578/5472x3648/150ac468a0/fishing_backup_image.jpg/m/800x600/filters:quality(75)',alt:''}
  ];
  return renderCampaignHero({level:1,href:sources['central-montana-itinerary'],image:'https://a-us.storyblok.com/f/1022578/2500x1805/3533e8e658/hittmeier_brandmt_july23-44-edit.jpg/m/1400x900/filters:quality(75)'}) +
    renderStoryCollection({items:stories}) + renderEditorialHighlight() + renderNewsletter();
}

const activities = [
  ['Outdoor Adventure','outdoor-and-adventure'],['Water Recreation','water-recreation'],
  ['Arts & Culture','arts-and-culture'],['Food & Drinks','food-drink'],
  ['State & National Parks','state-and-national-parks'],['Winter Activities','winter-activities'],
  ['Shopping & Leisure','shopping-and-leisure'],['History','history']
];
function things() {
  // These additional public activity listings make incremental loading testable with a small offline dataset.
  const listings = [
    ...activityListings,
    {...townListings[0], category:'History'},
    {...townListings[3], category:'Hot springs'},
    {...townListings[4], category:'Hot springs'}
  ];
  // The ten images form one decorative mosaic between the heading and the searchable directory.
  const mosaic = `<div class="br-page-mosaic" aria-hidden="true">${Array.from({length:10}, (_,i) => photograph(media['things'+String(i+1).padStart(2,'0')])).join('')}</div>`;
  const tripCards = [
    {title:'Dinosaur Discovery Tour',body:'Follow the Montana Dinosaur Trail through small towns and museums. Collect passport stamps along the way.',image:media.trip01,href:mt+'/trip-ideas/dinosaur-discovery-tour',action:'Plan your dinosaur trip'},
    {title:'A Stellar Adventure: Stargazing and History',body:'Spend the day in the eastern badlands. After dark, look up. The route also takes in Fort Peck Lake and small-town museums.',image:media.trip02,href:mt+'/trip-ideas/a-stellar-adventure-stargazing-and-history',action:'See the stargazing itinerary'}
  ];
  const related = [
    ['Mountain Biking','/things-to-do/mountain-biking'],['Campgrounds','/where-to-stay/campgrounds'],
    ['Hiking and Backpacking','/things-to-do/hiking-and-backpacking'],['Outfitters & Guides','/things-to-do/outfitters-guides']
  ].map(([title,href],i) => travelCard({kind:'image-link',title,href:mt+href,image:media['activity0'+(i+1)],action:''}));
  return mainHeading('Things To Do') + mosaic +
    section(heading('Activities in Montana') + renderDirectory({items:listings,pageSize:9})) +
    section(heading('How will you adventure?') + links(activities.map(([name,url]) => [name,mt+'/things-to-do/'+url])), 'br-page-band--paper') +
    hero('Somewhere in Montana',media.editorial,'is the first ride of many','h2') +
    section(heading('Trip ideas') + cardGrid(tripCards.map(item => travelCard({kind:'trip',...item})),2)) +
    section(heading('You may also like') + cardGrid(related,4),'br-page-band--paper') + resources() + newsletter();
}

function itinerary() {
  const town = name => mt + '/cities-towns/' + name.toLowerCase().replaceAll(' ','-');
  const days = [
    {day:'Day 1',title:'Helena to Augusta',description:'Start in Helena. Follow the Missouri north to Tower Rock before turning west toward Augusta.',open:true,
      stops:[{title:'Helena',href:town('Helena')},{title:'Tower Rock State Park',href:'https://fwp.mt.gov/stateparks/tower-rock'},{title:'Augusta',href:town('Augusta')}]},
    {day:'Day 2',title:'Choteau to Fort Benton',description:'Start with breakfast in Choteau. Follow the route through the Benton Lake National Wildlife Refuge and end the day beside the Missouri.',open:false,
      stops:[{title:'Choteau',href:town('Choteau')},{title:'Benton Lake National Wildlife Refuge',href:'https://www.fws.gov/refuge/benton-lake'},{title:'Fort Benton',href:town('Fort Benton')}]},
    {day:'Day 3',title:'Lewistown and Sluice Boxes',description:'Take a morning walk through Lewistown. Head for the trails above Belt Creek at Sluice Boxes State Park.',open:false,
      stops:[{title:'Lewistown',href:town('Lewistown')},{title:'Sluice Boxes State Park',href:'https://fwp.mt.gov/stateparks/sluice-boxes'},{title:'White Sulphur Springs',href:town('White Sulphur Springs')}]}
  ];
  return mainHeading('Three days in Central Montana','Trip ideas / Central Montana','Start with coffee in Helena. Follow the Rocky Mountain Front to Choteau, then spend an evening on the Missouri in Fort Benton.') +
    section(locationPreview({name:'Fort Benton',region:'Central Montana',latitude:47.8187,longitude:-110.6673,href:town('Fort Benton')}),'br-page-band--paper br-page-band--compact') +
    section(`<div class="br-page-split"><div><p class="br-pilot-kicker">On this drive</p>${heading('Helena to Lewistown')}<p class="br-page-lead">427 miles · 3 days</p><p>Hot springs, food and dinosaurs</p>
      <p><a href="#day-one">View day one</a></p><h3>Before you go</h3>${links([resourceLinks[2],['Order a guidebook',mt+'/order-guidebooks']])}</div>
      <div class="br-page-days" aria-label="Daily itinerary">${days.map((day,i)=>`<div id="day-${['one','two','three'][i]}">${itineraryDay(day)}</div>`).join('')}</div></div>`);
}

function park() {
  return mainHeading('Makoshika State Park','State parks / Southeast Montana','Glendive, Montana') +
    section(locationPreview({name:'Makoshika State Park',region:'Southeast Montana',latitude:47.08972,longitude:-104.70633,href:'https://www.openstreetmap.org/?mlat=47.08972&mlon=-104.70633#map=14/47.08972/-104.70633'}),'br-page-band--paper br-page-band--compact') +
    section(`<div class="br-page-split"><div>${heading('A stop in the badlands')}<p class="br-page-lead">Start at the visitor center for a look at Triceratops and T. rex fossils. Then head into the pines and badland formations of Montana’s largest state park.</p>
      <a href="${sources['makoshika-state-park']}">Visit the park website</a></div>
      ${practicalInfo({title:'Good to know',rows:[['Nearest town','Glendive'],['Park size','11,538 acres'],['Things to do','Hiking, camping and fossil exhibits']]})}</div>`);
}

function events() {
  const eventImage='https://a-us.storyblok.com/f/1022578/2200x1236/242171cd37/dji_0583-1.jpg/m/2400x1400/filters:quality(75)';
  return hero('Events', eventImage, 'See what’s happening around Montana.') +
    section(heading('Find an event') + renderEvents({pageSize:12})) +
    section(heading('Add your event')+'<p>Share your community’s event with visitors planning a trip.</p>'+link(['Add your event',mt+'/add-an-event']),'br-page-band--paper') +
    resources() + newsletter();
}

function directory() {
  const nearby = [['Lonepine','7 miles'],['Plains','14 miles'],['Niarada','14 miles'],['Paradise','16 miles']];
  return hero('Hot Springs, Montana',media.townHero) +
    section(heading('About Hot Springs')+'<p class="br-page-lead">The mineral springs gave this town its name. Founded in 1910, Hot Springs sits at the edge of the Flathead Indian Reservation.</p>') +
    section(`<div class="br-page-split br-page-split--directory"><div>${heading('Visit Hot Springs')}${renderDirectory({items:townListings,pageSize:3,filters:'town',mapBounds:[-114.71,47.58,-114.64,47.64]})}</div>
      <aside class="br-page-aside">${heading('Additional information')}<h3>Visitor information</h3>${links([['Glacier Country','https://glaciermt.com'],['Hot Springs Chamber',townListings[2].website]])}
      ${practicalInfo({title:'Quick facts',rows:[['Population','558'],['Elevation','2,831 feet'],['Region','Glacier Country']]})}
      <h3>Nearby towns</h3>${links(nearby.map(([name,distance])=>[name+' · '+distance,mt+'/cities-towns/'+name.toLowerCase()]))}</aside></div>`) + resources() + newsletter();
}

function listing() {
  // The provider gallery starts with the exterior. Lead with the actual lap pool as the Figma example specifies.
  const photos = [
    {src:media.symesGallery3,alt:'A rectangular outdoor pool has a handrail at the steps and towels along the fence.',caption:'The lap pool'},
    {src:media.symes,alt:'The cream-colored Symes Hotel facade has a green roofline and the hotel name above its entrance.',caption:'The hotel entrance'},
    {src:media.symesGallery2,alt:'Guests soak in a fenced outdoor pool beside a smaller round tub.',caption:'The mineral pools'},
    {src:media.symesGallery4,alt:'A green partition stands beside white dining tables in a coral-colored room.',caption:'Inside the dining room'},
    {src:media.symesGallery5,alt:'Set tables and white chairs line the hotel dining room beneath hanging lights.',caption:'Tables at the hotel'},
    {src:media.symesGallery6,alt:'A roadside sign reads Historic Symes Hot Springs Hotel & Mineral Baths.',caption:'The hotel sign'}
  ];
  const map='https://maps.google.com/?q=47.609830982352534,-114.67195423862304';
  const nearby=townListings.slice(0,4).map(item=>travelCard({kind:'image-link',title:item.title,image:item.image,href:item.href,eyebrow:item.category,action:''}));
  return section(`<div class="br-page-split br-page-split--listing"><div><h1 class="br-page-title">Symes Hot Springs Hotel &amp; Mineral Baths</h1>
      <p class="br-pilot-kicker">Restaurant · Hotel/motel · Hot springs resort | Hot Springs</p><p class="br-page-lead">The Symes has welcomed guests since 1928. Its outdoor mineral pools are open year-round. Stay in the hotel, an apartment or a cabin.</p>
      <p>32 rooms · 7 apartments · 9 cabins</p><p>${link(['Own or manage this listing?','https://business.visitmt.com/'])}</p>
      <h2 class="br-page-heading">Contact the hotel</h2><address>${links([['209 Wall St., Hot Springs, MT 59845',map],['Hotel website','https://www.symeshotsprings.com'],['symes@hotsprgs.net','mailto:symes@hotsprgs.net'],['406-741-2361','tel:+14067412361'],['Hot Springs, Montana',sources['hot-springs']]])}</address></div>
      <div>${gallery({photos})}</div></div>`) +
    section(`<nav aria-label="Listing information">${links([['Activities','#activities'],['Services','#services'],['Directions','#directions']])}</nav>
      <div class="br-page-info-grid"><section id="activities">${heading('Activities')}<ul><li>Hot springs</li><li>Swimming</li><li>Water recreation</li><li>Family reunions</li><li>Weddings</li></ul></section>
      <section id="services">${heading('Services')}<ul><li>Outdoor pool and hot tub</li><li>Restaurant and breakfast</li><li>Sauna and spa</li><li>Internet access</li><li>Pets allowed</li></ul></section>
      <section id="directions">${heading('Directions')}<p>Hot Springs is off Montana Highway 28 between Plains and Elmo. The hotel is on Wall Street.</p>${link(['Get directions',map])}</section></div>`,'br-page-band--paper') +
    section(heading('Places nearby')+cardGrid(nearby,4)) + resources() + newsletter();
}

export const pages = [
  page('home','Visit Montana home','A campaign hero, local stories, rodeo feature and newsletter in the statewide site shell.','3:2314',home()),
  page('things-to-do','Things To Do','A photo mosaic, searchable activity directory, trip ideas and related activities.','3:2644',things()),
  page('central-montana-itinerary','Three days in Central Montana','A route locator, practical travel information and a day-by-day itinerary.','3:2955',itinerary()),
  page('makoshika-state-park','Makoshika State Park','A place detail with a map, a text alternative and practical park information.','3:3258',park()),
  page('events','Montana events','A dated calendar snapshot with filters, category cards, empty results and incremental loading.','3:3450',events()),
  page('hot-springs','Hot Springs business directory','Five Hot Springs businesses with filterable results, map links, visitor resources and local facts.','35:6150',directory()),
  page('symes-hot-springs','Symes Hot Springs Hotel & Mineral Baths','A lodging listing with a six-photo gallery, hotel contacts, amenities and nearby businesses.','35:6842',listing())
];
