import { CMSConfig, Experience, PageMediaConfig } from '../types';

export const DEFAULT_HERO_IMAGE =
  'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=1800&auto=format&fit=crop&q=85';

export const CURATED_PHOTO_PRESETS: { label: string; category: string; url: string }[] = [
  {
    label: 'Dubai Skyline Twilight',
    category: 'Hero & City',
    url: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=1800&auto=format&fit=crop&q=85',
  },
  {
    label: 'Evening Sunset Dunes',
    category: 'Desert Safari',
    url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAnHfQ_xD50mSdKpb_AX87krGRMEnUDwIXco_BEGwEs4j-EpVpiuGkmIUB5RwaW2iC42DL2UjCqzYVjEnvSEtZA-pMdChCLUsegIFFlflTsUd2y3BvsvfP5Q2Qunr7sWjRY9BCYTi9ANBMbBZ2SZ2Ps4ve8rYtJGe19JPv4az0YV1li5eXxA6Qd7PkZWZ3hpkfjU0G-jePPYEo66vWaKMQgeOdgBW4H_xBquYIVqQu8oHMDw6l00wWd8g',
  },
  {
    label: 'Morning Sunrise Dunes',
    category: 'Desert Safari',
    url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDhLKdZSpsI-THhAJCLrcsZPNj-gOSpy8oKdNCLk_Zbr7pJwpG0jCxyp74F-3k7VZkmFRWFZbnaUpoPIH789ox6geGZguTZMFP8P0kNyi2i-PY8OU5uSU2q5W64R-ZCeVSYZ9fkU-5ow2gcgYY9c06-rE3xXfSpfRXLh6fhnP4-y4kRs2vLFL-8TPusZfPXu8neq_IKYLv0jhNER6PQK0Ng-Ijnzn4LL0IgWfLjrxBHGnr51csBfKnYPg',
  },
  {
    label: 'Luxury Desert Camp',
    category: 'Desert Safari',
    url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCx_MJlPnOvvZCL_s2zXsDSpcSN6vCQpxufteJb1bM_5-NVXfaords45N_89yoBdvN9ELQdxN1lG50G0JsJz15rDhvgko9ZnSSFWHFLz3VdIhPKnIo5JIhnAfc740WHCXOxbZNwRfu3CDgTLn1aBsVqF83pWND5oLGG4dooQb8M72CEGZbFObEhwNxsx2ztAsP4DyPYRlOhy_BgPer9UBdAhphRmdqxfei8IwYL5LcIisMgN4wJrtrePw',
  },
  {
    label: 'Can-Am Maverick Buggy',
    category: 'Buggies & ATVs',
    url: '/assets/images/can-am-maverick-buggy.jpg',
  },
  {
    label: 'About Phoenix Camp & 4x4',
    category: 'Desert Safari',
    url: '/assets/images/about-phoenix-tours.jpg',
  },
  {
    label: 'Quad Bike Quad ATV',
    category: 'Buggies & ATVs',
    url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuD3cf4jPrAC-DN5Da2vJ3_AGbHbR6Yx83Fa8N81kJ0Fe0oD87a2N_uLVWQbZW2Io8MdPi1Es_1bU7roSmN9lCjyb1fdk2uGtp0bKsod3-IPm9wxDqwXqvCZrgiEsYThx1JacNiHRBxVqp-EGOmKVV_iunEJuG04GQ9ta38QwMXXZBq_-KSto8HJDqypGth8xvt_T1PEBAqCFfEc9mE_AXABwf3Xc1lWLQKokQycJqqd6cGJtc6buc96jg',
  },
  {
    label: 'Dubai Creek & Skyline',
    category: 'City & Landmarks',
    url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuARCbBpC3G8-XasRWNmQgIyiyUnRKLJL4-VhxY964UAMEY-euFzP9c059Leon7MvPMCsQWJmlEeOx8wotquLmqoHznSUNq6ZpGD2lRzJn1CByeHLfvNvwhcgMDvP6zUuXuQ_oKIiAHIkRzFoDB-oPzTLVzP09IhOOyLkZC3qpS1-mNXEqQESQanEoVxVXzA67Lk6wGogsA0GciEgZte8xmr28piUdxYxqsuNj-yTGC4z4JBJml0RbCVfg',
  },
  {
    label: 'Sheikh Zayed Grand Mosque',
    category: 'City & Landmarks',
    url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBXPfyCuA5lyqU7evGIb2FceRF2y2FoioBzdAuIqxMsH48LLUKlgG5P2ofNMkB-E6HZHfEYuEphGo-1Q8LoFxAR5ZqqRnc2MQlPitOEVPLZ0Qy864vW2VSgx9i5Ctq1lAuSbIjdzOP6AgOGCL58LVqUfVZNbu7APd8EHMqvmqg8LChbSb6LXbmBXhDqzWzSTO4zVbZGHdkNcKXt9CxjZJJoFt_TsAOdQ75HDJfnMg-oTswWYenH5_iuIw',
  },
  {
    label: 'Dubai Marina Dhow Cruise',
    category: 'City & Landmarks',
    url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAh1wX_W7KyozasE7f5-naObZ1gSRbV0UoV5qbhv32sk_Je7mGVmOxIdApZheVHWu33ILWAsdN6BbWT8O5LcGE3nu9LucMxHsZR4z6t2SrYDG5rjURmUHdSB6HcCPK98rqG2Um8ax7igChKltv3zVa6mXz2vFdkjM7QCeSf21AM9lZa7u5O3J7mVgsDjgvG2fblTUJ31fyCfWxKcc126CYryVuth49kZTs-j2b_hiQ-w7yfCgXCYbhwog',
  },
  {
    label: 'Dubai Fountain & Burj Khalifa',
    category: 'Attractions',
    url: 'https://images.unsplash.com/photo-1580674684081-7617fbf3d745?auto=format&fit=crop&w=1200&q=80',
  },
  {
    label: 'Bedouin Sunrise & Camp',
    category: 'Desert Safari',
    url: '/assets/images/bedouin-sunrise-camp.jpg',
  },
  {
    label: 'Skydive Palm Jumeirah',
    category: 'Attractions',
    url: '/assets/images/skydive-dubai-palm.jpg',
  },
  {
    label: 'Miracle Garden + Global Village',
    category: 'Attractions',
    url: '/assets/images/miracle-garden-global-village.jpg',
  },
  {
    label: 'Golden Red Sand Ridges',
    category: 'Scenery',
    url: 'https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?w=1200&auto=format&fit=crop&q=80',
  },
  {
    label: 'Desert Panorama Horizon',
    category: 'Scenery',
    url: 'https://images.unsplash.com/photo-1547234935-80c7145ec969?w=1200&auto=format&fit=crop&q=80',
  },
  {
    label: 'Dubai Downtown Aerial',
    category: 'Scenery',
    url: 'https://images.unsplash.com/photo-1518684079-3c830dcef090?w=1400&auto=format&fit=crop&q=80',
  },
];

