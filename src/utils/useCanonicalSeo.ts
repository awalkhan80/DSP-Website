import { useEffect } from 'react';

const CANONICAL_ORIGIN = 'https://desertsafaridxbpro.com';

export interface RouteMetadata {
  title: string;
  description: string;
  canonicalPath: string;
  h1: string;
  subtitle: string;
}

// Authoritative canonical indexable routes matching sitemap.xml 1:1
export const CANONICAL_ROUTES: Record<string, RouteMetadata> = {
  '/nye-burj-khalifa-fireworks-dinner-cruise': {
    canonicalPath: '/nye-burj-khalifa-fireworks-dinner-cruise',
    title: "Dubai New Year's Eve 2027 Burj Khalifa Fireworks Dinner Cruise",
    description:
      'Book Dubai New Year Eve 2027 Burj Khalifa fireworks dinner cruise on a luxury dhow. Lower Deck AED 1,065 & Upper Deck AED 1,836 with 5-star buffet & waterfront views.',
    h1: "Dubai New Year's Eve 2027 Burj Khalifa Fireworks Dinner Cruise",
    subtitle:
      'Ring in New Year 2027 aboard a Deira Creek dhow dinner cruise sailing to the Burj Khalifa fireworks viewing area (view not guaranteed). Meeting point only, no hotel pickup. Lower Deck AED 1,065 and Upper Deck AED 1,836.',
  },
  '/': {
    canonicalPath: '/',
    title: 'Dubai Desert Safari from AED 120 · Pay on Arrival | The Phoenix',
    description:
      'Book Dubai desert safaris from AED 120. Lahbab red dune bashing, Can-Am buggies, quad biking, 5-star BBQ camp & free hotel pickup. Pay on arrival.',
    h1: 'The dunes by day. Dinner under the stars.',
    subtitle:
      'Evening desert safari from AED 120 — Lahbab red dune bashing, sandboarding, camel ride and BBQ dinner at the camp. Pay on arrival.',
  },
  '/evening-desert-safari': {
    canonicalPath: '/evening-desert-safari',
    title: 'Evening Desert Safari Dubai from AED 120 | BBQ Dinner',
    description:
      'Book Dubai evening desert safari from AED 120. Includes 45-min Lahbab red dune bashing, camel rides, sandboarding & live BBQ buffet. Pay on arrival.',
    h1: 'Evening Desert Safari Dubai — Lahbab Red Dunes & BBQ',
    subtitle:
      'Experience 45 minutes of thrilling Red Dune bashing in Toyota Land Cruisers, camel rides, sandboarding, Tanoura & fire shows, and a 5-star live BBQ buffet from AED 120.',
  },
  '/overnight-desert-safari-dubai': {
    canonicalPath: '/overnight-desert-safari-dubai',
    title: 'Overnight Desert Safari Dubai from AED 350 | Camp Under Stars',
    description:
      'Overnight desert safari in Dubai from AED 350 per person (minimum 4 pax). Standard camp AED 350 / Premium camp AED 550, evening safari, tent stay, campfire & breakfast.',
    h1: 'Overnight Desert Safari Dubai — Sleep Under the Stars',
    subtitle:
      'Full evening safari plus overnight Bedouin tent stay, campfire stargazing and Arabic breakfast. Standard camp AED 350 per person, Premium camp AED 550 per person (minimum 4 pax).',
  },
  '/dune-buggy-dubai': {
    canonicalPath: '/dune-buggy-dubai',
    title: 'Dune Buggy Rental Dubai from AED 600 | Can-Am & Polaris',
    description:
      'Self-drive 1000cc turbo Can-Am Maverick X3 & Polaris RZR buggies in Dubai Red Dunes. No license needed. Safety gear & desert marshal escort included. Pay on arrival.',
    h1: 'Can-Am Maverick X3 & Polaris Dune Buggy Rental Dubai',
    subtitle:
      'Self-drive 1000cc turbo 2-seater and 4-seater buggies across open Lahbab red dunes. No driving license required — helmets, goggles & lead marshal included.',
  },
  '/quad-biking-dubai': {
    canonicalPath: '/quad-biking-dubai',
    title: 'Quad Biking Dubai from AED 120 | 250cc Single & 350cc Double',
    description:
      'Ride 250cc Single & 350cc Double quad bikes in Dubai Lahbab red dunes. Open desert tracks, safety gear, marshal escort & optional private 4x4 transfer. Pay on arrival.',
    h1: 'Quad Biking Dubai — 250cc Single & 350cc Double Quad Bikes',
    subtitle:
      'Ride single or double quad bikes across open Lahbab desert dunes or guided circle tracks from AED 120. Safety gear & convoy marshal included.',
  },
  '/abu-dhabi-city-tour-ferrari-world': {
    canonicalPath: '/abu-dhabi-city-tour-ferrari-world',
    title: 'Abu Dhabi City Tour from Dubai from AED 150 | Grand Mosque',
    description:
      'Full-day Abu Dhabi sightseeing tour from Dubai with Sheikh Zayed Grand Mosque, Emirates Palace stop, Corniche & optional Ferrari World tickets.',
    h1: 'Abu Dhabi City Tour & Sheikh Zayed Grand Mosque From Dubai',
    subtitle:
      'Full-day capital expedition covering Sheikh Zayed Grand Mosque, Abu Dhabi Corniche, Emirates Palace, Heritage Village & Ferrari World Yas Island.',
  },
  '/miracle-garden-global-village-combo': {
    canonicalPath: '/miracle-garden-global-village-combo',
    title: 'Dubai Miracle Garden & Global Village Combo Tour',
    description:
      'Explore Dubai Miracle Garden and Global Village in one evening. Includes private car transfer (AED 250) and official combo tickets (AED 130/pp).',
    h1: 'Dubai Miracle Garden & Global Village Private Combo Tour',
    subtitle:
      'Dedicated private chauffeur car (AED 250 flat) plus official combo entry tickets (AED 130/person) for 150M blooming flowers and 90+ cultural pavilions.',
  },
  '/alexandra-dhow-cruise-dubai-marina': {
    canonicalPath: '/alexandra-dhow-cruise-dubai-marina',
    title: 'Dubai Marina Dhow Cruise from AED 110 | 5-Star Dinner',
    description:
      '2-hour luxury wooden dhow dinner cruise in Dubai Marina & Ain Dubai with 5-star international buffet, live entertainment, and upper deck views.',
    h1: 'Dubai Marina Luxury Dhow Dinner Cruise — Ain Dubai Views',
    subtitle:
      'Sail for 2 hours along illuminated Dubai Marina skyscrapers with red-carpet welcome, 5-star international buffet dinner & live Tanoura dance show.',
  },
  '/burj-khalifa-tickets': {
    canonicalPath: '/burj-khalifa-tickets',
    title: 'Burj Khalifa At The Top & Fountain Lake Tickets | Dubai',
    description:
      'Official Burj Khalifa levels 124 & 125 admission tickets (AED 175) and Dubai Fountain Lake Abra cruise (AED 100). Instant confirmation.',
    h1: 'Burj Khalifa At The Top (124/125) & Fountain Lake Tickets',
    subtitle:
      'Direct admission tickets to Burj Khalifa Levels 124 & 125 (AED 175) and front-row Dubai Fountain Lake traditional Abra cruise (AED 100).',
  },
  '/skydive-dubai-palm': {
    canonicalPath: '/skydive-dubai-palm',
    title: 'Skydive Dubai Tandem Jump Palm Jumeirah | AED 2,700',
    description:
      '13,000-ft tandem skydiving freefall over Palm Jumeirah at AED 2,700. Includes USPA master instructor, flight gear, photos & full HD video.',
    h1: 'Skydive Dubai Tandem Jump Over Palm Jumeirah (13,000 ft)',
    subtitle:
      'Leap from 13,000 feet above the iconic Palm Jumeirah at 120mph with a USPA-licensed tandem master, full safety gear, photos & HD video package.',
  },
  '/aya-universe-dubai-experience': {
    canonicalPath: '/aya-universe-dubai-experience',
    title: 'AYA Universe Dubai Tickets | Immersive Light Park',
    description:
      'Official tickets to AYA Universe at WAFI City Mall Dubai (AED 135). 12 immersive cosmic zones with interactive lighting and soundscapes.',
    h1: 'AYA Universe Dubai Tickets — WAFI City Immersive Park',
    subtitle:
      'Experience 12 interactive cosmic light, sound, and projection chambers inside WAFI City Mall Dubai with instant digital ticket confirmation (AED 135).',
  },
  '/faq': {
    canonicalPath: '/faq',
    title: 'Dubai Desert Safari FAQs | Timings, Rates & Safety',
    description:
      'Answers to frequently asked questions about Dubai desert safaris, pickup timings, 100% pay on arrival, child safety, and 5-star BBQ camp menus.',
    h1: 'Dubai Desert Safari & Dune Buggy FAQs (2026 Guide)',
    subtitle:
      'Transparent answers on 2026 desert safari rates, dress codes, pregnancy & child safety rules, no-license dune buggy requirements & free cancellation.',
  },
};

