import {renderEventCard, directoryCard, eventCategories} from './travel.mjs';

// Menu labels, destinations and editorial thumbnails from the public VisitMT header.
const navigationGroups = [
  {
    key: "things", title: "Things To Do", href: "https://visitmt.com/things-to-do",
    featured: [
      ["Rodeo", "https://visitmt.com/rodeo", "https://a-us.storyblok.com/f/1022578/2500x1667/083ee47702/l1100320.jpg/m/600x360/filters:quality(50)"],
      ["Off-Highway Vehicles", "https://visitmt.com/things-to-do/ohv", "https://a-us.storyblok.com/f/1022578/5272x3948/d6ce57f292/250703_leslie-hittmeier-commerce-spring-belt-70.jpg/m/600x360/filters:quality(50)"],
      ["Camping", "https://visitmt.com/things-to-do/camping", "https://a-us.storyblok.com/f/1022578/2229x1777/35214a790d/dsc08995.jpg/m/600x360/filters:quality(50)"],
      ["Fishing", "https://visitmt.com/things-to-do/fishing", "https://a-us.storyblok.com/f/1022578/5472x3648/150ac468a0/fishing_backup_image.jpg/m/600x360/filters:quality(50)"],
      ["Water Recreation", "https://visitmt.com/things-to-do/water-recreation", "https://a-us.storyblok.com/f/1022578/3000x2247/6f69e436e1/250708_leslie-hittmeier-commerce-spring-nwmt-311.jpg/m/600x360/filters:quality(50)"],
      ["Trip Ideas", "https://visitmt.com/trip-ideas", "https://a-us.storyblok.com/f/1022578/2500x1805/3533e8e658/hittmeier_brandmt_july23-44-edit.jpg/m/600x360/filters:quality(50)"]
    ],
    aside: [
      ["Festival of Trees - Our Largest Yearly Event", "https://visitmt.com/events/festival-of-trees-our-largest-yearly-event-56136"],
      ["Montana Griz Women's Basketball vs Northern Arizona", "https://visitmt.com/events/montana-griz-womens-basketball-vs-northern-arizona-56380"],
      ["Bigfork Shopping Spectacular", "https://visitmt.com/events/bigfork-shopping-spectacular-56189"],
      ["Disney's Frozen The Broadway Musical-Premiere Party", "https://visitmt.com/events/disneys-frozen-the-broadway-musical-premiere-party-53403"],
      ["Daniels County Chamber Christmas Stroll", "https://visitmt.com/events/daniels-county-chamber-christmas-stroll-51743"],
      ["Very Merry Weekend of Holiday Wonders", "https://visitmt.com/events/very-merry-weekend-of-holiday-wonders-56699"]
    ]
  },
  {
    key: "stay", title: "Where To Stay", href: "https://visitmt.com/where-to-stay",
    featured: [
      ["Ranches", "https://visitmt.com/where-to-stay/ranches", "https://a-us.storyblok.com/f/1022578/2200x1024/928913e107/sweet-grass-ranch_commerce_anna-smidt-44-1.jpg/m/600x360/filters:quality(50)"],
      ["Cabins", "https://visitmt.com/where-to-stay/cabins", "https://a-us.storyblok.com/f/1022578/5272x3948/1ce96725cd/dji_0596.jpg/m/600x360/filters:quality(50)"],
      ["Campgrounds", "https://visitmt.com/where-to-stay/campgrounds", "https://a-us.storyblok.com/f/1022578/2205x1707/f276c50d76/hittmeier_brandmt_sept23-406-2.jpg/m/600x360/filters:quality(50)"],
      ["Hot Springs", "https://visitmt.com/where-to-stay/hot-springs-resorts", "https://a-us.storyblok.com/f/1022578/4096x2730/949b1f1fbb/123a0721.jpg/m/600x360/filters:quality(50)"]
    ],
    aside: [
      ["Ranches", "https://visitmt.com/where-to-stay/ranches"],
      ["Lodges", "https://visitmt.com/where-to-stay/lodges"],
      ["Vacation Homes", "https://visitmt.com/where-to-stay/vacation-homes"],
      ["Hotels and Motels", "https://visitmt.com/where-to-stay/hotels-and-motels"],
      ["Campgrounds", "https://visitmt.com/where-to-stay/campgrounds"],
      ["Cabins", "https://visitmt.com/where-to-stay/cabins"],
      ["Bed and Breakfasts", "https://visitmt.com/where-to-stay/bed-and-breakfasts"],
      ["Resorts", "https://visitmt.com/where-to-stay/resorts"],
      ["Hot Springs", "https://visitmt.com/where-to-stay/hot-springs-resorts"]
    ]
  },
  {
    key: "plan", title: "Plan Your Trip", href: "https://visitmt.com/plan-your-trip",
    featured: [
      ["Three Days in Central Montana", "https://visitmt.com/trip-ideas/3-days-in-central-montana", "https://a-us.storyblok.com/f/1022578/640x640/ee89f04c83/helena-tower-rock-state-park-augusta-2.jpeg/m/600x360/filters:quality(50)"],
      ["Four Days West to East", "https://visitmt.com/trip-ideas/4-days-west-to-east", "https://a-us.storyblok.com/f/1022578/1700x1100/854fef1200/missouri-headwaters-state-park.jpeg/m/600x360/filters:quality(50)"],
      ["A Small-Town Montana Fly-Fishing Itinerary", "https://visitmt.com/trip-ideas/reel-in-relaxation-a-small-town-montana-fly-fishing-itinerary", "https://a-us.storyblok.com/f/1022578/5464x8192/87003095b5/123a0594_edit.jpg/m/600x360/filters:quality(50)"],
      ["Five Days in Eastern Montana", "https://visitmt.com/trip-ideas/5-days-in-eastern-montana", "https://a-us.storyblok.com/f/1022578/2048x1367/8d9a431ae6/lewistown.jpeg/m/600x360/filters:quality(50)"]
    ],
    aside: [
      ["Trip Ideas", "https://visitmt.com/trip-ideas"],
      ["Getting Around", "https://visitmt.com/plan-your-trip/getting-around"],
      ["Free Road Trip Pack", "https://visitmt.com/order-guidebooks"],
      ["Getting to Montana", "https://visitmt.com/plan-your-trip/getting-to-montana"],
      ["Contact Us", "https://visitmt.com/contact-us"],
      ["View flight connections", "https://www.flightconnections.com/"]
    ]
  },
  {
    key: "stories", title: "Montana Stories", href: "https://visitmt.com/stories",
    featured: [
      ["A Driving Passion: Montana Dog Sledder Charmayne Morrison", "https://visitmt.com/stories/a-driving-passion-montana-dog-sledder-charmayne-morrison", "https://a-us.storyblok.com/f/1022578/8192x5464/21cf568197/mt_2026_march_westyellowstone_dogsled_65.jpg/m/1400x900/filters:quality(75)"],
      ["Montana Knife Company: Made for the Hunt", "https://visitmt.com/stories/montana-knife-company-made-for-the-hunt", "https://a-us.storyblok.com/f/1022578/8256x5504/2935bbd994/im2026_mtcommerce_mkc_2146.jpg/m/1400x900/filters:quality(75)"],
      ["Montana Pro Snowmobiler Keith Curtis", "https://visitmt.com/stories/riding-where-the-mountains-meet-the-sky", "https://a-us.storyblok.com/f/1022578/2500x1667/36ad437a28/dsc00129.jpg/m/1400x900/filters:quality(75)"],
      ["Teton Pass Ski Resort: A Man, a Mountain and a Community", "https://visitmt.com/stories/teton-pass-ski-resort-a-man-a-mountain-and-a-community", "https://a-us.storyblok.com/f/1022578/4627x3085/7a2429d7d0/mt_2026_january_tetonpass_ski_49.jpg/m/1400x900/filters:quality(75)"],
      ["Great Divide Ski Area: A Family Affair", "https://visitmt.com/stories/great-divide-ski-area-a-family-affair", "https://a-us.storyblok.com/f/1022578/2500x1667/2f02b6c21a/mt_2026_february_greatdivideskiarea_ski_63.jpg/m/1400x900/filters:quality(75)"],
      ["Small Towns of Montana: Ovando and Marysville", "https://visitmt.com/stories/small-towns-of-montana-ovando-and-marysville", "https://a-us.storyblok.com/f/1022578/2254x1500/4f55cd16b4/lady-holding-a-pie-inside-the-stray-bullet-restaurant.jpg/m/1400x900/filters:quality(75)"]
    ],
    aside: [
      ["A Rich Vein of History: The World Museum of Mining in Butte, Montana", "https://visitmt.com/stories/the-world-museum-of-mining-in-butte-montana"],
      ["Biking in State Parks", "https://visitmt.com/stories/biking-in-state-parks"],
      ["Keeping Montana History Alive", "https://visitmt.com/stories/keeping-montana-history-alive"],
      ["Historic Montana Battlefields", "https://visitmt.com/stories/historic-montana-battlefields"],
      ["Read More Montana stories", "https://visitmt.com/stories"]
    ]
  },
];