export const DEFAULT_PAGE_MEDIA: PageMediaConfig = {
  heroScrimStrength: 'medium',
  aboutImage: '/assets/images/about-phoenix-tours.jpg',
  aboutAlt: 'Luxury white 4x4 Toyota Land Cruiser and Bedouin Arabian desert camp overlooking Lahbab dunes at sunset',
  ctaBannerImage:
    'https://images.unsplash.com/photo-1518684079-3c830dcef090?w=1400&auto=format&fit=crop&q=80',
  destinations: [
    {
      id: 'evening-desert-safari',
      location: 'Dubai Desert',
      title: 'Lahbab Red Dunes',
      tagline: 'The Dunes That Never Sleep',
      priceAED: 120,
      image:
        'https://lh3.googleusercontent.com/aida-public/AB6AXuAnHfQ_xD50mSdKpb_AX87krGRMEnUDwIXco_BEGwEs4j-EpVpiuGkmIUB5RwaW2iC42DL2UjCqzYVjEnvSEtZA-pMdChCLUsegIFFlflTsUd2y3BvsvfP5Q2Qunr7sWjRY9BCYTi9ANBMbBZ2SZ2Ps4ve8rYtJGe19JPv4az0YV1li5eXxA6Qd7PkZWZ3hpkfjU0G-jePPYEo66vWaKMQgeOdgBW4H_xBquYIVqQu8oHMDw6l00wWd8g',
      altText: 'Lahbab Red Dunes evening desert safari in Dubai',
    },
    {
      id: 'dubai-half-day-city-tour',
      location: 'Dubai City',
      title: 'Dubai Marina & Creek',
      tagline: 'Modern City, Endless Wonders',
      priceAED: 75,
      image:
        'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=800&auto=format&fit=crop&q=80',
      altText: 'Dubai skyline and modern Marina landmarks',
      fallbackImage:
        'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=800&auto=format&fit=crop&q=80',
    },
    {
      id: 'abu-dhabi-tour-from-dubai',
      location: 'Abu Dhabi',
      title: 'Grand Mosque & Palace',
      tagline: 'Culture, Luxury, Adventure',
      priceAED: 150,
      image:
        'https://images.unsplash.com/photo-1578895101408-1a36b834405b?w=800&auto=format&fit=crop&q=80',
      altText: 'Sheikh Zayed Grand Mosque and Abu Dhabi heritage tour',
      fallbackImage:
        'https://images.unsplash.com/photo-1578895101408-1a36b834405b?w=800&auto=format&fit=crop&q=80',
    },
    {
      id: 'can-am-buggy-safari',
      location: 'Lahbab Arena',
      title: 'Can-Am Maverick Buggy',
      tagline: 'Lights, Fun & Unforgettable',
      priceAED: 600,
      image: '/assets/images/can-am-maverick-buggy.jpg',
      altText: 'Can-Am Maverick X3 Turbo dune buggy powering across Lahbab red sand dunes',
      fallbackImage:
        'https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?w=800&auto=format&fit=crop&q=80',
    },
    {
      id: 'morning-desert-safari',
      location: 'Red Dunes Oasis',
      title: 'Bedouin Sunrise & Camp',
      tagline: 'Paradise in Golden Sands',
      priceAED: 450,
      image: '/assets/images/bedouin-sunrise-camp.jpg',
      altText: 'Luxury Bedouin Arabian desert camp at golden sunrise with camel caravan on Dubai red dunes',
      fallbackImage:
        'https://images.unsplash.com/photo-1547234935-80c7145ec969?w=800&auto=format&fit=crop&q=80',
    },
  ],
  galleryPhotos: [
    {
      id: 'g-1',
      title: 'Golden Sunset Dunes',
      url: 'https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?w=500&auto=format&fit=crop&q=80',
    },
    {
      id: 'g-2',
      title: 'Dubai Skyline & Marina',
      url: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=500&auto=format&fit=crop&q=80',
    },
    {
      id: 'g-3',
      title: 'Dune Buggy Convoy',
      url: 'https://images.unsplash.com/photo-1547234935-80c7145ec969?w=500&auto=format&fit=crop&q=80',
    },
    {
      id: 'g-4',
      title: 'Airplane Over Sunset',
      url: 'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?w=500&auto=format&fit=crop&q=80',
    },
    {
      id: 'g-5',
      title: 'Desert Oasis Palms',
      url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=500&auto=format&fit=crop&q=80',
    },
    {
      id: 'g-6',
      title: 'Arabian Heritage Coast',
      url: 'https://images.unsplash.com/photo-1578895101408-1a36b834405b?w=500&auto=format&fit=crop&q=80',
    },
  ],
  travelGuides: {
    'guide-evening-vs-morning': {
      id: 'guide-evening-vs-morning',
      title: 'Evening vs. Morning Desert Safari Dubai',
      image:
        'https://lh3.googleusercontent.com/aida-public/AB6AXuAnHfQ_xD50mSdKpb_AX87krGRMEnUDwIXco_BEGwEs4j-EpVpiuGkmIUB5RwaW2iC42DL2UjCqzYVjEnvSEtZA-pMdChCLUsegIFFlflTsUd2y3BvsvfP5Q2Qunr7sWjRY9BCYTi9ANBMbBZ2SZ2Ps4ve8rYtJGe19JPv4az0YV1li5eXxA6Qd7PkZWZ3hpkfjU0G-jePPYEo66vWaKMQgeOdgBW4H_xBquYIVqQu8oHMDw6l00wWd8g',
      altText: 'Dubai desert dunes at golden hour sunset during an evening desert safari tour',
    },
    'guide-dune-buggy-vs-quad-bike': {
      id: 'guide-dune-buggy-vs-quad-bike',
      title: 'Dune Buggy vs. Quad Bike in Dubai',
      image: '/assets/images/can-am-maverick-buggy.jpg',
      altText: 'Can-Am Maverick X3 Turbo dune buggy powering across the crest of high Dubai desert sand dunes',
    },
    'guide-what-to-wear-desert-safari': {
      id: 'guide-what-to-wear-desert-safari',
      title: 'What to Wear for a Desert Safari',
      image:
        'https://lh3.googleusercontent.com/aida-public/AB6AXuDhLKdZSpsI-THhAJCLrcsZPNj-gOSpy8oKdNCLk_Zbr7pJwpG0jCxyp74F-3k7VZkmFRWFZbnaUpoPIH789ox6geGZguTZMFP8P0kNyi2i-PY8OU5uSU2q5W64R-ZCeVSYZ9fkU-5ow2gcgYY9c06-rE3xXfSpfRXLh6fhnP4-y4kRs2vLFL-8TPusZfPXu8neq_IKYLv0jhNER6PQK0Ng-Ijnzn4LL0IgWfLjrxBHGnr51csBfKnYPg',
      altText: 'Desert safari traveler walking across high red dunes in comfortable desert attire during sunrise',
    },
  },
  testimonialAvatars: {
    'rev-1': {
      id: 'rev-1',
      author: 'Sarah M. (USA)',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
    },
    'rev-2': {
      id: 'rev-2',
      author: 'James T. (California)',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    },
    'rev-3': {
      id: 'rev-3',
      author: 'Emily R. (London)',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    },
  },
  routePages: {
    '/': {
      path: '/',
      label: 'Homepage (/)',
      heroImage: DEFAULT_HERO_IMAGE,
      heroTitle: 'Desert Safari Dubai — the dunes by day, dinner under the stars.',
      heroSubtitle:
        'Evening desert safari from AED 120 — Lahbab red dune bashing, sandboarding, camel ride and BBQ dinner at the camp. Pay on arrival.',
    },
    '/evening-desert-safari': {
      path: '/evening-desert-safari',
      label: 'Evening Desert Safari',
      heroImage:
        'https://lh3.googleusercontent.com/aida-public/AB6AXuAnHfQ_xD50mSdKpb_AX87krGRMEnUDwIXco_BEGwEs4j-EpVpiuGkmIUB5RwaW2iC42DL2UjCqzYVjEnvSEtZA-pMdChCLUsegIFFlflTsUd2y3BvsvfP5Q2Qunr7sWjRY9BCYTi9ANBMbBZ2SZ2Ps4ve8rYtJGe19JPv4az0YV1li5eXxA6Qd7PkZWZ3hpkfjU0G-jePPYEo66vWaKMQgeOdgBW4H_xBquYIVqQu8oHMDw6l00wWd8g',
    },
    '/dune-buggy-dubai': {
      path: '/dune-buggy-dubai',
      label: 'Dune Buggy Dubai',
      heroImage: '/assets/images/can-am-maverick-buggy.jpg',
    },
    '/quad-biking-dubai': {
      path: '/quad-biking-dubai',
      label: 'Quad Biking Dubai',
      heroImage:
        'https://lh3.googleusercontent.com/aida-public/AB6AXuD3cf4jPrAC-DN5Da2vJ3_AGbHbR6Yx83Fa8N81kJ0Fe0oD87a2N_uLVWQbZW2Io8MdPi1Es_1bU7roSmN9lCjyb1fdk2uGtp0bKsod3-IPm9wxDqwXqvCZrgiEsYThx1JacNiHRBxVqp-EGOmKVV_iunEJuG04GQ9ta38QwMXXZBq_-KSto8HJDqypGth8xvt_T1PEBAqCFfEc9mE_AXABwf3Xc1lWLQKokQycJqqd6cGJtc6buc96jg',
    },
    '/abu-dhabi-city-tour-ferrari-world': {
      path: '/abu-dhabi-city-tour-ferrari-world',
      label: 'Abu Dhabi & Ferrari World',
      heroImage:
        'https://lh3.googleusercontent.com/aida-public/AB6AXuBXPfyCuA5lyqU7evGIb2FceRF2y2FoioBzdAuIqxMsH48LLUKlgG5P2ofNMkB-E6HZHfEYuEphGo-1Q8LoFxAR5ZqqRnc2MQlPitOEVPLZ0Qy864vW2VSgx9i5Ctq1lAuSbIjdzOP6AgOGCL58LVqUfVZNbu7APd8EHMqvmqg8LChbSb6LXbmBXhDqzWzSTO4zVbZGHdkNcKXt9CxjZJJoFt_TsAOdQ75HDJfnMg-oTswWYenH5_iuIw',
    },
    '/miracle-garden-global-village-combo': {
      path: '/miracle-garden-global-village-combo',
      label: 'Miracle Garden + Global Village',
      heroImage: '/assets/images/miracle-garden-global-village.jpg',
    },
    '/alexandra-dhow-cruise-dubai-marina': {
      path: '/alexandra-dhow-cruise-dubai-marina',
      label: 'Dubai Marina Dhow Cruise',
      heroImage:
        'https://lh3.googleusercontent.com/aida-public/AB6AXuAh1wX_W7KyozasE7f5-naObZ1gSRbV0UoV5qbhv32sk_Je7mGVmOxIdApZheVHWu33ILWAsdN6BbWT8O5LcGE3nu9LucMxHsZR4z6t2SrYDG5rjURmUHdSB6HcCPK98rqG2Um8ax7igChKltv3zVa6mXz2vFdkjM7QCeSf21AM9lZa7u5O3J7mVgsDjgvG2fblTUJ31fyCfWxKcc126CYryVuth49kZTs-j2b_hiQ-w7yfCgXCYbhwog',
    },
    '/burj-khalifa-tickets': {
      path: '/burj-khalifa-tickets',
      label: 'Burj Khalifa Tickets',
      heroImage:
        'https://images.unsplash.com/photo-1580674684081-7617fbf3d745?auto=format&fit=crop&w=1400&q=80',
    },
    '/skydive-dubai-palm': {
      path: '/skydive-dubai-palm',
      label: 'Skydive Dubai Palm',
      heroImage: '/assets/images/skydive-dubai-palm.jpg',
    },
    '/aya-universe-dubai-experience': {
      path: '/aya-universe-dubai-experience',
      label: 'AYA Universe Dubai',
      heroImage:
        'https://images.unsplash.com/photo-1518684079-3c830dcef090?w=1400&auto=format&fit=crop&q=80',
    },
    '/faq': {
      path: '/faq',
      label: 'Safari FAQs & Guides',
      heroImage:
        'https://images.unsplash.com/photo-1547234935-80c7145ec969?w=1400&auto=format&fit=crop&q=80',
    },
  },
};