export const ALIAS_TO_CANONICAL_PATH: Record<string, string> = {
  '/home': '/',
  '/index.html': '/',
  '/index.php': '/',
  '/tours': '/',
  '/reviews': '/',
  '/direct-operator': '/',
  '/price-match': '/',
  '/about': '/',
  '/about-us': '/',
  '/contact': '/',
  '/contact-us': '/',
  '/morning-desert-safari': '/evening-desert-safari',
  '/morning-safari': '/evening-desert-safari',
  '/dubai-morning-safari': '/evening-desert-safari',
  '/desert-safaris': '/evening-desert-safari',
  '/desert-safari-dubai': '/evening-desert-safari',
  '/dubai-evening-safari': '/evening-desert-safari',
  '/evening-safari-dubai': '/evening-desert-safari',
  '/red-dune-desert-safari': '/evening-desert-safari',
  '/safari': '/evening-desert-safari',
  '/can-am-buggy-safari': '/dune-buggy-dubai',
  '/can-am-dune-buggy': '/dune-buggy-dubai',
  '/polaris-rzr-safari': '/dune-buggy-dubai',
  '/adrenaline-buggies': '/dune-buggy-dubai',
  '/quad-and-buggy-rentals': '/dune-buggy-dubai',
  '/dune-buggy': '/dune-buggy-dubai',
  '/buggy': '/dune-buggy-dubai',
  '/quad-bike-atv': '/quad-biking-dubai',
  '/quad-bike-atv-rental': '/quad-biking-dubai',
  '/quad-bike-dubai': '/quad-biking-dubai',
  '/quad': '/quad-biking-dubai',
  '/overnight-desert-safari': '/overnight-desert-safari-dubai',
  '/overnight-safari-dubai': '/overnight-desert-safari-dubai',
  '/vip-desert-safari': '/evening-desert-safari',
  '/private-vip-safari': '/evening-desert-safari',
  '/private-desert-safari': '/evening-desert-safari',
  '/dubai-half-day-city-tour': '/abu-dhabi-city-tour-ferrari-world',
  '/abu-dhabi-tour-from-dubai': '/abu-dhabi-city-tour-ferrari-world',
  '/abu-dhabi-city-tour': '/abu-dhabi-city-tour-ferrari-world',
  '/city-tours': '/abu-dhabi-city-tour-ferrari-world',
  '/dubai-city-tour': '/abu-dhabi-city-tour-ferrari-world',
  '/marina-luxury-dhow-cruise': '/alexandra-dhow-cruise-dubai-marina',
  '/dubai-marina-dhow-cruise': '/alexandra-dhow-cruise-dubai-marina',
  '/dhow-cruise-dubai': '/alexandra-dhow-cruise-dubai-marina',
  '/dhow-cruise': '/alexandra-dhow-cruise-dubai-marina',
  '/burj-khalifa-124-125': '/burj-khalifa-tickets',
  '/burj-khalifa-fountain-lake-ride': '/burj-khalifa-tickets',
  '/burj-khalifa': '/burj-khalifa-tickets',
  '/skydive-dubai-tandem-palm': '/skydive-dubai-palm',
  '/skydive-dubai': '/skydive-dubai-palm',
  '/aya-universe-dubai': '/aya-universe-dubai-experience',
  '/aya-universe': '/aya-universe-dubai-experience',
  '/miracle-garden': '/miracle-garden-global-village-combo',
  '/global-village': '/miracle-garden-global-village-combo',
  '/faqs': '/faq',
  '/travel-guides': '/faq',
  '/guides': '/faq',
  '/blog': '/faq',
  '/blogs': '/faq',
  '/articles': '/faq',
  '/blog/desert-safari-dubai-adventure': '/evening-desert-safari',
  '/blog/desert-safari-location-dubai': '/evening-desert-safari',
  '/tourdetail': '/',
  '/tourdetail/standard-desert-safari-(bus-pickup)': '/evening-desert-safari',
  '/full-day-dubai-city-tour': '/abu-dhabi-city-tour-ferrari-world',
  '/nye-cruise': '/nye-burj-khalifa-fireworks-dinner-cruise',
  '/new-years-eve-cruise': '/nye-burj-khalifa-fireworks-dinner-cruise',
  '/new-year-eve-cruise': '/nye-burj-khalifa-fireworks-dinner-cruise',
  '/new-years-eve-dhow-cruise': '/nye-burj-khalifa-fireworks-dinner-cruise',
};