const footerGroups = [
  { title: "Things To Do", href: "https://visitmt.com/things-to-do/", links: [
    ["Arts and Culture", "https://visitmt.com/things-to-do/arts-and-culture"],
    ["Events", "https://visitmt.com/events"],
    ["Restaurants and Dining", "https://visitmt.com/things-to-do/restaurants-and-dining"],
    ["History", "https://visitmt.com/things-to-do/history"],
    ["Outdoor Adventure", "https://visitmt.com/things-to-do/outdoor-adventure"],
    ["Shopping and Leisure", "https://visitmt.com/things-to-do/shopping-and-leisure"],
    ["Winter Activities", "https://visitmt.com/things-to-do/winter-activities"]
  ] },
  { title: "Places To Go", href: "https://visitmt.com/places-to-go/", links: [
    ["Cities and Towns", "https://visitmt.com/cities-towns"],
    ["Regions", "https://visitmt.com/places-to-go"],
    ["State and National Parks", "https://visitmt.com/things-to-do/state-and-national-parks"]
  ] },
  { title: "Where To Stay", href: "https://visitmt.com/where-to-stay/", links: [
    ["Bed and Breakfasts", "https://visitmt.com/where-to-stay/bed-and-breakfasts"],
    ["Cabins", "https://visitmt.com/where-to-stay/cabins"],
    ["Condos", "https://visitmt.com/where-to-stay/condos"],
    ["Hostels", "https://visitmt.com/where-to-stay/hostels"],
    ["Hot Springs", "https://visitmt.com/where-to-stay/hot-springs-resorts"],
    ["Hotels and Motels", "https://visitmt.com/where-to-stay/hotels-and-motels"],
    ["Lodges", "https://visitmt.com/where-to-stay/lodges"],
    ["Ranches", "https://visitmt.com/where-to-stay/ranches"],
    ["Resorts", "https://visitmt.com/where-to-stay/resorts"],
    ["Vacation Homes", "https://visitmt.com/where-to-stay/vacation-homes"]
  ] },
  { title: "Plan Your Trip", href: "https://visitmt.com/plan-your-trip/", links: [
    ["Trip Ideas", "https://visitmt.com/trip-ideas"],
    ["Download Montana Guidebooks", "https://visitmt.com/plan-your-trip/montana-guidebooks"],
    ["Getting to Montana", "https://visitmt.com/plan-your-trip/getting-to-montana"],
    ["Travel Alerts", "https://visitmt.com/plan-your-trip/travel-alerts"],
    ["Getting Around", "https://visitmt.com/plan-your-trip/getting-around"]
  ] },
  { title: "Indian Country", href: "https://visitmt.com/indian-country/", links: [
    ["Tribes", "https://visitmt.com/indian-country/tribes"],
    ["Guides and Tours", "https://visitmt.com/indian-country/indian-country-guides-and-tours"],
    ["Powwows & More", "https://visitmt.com/indian-country/indian-country-events"],
    ["Guidebook", "https://visitmt.com/indian-country/indian-country-guidebook"],
    ["Trips", "https://visitmt.com/indian-country/trips"]
  ] },
  { title: "Resources", href: "", links: [
    ["Montana Guidebooks", "https://visitmt.com/order-guidebooks"],
    ["Tour Operators", "https://commerce.mt.gov/Business/Programs-and-Services/Marketing/International-Marketing/Partner-Resources"],
    ["Travel Alerts", "https://visitmt.com/plan-your-trip/travel-alerts"],
    ["Press Room", "https://visitmt.com/press-room"],
    ["Digital Asset Access", "https://content.commercemt.gov/login.php?url=%2F&nocookies=true"],
    ["Montana Brand", "https://visitmt.com/montana-brand"]
  ] },
];