const LEGACY_ABOUT_BEACH_URL =
  'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=900&auto=format&fit=crop&q=80';
const LEGACY_BUGGY_AIDA_URL =
  'https://lh3.googleusercontent.com/aida-public/AB6AXuBmUuhU2zvZss3m2z-biFjAJWSc-FFBbo1m6ZnN3dfwWCVNQG6SnfV_9_rKM4lG_4ZxVczonwj4fFA8ROhBmd3wkntbAFTYyWk5iVKcvLmfug4xiWYsSITDwsR4KLWVGBghcaRz5lIZ-3lZl4hKk4yEG5pD_1nxWvvUe2jR7HOnv1ZMSUb2WelPbcAkCKqeglh2mmFr64taMzfh-Z42tEhCHT2lzyKMiOgMV3-AEgDrmDbgWeGZEJmFPw';

const LEGACY_BEDOUIN_SUNRISE_URL =
  'https://images.unsplash.com/photo-1547234935-80c7145ec969?w=800&auto=format&fit=crop&q=80';
const LEGACY_MIRACLE_GARDEN_URL =
  'https://images.unsplash.com/photo-1582268611958-ebfd161ef9cf?auto=format&fit=crop&w=1400&q=80';
const LEGACY_SKYDIVE_URLS = [
  'https://images.unsplash.com/photo-1521673845931-7b0fb2a73dd7?auto=format&fit=crop&w=1400&q=80',
  'https://images.unsplash.com/photo-1508614589041-895b88991e3e?auto=format&fit=crop&w=1200&q=80',
];

