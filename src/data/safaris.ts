import { Currency, Experience, OffRoadPricingConfig, Review } from '../types';

export const DEFAULT_OFF_ROAD_PRICING: OffRoadPricingConfig = {
  quad250cc: {
    singleInside30m: 120,
    singleInside60m: 200,
    singleOpen30m: 150,
    singleOpen60m: 250,
    doubleInside30m: 160,
    doubleInside60m: 260,
    doubleOpen30m: 200,
    doubleOpen60m: 320,
  },
  quad350cc: {
    singleInside30m: 170,
    singleInside60m: 280,
    singleOpen30m: 220,
    singleOpen60m: 350,
    doubleInside30m: 220,
    doubleInside60m: 340,
    doubleOpen30m: 270,
    doubleOpen60m: 420,
  },
  buggyPolaris: {
    twoSeater30m: 600,
    twoSeater60m: 900,
    fourSeater30m: 800,
    fourSeater60m: 1200,
  },
  buggyCanAm: {
    twoSeater30m: 1000,
    twoSeater60m: 1500,
    fourSeater30m: 1000,
    fourSeater60m: 1500,
  },
};

export function getQuadBikePrice(
  pricing: OffRoadPricingConfig = DEFAULT_OFF_ROAD_PRICING,
  engine: '250cc' | '350cc',
  riderType: 'single' | 'double',
  terrain: 'inside_circle' | 'open_desert',
  duration: '30m' | '60m'
): number {
  // Owner spec: Single quad bike = 250cc, Double quad bike = 350cc.
  const tier = riderType === 'single' ? pricing.quad250cc : pricing.quad350cc;
  if (riderType === 'single') {
    if (terrain === 'inside_circle') {
      return duration === '30m' ? tier.singleInside30m : tier.singleInside60m;
    } else {
      return duration === '30m' ? tier.singleOpen30m : tier.singleOpen60m;
    }
  } else {
    if (terrain === 'inside_circle') {
      return duration === '30m' ? tier.doubleInside30m : tier.doubleInside60m;
    } else {
      return duration === '30m' ? tier.doubleOpen30m : tier.doubleOpen60m;
    }
  }
}

export function getBuggyPrice(
  pricing: OffRoadPricingConfig = DEFAULT_OFF_ROAD_PRICING,
  model: 'polaris' | 'canam',
  seater: '2-seater' | '4-seater',
  duration: '30m' | '60m'
): number {
  const modelPricing = model === 'polaris' ? pricing.buggyPolaris : pricing.buggyCanAm;
  if (seater === '2-seater') {
    return duration === '30m' ? modelPricing.twoSeater30m : modelPricing.twoSeater60m;
  } else {
    return duration === '30m' ? modelPricing.fourSeater30m : modelPricing.fourSeater60m;
  }
}

export function calculatePrivateVehiclePrice(totalPax: number): number {
  const pax = Math.max(1, Math.floor(totalPax || 1));
  return pax <= 2 ? 500 : 500 + (pax - 2) * 50;
}