const footerLegal = [
  ["Related Links", "https://visitmt.com/about/related-links"],
  ["Public Agencies", "https://visitmt.com/about/public-agencies"],
  ["Privacy Policy", "https://visitmt.com/about/privacy-policy"],
  ["Governors Welcome", "https://visitmt.com/about/governors-welcome"],
  ["Business and Event Listings", "https://visitmt.com/about/business-listings"]
];

const mt = 'https://visitmt.com';
const escape = value => String(value ?? '').replace(/[&<>"']/g, char =>
  ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[char]));

function url(value, image = false) {
  const input = String(value || '').trim();
  try {
    const resolved = new URL(input, mt);
    if (!input || !['https:', 'http:', ...(image ? [] : ['tel:', 'mailto:'])].includes(resolved.protocol)) return '';
    return escape(input);
  } catch { return ''; }
}
const link = ([title, href]) => `<a href="${url(href)}">${escape(title)}</a>`;
const links = rows => `<ul class="pilot-links">${rows.map(item => `<li>${link(item)}</li>`).join('\n')}</ul>`;
const picture = (src, alt = '', eager = false) => src ? `<img src="${url(src, true)}" alt="${escape(alt)}" loading="${eager ? 'eager' : 'lazy'}" decoding="async">` : '';
const moreLinks = [['Places to Go', mt + '/places-to-go'], ['Indian Country', mt + '/indian-country'],
  ['Seasons', mt + '/seasons'], ['Press Room', mt + '/press-room']];
const icon = key => {
  const paths = {
    arrow: '<path d="M4 12h16m-6-6 6 6-6 6"/>',
    Facebook: '<circle cx="12" cy="12" r="10" fill="currentColor" stroke="none"/><path d="M13 21V11c0-3 1-5 4-5h1m-8 7h7" stroke="white" stroke-width="2"/>',
    X: '<path d="M4 3h4l12 18h-4zM20 3 4 21"/>',
    YouTube: '<rect x="1" y="4" width="22" height="16" rx="4" fill="currentColor" stroke="none"/><path d="m10 8 6 4-6 4z" fill="white" stroke="none"/>',
    Instagram: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/>',
    menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
    search: '<circle cx="10" cy="10" r="6.5"/><path d="m15 15 6 6"/>',
    book: '<path d="M12 6c-3-2-7-2-10-1v14c4-1 8-1 10 1 2-2 6-2 10-1V5c-3-1-7-1-10 1zm0 0v14"/>',
    phone: '<path d="m5 3 4 1 1 5-2 2c1 2 3 4 5 5l2-2 5 1 1 4c-1 3-5 3-8 1C7 17 3 12 2 7c0-2 1-4 3-4z"/>',
    mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m3 6 9 7 9-7"/>'
  };
  return `<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${paths[key]}</svg>`;
};

export function renderMegaMenu(key = 'things') {
  const group = navigationGroups.find(section => section.key === key) || navigationGroups[0];
  const aside = {things:'Montana Events',stay:'Lodging',plan:'Trip planning',stories:'More Stories'};
  return `<div class="mega">
  <a class="mega-title" href="${url(group.href)}">${escape(group.title)}</a>
  <div class="mega-columns">
    <div><p class="pilot-kicker">Featured</p><ul class="mega-tiles">${group.featured.map(([title,href,src]) => `<li><a href="${url(href)}">${picture(src)}<span>${escape(title)}</span></a></li>`).join('\n')}</ul></div>
    <div class="mega-aside"><p class="pilot-kicker">${key === 'things' ? link([aside[key], mt+'/events']) : escape(aside[key])}</p>${links(group.aside)}</div>
  </div>
</div>`;
}