export function mergePageMediaWithDefaults(raw?: Partial<PageMediaConfig> | null): PageMediaConfig {
  const source = raw || {};
  const resolvedAboutImage =
    !source.aboutImage || source.aboutImage === LEGACY_ABOUT_BEACH_URL
      ? DEFAULT_PAGE_MEDIA.aboutImage
      : source.aboutImage;

  const resolvedDestinations =
    Array.isArray(source.destinations) && source.destinations.length > 0
      ? source.destinations.map((d) => {
          if (
            d.id === 'can-am-buggy-safari' &&
            (!d.image ||
              d.image === LEGACY_BUGGY_AIDA_URL ||
              d.image ===
                'https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?w=800&auto=format&fit=crop&q=80')
          ) {
            return {
              ...d,
              image: '/assets/images/can-am-maverick-buggy.jpg',
              altText: 'Can-Am Maverick X3 Turbo dune buggy powering across Lahbab red sand dunes',
            };
          }
          if (
            d.id === 'morning-desert-safari' &&
            (!d.image || d.image === LEGACY_BEDOUIN_SUNRISE_URL)
          ) {
            return {
              ...d,
              image: '/assets/images/bedouin-sunrise-camp.jpg',
              altText: 'Luxury Bedouin Arabian desert camp at golden sunrise with camel caravan on Dubai red dunes',
            };
          }
          return d;
        })
      : DEFAULT_PAGE_MEDIA.destinations;

  return {
    heroScrimStrength: source.heroScrimStrength || DEFAULT_PAGE_MEDIA.heroScrimStrength,
    aboutImage: resolvedAboutImage,
    aboutAlt: source.aboutAlt || DEFAULT_PAGE_MEDIA.aboutAlt,
    ctaBannerImage: source.ctaBannerImage || DEFAULT_PAGE_MEDIA.ctaBannerImage,
    destinations: resolvedDestinations,
    galleryPhotos:
      Array.isArray(source.galleryPhotos) && source.galleryPhotos.length > 0
        ? source.galleryPhotos
        : DEFAULT_PAGE_MEDIA.galleryPhotos,
    travelGuides: {
      ...DEFAULT_PAGE_MEDIA.travelGuides,
      ...(source.travelGuides || {}),
    },
    testimonialAvatars: {
      ...DEFAULT_PAGE_MEDIA.testimonialAvatars,
      ...(source.testimonialAvatars || {}),
    },
    routePages: Object.fromEntries(
      Object.entries(DEFAULT_PAGE_MEDIA.routePages).map(([routeKey, defVal]) => {
        const savedRoute = source.routePages?.[routeKey];
        let upgradedHero = savedRoute?.heroImage;
        if (routeKey === '/dune-buggy-dubai' && savedRoute?.heroImage === LEGACY_BUGGY_AIDA_URL) {
          upgradedHero = '/assets/images/can-am-maverick-buggy.jpg';
        } else if (
          routeKey === '/miracle-garden-global-village-combo' &&
          savedRoute?.heroImage === LEGACY_MIRACLE_GARDEN_URL
        ) {
          upgradedHero = '/assets/images/miracle-garden-global-village.jpg';
        } else if (
          routeKey === '/skydive-dubai-palm' &&
          savedRoute?.heroImage &&
          LEGACY_SKYDIVE_URLS.includes(savedRoute.heroImage)
        ) {
          upgradedHero = '/assets/images/skydive-dubai-palm.jpg';
        }
        return [
          routeKey,
          {
            ...defVal,
            ...(savedRoute || {}),
            ...(upgradedHero ? { heroImage: upgradedHero } : {}),
          },
        ];
      })
    ),
  };
}