export function resolveLegacyAliasPath(normalizedPath: string): string {
  if (ALIAS_TO_CANONICAL_PATH[normalizedPath]) {
    return ALIAS_TO_CANONICAL_PATH[normalizedPath];
  }
  if (
    normalizedPath.startsWith('/tourdetail/') ||
    normalizedPath.startsWith('/tour/') ||
    normalizedPath.startsWith('/tours/') ||
    normalizedPath.startsWith('/package/')
  ) {
    if (normalizedPath.includes('buggy')) return '/dune-buggy-dubai';
    if (normalizedPath.includes('quad') || normalizedPath.includes('atv')) return '/quad-biking-dubai';
    if (normalizedPath.includes('overnight')) return '/overnight-desert-safari-dubai';
    if (normalizedPath.includes('vip') || normalizedPath.includes('private')) return '/evening-desert-safari';
    if (normalizedPath.includes('abu-dhabi') || normalizedPath.includes('mosque') || normalizedPath.includes('ferrari')) {
      return '/abu-dhabi-city-tour-ferrari-world';
    }
    if (normalizedPath.includes('nye') || normalizedPath.includes('new-year')) {
      return '/nye-burj-khalifa-fireworks-dinner-cruise';
    }
    if (normalizedPath.includes('dhow') || normalizedPath.includes('cruise') || normalizedPath.includes('marina')) {
      return '/alexandra-dhow-cruise-dubai-marina';
    }
    if (normalizedPath.includes('burj') || normalizedPath.includes('khalifa') || normalizedPath.includes('fountain')) {
      return '/burj-khalifa-tickets';
    }
    if (normalizedPath.includes('skydive')) return '/skydive-dubai-palm';
    if (normalizedPath.includes('aya')) return '/aya-universe-dubai-experience';
    if (normalizedPath.includes('miracle') || normalizedPath.includes('global-village')) {
      return '/miracle-garden-global-village-combo';
    }
    if (normalizedPath.includes('safari') || normalizedPath.includes('desert') || normalizedPath.includes('lahbab')) {
      return '/evening-desert-safari';
    }
    return '/';
  }
  if (normalizedPath.startsWith('/blog/')) {
    if (normalizedPath.includes('buggy')) return '/dune-buggy-dubai';
    if (normalizedPath.includes('quad') || normalizedPath.includes('atv')) return '/quad-biking-dubai';
    if (normalizedPath.includes('vip')) return '/evening-desert-safari';
    if (normalizedPath.includes('abu-dhabi')) return '/abu-dhabi-city-tour-ferrari-world';
    if (normalizedPath.includes('safari') || normalizedPath.includes('desert') || normalizedPath.includes('lahbab')) {
      return '/evening-desert-safari';
    }
    return '/faq';
  }
  return normalizedPath;
}