export function renderHeader({ openMenu = '' } = {}) {
  const panel = (label, summary, content, klass = '') => `<details data-br-panel class="nav-item ${klass}"${label === openMenu ? ' open' : ''}><summary aria-label="${escape(label)}">${summary}</summary>${content}</details>`;
  const panels = navigationGroups.map(group => {
    const items = group.key === 'things' ? [...group.featured, ['Events', mt+'/events']]
      : group.key === 'stories' ? group.featured : group.aside;
    const all = {things:'All Things To Do',stay:'All Lodging',plan:'All Trip Planning',stories:'All Montana Stories'};
    const mobile = `<div class="nav-mobile-panel">${links([...items,[all[group.key],group.href]])}</div>`;
    return panel(group.title, escape(group.title), renderMegaMenu(group.key)+mobile);
  }).join('\n');
  const search = `<form class="nav-search" role="search" action="${mt}/search" method="get"><label>Search Visit Montana <input type="search" name="keyword" required></label><button class="button -pilot" type="submit">Search</button></form>`;
  return `<header class="site-header" x-data="brNavigation"${openMenu ? ' x-init="mobileOpen = true"' : ''} @toggle.capture="opened($event)" @keydown.escape.stop="close()" @click.outside="dismiss()" @focusout="if (!$el.contains($event.relatedTarget)) dismiss()" x-id="['primary-nav']">
  <div class="nav" :data-menu-open="mobileOpen ? 'true' : 'false'">
    <a class="nav-home" href="${mt}/" aria-label="Visit Montana home">${picture(mt+'/images/logo.svg', '', true)}</a>
    <button type="button" class="nav-toggle" x-ref="menu" :aria-controls="$id('primary-nav')" :aria-expanded="mobileOpen" @click="toggleMobile()">${icon('menu')}<span>Menu</span></button>
    <nav class="nav-links" aria-label="Visit Montana primary" :id="$id('primary-nav')">
      <a class="nav-resident" href="${mt}/montana">Montanans</a>
      ${panels}
      ${panel('Search',icon('search')+'<span class="nav-compact-label">Search</span>',search,'nav-utility -search')}
      ${panel('More',icon('menu')+'<span class="nav-compact-label">More</span>',`<div class="nav-more">${links(moreLinks)}</div>`,'nav-utility -more')}
    </nav>
  </div>
</header>`;
}

export function renderFooter() {
  const columns = [[0,1], [2], [3,4], [5]];
  const group = ({title, href, links: destinations}) => `<section class="site-footer-group">
    <h2 class="site-footer-heading">${href ? link([title,href]) : escape(title)}</h2>${links(destinations)}</section>`;
  const socials = [['Facebook','https://www.facebook.com/visitmontana'],['X','https://twitter.com/visitmontana'],['YouTube','https://www.youtube.com/@visit.montana'],['Instagram','https://www.instagram.com/visitmontana/']];
  return `<footer class="site-footer">
  <div aria-hidden="true" class="site-footer-horizon">${picture(mt+'/images/accent-left.svg')}${picture(mt+'/images/accent-right.svg')}</div>
  <div class="site-footer-body">
    <a class="site-footer-logo" href="${mt}/">${picture(mt+'/images/montana-logo-horizontal-black.svg','Visit Montana home')}</a>
    <div class="site-footer-identity">${link(['Contact Us',mt+'/contact-us'])}${link(['(800) 847-4868','tel:8008474868'])}
      <nav aria-label="Visit Montana social media"><ul class="pilot-links">${socials.map(([label, href])=>`<li><a href="${url(href)}" aria-label="${label}">${icon(label)}</a></li>`).join('')}</ul></nav>
    </div>
    <nav aria-label="Visit Montana footer" class="site-footer-groups">${columns.map(column=>`<div>${column.map(i=>group(footerGroups[i])).join('')}</div>`).join('')}</nav>
  </div>
  <nav class="site-footer-legal" aria-label="Legal and public information">${links(footerLegal)}</nav>
</footer>`;
}

export function renderContact() {
  return `<nav class="quick-contact" aria-label="Travel assistance">
  <a href="${mt}/order-guidebooks">${icon('book')}Get Guidebooks</a>
  <a href="tel:8008474868">${icon('phone')}(800) 847-4868</a>
  <a href="${mt}/contact-us">${icon('mail')}Contact Us</a>
</nav>`;
}

function heading(level, text) {
  const tag = 'h' + Math.min(6,Math.max(1,parseInt(level,10) || 2));
  return `<${tag} class="pilot-title">${escape(text)}</${tag}>`;
}
const highlightImage = 'https://a-us.storyblok.com/f/1022578/2000x3000/183036dd72/250703_leslie-hittmeier-commerce-spring-belt-526.jpg/m/800x600/filters:quality(75)';
const roadImage = 'https://a-us.storyblok.com/f/1022578/2500x1805/3533e8e658/hittmeier_brandmt_july23-44-edit.jpg/m/1400x900/filters:quality(75)';

function feature(kind, options) {
  const {eyebrow,title,description,label,href,image,alt,level} = options;
  return `<section class="feature -${kind}">
  <div class="feature-copy"><p class="pilot-kicker">${escape(eyebrow)}</p>${heading(level,title)}
    <p>${escape(description)}</p>${href && label ? `<a class="${kind === 'highlight' ? 'link' : 'button -primary -white -with-icon'}" href="${url(href)}">${escape(label)} ${icon('arrow')}</a>` : ''}</div>
  <div class="feature-media">${picture(image,alt,kind === 'campaign')}</div>
</section>`;
}
export function renderCampaignHero(options = {}) {
  return feature('campaign', {eyebrow:'On the road',title:'Take the long way.',description:'Leave time for the small towns between here and there.',label:'Find a road trip',href:mt+'/trip-ideas',image:roadImage,alt:'',level:2,...options});
}
export function renderEditorialHighlight(options = {}) {
  return feature('highlight', {eyebrow:'Belt, Montana',title:'Room along the rail.',description:'At the Belt rodeo, some of the best stories come from the people standing next to you.',label:'See Montana rodeos',href:mt+'/rodeo',image:highlightImage,alt:'',level:2,...options});
}
export function renderEditorialIntro(options = {}) {
  const {eyebrow,title,description,label,href,level} = {eyebrow:'History',title:'Start at the river.',description:'Walk the levee in Fort Benton. The Missouri runs along one side. On the other are the streets and storefronts of a town built beside it.',label:'Get to know Fort Benton',href:mt+'/cities-towns/fort-benton',level:2,...options};
  return `<section class="editorial-intro"><div><p class="pilot-kicker">${escape(eyebrow)}</p>${heading(level,title)}</div><div><p>${escape(description)}</p>${label && href ? link([label,href]) : ''}</div></section>`;
}
export function renderStoryCollection(options = {}) {
  const stories = [
    {eyebrow:'Ovando', title:'The Brand Bar Museum', href:mt+'/stories/small-towns-of-montana-ovando-and-marysville', image:'https://a-us.storyblok.com/f/1022578/3467x2492/ce5fc69404/dsc_5065-16.jpg/m/800x600/filters:quality(75)'},
    {eyebrow:'Rodeo', title:'A seat by the rail', href:mt+'/rodeo', image:highlightImage},
    {eyebrow:'On the water', title:'A day on the Judith', href:mt+'/things-to-do/fishing', image:navigationGroups[0].featured[3][2]}
  ];
  const {eyebrow,title,items=stories,label,href} = {eyebrow:'Montana Stories',title:'From around the state',label:'All Montana stories',href:mt+'/stories',...options};
  return `<section class="story-collection"><p class="pilot-kicker">${escape(eyebrow)}</p>${heading(2,title)}
  <ul class="module-grid">${items.map(item=>`<li><a class="card -story" href="${url(item.href)}">${picture(item.image,item.alt)}<span class="card-body"><span class="pilot-kicker">${escape(item.eyebrow)}</span><strong>${escape(item.title)}</strong></span></a></li>`).join('\n')}</ul>
  ${label && href ? link([label,href]) : ''}
</section>`;
}