export function mergeCmsWithDefaults(raw?: Partial<CMSConfig> | null): CMSConfig {
  const base: CMSConfig = {
    heroTitle: 'Desert Safari Dubai — the dunes by day, dinner under the stars.',
    heroSubtitle:
      'Evening desert safari from AED 120 — Lahbab red dune bashing, sandboarding, camel ride and BBQ dinner at the camp. Pay on arrival.',
    heroImage: DEFAULT_HERO_IMAGE,
    announcementTicker:
      'Direct Tour Operator • Free Home & Hotel Pickup Across Dubai | Instant Confirmation',
    showAnnouncement: true,
    defaultBookingExperience: 'evening-desert-safari',
    directPhone: '+971 56 150 5270',
    headquarters: 'DAMAC XL Tower - Business Bay, Dubai',
    whatsappWebhook: 'UltraMsg v2.4 (Active Webhook)',
    pageMedia: DEFAULT_PAGE_MEDIA,
  };
  if (!raw) return base;
  return {
    ...base,
    ...raw,
    // Legacy hero title migration: saved CMS state from before the dark-premium
    // redesign still carries the old headline and would override the new default.
    // Only that exact legacy string is upgraded; any other custom title is kept.
    ...(raw.heroTitle === 'Explore Dubai With The Phoenix Tours'
      ? { heroTitle: base.heroTitle }
      : {}),
    pageMedia: mergePageMediaWithDefaults(raw.pageMedia),
  };
}