export const EXPERIENCES: Experience[] = [
  // --- NEW YEAR'S EVE EXCLUSIVE (DEIRA CREEK DHOW CRUISE) ---
  {
    id: 'nye-burj-khalifa-fireworks-dinner-cruise',
    category: 'city-tours',
    categoryLabel: 'Deira Creek NYE Dhow Cruise',
    title: "Dubai New Year's Eve 2027 Burj Khalifa Fireworks Dinner Cruise",
    subtitle: 'Deira Creek • Lower Deck AED 1,065 | Upper Deck AED 1,836',
    badge: 'NYE 2027 • Deira Creek',
    badgeColor: 'from-amber-600 to-purple-700',
    duration: '4–5 Hours (Dec 31)',
    priceAED: 1065,
    priceUnit: 'Lower / Upper Deck',
    description: 'Celebrate New Year’s Eve 2027 aboard a traditional double-decker wooden Arabian dhow departing from historic Deira Creek (Baniyas Road, opposite Deira Twin Towers). Sail past Old Dubai landmarks toward the fireworks viewing area for the Burj Khalifa and Dubai skyline midnight fireworks (exact view depends on sailing position, maritime instructions and weather and is not guaranteed). Meeting point only — no hotel pickup for this cruise, complete with a 5-star international gala buffet, unlimited soft drinks, non-alcoholic sparkling midnight toast, and live Tanoura & festive entertainment.',
    image: '/assets/images/nye-deira-creek-dhow-fireworks.jpg',
    galleryImages: [
      '/assets/images/nye-deira-creek-dhow-fireworks.jpg',
      'https://images.unsplash.com/photo-1580674684081-7617fbf3d745?w=1200&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=1200&auto=format&fit=crop&q=80',
    ],
    altText: 'Traditional illuminated wooden Arabian dhow dinner cruise sailing on Deira Creek Dubai with Burj Khalifa New Year Eve midnight fireworks in the skyline',
    highlights: [
      'Lower Deck AC (1,065 AED) & Upper Open Deck (1,836 AED)',
      'Watch Burj Khalifa Midnight Fireworks from Deira Creek',
      '5-Star International Gala Buffet (Veg & Non-Veg)',
      'Unlimited Soft Drinks, Tea, Coffee & Sparkling Toast',
      'Live Tanoura Show & Festive NYE Music Onboard',
      'Direct Boarding at Deira Creek (Baniyas Road Pier)'
    ],
    departureTime: 'Arrive 09:15 PM • Sails 10:00 PM Sharp',
    returnTime: '01:00 AM - 01:30 AM',
    hotelPickup: false,
    pickupNotes: 'Direct Pier Boarding at Deira Creek Waterfront (Baniyas Road, opposite Deira Twin Towers)',
    featured: true,
    vehicleType: 'Traditional Wooden Arabian Dhow (Deira Creek)',
    itinerary: [
      { time: '09:15 PM', title: 'Check-In at Deira Creek Pier Meeting Point', description: 'Arrive by 9:15 PM and check in directly at our traditional wooden dhow moored along Baniyas Road waterfront on Deira Creek (opposite Deira Twin Towers). Enjoy welcome drinks, Arabic coffee (Gahwa), and fresh dates.' },
      { time: '10:00 PM Sharp - 11:30 PM', title: 'Deira Creek Departure & 5-Star Gala Buffet', description: 'Cruise peacefully through historic Deira Creek passing Old Souk, heritage abras, and illuminated bridges while savoring a lavish international buffet dinner, live BBQ grill, and Tanoura dance show.' },
      { time: '11:45 PM - 12:15 AM', title: 'Midnight Countdown & Burj Khalifa Fireworks View', description: 'Gather on the open-air upper deck or window-lined lower deck as the dhow sails to the fireworks viewing area for the Burj Khalifa and Dubai skyline New Year 2027 fireworks (exact view not guaranteed) with a celebratory non-alcoholic sparkling toast.' },
      { time: '01:00 AM - 01:30 AM', title: 'Deira Creek Return Docking', description: 'Celebrate the first hour of 2027 on board before seamless disembarkation back at Deira Creek Pier (Baniyas Road).' }
    ]
  },
  // --- DESERT SAFARIS ---
  {
    id: 'evening-desert-safari',
    category: 'desert-safaris',
    categoryLabel: 'Desert Safaris',
    title: 'Evening Desert Safari — Standard Camp',
    subtitle: 'Standard Camp • Full Evening Experience',
    badge: 'Best Seller',
    badgeColor: 'from-[#8A6D2F] to-[#8A6D2F]',
    duration: '7 Hours',
    priceAED: 120,
    priceUnit: 'From',
    description: 'Standard camp option (AED 120 per person, sharing car). The quintessential Dubai safari. Thrilling dune bashing in Red Lahbab sands, traditional Bedouin camp hospitality, live BBQ dinner buffet, and captivating cultural shows.',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAnHfQ_xD50mSdKpb_AX87krGRMEnUDwIXco_BEGwEs4j-EpVpiuGkmIUB5RwaW2iC42DL2UjCqzYVjEnvSEtZA-pMdChCLUsegIFFlflTsUd2y3BvsvfP5Q2Qunr7sWjRY9BCYTi9ANBMbBZ2SZ2Ps4ve8rYtJGe19JPv4az0YV1li5eXxA6Qd7PkZWZ3hpkfjU0G-jePPYEo66vWaKMQgeOdgBW4H_xBquYIVqQu8oHMDw6l00wWd8g',
    altText: 'A luxury 4x4 desert safari convoy resting on high dunes during golden sunset in Dubai, with passengers enjoying sandboarding and camel caravans walking gently in the background with soft amber twilight glow',
    highlights: [
      '45-min Dune Bashing',
      'Sunset Photo Stop',
      'Camel Trek Experience',
      'Sandboarding Thrill',
      'BBQ Buffet & Drinks',
      'Fire & Belly Dancing'
    ],
    departureTime: '02:30 PM - 03:15 PM',
    returnTime: '09:30 PM',
    hotelPickup: true,
    featured: true,
    vehicleType: 'Toyota Land Cruiser 4x4',
    itinerary: [
      { time: '03:00 PM', title: 'Home & Hotel Chauffeur Pickup', description: 'Air-conditioned 4x4 Land Cruiser picks you up directly from your Dubai home villa, apartment, or hotel lobby.' },
      { time: '04:15 PM', title: 'Red Lahbab High Dune Bashing', description: 'Experience 45 minutes of adrenaline-filled roller-coaster dune driving with DTCM certified desert marshals.' },
      { time: '05:30 PM', title: 'Golden Sunset & Sandboarding', description: 'Capture panoramic golden-hour photographs and glide down towering silky sand dunes on custom boards.' },
      { time: '06:30 PM', title: 'Bedouin Oasis Camp Welcome', description: 'Traditional Arabic coffee (Gahwa), sweet dates, complimentary henna hand painting, and camel rides.' },
      { time: '07:30 PM', title: '5-Star Live BBQ Buffet & Shows', description: 'Gourmet grilled meats, vegetarian delicacies, live Tanoura whirling dervish, and thrilling fire dancer show.' },
      { time: '09:15 PM', title: 'Starlit Convoy Return', description: 'Relaxed return drive dropping you comfortably back at your home or hotel doorstep.' }
    ]
  },
  {
    id: 'evening-desert-safari-premium-camp',
    category: 'desert-safaris',
    categoryLabel: 'Desert Safaris',
    title: 'Evening Desert Safari — Premium Camp',
    subtitle: 'Premium Camp • Full Evening Experience',
    badge: 'Premium Camp',
    badgeColor: 'from-[#6E5626] to-[#8A6D2F]',
    duration: '7 Hours',
    priceAED: 230,
    priceUnit: 'Per Person (Sharing Car)',
    description: 'Premium camp option (AED 230 per person, sharing car). Same Lahbab red dune safari programme — dune bashing, sunset stop, sandboarding and camel ride — with the Premium camp for the evening dinner and shows.',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAnHfQ_xD50mSdKpb_AX87krGRMEnUDwIXco_BEGwEs4j-EpVpiuGkmIUB5RwaW2iC42DL2UjCqzYVjEnvSEtZA-pMdChCLUsegIFFlflTsUd2y3BvsvfP5Q2Qunr7sWjRY9BCYTi9ANBMbBZ2SZ2Ps4ve8rYtJGe19JPv4az0YV1li5eXxA6Qd7PkZWZ3hpkfjU0G-jePPYEo66vWaKMQgeOdgBW4H_xBquYIVqQu8oHMDw6l00wWd8g',
    altText: 'Desert safari convoy on Lahbab red dunes at sunset, Dubai',
    highlights: [
      'Premium Camp Evening',
      '45-min Dune Bashing',
      'Sunset Photo Stop',
      'Camel Trek Experience',
      'Sandboarding Thrill',
      'BBQ Dinner & Shows'
    ],
    departureTime: '02:30 PM - 03:15 PM',
    returnTime: '09:30 PM',
    hotelPickup: true,
    featured: true,
    vehicleType: 'Toyota Land Cruiser 4x4',
    itinerary: [
      { time: '03:00 PM', title: 'Home & Hotel Pickup', description: 'Air-conditioned 4x4 Land Cruiser picks you up directly from your Dubai home, apartment, or hotel lobby.' },
      { time: '04:15 PM', title: 'Red Lahbab High Dune Bashing', description: 'Experience 45 minutes of dune driving with DTCM certified desert marshals.' },
      { time: '05:30 PM', title: 'Golden Sunset & Sandboarding', description: 'Golden-hour photographs and sandboarding on the red dunes.' },
      { time: '06:30 PM', title: 'Premium Camp Welcome', description: 'Arabic coffee (Gahwa), sweet dates, henna hand painting, and camel rides at the Premium camp.' },
      { time: '07:30 PM', title: 'BBQ Dinner & Shows', description: 'BBQ dinner with live Tanoura, fire dancer and belly dance shows at the Premium camp.' },
      { time: '09:15 PM', title: 'Return', description: 'Return drive dropping you back at your home or hotel doorstep.' }
    ]
  },
  {
    id: 'morning-desert-safari',
    category: 'desert-safaris',
    categoryLabel: 'Desert Safaris',
    title: 'Morning Desert Safari',
    subtitle: 'Crisp Sunrise Vibes',
    badge: 'Morning Escape',
    badgeColor: 'from-[#0284C7] to-[#0EA5E9]',
    duration: '3 Hours',
    priceAED: 450,
    priceUnit: 'From',
    description: 'Ideal for travelers tight on schedule or those wishing to beat the midday warmth. Witness magical first light over pristine windswept crests with coffee and dates.',
    image: '/assets/images/bedouin-sunrise-camp.jpg',
    altText: 'Luxury Bedouin desert camp at golden sunrise with warm lanterns and camel caravan across Dubai red sand dunes',
    highlights: [
      'Sunrise Golden Dune Run',
      'Camel Ride Experience',
      'High Dune Sandboarding',
      'Arabic Coffee & Dates',
      'Chilled Refreshments',
      'Pickup 05:00 - 05:30 AM'
    ],
    departureTime: '05:00 AM - 05:30 AM',
    returnTime: '09:00 AM - 09:30 AM',
    hotelPickup: true,
    featured: true,
    vehicleType: 'Luxury 4x4 Land Cruiser',
    itinerary: [
      { time: '05:00 AM', title: 'Dawn Hotel Pickup', description: 'Early morning pickup in fresh desert-ready 4x4 luxury fleet.' },
      { time: '06:00 AM', title: 'Sunrise Sand Crest Arrival', description: 'Watch the sun rise over endless ripple dunes while sipping freshly brewed Arabic coffee and enjoying dates.' },
      { time: '06:45 AM', title: 'Morning Dune Drive & Sandboard', description: 'Smooth morning dune bash on cool untouched sand followed by crest-to-valley sandboarding.' },
      { time: '08:00 AM', title: 'Desert Camel Trek', description: 'Gentle sunrise camel ride through the quiet dunes before the heat begins.' },
      { time: '09:00 AM', title: 'Return Before Noon', description: 'Comfortable drop-off back at your hotel in time for brunch or daytime meetings.' }
    ]
  },

  {
    id: 'overnight-desert-safari',
    category: 'desert-safaris',
    categoryLabel: 'Desert Safaris',
    title: 'Overnight Desert Safari — Standard Camp',
    subtitle: 'Standard Camp • Sleep Under the Stars',
    badge: 'Overnight',
    badgeColor: 'from-[#1B2A4A] to-[#8A6D2F]',
    duration: 'Overnight (Return ~08:30 AM)',
    priceAED: 350,
    priceUnit: 'Per Person (Min. 4 Pax)',
    description: 'Standard camp option (AED 350 per person, minimum 4 pax). The complete Evening Safari — dune bashing, sandboarding, BBQ dinner and live shows — plus an overnight stay in traditional Bedouin desert tents with sleeping bags, campfire stargazing with shisha & tea, and fresh Arabic breakfast with morning coffee the next day.',
    image: '/assets/images/bedouin-sunrise-camp.jpg',
    altText: 'Bedouin desert camp at sunrise in the Lahbab red dunes, Dubai overnight desert safari',
    highlights: [
      'Standard Camp AED 350 / Person (Min. 4 Pax)',
      'Full Evening Safari Programme',
      'Overnight Bedouin Tent Stay',
      'Campfire Stargazing, Shisha & Tea',
      'Arabic Breakfast & Morning Coffee',
      'Return Around 08:30 AM'
    ],
    departureTime: '02:30 PM - 03:15 PM',
    returnTime: '08:30 AM (Next Morning)',
    hotelPickup: true,
    featured: true,
    vehicleType: 'Toyota Land Cruiser 4x4',
    itinerary: [
      { time: '03:00 PM', title: 'Home & Hotel Pickup', description: 'Air-conditioned 4x4 Land Cruiser picks you up directly from your Dubai home, apartment, or hotel lobby.' },
      { time: '04:15 PM', title: 'Red Lahbab Dune Bashing & Sandboarding', description: 'Dune bashing on the Lahbab red dunes with sunset photo stop and sandboarding.' },
      { time: '06:30 PM', title: 'Standard Camp Welcome, BBQ Dinner & Live Shows', description: 'Arabic coffee (Gahwa), dates, camel ride, BBQ dinner buffet and live Tanoura, fire and belly dance shows at the Standard camp.' },
      { time: 'Night', title: 'Overnight Tent Stay & Campfire Stargazing', description: 'Sleep overnight in traditional Bedouin desert tents with sleeping bags, campfire stargazing with shisha & tea.' },
      { time: 'Morning', title: 'Arabic Breakfast & Return', description: 'Fresh Arabic breakfast with morning coffee, then return drop-off around 08:30 AM.' }
    ]
  },
  {
    id: 'overnight-desert-safari-premium-camp',
    category: 'desert-safaris',
    categoryLabel: 'Desert Safaris',
    title: 'Overnight Desert Safari — Premium Camp',
    subtitle: 'Premium Camp • Sleep Under the Stars',
    badge: 'Premium Camp',
    badgeColor: 'from-[#6E5626] to-[#8A6D2F]',
    duration: 'Overnight (Return ~08:30 AM)',
    priceAED: 550,
    priceUnit: 'Per Person (Min. 4 Pax)',
    description: 'Premium camp option (AED 550 per person, minimum 4 pax). Same overnight programme — complete Evening Safari with dune bashing, sandboarding, BBQ dinner and live shows, overnight stay in traditional Bedouin desert tents with sleeping bags, campfire stargazing with shisha & tea, and fresh Arabic breakfast with morning coffee — with the Premium camp.',
    image: '/assets/images/bedouin-sunrise-camp.jpg',
    altText: 'Premium Bedouin desert camp at sunrise in the Lahbab red dunes, Dubai overnight desert safari',
    highlights: [
      'Premium Camp AED 550 / Person (Min. 4 Pax)',
      'Full Evening Safari Programme',
      'Overnight Bedouin Tent Stay',
      'Campfire Stargazing, Shisha & Tea',
      'Arabic Breakfast & Morning Coffee',
      'Return Around 08:30 AM'
    ],
    departureTime: '02:30 PM - 03:15 PM',
    returnTime: '08:30 AM (Next Morning)',
    hotelPickup: true,
    featured: true,
    vehicleType: 'Toyota Land Cruiser 4x4',
    itinerary: [
      { time: '03:00 PM', title: 'Home & Hotel Pickup', description: 'Air-conditioned 4x4 Land Cruiser picks you up directly from your Dubai home, apartment, or hotel lobby.' },
      { time: '04:15 PM', title: 'Red Lahbab Dune Bashing & Sandboarding', description: 'Dune bashing on the Lahbab red dunes with sunset photo stop and sandboarding.' },
      { time: '06:30 PM', title: 'Premium Camp Welcome, BBQ Dinner & Live Shows', description: 'Arabic coffee (Gahwa), dates, camel ride, BBQ dinner buffet and live Tanoura, fire and belly dance shows at the Premium camp.' },
      { time: 'Night', title: 'Overnight Tent Stay & Campfire Stargazing', description: 'Sleep overnight in traditional Bedouin desert tents with sleeping bags, campfire stargazing with shisha & tea.' },
      { time: 'Morning', title: 'Arabic Breakfast & Return', description: 'Fresh Arabic breakfast with morning coffee, then return drop-off around 08:30 AM.' }
    ]
  },

  // --- BUGGIES & QUAD BIKING ---
  {
    id: 'quad-bike-atv',
    category: 'buggies',
    categoryLabel: 'Buggies & Quad Biking',
    title: 'Quad Bike ATV Rental',
    subtitle: 'No Driving License Required',
    badge: 'Popular Adrenaline',
    duration: 'Session',
    priceAED: 150,
    priceUnit: '/ Session',
    description: 'Conquer open desert dunes on a 250cc Single or 350cc Double Quad Bike. Full freedom in open desert dunes with helmet, goggles, and safety guide escort. Direct desert meeting point (free) or private 4x4 luxury transfer available.',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuD3cf4jPrAC-DN5Da2vJ3_AGbHbR6Yx83Fa8N81kJ0Fe0oD87a2N_uLVWQbZW2Io8MdPi1Es_1bU7roSmN9lCjyb1fdk2uGtp0bKsod3-IPm9wxDqwXqvCZrgiEsYThx1JacNiHRBxVqp-EGOmKVV_iunEJuG04GQ9ta38QwMXXZBq_-KSto8HJDqypGth8xvt_T1PEBAqCFfEc9mE_AXABwf3Xc1lWLQKokQycJqqd6cGJtc6buc96jg',
    altText: 'An ATV rider powering a high-speed quad bike through Dubai red dunes carving sand trails during sunny daylight with protective helmet and gear',
    highlights: [
      '250cc Single & 350cc Double Quad Bikes',
      'Helmet & Goggles Included',
      'Direct Meeting Point (Free)',
      'Private 4x4 Chauffeur Option',
      'Lead Desert Marshall',
      'Comprehensive Safety Brief'
    ],
    hotelPickup: false,
    vehicleType: 'Quad Bike (250cc Single / 350cc Double)',
    itinerary: [
      { time: '0-15 Min', title: 'Gear Fitting & Safety Brief', description: 'Professional briefing on throttle, brakes, body weight shifting and safety perimeter.' },
      { time: '15-45 Min', title: 'Open Dune Riding', description: 'Ride through sweeping open red sand tracks with a lead marshall guiding you along safe, thrilling lines.' },
      { time: '45-60 Min', title: 'High Ridge Photo Stop', description: 'Rest on top of towering sand peaks for dramatic photos and cooling refreshments.' }
    ]
  },
  {
    id: 'can-am-buggy-safari',
    category: 'buggies',
    categoryLabel: 'Buggies & Quad Biking',
    title: 'Can-Am Dune Buggy Safari',
    subtitle: 'Turbo High Performance',
    badge: 'High-Horsepower',
    duration: 'Buggy',
    priceAED: 1000,
    priceUnit: '/ Buggy',
    description: 'Drive 2-seater or 4-seater Can-Am Maverick X3 Turbo buggies — AED 1,000 for 30 minutes or AED 1,500 for 1 hour — with roll cages, 4-point harnesses, and desert guides. Direct meeting point at Lahbab camp or private 4x4 luxury transfer available.',
    image: '/assets/images/can-am-maverick-buggy.jpg',
    altText: 'A customized high-performance Can-Am Maverick dune buggy racing over the crest of high desert dunes near Dubai kicking up sand with passengers wearing protective helmets',
    highlights: [
      'Can-Am Maverick X3 Turbo',
      '2-Seater & 4-Seater Options',
      'Direct Meeting Point (Free)',
      'Private 4x4 Chauffeur Option',
      'Roll-Cage & Race Harness',
      'Full Tank High-Octane Fuel'
    ],
    hotelPickup: false,
    vehicleType: 'Can-Am Maverick X3 Turbo 1000cc',
    itinerary: [
      { time: 'Arrival', title: 'Race Suit & Harness Adjustment', description: 'Fitted with professional helmets, dust goggles, and secure 4-point seatbelt harness.' },
      { time: 'Warm-up', title: 'Controls & Handling Drill', description: 'Learn power-steering response, 4WD crawl modes, and turbo throttle control.' },
      { time: 'Expedition', title: 'Conquer the Big Red Dunes', description: 'Follow the lead desert marshal car deep into untouched remote dune territory inaccessible to ordinary vehicles.' }
    ]
  },

  // --- SIGHTSEEING & UAE CITY EXCURSIONS ---
  {
    id: 'dubai-half-day-city-tour',
    category: 'city-tours',
    categoryLabel: 'City Sightseeing',
    title: 'Dubai Half-Day City Tour',
    subtitle: "Discover Dubai's Marvels",
    badge: 'Popular Sightseeing',
    duration: '6 Hours',
    priceAED: 75,
    priceUnit: 'From',
    description: 'Witness the transformation from ancient fishing village to glittering metropolis. Includes Burj Al Arab photo stop, Dubai Frame, Gold & Spice Souk, and Dubai Mall.',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuARCbBpC3G8-XasRWNmQgIyiyUnRKLJL4-VhxY964UAMEY-euFzP9c059Leon7MvPMCsQWJmlEeOx8wotquLmqoHznSUNq6ZpGD2lRzJn1CByeHLfvNvwhcgMDvP6zUuXuQ_oKIiAHIkRzFoDB-oPzTLVzP09IhOOyLkZC3qpS1-mNXEqQESQanEoVxVXzA67Lk6wGogsA0GciEgZte8xmr28piUdxYxqsuNj-yTGC4z4JBJml0RbCVfg',
    altText: 'Panoramic view of modern Dubai skyline including Burj Al Arab, luxury yachts in Dubai Marina and the historic Dubai Creek in golden afternoon sunlight',
    highlights: [
      'AC Transport & Tour Guide',
      'Abra Boat Crossing at Creek',
      'Burj Al Arab & Jumeirah Beach',
      'Gold & Spice Souk Walk',
      'Dubai Frame Panorama Stop',
      'Zabeel Palace Pass'
    ],
    departureTime: '08:30 AM - 09:00 AM',
    returnTime: '02:30 PM',
    hotelPickup: true,
    vehicleType: 'Luxury AC Mini-Coach',
    itinerary: [
      { time: '09:00 AM', title: 'Pickup & Jumeirah Mosque Drive', description: 'Scenic drive past Dubai coastline and iconic white stone Jumeirah Mosque.' },
      { time: '10:00 AM', title: 'Burj Al Arab & Palm Jumeirah', description: 'Exclusive stop on Jumeirah Beach overlooking the sail-shaped 7-star hotel.' },
      { time: '11:15 AM', title: 'Old Dubai & Historic Abra Crossing', description: 'Glide across Dubai Creek on a traditional wooden Abra to the bustling Spice and Gold Souks.' },
      { time: '01:00 PM', title: 'Dubai Frame & Downtown Mall', description: 'Marvel at the architectural bridge between Old and New Dubai before final drop-off.' }
    ]
  },
  {
    id: 'abu-dhabi-tour-from-dubai',
    category: 'city-tours',
    categoryLabel: 'City Sightseeing',
    title: 'Abu Dhabi Tour from Dubai',
    subtitle: 'UAE Capital Odyssey',
    badge: 'Full Day Odyssey',
    duration: '8h 30m',
    priceAED: 150,
    priceUnit: 'From',
    description: 'Full-day capital journey featuring the awe-inspiring Sheikh Zayed Grand Mosque, Emirates Palace photo opportunity, Abu Dhabi Corniche, and Ferrari World Yas Island.',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBXPfyCuA5lyqU7evGIb2FceRF2y2FoioBzdAuIqxMsH48LLUKlgG5P2ofNMkB-E6HZHfEYuEphGo-1Q8LoFxAR5ZqqRnc2MQlPitOEVPLZ0Qy864vW2VSgx9i5Ctq1lAuSbIjdzOP6AgOGCL58LVqUfVZNbu7APd8EHMqvmqg8LChbSb6LXbmBXhDqzWzSTO4zVbZGHdkNcKXt9CxjZJJoFt_TsAOdQ75HDJfnMg-oTswWYenH5_iuIw',
    altText: 'Majestic Sheikh Zayed Grand Mosque in Abu Dhabi with white marble domes, reflective pools, ornate gold minarets under a clear sky',
    highlights: [
      'Mosque Entry Pass & Dress Assistance',
      'Roundtrip Dubai Hotel Pick & Drop',
      'Emirates Palace & Etihad Towers',
      'Abu Dhabi Corniche Promenade',
      'Heritage Village Cultural Visit',
      'Ferrari World Yas Island Stop'
    ],
    departureTime: '08:00 AM - 08:30 AM',
    returnTime: '05:00 PM',
    hotelPickup: true,
    vehicleType: 'Executive Coach with Free WiFi',
    itinerary: [
      { time: '08:30 AM', title: 'Highway Highway Drive to Capital', description: 'Comfortable 90-minute drive down Sheikh Zayed Road connecting Dubai and Abu Dhabi.' },
      { time: '10:30 AM', title: 'Sheikh Zayed Grand Mosque Tour', description: '2 hours inside the architectural masterpiece featuring the world largest hand-knotted carpet and crystal chandeliers.' },
      { time: '01:00 PM', title: 'Corniche & Emirates Palace', description: 'Breathtaking coastal skyline views and photo stop at the golden Emirates Palace.' },
      { time: '02:30 PM', title: 'Heritage Village & Date Market', description: 'Explore authentic pre-oil desert craftsmanship and sample premium Emirati dates.' },
      { time: '03:45 PM', title: 'Ferrari World Yas Island Photo Stop', description: 'Visit the futuristic Yas Island entertainment hub before returning to Dubai.' }
    ]
  },
  {
    id: 'marina-luxury-dhow-cruise',
    category: 'city-tours',
    categoryLabel: 'City Sightseeing',
    title: 'Marina Luxury Dhow Cruise',
    subtitle: 'Waterfront Dining',
    badge: 'Evening Cruise',
    duration: '2 Hours',
    priceAED: 110,
    priceUnit: 'From',
    description: "Sail along Dubai Marina's world-renowned skyline. Enjoy an international 5-star buffet dinner, soft drinks, ambient music, and live Tanoura dance performances.",
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAh1wX_W7KyozasE7f5-naObZ1gSRbV0UoV5qbhv32sk_Je7mGVmOxIdApZheVHWu33ILWAsdN6BbWT8O5LcGE3nu9LucMxHsZR4z6t2SrYDG5rjURmUHdSB6HcCPK98rqG2Um8ax7igChKltv3zVa6mXz2vFdkjM7QCeSf21AM9lZa7u5O3J7mVgsDjgvG2fblTUJ31fyCfWxKcc126CYryVuth49kZTs-j2b_hiQ-w7yfCgXCYbhwog',
    altText: 'Traditional illuminated wooden Arabian dhow cruising along the illuminated skyscraper canal of Dubai Marina during night with ambient lighting',
    highlights: [
      'International Multi-Cuisine Buffet',
      'Upper Deck Open Air Sightseeing',
      'Ain Dubai & Marina Mall Views',
      'Live Tanoura Folk Performance',
      'Unlimited Soft Drinks, Tea & Coffee',
      'Red Carpet Welcome Drink'
    ],
    departureTime: '08:00 PM (Boarding 07:30 PM)',
    returnTime: '10:30 PM',
    hotelPickup: true,
    vehicleType: 'Traditional Double-Decker Wooden Dhow',
    itinerary: [
      { time: '07:30 PM', title: 'Marina Promenade Boarding', description: 'Warm Arabic coffee, cold juices, and red carpet welcome onto the luxury dhow.' },
      { time: '08:15 PM', title: 'Dhow Cruise Departure', description: 'Set sail through the 3km Dubai Marina canal surrounded by illuminated skyscrapers.' },
      { time: '08:45 PM', title: 'Grand Buffet Dinner Opens', description: 'Enjoy multi-course delicacies prepared by 5-star culinary chefs with fresh salads, kebabs, and desserts.' },
      { time: '09:30 PM', title: 'Live Tanoura Dancing Show', description: 'Mesmerizing hypnotic spinning dancer with glowing illuminated skirts on the open deck.' }
    ]
  },
  {
    id: 'burj-khalifa-124-125',
    category: 'city-tours',
    categoryLabel: 'Sightseeing & Attractions',
    title: 'Burj Khalifa At The Top (124th & 125th Floor)',
    subtitle: "World's Tallest Tower",
    badge: '124th & 125th Floor',
    duration: '1.5 Hours',
    priceAED: 175,
    priceUnit: '/ Person',
    description: 'Ascend to the 124th and 125th floors of the iconic Burj Khalifa in high-speed double-deck elevators at 10m/s. Experience 360-degree panoramic glass views over Dubai, Arabian Gulf, outdoor observation terrace, and state-of-the-art telescopes.',
    image: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1200&q=80',
    altText: 'Burj Khalifa skyscraper towering over downtown Dubai with observation decks illuminated against clear sky',
    highlights: [
      'Levels 124 & 125 Admission (AED 175)',
      'Fastest Double-Deck Elevators (10m/s)',
      '360° Glass Panoramic Views of Dubai',
      'Outdoor Observation Terrace Access',
      'High-Powered Digital Telescopes',
      'Direct Dubai Mall Ground Floor Entry'
    ],
    departureTime: 'Daily (Every 30 mins from 08:30 AM)',
    returnTime: 'Flexible Visit',
    hotelPickup: false,
    vehicleType: 'Direct Gate (Dubai Mall LG Floor)',
    itinerary: [
      { time: '0-15 Min', title: 'Dubai Mall Ground Level Entry', description: 'Walk through the At The Top reception with multimedia displays showcasing Burj Khalifa construction.' },
      { time: '15-20 Min', title: '10m/s High-Speed Elevator', description: 'Experience the world fastest double-deck elevators climbing 456 meters in under 60 seconds.' },
      { time: '20-75 Min', title: '124th & 125th Floor Observation', description: 'Step onto the open-air terrace, use interactive view-finders, and capture unobstructed 360-degree photos.' },
      { time: '75-90 Min', title: 'Souvenir Gallery & Exit', description: 'Browse official Burj Khalifa souvenirs and descend smoothly back to Dubai Mall.' }
    ]
  },
  {
    id: 'burj-khalifa-fountain-lake-ride',
    category: 'city-tours',
    categoryLabel: 'Sightseeing & Attractions',
    title: 'Burj Khalifa Fountain Lake Ride',
    subtitle: 'Front-Row Aquatic Spectacle',
    badge: 'Fountain Abra Ride',
    duration: '30 Minutes',
    priceAED: 100,
    priceUnit: '/ Person',
    description: 'Glide across the 30-acre Burj Lake on a traditional wooden motorized Abra. Witness the world largest choreographed fountain dancing to Arabic and international hits right next to your boat with illuminated water jets rising 140 meters high.',
    image: 'https://images.unsplash.com/photo-1580674684081-7617fbf3d745?auto=format&fit=crop&w=1200&q=80',
    altText: 'Dubai Fountain show illuminated at night with water jets shooting in front of Burj Khalifa on the lake',
    highlights: [
      'Front-Row Fountain Lake Cruise (AED 100)',
      'Traditional Wooden Abra Boat Experience',
      'Towering 140m Water Jets Up Close',
      'Direct Sightline to Burj Khalifa LED Show',
      'Best Photography Angles Guaranteed',
      'Dedicated Express Boarding Pontoon'
    ],
    departureTime: '05:45 PM - 11:15 PM (Every 30 Mins)',
    returnTime: '30 Min Session',
    hotelPickup: false,
    vehicleType: 'Traditional Electric Lake Abra',
    itinerary: [
      { time: 'Boarding', title: 'Fountain Promenade Check-in', description: 'Arrive at the Waterfront Promenade pontoon near Dubai Mall for VIP priority boarding.' },
      { time: 'Departure', title: 'Burj Lake Navigation', description: 'Cruise into the center of Burj Lake as the surrounding Dubai downtown skyline lights up.' },
      { time: 'Showtime', title: 'Choreographed Fountain Performance', description: 'Experience the roaring music and 22,000 gallons of illuminated dancing water right beside your boat.' }
    ]
  },
  {
    id: 'skydive-dubai-tandem-palm',
    category: 'city-tours',
    categoryLabel: 'Adrenaline & Bucket List',
    title: 'Sky Dive Dubai Tandem Palm Jumeirah',
    subtitle: 'Freefall Over Palm Island',
    badge: '2700 AED Tandem',
    duration: '3 Hours',
    priceAED: 2700,
    priceUnit: '/ Person',
    description: 'The pinnacle of skydiving in Dubai. Freefall at over 120 mph (190 km/h) harnessed to a world-class USPA-licensed tandem master from 13,000 feet directly above the legendary Palm Jumeirah. Includes dedicated camera flyer with high-definition video and photo package.',
    image: '/assets/images/skydive-dubai-palm.jpg',
    altText: 'Tandem skydivers in mid-air freefall above the iconic Palm Jumeirah island and Dubai Marina skyline',
    highlights: [
      '13,000 Feet Tandem Skydiving (AED 2700)',
      'Iconic Palm Jumeirah Dropzone (Premium DZ)',
      '60-Second 120mph Freefall Thrill',
      'Dedicated Video & Photo Package Included',
      'USPA-Certified Master Instructor',
      'Commemorative Flight Certificate'
    ],
    departureTime: 'Morning Slots (07:00 AM - 11:30 AM)',
    returnTime: 'Flexible',
    hotelPickup: false,
    vehicleType: 'Twin Otter Drop Aircraft',
    itinerary: [
      { time: '0-45 Min', title: 'Dropzone Check-in & Gear Fitting', description: 'Weigh-in, harness fitting, and 1-on-1 briefing with your dedicated tandem master and cameraman.' },
      { time: '45-65 Min', title: 'Scenic Flight to 13,000 Feet', description: 'Breathtaking 20-minute plane ascent over Dubai Marina, Bluewaters Island, and the Arabian Gulf.' },
      { time: '65-70 Min', title: '60-Second Freefall & Parachute Ride', description: 'Leap from the plane at 120mph followed by a smooth 5-minute canopy ride gliding over the Palm fronds.' },
      { time: '70-90 Min', title: 'Soft Landing & Video Delivery', description: 'Celebrate landing on the dropzone turf and receive your edited full HD video and photos.' }
    ]
  },
  {
    id: 'miracle-garden-global-village-combo',
    category: 'city-tours',
    categoryLabel: 'City Sightseeing & Culture',
    title: 'Miracle Garden + Global Village Combo',
    subtitle: 'Private Car (AED 250) + Tickets (AED 130/pp)',
    badge: 'Combo Special',
    duration: '7 Hours',
    priceAED: 250,
    priceUnit: 'Car + Tkts',
    description: 'Dual iconic Dubai attraction combo featuring a dedicated private luxury vehicle (AED 250 flat per car) and official combo entry tickets (AED 130 per person). Explore 150 million blooming flowers at Dubai Miracle Garden in the afternoon, followed by 90+ cultural country pavilions and night shows at Global Village.',
    image: '/assets/images/miracle-garden-global-village.jpg',
    altText: 'Dubai Miracle Garden giant blooming floral arches and Emirates A380 flower sculpture with illuminated Global Village pavilions in the background',
    highlights: [
      'Private Dedicated Car for Your Group (AED 250 Flat)',
      'Combo Entry Tickets Included (AED 130 / Person)',
      '150 Million Blooming Flowers & Emirates A380',
      'Global Village 90+ Country Pavilions & Shows',
      'Doorstep Hotel / Residence Pick-Up & Drop-Off',
      'Flexible Chauffeur Waiting Time'
    ],
    departureTime: '02:00 PM - 03:00 PM',
    returnTime: '09:30 PM - 10:00 PM',
    hotelPickup: true,
    vehicleType: 'Private AC Executive Car / SUV',
    itinerary: [
      { time: '02:30 PM', title: 'Doorstep Hotel Pickup in Private Car', description: 'Chauffeur picks you up in a private air-conditioned car from your hotel or residence.' },
      { time: '03:15 PM', title: 'Dubai Miracle Garden Exploration', description: '2.5 hours exploring heart-shaped floral tunnels, giant Disney topiaries, and the floral Emirates A380.' },
      { time: '06:00 PM', title: 'Transfer to Global Village', description: 'Short scenic drive arriving at Global Village as evening illumination begins.' },
      { time: '06:30 PM', title: 'Global Village Cultural Pavilions', description: '3.5 hours sampling street delicacies, shopping authentic crafts from 90+ cultures, and enjoying cultural stage shows.' },
      { time: '10:00 PM', title: 'Comfortable Private Drop-off', description: 'Relax in your dedicated private car with direct drop-off back at your doorstep.' }
    ]
  }
];