export function renderNewsletter(options = {}) {
  const {eyebrow='The Montana newsletter',title='News from the road',description='Get Montana stories, local events and trip ideas in your inbox.',button='Sign up'} = options;
  const action = url(options.action || '');
  const csrf = options.csrf ? `<input type="hidden" name="_token" value="${escape(options.csrf)}">` : '';
  return `<section class="newsletter" x-data="brNewsletter" x-id="['name-error','email-error']"><div><p class="pilot-kicker">${escape(eyebrow)}</p>${heading(2,title)}<p>${escape(description)}</p></div>
  <form ${action ? `action="${action}" method="post"` : 'data-demo method="dialog"'} @submit.prevent="submit($event)">
    ${csrf}<div class="pilot-fields"><label>Name <input name="name" autocomplete="name" placeholder="Your name" required :aria-invalid="!!errors.name" :aria-describedby="errors.name ? $id('name-error') : null" @input="if (errors.name) validate($event.target)"><span class="catalog-error" :id="$id('name-error')" x-text="errors.name"></span></label><label>Email address <input name="email" type="email" autocomplete="email" placeholder="you@example.com" required :aria-invalid="!!errors.email" :aria-describedby="errors.email ? $id('email-error') : null" @input="if (errors.email) validate($event.target)"><span class="catalog-error" :id="$id('email-error')" x-text="errors.email"></span></label></div>
    <button class="button -primary -white -with-icon" type="submit" :disabled="busy">${escape(button)} ${icon('arrow')}</button>
    <p role="status" aria-live="polite" x-text="status"></p>
  </form></section>`;
}

// Public Montana calendar snapshot, Dec. 2, 2026. Bind fresh records in Pilot.
export const eventFixtures = [
  {"title": "Youth Forward", "category": "Community", "categories": ["Community"], "city": "Missoula", "start": "2026-12-02", "end": "2026-12-02", "featured": false, "href": "https://visitmt.com/events/youth-forward-56198"},
  {"title": "Festival of Trees - Our Largest Yearly Event", "category": "Arts & Culture", "categories": ["Arts & Culture", "Festivals", "Family"], "city": "Helena", "start": "2026-12-02", "end": "2026-12-06", "featured": false, "href": "https://visitmt.com/events/festival-of-trees-our-largest-yearly-event-56136"},
  {"title": "Bigfork Shopping Spectacular", "category": "Community", "categories": ["Community"], "city": "Bigfork", "start": "2026-12-03", "end": "2026-12-03", "featured": false, "href": "https://visitmt.com/events/bigfork-shopping-spectacular-56189"},
  {"title": "Daniels County Chamber Christmas Stroll", "category": "Festivals", "categories": ["Festivals", "Family", "Community"], "city": "Scobey", "start": "2026-12-03", "end": "2026-12-03", "featured": false, "href": "https://visitmt.com/events/daniels-county-chamber-christmas-stroll-51743"},
  {"title": "Disney's Frozen The Broadway Musical-Premiere Party", "category": "Music", "categories": ["Music", "Arts & Culture", "Food & Drink", "Festivals", "Community"], "city": "Missoula", "start": "2026-12-03", "end": "2026-12-03", "featured": false, "href": "https://visitmt.com/events/disneys-frozen-the-broadway-musical-premiere-party-53403"},
  {"title": "Montana Griz Women's Basketball vs Northern Arizona", "category": "Family", "categories": ["Family", "Sports", "Community"], "city": "Missoula", "start": "2026-12-03", "end": "2026-12-03", "featured": false, "href": "https://visitmt.com/events/montana-griz-womens-basketball-vs-northern-arizona-56380"},
  {"title": "First Friday - Downtown Missoula", "category": "Arts & Culture", "categories": ["Arts & Culture", "Food & Drink", "Festivals", "Family", "Markets", "Community"], "city": "Missoula", "start": "2026-12-04", "end": "2026-12-04", "featured": true, "href": "https://visitmt.com/events/first-friday-downtown-missoula-56295"},
  {"title": "Livingston Christmas Stroll", "category": "Festivals", "categories": ["Festivals", "Family"], "city": "Livingston", "start": "2026-12-04", "end": "2026-12-04", "featured": false, "href": "https://visitmt.com/events/livingston-christmas-stroll-55631"},
  {"title": "406 Flea Market", "category": "Food & Drink", "categories": ["Food & Drink", "Family", "Markets", "Community"], "city": "Bozeman", "start": "2026-12-04", "end": "2026-12-04", "featured": false, "href": "https://visitmt.com/events/406-flea-market-56196"},
  {"title": "2026-2027 Winter Opening Day!", "category": "Community", "categories": ["Community"], "city": "Whitefish", "start": "2026-12-04", "end": "2026-12-04", "featured": false, "href": "https://visitmt.com/events/2026-2027-winter-opening-day-56404"},
  {"title": "Crazy Mountain Christmas - Big Timber", "category": "Food & Drink", "categories": ["Food & Drink", "Festivals", "Family", "Community"], "city": "Big Timber", "start": "2026-12-04", "end": "2026-12-04", "featured": false, "href": "https://visitmt.com/events/crazy-mountain-christmas-big-timber-56071"},
  {"title": "First Friday at Missoula Art Museum", "category": "Community", "categories": ["Community"], "city": "Missoula", "start": "2026-12-04", "end": "2026-12-04", "featured": false, "href": "https://visitmt.com/events/first-friday-at-missoula-art-museum-56667"},
  {"title": "Showcase of the Chefs Apres Ski Party", "category": "Community", "categories": ["Community"], "city": "Whitefish", "start": "2026-12-08", "end": "2026-12-08", "featured": false, "href": "https://visitmt.com/events/showcase-of-the-chefs-apres-ski-party-56572"},
  {"title": "First Friday - Downtown Missoula", "category": "Arts & Culture", "categories": ["Arts & Culture", "Food & Drink", "Festivals", "Family", "Markets", "Community"], "city": "Missoula", "start": "2027-01-01", "end": "2027-01-01", "featured": true, "href": "https://visitmt.com/events/first-friday-downtown-missoula-56296"},
];