// Defensive catalogue filter (25 Dec 2026): saved CMS/localStorage state from
// before the VIP removal must not resurrect the retired Private VIP Safari
// card, and legacy "Raptor" naming is normalised to Quad Bike.
const REMOVED_EXPERIENCE_IDS = new Set(['private-vip-safari', 'vip-desert-safari', 'private-desert-safari']);

function scrubLegacyNaming<T>(value: T): T {
  if (typeof value === 'string') {
    return value
      .replace(/\bYamaha Raptor\b/gi, 'Quad Bike')
      .replace(/\bRaptor\b/gi, 'Quad Bike') as T;
  }
  if (Array.isArray(value)) return value.map((item) => scrubLegacyNaming(item)) as T;
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>).map(([k, v]) => [k, scrubLegacyNaming(v)])
    ) as T;
  }
  return value;
}

export function sanitizeExperiences(experiences: Experience[]): Experience[] {
  if (!Array.isArray(experiences)) return experiences;
  return experiences
    .filter((exp) => {
      const id = String(exp?.id || '').toLowerCase();
      const title = String(exp?.title || '');
      return !REMOVED_EXPERIENCE_IDS.has(id) && !/private vip|vip desert safari/i.test(title);
    })
    .map((exp) => scrubLegacyNaming(exp));
}

export function sanitizeOffRoadPricing<T>(pricing: T): T {
  const clean = scrubLegacyNaming(pricing) as Record<string, unknown> | null;
  if (!clean || typeof clean !== 'object') return clean as T;
  // Owner spec (25 Dec 2026): Single quad = 250cc, Double quad = 350cc;
  // Can-Am = AED 1,000 (30 min) / AED 1,500 (1 hour). Migrate the legacy
  // quad220cc key and stop stale CMS state resurrecting old Can-Am prices.
  const { quad220cc, ...rest } = clean as Record<string, unknown> & { quad220cc?: unknown };
  return {
    ...rest,
    ...(quad220cc && !rest.quad250cc ? { quad250cc: quad220cc } : {}),
    buggyCanAm: { twoSeater30m: 1000, twoSeater60m: 1500, fourSeater30m: 1000, fourSeater60m: 1500 },
  } as T;
}