export const REVIEWS: Review[] = [
  {
    id: 'rev-1',
    author: 'Marcus & Elena Lindqvist',
    location: 'Stockholm, Sweden',
    experienceType: 'Evening Safari',
    rating: 5,
    date: '3 days ago',
    content: '"The dune bashing was utterly exhilarating! Our guide Tariq was super experienced and made us feel safe while giving us heart-stopping dune drops. The VIP camp dinner was fresh, and the fire show was the highlight for our children."',
    avatarInitial: 'M',
    avatarBg: 'bg-[#2A2118] text-[#C9A24B]',
    verified: true
  },
  {
    id: 'rev-2',
    author: 'Dr. Faisal Al-Hussaini',
    location: 'Riyadh, KSA',
    experienceType: 'Private VIP Safari',
    rating: 5,
    date: '1 week ago',
    content: '"Rented the Can-Am Buggy Maverick for an hour followed by the private camp dinner. Flawless white-glove communication from their Business Bay office on WhatsApp. Punctual hotel pickup in a brand new Land Cruiser."',
    avatarInitial: 'D',
    avatarBg: 'bg-orange-100 text-[#C9A24B]',
    verified: true
  },
  {
    id: 'rev-3',
    author: 'Claire & Jonathan Wright',
    location: 'London, UK',
    experienceType: 'Safari & City Combo',
    rating: 5,
    date: '2 weeks ago',
    content: '"Did both the Dubai City tour and Morning Safari in one combo package. Everything ran like clockwork. Fair transparent pricing with zero surprise charges. Best experience in UAE!"',
    avatarInitial: 'C',
    avatarBg: 'bg-[#2A2118] text-[#C9A24B]',
    verified: true
  },
  {
    id: 'rev-4',
    author: 'Sophie & Matthieu Laurent',
    location: 'Paris, France',
    experienceType: 'Can-Am Dune Buggy',
    rating: 5,
    date: '3 weeks ago',
    content: '"Driving the Can-Am Maverick in the open red desert was one of the greatest thrills of our lives! The buggy was clean, powerful, and our escort lead car ensured we did not get stuck in deep sand. 10/10 recommend Phoenix!"',
    avatarInitial: 'S',
    avatarBg: 'bg-orange-100 text-[#C9A24B]',
    verified: true
  },
  {
    id: 'rev-5',
    author: 'Captain Ahmed Bin Zayed',
    location: 'Dubai, UAE',
    experienceType: 'Private Royal Convoy',
    rating: 5,
    date: '1 month ago',
    content: '"We booked 3 private Land Cruisers for overseas business guests. Phoenix delivered exceptional white-glove service, immaculate cars, and private VIP table dining away from the crowd. Our top recommendation in Dubai."',
    avatarInitial: 'A',
    avatarBg: 'bg-[#2A2118] text-[#C9A24B]',
    verified: true
  }
];

export const CURRENCY_RATES: Record<Currency, { rate: number; symbol: string }> = {
  AED: { rate: 1.0, symbol: 'AED' },
  USD: { rate: 0.272, symbol: '$' },
  EUR: { rate: 0.252, symbol: '€' },
  GBP: { rate: 0.215, symbol: '£' }
};