export const directoryFixtures = [
  {title:'LaRue Hot Springs Museum',category:'Museum',region:'Glacier Country',city:'Hot Springs',address:'166 State Highway 77, Hot Springs, MT',href:mt+'/listing/larue-hot-springs-museum-22377',image:'https://s3-us-west-2.amazonaws.com/montana-surveytoolimages/general/full-size/638436904211480638.jpg'},
  {title:'Sophia Springs Lodging and RV Park',category:'Lodging',region:'Glacier Country',city:'Hot Springs',address:'210 Third Ave. N., Hot Springs, MT',href:mt+'/listing/sophia-springs-lodging-and-rv-park-20372',image:'https://s3-us-west-2.amazonaws.com/montana-surveytoolimages/general/full-size/638400654873664495.jpg'},
  {title:'Hot Springs Chamber of Commerce',category:'Visitor services',region:'Glacier Country',city:'Hot Springs',href:mt+'/listing/hot-springs-chamber-of-commerce-2077',image:'https://s3-us-west-2.amazonaws.com/montana-surveytoolimages/general/full-size/0503h.jpg'},
  {title:"Alameda's Hot Springs",category:'Lodging',region:'Glacier Country',city:'Hot Springs',address:'308 N. Spring St., Hot Springs, MT',href:mt+'/listing/alamedas-hot-springs-1259',image:'https://s3-us-west-2.amazonaws.com/montana-surveytoolimages/general/full-size/639068293474578610.jpg'},
  {title:'Symes Hot Springs Hotel & Mineral Baths',category:'Lodging',region:'Glacier Country',city:'Hot Springs',address:'209 Wall St., Hot Springs, MT',href:mt+'/listing/symes-hot-springs-hotel-mineral-baths-481',image:'https://s3-us-west-2.amazonaws.com/montana-surveytoolimages/general/full-size/635857843511765469.jpg'}
];

function fieldSelect(label, key, placeholder, values) {
  return `<label>${label} <select name="${key}" x-model="${key}"><option value="">${placeholder}</option>${[...new Set(values.filter(Boolean))].sort().map(value => `<option value="${escape(value)}">${escape(value)}</option>`).join('')}</select></label>`;
}
function catalogFilters(items, isEvent) {
  const categories = items.flatMap(item => item.categories || [item.category]);
  const panelId = "$id('filter-panel')";
  const toggle = `<button class="button -pilot" type="button" x-ref="filtersToggle" :aria-expanded="panel" :aria-controls="${panelId}" @click="toggleFilters()" x-text="panel ? 'Close filters' : 'Filters'">Filters</button>`;
  const clear = `<button class="button -pilot" type="button" @click="clear()">Clear</button>`;
  const keyword = `<label>${isEvent ? 'Search' : 'Keyword'}<input type="search" name="keyword" x-model="keyword" placeholder="${isEvent ? 'Event name or keyword' : 'Search places and activities'}"></label>`;
  const category = fieldSelect(isEvent ? 'Category' : 'Type','category',isEvent ? 'All categories' : 'All types',categories);
  if (!isEvent) return `<form class="catalog-filters needs-alpine" @submit.prevent="apply()" x-id="['filter-panel']">
    <div class="pilot-fields catalog-fields">${keyword}
      <div class="catalog-options" x-show="panel" :id="${panelId}">${category}${fieldSelect('Region','region','All regions',items.map(i=>i.region))}</div>
      <div class="catalog-tools">${toggle}<button type="submit" class="button -primary -white -with-icon">Search ${icon('arrow')}</button>
        <button class="button -pilot" type="button" x-cloak x-show="keyword || category || region || announcement" @click="clear()">Clear</button></div>
    </div></form>`;
  const presets = [['featured','Featured'],['weekend','This weekend'],['week','Next week'],['month','Next month']];
  return `<form class="catalog-filters needs-alpine" @submit.prevent="apply()" @keydown.escape="if (panel && $refs.filtersToggle.offsetWidth) toggleFilters()" x-id="['filter-panel', 'date-error']">
    <div class="catalog-presets" role="group" aria-label="Quick event filters">${presets.map(([value,label])=>`<button class="button -pilot -filter-preset" type="button" :aria-pressed="preset === '${value}'" @click="setPreset('${value}')">${value === 'featured' ? '<span aria-hidden="true">★</span> ' : ''}${label}</button>`).join('')}</div>
    <div class="catalog-options" :id="${panelId}" x-show="panel">
      <div class="pilot-fields" @input.debounce.250ms="apply()" @change="apply()">${keyword}
        ${fieldSelect('City','city','All cities and towns',items.map(i=>i.city))}${category}
        <div class="catalog-dates"><span>Dates</span><details><summary x-text="from || until ? 'Date range' : 'All dates'">All dates</summary>
          <div class="pilot-fields"><label>From <input type="date" name="from" x-model="from" @change="setDates()"></label><label>Through <input x-ref="until" type="date" name="until" x-model="until" @change="setDates()" :aria-invalid="error ? 'true' : 'false'" :aria-describedby="error ? $id('date-error') : null"></label></div>
        </details></div>
      </div><p class="catalog-error" :id="$id('date-error')" role="alert" x-text="error"></p>
    </div>
    <div class="catalog-tools">${toggle}${clear}</div>
  </form>`;
}