export function getRouteSeoForPath(pathname: string): RouteMetadata | null {
  const normalized = pathname === '/' ? '/' : `/${pathname.replace(/^\/+|\/+$/g, '').toLowerCase()}`;
  const canonicalTarget = resolveLegacyAliasPath(normalized);
  return CANONICAL_ROUTES[canonicalTarget] || null;
}

export function useCanonicalSeo(currentPathname?: string) {
  useEffect(() => {
    try {
      const rawPathname = currentPathname || window.location.pathname || '/';
      const seoData = getRouteSeoForPath(rawPathname);

      // Unknown 404 paths should keep server's noindex status rather than injecting mismatched homepage canonicals
      if (!seoData) return;

      const canonicalPath = seoData.canonicalPath;
      const isCustomDomain =
        window.location.hostname.includes('desertsafaridxbpro.com') ||
        (!window.location.hostname.includes('localhost') && !window.location.hostname.includes('run.app'));

      const origin = isCustomDomain ? CANONICAL_ORIGIN : window.location.origin;
      const canonicalUrl = `${origin}${canonicalPath === '/' ? '/' : canonicalPath}`;

      let canonicalLink = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
      if (!canonicalLink) {
        canonicalLink = document.createElement('link');
        canonicalLink.setAttribute('rel', 'canonical');
        document.head.appendChild(canonicalLink);
      }
      canonicalLink.setAttribute('href', canonicalUrl);

      let ogUrl = document.querySelector('meta[property="og:url"]') as HTMLMetaElement | null;
      if (!ogUrl) {
        ogUrl = document.createElement('meta');
        ogUrl.setAttribute('property', 'og:url');
        document.head.appendChild(ogUrl);
      }
      ogUrl.setAttribute('content', canonicalUrl);

      document.title = seoData.title;

      const metaDesc = document.querySelector('meta[name="description"]') as HTMLMetaElement | null;
      if (metaDesc) metaDesc.setAttribute('content', seoData.description);

      const ogTitle = document.querySelector('meta[property="og:title"]') as HTMLMetaElement | null;
      if (ogTitle) ogTitle.setAttribute('content', seoData.title);

      const ogDesc = document.querySelector('meta[property="og:description"]') as HTMLMetaElement | null;
      if (ogDesc) ogDesc.setAttribute('content', seoData.description);

      const twitterTitle = document.querySelector('meta[name="twitter:title"]') as HTMLMetaElement | null;
      if (twitterTitle) twitterTitle.setAttribute('content', seoData.title);

      const twitterDesc = document.querySelector('meta[name="twitter:description"]') as HTMLMetaElement | null;
      if (twitterDesc) twitterDesc.setAttribute('content', seoData.description);
    } catch (e) {
      console.warn('[SEO] Dynamic canonical update notice', e);
    }
  }, [currentPathname]);
}