function record(item, isEvent) {
  const meta = {category:item.category,categories:item.categories?.join('|'),region:item.region,city:item.city,start:item.start,end:item.end || item.start,featured:!!item.featured,search:[item.title,item.category,...(item.categories || []),item.region,item.city].filter(Boolean).join(' ')};
  const attrs = Object.entries(meta).filter(([,val])=>val !== undefined).map(([key,val])=>`data-${key}="${escape(val)}"`).join(' ');
  const lat = Number(item.latitude), lon = Number(item.longitude);
  const hasLocation = item.latitude != null && item.longitude != null && Number.isFinite(lat) && Number.isFinite(lon) && Math.abs(lat)<=90 && Math.abs(lon)<=180;
  const mapHref = hasLocation ? `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lon}#map=14/${lat}/${lon}` : 'https://www.openstreetmap.org/search?query='+encodeURIComponent([item.address || item.title,item.city,'Montana'].filter(Boolean).join(', '));
  const panel = isEvent ? '' : `<div class="location-row" x-cloak x-show="view === 'map'"><strong>${link([item.title,item.href])}</strong><span>${escape(item.address || item.city)}</span>${link(['View '+item.title+' on a map',mapHref])}</div>`;
  const categoryKey = Object.hasOwn(eventCategories, item.category) ? item.category
    : Object.keys(eventCategories).find(key => eventCategories[key] === item.category) || 'default';
  const card = isEvent ? renderEventCard({...item, category:categoryKey, categoryLabel:item.categoryLabel || eventCategories[categoryKey]}) : directoryCard({...item, address:item.address || item.city,categories:item.categories || [item.category].filter(Boolean)});
  return `<li data-br-result ${attrs}>${isEvent ? card : `<div x-show="view === 'grid'">${card}</div>${panel}`}</li>`;
}

function townFilters() {
  const choices = [['All',''],['Places to stay','Places to stay'],['Things to do','Things to do']];
  return `<fieldset class="catalog-town-filters needs-alpine"><legend>Filter by type</legend><div class="catalog-presets">
    ${choices.map(([label,value])=>`<button class="button -pilot" type="button" :aria-pressed="category === '${value}'" @click="category = '${value}'; apply()"><span aria-hidden="true" x-show="category === '${value}'">✓ </span>${label}</button>`).join('')}
  </div></fieldset>`;
}

function catalogView({items, pageSize, showFilters, today, isEvent, mapBounds, town, previewFilters}) {
  const unit = isEvent ? 'event' : 'result';
  const label = isEvent ? 'Montana events' : 'Business directory';
  const safeBounds = Array.isArray(mapBounds) && mapBounds.length === 4 && mapBounds.every(Number.isFinite) ? mapBounds : [-116.05,44.35,-104.02,49.0];
  const mapSrc = 'https://www.openstreetmap.org/export/embed.html?bbox='+encodeURIComponent(safeBounds.join(','))+'&layer=mapnik';
  const mapView = isEvent || town ? '' : `<div class="catalog-view needs-alpine" role="group" aria-label="Directory view"><button class="button -pilot" type="button" :aria-pressed="view === 'grid'" @click="view = 'grid'">Grid</button><button class="button -pilot" type="button" :aria-pressed="view === 'map'" @click="view = 'map'">Map</button></div>`;
  const embed = isEvent || town ? '' : `<template x-if="view === 'map' && matches.length"><div class="catalog-map"><iframe title="Directory area map" loading="lazy" src="${url(mapSrc)}"></iframe><p>Open an individual result on the map using the list below.</p></div></template>`;
  return `<section class="catalog ${isEvent ? '-events' : ''}" aria-label="${label}" x-data="brCatalog" data-unit="${unit}" data-page-size="${Math.max(1, Number(pageSize) || 6)}"${today ? ` data-today="${escape(today)}"` : ''}>
  ${showFilters ? (town ? townFilters() : catalogFilters(items,isEvent)) : ''}
  <div class="catalog-results"${previewFilters ? ' x-cloak x-show="announcement"' : ''}>
    <div class="catalog-heading"><h3 x-text="countText()">${items.length} ${unit}${items.length===1?'':'s'}</h3>${mapView}</div>
    <span class="-sr-only" role="status" aria-live="polite" aria-atomic="true" x-text="announcement"></span>
    ${embed}
    <ul class="module-grid" :class="view === 'map' ? '-list' : ''">${items.map(item=>record(item,isEvent)).join('\n')}</ul>
    <p x-cloak x-show="matches.length === 0">No ${unit}s match your filters.${showFilters?' Clear the filters to see all results.':''}</p>
    <button class="button -pilot catalog-more" x-cloak x-show="visibleCount < matches.length" type="button" @click="loadMore()">Load more ${unit}s</button>
  </div>
</section>`;
}
export function renderEvents(options = {}) {
  const {items=eventFixtures, pageSize=6, today=items === eventFixtures ? '2026-12-02' : '',showFilters=true} = options;
  return catalogView({items,pageSize,today,showFilters,previewFilters:options.previewFilters,isEvent:true});
}
export function renderDirectory(options = {}) {
  const {items=directoryFixtures,pageSize=3,showFilters=true,mapBounds=items===directoryFixtures ? [-114.70,47.58,-114.64,47.63] : undefined} = options;
  return catalogView({items,pageSize,showFilters,mapBounds,previewFilters:options.previewFilters,isEvent:false,town:options.filters === 'town'});
}

// Small theme recipes show how Pilot can customize a module through Orca's modifiers.
const recipes = {
  'site-header': '.trip-header .nav-home {\n  .-inline-flex();\n  align-items: center;\n  min-height: 44px;\n}',
  'mega-menu': '.mega-aside .pilot-links a {\n  .-inline-block();\n  min-height: 24px;\n}',
  'site-footer': '.winter-footer .site-footer-groups {\n  .-padding-vertical();\n  .-border-bottom();\n}',
  'campaign-hero': '.winter-hero .feature-copy {\n  .-big-sky-blue-bg();\n  .-white();\n  .pilot-kicker { .-white(); }\n}',
  'editorial-highlight': '.local-story .feature-media img {\n  .-object-cover();\n  object-position: 60% center;\n}',
  'story-collection': '.story-feed .card.-story {\n  .-white-bg();\n  .-shadow-small();\n}',
  'directory-filters': '.town-directory .catalog-filters {\n  .-padding-20();\n  .-instate-light-bg();\n}',
  'directory-results': '.town-directory .location-row {\n  .-border-bottom();\n  .-padding-vertical();\n}',
  'events-search': '.calendar .button.-filter-preset[aria-pressed="true"] {\n  .-treasure-state-gold-bg();\n  .-black();\n}',
  'newsletter-signup': '.newsletter-block .newsletter {\n  .-instate-light-bg();\n  .-padding-20();\n}',
  'editorial-introduction': '.trip-introduction .pilot-kicker {\n  .-caps();\n  .-space-1();\n  .-sapphire-green();\n}'
};
const moduleEntry = (id,title,figma,selector,description,usage,html,less) => ({
  id,title,figma,group:'Pilot modules',description,usage,html,
  less:less || recipes[id] || `.trip-page ${selector} {\n  .-margin-bottom();\n}`
});
export const pilot = [
  moduleEntry('site-header','Site header','3:1465','.site-header','The current Visit Montana masthead with a resident link, four primary disclosures, search and More.','Pair with the page skip link and main landmark. The compact menu follows container width. Escape closes the open panel and restores focus.',renderHeader()),
  moduleEntry('mega-menu','Mega menu','3:1514','.mega','An editorial navigation panel with linked photo tiles and current calendar destinations.','The header supplies the native details disclosure. Render its panel with Things To Do, Where To Stay, Plan Your Trip or Montana Stories.',renderHeader({ openMenu: 'Things To Do' })),
  moduleEntry('site-footer','Site footer','3:1577','.site-footer','Public Visit Montana sections, visitor resources, contact, social and legal links.','Use one footer landmark at the end of the page. The directory stacks into a single column at narrow widths.',renderFooter()),
  moduleEntry('campaign-hero','Campaign hero','3:1600','.feature.-campaign','An editorial headline and call to action beside a full-bleed photograph.','Choose an h1 for the main page title or h2 for a campaign module. Supply meaningful alt text when the image communicates extra information.',renderCampaignHero()),
  moduleEntry('editorial-highlight','Editorial highlight','3:1623','.feature.-highlight','A photo and a story from a Montana community, with one direct action.','Use the headline for the story and the action label for the destination. Preserve the reading order when the panel stacks.',renderEditorialHighlight()),
  moduleEntry('story-collection','Story collection','3:1734','.story-collection','A short collection of linked stories drawn from the Pilot editorial feed.','Every tile has one link with a descriptive title. Use empty image alt text when the neighboring text supplies the full link purpose.',renderStoryCollection()),
  moduleEntry('directory-filters','Directory filters','3:1788','.catalog-filters','Search the Hot Springs directory by keyword, type and region.','The filter and results modules share a brCatalog root. Search applies the selected criteria and announces the count. Clear restores the original records.',renderDirectory({previewFilters:true})),
  moduleEntry('directory-results','Directory results','3:1991','.catalog-results','A result count, directory cards, a map with linked text alternatives and a load-more control.','Provide the area bounds and each verified coordinate or address from Pilot. Results remain readable without JavaScript. New rows receive focus after Load more.',renderDirectory({showFilters:false})),
  moduleEntry('events-search','Events search','3:2042','.catalog.-events','Featured events, three date presets and an inline filter panel above the current calendar card pattern.','Filter by keyword, city, category or inclusive date range. The example calendar is anchored to Dec. 2, 2026. New Pilot records default to the current Montana date.',renderEvents({previewFilters:true})),
  moduleEntry('newsletter-signup','Newsletter signup','3:2089','.newsletter','A labeled signup form with native validation and an announced response.','The docs validate locally. For a real signup supply your same-origin action and CSRF token. The endpoint must return success only after processing the request.',renderNewsletter()),
  moduleEntry('editorial-introduction','Editorial introduction','3:2112','.editorial-intro','A section title, a short introduction and a related destination link.','Set the heading level to fit the page hierarchy. Use an action label that names the destination.',renderEditorialIntro()),
  moduleEntry('quick-contact-bar','Quick contact bar','35:4428','.quick-contact','Guidebook, phone and contact actions for the edge of a Visit Montana page.','For a persistent dock, place the scrollable main and the bar in a dock-layout wrapper. At short heights the document flows normally. Verify focus and zoom at 320 CSS pixels.',renderContact(),'.visitor-help {\n  .-flex-center();\n  .-padding-horizontal();\n}')
];
