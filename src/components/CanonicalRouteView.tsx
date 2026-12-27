import React from 'react';
import { CMSConfig, Currency, Experience, OffRoadPricingConfig, Review } from '../types';
import { CURRENCY_RATES } from '../data/safaris';
import { RouteMetadata, CANONICAL_ROUTES } from '../utils/useCanonicalSeo';
import { FAQSection, FAQ_DATA } from './FAQSection';
import { TravelGuidesSection } from './TravelGuidesSection';
import { PriceMatchComparisonSection } from './PriceMatchComparisonSection';
import { DirectOperatorSection } from './DirectOperatorSection';
import { MaterialIcon } from './icons/MaterialIcon';

interface CanonicalRouteViewProps {
  routeKey: string;
  routeSeo: RouteMetadata;
  currency: Currency;
  experiences: Experience[];
  offRoadPricing: OffRoadPricingConfig;
  reviewsList: Review[];
  cmsConfig: CMSConfig;
  resolvedHeroImage: string;
  resolvedHeroTitle: string;
  resolvedHeroSubtitle: string;
  onBookExperience: (
    experienceId?: string,
    params?: {
      duration?: '30m' | '60m';
      machine?: string;
      timeSlot?: string;
      date?: string;
      adults?: number;
      children?: number;
      quadRider?: 'single' | 'double';
      quadTerrain?: 'inside_circle' | 'open_desert';
      quadEngine?: '250cc' | '350cc';
      buggyModel?: 'polaris' | 'canam';
      buggySeater?: '2-seater' | '4-seater';
    }
  ) => void;
  onViewItinerary: (experienceId: string) => void;
  onOpenWhatsApp: () => void;
  onOpenWriteReview: () => void;
  onNavigateRoute: (path: string) => void;
}

interface RouteConfigSpec {
  experienceIds: string[];
  faqCategories: ('booking' | 'desert-safari' | 'dune-buggy' | 'dress-code' | 'safety')[];
  primaryBookingId: string;
  categoryLabel: string;
  editorialHeading: string;
  editorialParagraphs: string[];
  practicalSpecs: { label: string; value: string }[];
  relatedRoutes: string[];
  extraFaqs: { question: string; answer: string }[];
}

const ROUTE_CONFIG: Record<string, RouteConfigSpec> = {
  '/evening-desert-safari': {
    experienceIds: ['evening-desert-safari', 'evening-desert-safari-premium-camp', 'morning-desert-safari'],
    faqCategories: ['desert-safari', 'dress-code', 'safety', 'booking'],
    primaryBookingId: 'evening-desert-safari',
    categoryLabel: 'Red Lahbab Desert Expeditions',
    editorialHeading: 'Why Our Lahbab Red Dunes Evening Safari Stands Apart',
    editorialParagraphs: [
      'Located 45 minutes outside Downtown Dubai, the Lahbab Red Dunes (famous for towering "Big Red" ferric-oxide sand slopes) deliver the dramatic crimson desert vistas photographers seek. Unlike closer scrubland camps, our convoy enters deep open-sand territory in late-model Toyota Land Cruiser 4x4s driven by licensed desert marshals.',
      'Choose between our Evening Desert Safari in two camp options — Standard camp AED 120 per person or Premium camp AED 230 per person (sharing car) (sunset photography, 45-minute dune bashing, camel trekking, sandboarding, Tanoura spin show, fire acrobatics, belly dancing & BBQ dinner) — or our crisp Morning Sunrise Safari (AED 450/private vehicle).',
    ],
    practicalSpecs: [
      { label: 'Starting Rate', value: 'AED 120 / Adult (Pay on Arrival)' },
      { label: 'Morning Departure', value: '05:00 AM – 09:00 AM (Private AED 450)' },
      { label: 'Evening Window', value: '02:30 PM Pickup – 09:30 PM Return' },
      { label: 'Hotel Pickup', value: 'Free Door-to-Door 4x4 Across Dubai' },
      { label: 'Dune Terrain', value: 'High Red Sand Lahbab Desert' },
      { label: 'Cancellation', value: 'Free up to 12 Hours Prior' },
    ],
    relatedRoutes: ['/abu-dhabi-city-tour-ferrari-world', '/dune-buggy-dubai', '/quad-biking-dubai', '/faq'],
    extraFaqs: [
      {
        question: 'Is dinner and entertainment included in the AED 120 Evening Desert Safari?',
        answer:
          'Yes. Your AED 120 ticket covers 4x4 hotel pickup and drop-off, 45 minutes of Red Lahbab dune bashing, sunset photo stops, sandboarding, short camel riding, Arabic coffee & dates, henna painting, live BBQ dinner buffet (vegetarian & non-veg), Tanoura show, fire show, and belly dancing.',
      },
      {
        question: 'Can vegetarians or vegan guests dine comfortably at the Bedouin camp?',
        answer:
          'Absolutely. Our live buffet features dedicated salads, grilled vegetables, lentil stews, Arabic mezze, hummus, mutabbal, saffron rice, falafel, and fresh seasonal fruit prepared separately from grilled meats.',
      },
    ],
  },
  '/overnight-desert-safari-dubai': {
    experienceIds: ['overnight-desert-safari', 'overnight-desert-safari-premium-camp'],
    faqCategories: ['desert-safari', 'dress-code', 'safety', 'booking'],
    primaryBookingId: 'overnight-desert-safari',
    categoryLabel: 'Lahbab Red Dunes Overnight Camp',
    editorialHeading: 'Evening Safari, Then a Night Under the Desert Stars',
    editorialParagraphs: [
      'Our Overnight Desert Safari includes the complete Evening Safari — Lahbab red dune bashing, sandboarding, camel ride, BBQ dinner and live Tanoura, fire and belly dance shows — then stays on at the camp for the night instead of returning to Dubai.',
      'Sleep in traditional Bedouin desert tents with sleeping bags, gather around the campfire for stargazing with shisha & tea, and wake to fresh Arabic breakfast with morning coffee before the return drive around 08:30 AM. Choose Standard camp at AED 350 per person or Premium camp at AED 550 per person — both options require a minimum of 4 pax. Bookings and questions: +971 56 150 5270 or info@desertsafaridxbpro.com (DAMAC XL Tower, Business Bay, Dubai).',
    ],
    practicalSpecs: [
      { label: 'Standard Camp', value: 'AED 350 / Person (Min. 4 Pax)' },
      { label: 'Premium Camp', value: 'AED 550 / Person (Min. 4 Pax)' },
      { label: 'Minimum Group', value: '4 Pax' },
      { label: 'Pickup', value: '02:30 PM – 03:15 PM, Free 4x4 Hotel Pickup' },
      { label: 'Overnight Stay', value: 'Bedouin Tent, Sleeping Bag & Campfire' },
      { label: 'Return', value: 'Around 08:30 AM Next Morning, After Breakfast' },
    ],
    relatedRoutes: ['/evening-desert-safari', '/quad-biking-dubai', '/dune-buggy-dubai', '/faq'],
    extraFaqs: [
      {
        question: 'How much is the Overnight Desert Safari and is there a minimum group size?',
        answer:
          'Standard camp is AED 350 per person and Premium camp is AED 550 per person. Both overnight options require a minimum of 4 pax.',
      },
      {
        question: 'What is included in the overnight stay?',
        answer:
          'The complete Evening Safari (dune bashing, sandboarding, camel ride, BBQ dinner and live shows), an overnight stay in traditional Bedouin desert tents with sleeping bags, campfire stargazing with shisha & tea, and fresh Arabic breakfast with morning coffee. Return is around 08:30 AM.',
      },
    ],
  },
  '/dune-buggy-dubai': {
    experienceIds: ['can-am-buggy-safari'],
    faqCategories: ['dune-buggy', 'safety', 'dress-code', 'booking'],
    primaryBookingId: 'can-am-buggy-safari',
    categoryLabel: '1000cc Turbo Off-Road Fleet',
    editorialHeading: 'Self-Drive Can-Am Maverick X3 & Polaris RZR Fleet in Lahbab',
    editorialParagraphs: [
      'Engineered specifically for steep 300-foot Arabian sand peaks, our private-fleet Can-Am Maverick X3 1000cc Turbo and Polaris RZR buggies feature reinforced chrome-moly roll cages, 4-point racing harnesses, long-travel FOX suspension, and automatic continuously variable transmissions.',
      'Whether you arrive directly at our Lahbab desert basecamp with free private parking or opt for our private chauffeur 4x4 hotel pickup (AED 500 for up to 2 guests, +AED 50 per additional guest), an experienced lead safety marshal guides your convoy across sweeping dune bowls.',
    ],
    practicalSpecs: [
      { label: 'Polaris 2-Seater', value: 'AED 600 (30m) | AED 900 (60m)' },
      { label: 'Can-Am 2-Seater', value: 'AED 1,000 (30m) | AED 1,500 (60m)' },
      { label: 'Can-Am 4-Seater', value: 'AED 1,000 (30m) | AED 1,500 (60m)' },
      { label: 'License Required', value: 'None (Private Off-Road Dunes)' },
      { label: 'Minimum Driver Age', value: '16+ Years (Passenger 10+ Years)' },
      { label: 'Safety Kit', value: 'Full-Face Helmet, Goggles & Harness' },
    ],
    relatedRoutes: ['/quad-biking-dubai', '/evening-desert-safari', '/abu-dhabi-city-tour-ferrari-world', '/faq'],
    extraFaqs: [
      {
        question: 'Can we switch drivers midway during a 60-minute buggy session?',
        answer:
          'Yes! On 2-seater and 4-seater buggies, licensed-age guests (16+) may alternate at the helm during dune ridge photo breaks at no extra charge.',
      },
    ],
  },
  '/quad-biking-dubai': {
    experienceIds: ['quad-bike-atv'],
    faqCategories: ['dune-buggy', 'safety', 'dress-code', 'booking'],
    primaryBookingId: 'quad-bike-atv',
    categoryLabel: 'Quad Bike Desert ATVs',
    editorialHeading: 'Inside Circle Practice vs. Open Lahbab Red Dune Riding',
    editorialParagraphs: [
      'We maintain two distinct quad biking zones tailored to your confidence level. First-time riders and families love our Inside Circle smooth enclosed loop starting at just AED 120 for 30 minutes, allowing relaxed throttle practice.',
      'For adventurous riders ready to climb towering open red dunes, select our guided 250cc Single or 350cc Double Quad Bike packages with full helmet, goggles, safety briefing, and lead desert marshal.',
    ],
    practicalSpecs: [
      { label: '250cc Single — Inside Circle', value: 'AED 120 (30m) | AED 200 (60m)' },
      { label: '250cc Single — Open Desert', value: 'AED 150 (30m) | AED 250 (60m)' },
      { label: '350cc Double — Inside Circle', value: 'AED 220 (30m) | AED 340 (60m)' },
      { label: '350cc Double — Open Desert', value: 'AED 270 (30m) | AED 420 (60m)' },
      { label: 'License Required', value: 'No License Needed' },
      { label: 'Base Location', value: 'Lahbab Red Dunes Meeting Point' },
    ],
    relatedRoutes: ['/dune-buggy-dubai', '/evening-desert-safari', '/abu-dhabi-city-tour-ferrari-world', '/faq'],
    extraFaqs: [
      {
        question: 'What footwear should I wear for quad biking in Dubai?',
        answer:
          'Closed-toe sneakers or athletic shoes are mandatory when riding ATVs or dune buggies to protect ankles and ensure firm pedal and footrest control.',
      },
    ],
  },
  '/abu-dhabi-city-tour-ferrari-world': {
    experienceIds: ['abu-dhabi-tour-from-dubai', 'dubai-half-day-city-tour'],
    faqCategories: ['booking', 'dress-code'],
    primaryBookingId: 'abu-dhabi-tour-from-dubai',
    categoryLabel: 'Morning-Departure UAE Heritage & Capital Sightseeing',
    editorialHeading: 'Morning Capital & Old Dubai Tours — Available Private or Sharing',
    editorialParagraphs: [
      'Explore the architectural splendor of the UAE capital on our full-day Abu Dhabi Tour from Dubai (AED 150 shared per adult, or upgrade to a Private Car exclusively for your party), or discover Old and New Dubai on our Dubai Half-Day City Tour (AED 75/person).',
      'Both sightseeing tours operate exclusively with morning departures between 08:00 AM and 10:00 AM to ensure optimal sightseeing temperatures and smooth access to Sheikh Zayed Grand Mosque, Emirates Palace, Abu Dhabi Corniche, Heritage Village, Ferrari World Yas Island photo stop, Jumeirah Mosque, Burj Al Arab beach, and Dubai Creek Abra.',
    ],
    practicalSpecs: [
      { label: 'Departure Window', value: 'Morning Only (08:00 AM – 10:00 AM)' },
      { label: 'Tour Options', value: 'Private Chauffeur or Sharing Coach' },
      { label: 'Abu Dhabi Full Day', value: '8h 30m • From AED 150 / Person' },
      { label: 'Dubai Half-Day Tour', value: '6 Hours • From AED 75 / Person' },
      { label: 'Grand Mosque Attire', value: 'Modest Attire / Abaya Assistance' },
      { label: 'Pickup Coverage', value: 'Free Across Central Dubai Hotels' },
    ],
    relatedRoutes: ['/burj-khalifa-tickets', '/miracle-garden-global-village-combo', '/evening-desert-safari', '/faq'],
    extraFaqs: [
      {
        question: 'Why do Abu Dhabi and Dubai City Tours depart only in the morning?',
        answer:
          'Morning departures (08:00 AM – 10:00 AM) guarantee full daytime daylight at all landmarks, avoid peak afternoon traffic bottlenecks, and align with Sheikh Zayed Grand Mosque public visitor hours.',
      },
      {
        question: 'Can we book the Abu Dhabi or Dubai City Tour as a Private vehicle?',
        answer:
          'Yes! In our booking form you can switch seamlessly between Sharing Coach transfers or an exclusive Private Car option for your family or group.',
      },
    ],
  },
  '/miracle-garden-global-village-combo': {
    experienceIds: ['miracle-garden-global-village-combo'],
    faqCategories: ['booking', 'dress-code'],
    primaryBookingId: 'miracle-garden-global-village-combo',
    categoryLabel: 'Dubai Seasonal Family Attractions',
    editorialHeading: 'Two Iconic Dubai Parks in One Seamless Private Chauffeur Itinerary',
    editorialParagraphs: [
      'Avoid taxi queues between suburban parks with our private dedicated car combo. Your personal chauffeur picks you up at your Dubai hotel around 02:30 PM in an air-conditioned SUV or executive sedan (AED 250 flat per vehicle) and includes official combo entry passes (AED 130 per guest).',
      'Stroll beneath 150 million blooming petals and the record-breaking floral Emirates A380 sculpture at Dubai Miracle Garden by afternoon, before continuing to Global Village for illuminated country pavilions, artisan markets, international street food, and live stage shows.',
    ],
    practicalSpecs: [
      { label: 'Private Car Rate', value: 'AED 250 Flat (Up to 6 Guests)' },
      { label: 'Combo Entry Pass', value: 'AED 130 / Person (Both Parks)' },
      { label: 'Pickup Window', value: '02:00 PM – 03:00 PM' },
      { label: 'Return Drop-Off', value: '09:30 PM – 10:00 PM' },
      { label: 'Transport', value: 'Private Air-Conditioned Car' },
      { label: 'Payment', value: 'Pay on Arrival' },
    ],
    relatedRoutes: ['/burj-khalifa-tickets', '/aya-universe-dubai-experience', '/abu-dhabi-city-tour-ferrari-world', '/faq'],
    extraFaqs: [
      {
        question: 'Does the chauffeur wait for us while we explore both attractions?',
        answer:
          'Yes. Your dedicated driver remains on standby outside Miracle Garden and transfers your party smoothly to Global Village before returning you directly to your hotel doorstep.',
      },
    ],
  },
  '/alexandra-dhow-cruise-dubai-marina': {
    experienceIds: ['marina-luxury-dhow-cruise', 'nye-burj-khalifa-fireworks-dinner-cruise'],
    faqCategories: ['booking', 'dress-code'],
    primaryBookingId: 'marina-luxury-dhow-cruise',
    categoryLabel: 'Dubai Marina Waterfront Dining',
    editorialHeading: 'Sail Past Ain Dubai & Illuminated Marina Towers on a Wooden Dhow',
    editorialParagraphs: [
      'Experience the glittering waterfront heart of modern Dubai aboard our traditional double-decker wooden Arabian dhow departing from Dubai Marina. Choose the climate-controlled panoramic glass lower deck or dine beneath open evening skies on the breezy upper deck.',
      'Your 2-hour dinner voyage sails smoothly past JBR, Bluewaters Island, Ain Dubai observation wheel, and Dubai Marina yachts while you enjoy a 5-star multi-cuisine buffet, grilled delicacies, soft drinks, and live Tanoura spinning dance entertainment.',
    ],
    practicalSpecs: [
      { label: 'Starting Fare', value: 'From AED 110 / Adult' },
      { label: 'Sailing Duration', value: '2 Hours (08:00 PM – 10:30 PM)' },
      { label: 'Boarding Call', value: '07:30 PM at Marina Promenade' },
      { label: 'Dining Style', value: '5-Star International BBQ Buffet' },
      { label: 'Deck Options', value: 'AC Lower Deck & Open Upper Deck' },
      { label: 'Entertainment', value: 'Live Tanoura Show & Music' },
    ],
    relatedRoutes: ['/nye-burj-khalifa-fireworks-dinner-cruise', '/burj-khalifa-tickets', '/evening-desert-safari', '/faq'],
    extraFaqs: [
      {
        question: 'What is the dress code for the Dubai Marina Dhow Cruise?',
        answer:
          'Smart casual attire is recommended. From November through March, bringing a light wrap or jacket is helpful if you select open-air upper deck seating.',
      },
    ],
  },
  '/burj-khalifa-tickets': {
    experienceIds: ['burj-khalifa-124-125', 'burj-khalifa-fountain-lake-ride'],
    faqCategories: ['booking'],
    primaryBookingId: 'burj-khalifa-124-125',
    categoryLabel: 'Downtown Dubai Iconic Landmarks',
    editorialHeading: 'Timed Observation Deck Tickets & Front-Row Fountain Abra Rides',
    editorialParagraphs: [
      'Ascend 456 meters into the clouds aboard the world’s fastest double-deck elevators at 10 meters per second to Burj Khalifa At The Top Levels 124 and 125 (AED 175 non-prime). Step out onto the open-air terrace overlooking Downtown Dubai, Sheikh Zayed Road, and the Arabian Gulf coastline.',
      'Pair your observation slot with the Dubai Fountain Lake Ride (AED 100/person) — gliding across the 30-acre Burj Lake on a motorized traditional wooden Abra right next to soaring 140-meter illuminated water jets.',
    ],
    practicalSpecs: [
      { label: 'Levels 124 & 125', value: 'AED 175 / Person' },
      { label: 'Fountain Lake Ride', value: 'AED 100 / Person (30 Mins)' },
      { label: 'Entry Gate', value: 'Dubai Mall Lower Ground Floor' },
      { label: 'Deck Hours', value: 'Daily 08:30 AM Onward (30m Slots)' },
      { label: 'Fountain Cruises', value: '05:45 PM – 11:15 PM Nightly' },
      { label: 'Ticket Delivery', value: 'Instant Mobile QR Pass' },
    ],
    relatedRoutes: ['/abu-dhabi-city-tour-ferrari-world', '/aya-universe-dubai-experience', '/alexandra-dhow-cruise-dubai-marina', '/faq'],
    extraFaqs: [
      {
        question: 'Where do I collect or scan my Burj Khalifa At The Top ticket?',
        answer:
          'Your digital QR pass is sent via WhatsApp and email with direct entry at the At The Top reception located on the Lower Ground (LG) Floor of Dubai Mall.',
      },
    ],
  },
  '/skydive-dubai-palm': {
    experienceIds: ['skydive-dubai-tandem-palm'],
    faqCategories: ['safety', 'booking'],
    primaryBookingId: 'skydive-dubai-tandem-palm',
    categoryLabel: 'Palm Jumeirah Dropzone Tandem Freefall',
    editorialHeading: '13,000-Foot Freefall Over Iconic Palm Jumeirah + Full HD Media',
    editorialParagraphs: [
      'Rated among the world’s top bucket-list aerial adventures, Skydive Dubai’s Premium Palm Dropzone launches you from 13,000 feet directly above the artificial palm-shaped island, Dubai Marina skyscrapers, and Burj Al Arab shoreline.',
      'Every AED 2,700 tandem package includes a USPA-certified master instructor, custom-fitted harness, 60-second 120mph freefall, serene 5-minute canopy glide, dedicated accompanying cameraman, still photographs, full HD video, and an edited social reel.',
    ],
    practicalSpecs: [
      { label: 'Package Rate', value: 'AED 2,700 / Jumper (All-In)' },
      { label: 'Exit Altitude', value: '13,000 Feet Above Palm Island' },
      { label: 'Freefall Speed', value: '120 mph (Approx. 60 Seconds)' },
      { label: 'Video & Photos', value: 'HD Video + Still Photos Included' },
      { label: 'Morning Slots', value: '07:00 AM – 11:30 AM Daily' },
      { label: 'Age Requirement', value: '18+ Years (Passport ID Needed)' },
    ],
    relatedRoutes: ['/dune-buggy-dubai', '/burj-khalifa-tickets', '/evening-desert-safari', '/faq'],
    extraFaqs: [
      {
        question: 'Are there weight and BMI limits for Skydive Dubai tandem jumps?',
        answer:
          'Yes — for harness safety, women must weigh 90 kg or less (BMI 27.5 max) and men must weigh 100 kg or less (BMI 30.0 max). Bring your valid original passport or Emirates ID at check-in.',
      },
    ],
  },
  '/aya-universe-dubai-experience': {
    experienceIds: [],
    faqCategories: ['booking'],
    primaryBookingId: 'evening-desert-safari',
    categoryLabel: 'WAFI City Mall Immersive Light & Sound Experience',
    editorialHeading: 'Explore 12 Interactive Cosmic Worlds Inside WAFI City Dubai',
    editorialParagraphs: [
      'Spanning 40,000 square feet beneath the glass atrium of WAFI City Mall, AYA Universe blends programmable LED sanctuaries, interactive mirror chambers, spatial audio, and motion-tracked reactive gardens into 12 fantastical storytelling zones: Aurora, The Source, Drift, Outland, The Pool, The River, The Falls, Celestia, Flora, Tides, Harmonia, and Luna.',
      'Ideal as a climate-controlled daytime or evening attraction for families, couples, and visual creators looking for luminous photography and futuristic indoor immersion in Dubai.',
    ],
    practicalSpecs: [
      { label: 'Admission Rate', value: 'AED 135 / Guest' },
      { label: 'Venue Location', value: 'WAFI City Mall, Oud Metha, Dubai' },
      { label: 'Sensory Zones', value: '12 Interactive Chambers' },
      { label: 'Recommended Visit', value: '1.5 to 2 Hours Indoors' },
      { label: 'Climate Control', value: '100% Indoor Air-Conditioned' },
      { label: 'Ticket Format', value: 'Instant Mobile Digital Entry' },
    ],
    relatedRoutes: ['/burj-khalifa-tickets', '/miracle-garden-global-village-combo', '/abu-dhabi-city-tour-ferrari-world', '/faq'],
    extraFaqs: [
      {
        question: 'Is AYA Universe suitable for young children and photography?',
        answer:
          'Yes! Kids under 3 enter free, and photography/videography on smartphones and handheld cameras is warmly encouraged throughout all 12 glowing chambers.',
      },
    ],
  },
  '/nye-burj-khalifa-fireworks-dinner-cruise': {
    experienceIds: ['nye-burj-khalifa-fireworks-dinner-cruise', 'marina-luxury-dhow-cruise'],
    faqCategories: ['booking', 'dress-code'],
    primaryBookingId: 'nye-burj-khalifa-fireworks-dinner-cruise',
    categoryLabel: "Deira Creek New Year's Eve 2027 Gala Dhow",
    editorialHeading: 'Ring In 2027 on Deira Creek With Waterfront Burj Khalifa Fireworks Views',
    editorialParagraphs: [
      'Celebrate New Year’s Eve 2027 away from Downtown road closures aboard a grand traditional wooden double-decker Arabian dhow departing directly from historic Deira Creek (Baniyas Road pier, opposite Deira Twin Towers).',
      'Choose cozy indoor climate-controlled comfort on the Lower Deck (AED 1,065) or elevate your celebration onto the open-air Upper Deck (AED 1,836). Enjoy a 5-star gala BBQ dinner buffet, unlimited soft drinks, live Tanoura performances, and a non-alcoholic sparkling midnight toast. The dhow sails to the fireworks viewing area; the exact view depends on sailing position, maritime instructions and weather and is not guaranteed.',
    ],
    practicalSpecs: [
      { label: 'Lower Deck (AC)', value: 'AED 1,065 / Guest' },
      { label: 'Upper Deck (Open)', value: 'AED 1,836 / Guest' },
      { label: 'Boarding Pier', value: 'Deira Creek (Opp. Twin Towers)' },
      { label: 'Departure Time', value: 'Arrive 09:15 PM • Sails 10:00 PM Sharp' },
      { label: 'Meeting Point', value: 'Deira Creek Pier, Baniyas Road (Opp. Twin Towers)' },
      { label: 'Hotel Pickup', value: 'Not included — meeting point only' },
      { label: 'Fireworks View', value: 'Sails to viewing area; view not guaranteed' },
      { label: 'Return Docking', value: '01:00 AM – 01:30 AM (Jan 1)' },
    ],
    relatedRoutes: ['/alexandra-dhow-cruise-dubai-marina', '/burj-khalifa-tickets', '/evening-desert-safari', '/faq'],
    extraFaqs: [
      {
        question: 'What is the difference between Lower Deck (AED 1,065) and Upper Deck (AED 1,836)?',
        answer:
          'Both decks include the exact same 4–5 hour Deira Creek cruise, 5-star gala buffet dinner, unlimited beverages, Tanoura show, and midnight toast. Lower Deck seats are indoor air-conditioned with large panoramic windows, while Upper Deck places you on the breezy open-air top deck with 360-degree sky views during the fireworks.',
      },
      {
        question: 'Where do guests board the New Year Eve Burj Khalifa Fireworks Dhow Cruise?',
        answer:
          'Meeting point only — there is no hotel pickup for this cruise. Direct boarding takes place at our Deira Creek waterfront pier on Baniyas Road (opposite Deira Twin Towers), accessible easily via Union / Baniyas Square Metro stations or taxi before New Year road closures. Arrive by 9:15 PM for check-in; the dhow sails at 10:00 PM sharp.',
      },
      {
        question: 'Is the Burj Khalifa fireworks view guaranteed from the dhow?',
        answer:
          'The dhow sails to the fireworks viewing area; the exact view depends on sailing position, maritime instructions and weather and is not guaranteed.',
      },
    ],
  },
};

const AYA_SYNTHETIC_ITINERARY = [
  {
    time: '00:00 – 00:20',
    title: 'WAFI City Arrival & Aurora Entry',
    description: 'Step through the Atrium entrance at WAFI City Mall and calibrate to responsive cosmic light fields inside Aurora and The Source.',
  },
  {
    time: '00:20 – 01:00',
    title: 'Drift, Falls & Flora Mirror Chambers',
    description: 'Recline under floating projection stars in Drift, walk beneath upside-down glowing waterfalls, and trigger bioluminescent botanical waves.',
  },
  {
    time: '01:00 – 01:30',
    title: 'Celestia, Tides & Harmonic Finale',
    description: 'Experience 360-degree rhythmic audio-visual choreography inside Harmonia and capture signature mirror reflections.',
  },
];

export const CanonicalRouteView: React.FC<CanonicalRouteViewProps> = ({
  routeKey,
  routeSeo,
  currency,
  experiences,
  offRoadPricing,
  reviewsList,
  cmsConfig,
  resolvedHeroImage,
  resolvedHeroTitle,
  resolvedHeroSubtitle,
  onBookExperience,
  onViewItinerary,
  onOpenWhatsApp,
  onOpenWriteReview,
  onNavigateRoute,
}) => {
  const rateInfo = CURRENCY_RATES[currency];
  const formatPrice = (aedAmount: number) => `${currency} ${Math.round(aedAmount * rateInfo.rate).toLocaleString()}`;

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, targetPath: string) => {
    e.preventDefault();
    onNavigateRoute(targetPath);
  };

  // Directory list of all tour sub-routes for healthy internal linking
  const allDirectoryRoutes = Object.entries(CANONICAL_ROUTES).filter(([path]) => path !== '/' && path !== routeKey);

  // Special Dedicated View for /faq (Travel Guides & Knowledge Hub)
  if (routeKey === '/faq') {
    return (
      <>
        {/* Dedicated FAQ & Guides Hero */}
        <section className="relative w-full pt-24 sm:pt-32 lg:pt-36 pb-12 sm:pb-16 bg-[#100E0A] text-white overflow-hidden">
          <div className="absolute inset-0">
            <img
              src={resolvedHeroImage}
              alt=""
              aria-hidden="true"
              width={1800}
              height={900}
              fetchPriority="high"
              decoding="async"
              className="w-full h-full object-cover opacity-35"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#100E0A] via-[#100E0A]/85 to-[#100E0A]/70" />
          </div>
          <div className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-16 space-y-5">
            <nav aria-label="Breadcrumb" className="text-xs text-[#CFC4B2] flex items-center gap-2">
              <a href="/" onClick={(e) => handleLinkClick(e, '/')} className="hover:text-[#C9A24B] underline-offset-4 hover:underline">
                Home
              </a>
              <span aria-hidden="true">/</span>
              <span className="text-amber-300 font-semibold">Dubai Safari FAQs &amp; Travel Guides</span>
            </nav>

            <div className="max-w-3xl space-y-3">
              <span className="inline-block text-[11px] uppercase tracking-widest text-amber-300 font-bold">
                Direct Operator Handbook • Verified 2026 Policies
              </span>
              <h1 className="text-3xl sm:text-5xl font-serif font-bold text-white leading-tight">
                {resolvedHeroTitle}
              </h1>
              <p className="text-sm sm:text-lg text-[#E3DACB] leading-relaxed">{resolvedHeroSubtitle}</p>
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() => onBookExperience('evening-desert-safari')}
                className="min-h-[44px] px-6 py-3 rounded-xl bg-gradient-to-r from-[#8A6D2F] to-[#8A6D2F] hover:from-[#6E5626] hover:to-[#8A6D2F] text-white text-xs sm:text-sm font-bold uppercase tracking-wider shadow-lg cursor-pointer"
              >
                Book Safari • Pay on Arrival
              </button>
              <button
                type="button"
                onClick={onOpenWhatsApp}
                className="min-h-[44px] px-5 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/25 text-xs sm:text-sm font-bold cursor-pointer flex items-center gap-2"
              >
                <MaterialIcon name="chat" className="text-[18px] text-emerald-400" />
                <span>Ask Live Dispatch Team</span>
              </button>
            </div>
          </div>
        </section>

        {/* Full Interactive Travel Guides */}
        <TravelGuidesSection guidePhotos={cmsConfig.pageMedia?.travelGuides} />

        {/* Full FAQ Accordion + Quick Answers */}
        <FAQSection />

        {/* Direct vs Portal Price Comparison */}
        <PriceMatchComparisonSection
          currency={currency}
          onBookExperience={(id) => onBookExperience(id)}
          onOpenWhatsApp={onOpenWhatsApp}
        />

        {/* Crawlable Tour Directory */}
        <section className="w-full py-12 bg-[#1B1712] border-t border-[#3A3122]/60">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-16">
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-[#EDE6DA] mb-6">
              Explore All Verified Dubai Tour Packages
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {allDirectoryRoutes.map(([path, meta]) => (
                <a
                  key={path}
                  href={path}
                  onClick={(e) => handleLinkClick(e, path)}
                  className="p-4 rounded-xl border border-[#2E2820] hover:border-[#C9A24B] bg-[#14110C] hover:bg-[#211B14] transition-all group block"
                >
                  <h3 className="text-sm font-serif font-bold text-[#EDE6DA] group-hover:text-[#C9A24B] leading-snug">
                    {meta.h1}
                  </h3>
                  <p className="text-xs text-[#B8AB98] mt-1.5 line-clamp-2">{meta.description}</p>
                </a>
              ))}
            </div>
          </div>
        </section>

        <DirectOperatorSection onOpenWhatsApp={onOpenWhatsApp} cmsConfig={cmsConfig} />
      </>
    );
  }

  // Dedicated Focused View for Individual Tour / Category Canonical Routes
  const spec = ROUTE_CONFIG[routeKey] || ROUTE_CONFIG['/evening-desert-safari'];
  const matchingExperiences = spec.experienceIds
    .map((id) => experiences.find((e) => e.id === id))
    .filter((e): e is Experience => Boolean(e));
  const primaryExperience = matchingExperiences[0];
  const heroPhoto = primaryExperience?.image || resolvedHeroImage;
  const heroAlt = primaryExperience?.altText || resolvedHeroTitle;

  const itinerarySteps =
    primaryExperience?.itinerary && primaryExperience.itinerary.length > 0
      ? primaryExperience.itinerary
      : AYA_SYNTHETIC_ITINERARY;

  const routeFaqs = [
    ...spec.extraFaqs,
    ...FAQ_DATA.filter((f) => spec.faqCategories.includes(f.category)).map((f) => ({
      question: f.question,
      answer: f.answer,
    })),
  ];

  return (
    <>
      {/* Bespoke Sub-Route Hero Banner */}
      <section className="relative w-full pt-24 sm:pt-32 lg:pt-36 pb-12 sm:pb-16 bg-[#100E0A] text-white overflow-hidden">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-16">
          <nav aria-label="Breadcrumb" className="text-xs text-[#CFC4B2] flex flex-wrap items-center gap-2 mb-6">
            <a href="/" onClick={(e) => handleLinkClick(e, '/')} className="hover:text-[#C9A24B] hover:underline underline-offset-4">
              Home
            </a>
            <span aria-hidden="true">/</span>
            <span className="text-[#CFC4B2]">{spec.categoryLabel}</span>
            <span aria-hidden="true">/</span>
            <span className="text-amber-300 font-semibold">{routeSeo.h1}</span>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-5">
              <span className="inline-block text-[11px] uppercase tracking-widest text-[#C9A24B] font-bold">
                {spec.categoryLabel} • Direct Business Bay Operator
              </span>
              <h1 className="text-3xl sm:text-5xl font-serif font-bold text-white leading-tight">
                {resolvedHeroTitle}
              </h1>
              <p className="text-sm sm:text-base text-[#E3DACB] leading-relaxed max-w-2xl">
                {resolvedHeroSubtitle}
              </p>

              {/* Practical Specs Strip */}
              <dl className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
                {spec.practicalSpecs.map((item) => (
                  <div key={item.label} className="bg-white/5 border border-white/10 rounded-xl p-3">
                    <dt className="text-[10px] uppercase tracking-wider text-[#CFC4B2] font-semibold">{item.label}</dt>
                    <dd className="text-xs sm:text-sm font-bold text-amber-300 mt-0.5">{item.value}</dd>
                  </div>
                ))}
              </dl>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => onBookExperience(spec.primaryBookingId)}
                  className="min-h-[48px] px-6 py-3 rounded-xl bg-gradient-to-r from-[#8A6D2F] to-[#8A6D2F] hover:from-[#8A6D2F] hover:to-[#8A6D2F] text-white text-xs sm:text-sm font-bold uppercase tracking-wider shadow-lg cursor-pointer"
                >
                  Book Now • Pay on Arrival
                </button>
                <button
                  type="button"
                  onClick={onOpenWhatsApp}
                  className="min-h-[48px] px-5 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/25 text-xs sm:text-sm font-bold cursor-pointer flex items-center gap-2"
                >
                  <MaterialIcon name="chat" className="text-[18px] text-emerald-400" />
                  <span>WhatsApp Concierge</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="relative rounded-2xl overflow-hidden border border-white/15 shadow-2xl aspect-[4/3] bg-[#100E0A]">
                <img
                  src={heroPhoto}
                  alt={heroAlt}
                  width={900}
                  height={675}
                  fetchPriority="high"
                  decoding="async"
                  className="w-full h-full object-cover"
                />
                {primaryExperience && (
                  <div className="absolute bottom-3 left-3 right-3 bg-[#100E0A]/90 backdrop-blur-md border border-white/15 rounded-xl p-3 flex items-center justify-between gap-3">
                    <div>
                      <span className="text-[10px] uppercase tracking-wider text-amber-300 font-bold block">
                        Direct Operator Rate
                      </span>
                      <span className="text-lg font-serif font-bold text-white">
                        {formatPrice(primaryExperience.priceAED)}{' '}
                        <span className="text-xs font-normal text-[#CFC4B2]">{primaryExperience.priceUnit}</span>
                      </span>
                    </div>
                    <span className="text-xs font-bold text-emerald-300">
                      Instant Confirmation
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Route Editorial Overview & Package Comparison */}
      <section className="w-full py-12 sm:py-16 bg-[#14110C]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-16 space-y-10">
          <div className="max-w-4xl space-y-4">
            <h2 className="text-2xl sm:text-4xl font-serif font-bold text-[#EDE6DA]">
              {spec.editorialHeading}
            </h2>
            {spec.editorialParagraphs.map((para, i) => (
              <p key={i} className="text-sm sm:text-base text-[#CFC4B2] leading-relaxed">
                {para}
              </p>
            ))}
          </div>

          {/* Matching Packages Grid */}
          {matchingExperiences.length > 0 && (
            <div className="space-y-4">
              <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#EDE6DA]">
                Available Packages &amp; Direct Rates
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {matchingExperiences.map((exp) => (
                  <article
                    key={exp.id}
                    className="bg-[#1B1712] rounded-2xl border border-[#3A3122]/80 overflow-hidden shadow-sm flex flex-col justify-between"
                  >
                    <div>
                      <div className="relative h-52 overflow-hidden bg-[#211B14]">
                        <img
                          src={exp.image}
                          alt={exp.altText || exp.title}
                          width={700}
                          height={450}
                          loading="lazy"
                          decoding="async"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="p-5 space-y-3">
                        <div className="flex items-center justify-between gap-2 text-xs text-[#B8AB98]">
                          <span className="font-bold text-[#C9A24B] uppercase tracking-wider">{exp.categoryLabel}</span>
                          <span className="font-semibold">{exp.duration}</span>
                        </div>
                        <h3 className="text-xl font-serif font-bold text-[#EDE6DA] leading-snug">{exp.title}</h3>
                        <p className="text-xs sm:text-sm text-[#B8AB98] leading-relaxed">{exp.description}</p>
                        <ul className="grid grid-cols-1 gap-1.5 pt-2 text-xs text-[#CFC4B2]">
                          {exp.highlights.map((hl, idx) => (
                            <li key={idx} className="flex items-center gap-2">
                              <MaterialIcon name="check_circle" className="text-emerald-400 text-[16px] shrink-0" />
                              <span>{hl}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                    <div className="p-5 pt-3 border-t border-[#2E2820] flex items-center justify-between gap-3">
                      <div>
                        <span className="text-[10px] uppercase tracking-wider text-[#A79A86] block font-semibold">
                          {exp.priceUnit}
                        </span>
                        <span className="text-xl font-serif font-bold text-[#EDE6DA]">{formatPrice(exp.priceAED)}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onViewItinerary(exp.id)}
                          className="min-h-[40px] px-3 py-2 rounded-lg border border-[#3A3122] text-xs font-bold text-[#CFC4B2] hover:bg-[#1B1712] cursor-pointer"
                        >
                          Itinerary
                        </button>
                        <button
                          type="button"
                          onClick={() => onBookExperience(exp.id)}
                          className="min-h-[40px] px-4 py-2 rounded-lg bg-[#8A6D2F] hover:bg-[#6E5626] text-white text-xs font-bold cursor-pointer"
                        >
                          Book Now
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          )}

          {/* Live Dune Buggy Pricing Matrix for /dune-buggy-dubai */}
          {routeKey === '/dune-buggy-dubai' && (
            <div className="bg-[#1B1712] rounded-2xl border border-[#3A3122] p-6 space-y-4">
              <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#EDE6DA]">
                Live Can-Am Maverick X3 &amp; Polaris RZR 1000cc Fleet Rates
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  {
                    model: 'polaris' as const,
                    seater: '2-seater' as const,
                    label: 'Polaris RZR 1000cc (2-Seater)',
                    p30: offRoadPricing.buggyPolaris.twoSeater30m,
                    p60: offRoadPricing.buggyPolaris.twoSeater60m,
                  },
                  {
                    model: 'polaris' as const,
                    seater: '4-seater' as const,
                    label: 'Polaris RZR 1000cc (4-Seater)',
                    p30: offRoadPricing.buggyPolaris.fourSeater30m,
                    p60: offRoadPricing.buggyPolaris.fourSeater60m,
                  },
                  {
                    model: 'canam' as const,
                    seater: '2-seater' as const,
                    label: 'Can-Am Maverick X3 Turbo (2-Seater)',
                    p30: offRoadPricing.buggyCanAm.twoSeater30m,
                    p60: offRoadPricing.buggyCanAm.twoSeater60m,
                  },
                  {
                    model: 'canam' as const,
                    seater: '4-seater' as const,
                    label: 'Can-Am Maverick X3 Turbo (4-Seater)',
                    p30: offRoadPricing.buggyCanAm.fourSeater30m,
                    p60: offRoadPricing.buggyCanAm.fourSeater60m,
                  },
                ].map((row) => (
                  <div key={row.label} className="p-4 rounded-xl bg-[#14110C] border border-[#3A3122]/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <h3 className="text-base font-serif font-bold text-[#EDE6DA]">{row.label}</h3>
                      <p className="text-xs text-[#B8AB98] mt-1">
                        30 Min: <strong>{formatPrice(row.p30)}</strong> • 60 Min: <strong>{formatPrice(row.p60)}</strong>
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        onBookExperience('can-am-buggy-safari', {
                          buggyModel: row.model,
                          buggySeater: row.seater,
                          duration: '30m',
                        })
                      }
                      className="min-h-[40px] px-4 py-2 rounded-lg bg-[#8A6D2F] hover:bg-[#6E5626] text-white text-xs font-bold cursor-pointer shrink-0"
                    >
                      Reserve Buggy
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Live Quad Bike Pricing Matrix for /quad-biking-dubai */}
          {routeKey === '/quad-biking-dubai' && (
            <div className="bg-[#1B1712] rounded-2xl border border-[#3A3122] p-6 space-y-4">
              <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#EDE6DA]">
                Live Quad Bike (ATV) Rates
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  {
                    engine: '250cc' as const,
                    terrain: 'inside_circle' as const,
                    rider: 'single' as const,
                    label: '250cc Single Quad Bike — Inside Circle Track',
                    p30: offRoadPricing.quad250cc.singleInside30m,
                    p60: offRoadPricing.quad250cc.singleInside60m,
                  },
                  {
                    engine: '250cc' as const,
                    terrain: 'open_desert' as const,
                    rider: 'single' as const,
                    label: '250cc Single Quad Bike — Open Lahbab Red Dunes',
                    p30: offRoadPricing.quad250cc.singleOpen30m,
                    p60: offRoadPricing.quad250cc.singleOpen60m,
                  },
                  {
                    engine: '350cc' as const,
                    terrain: 'inside_circle' as const,
                    rider: 'double' as const,
                    label: '350cc Double Quad Bike — Inside Circle Track',
                    p30: offRoadPricing.quad350cc.doubleInside30m,
                    p60: offRoadPricing.quad350cc.doubleInside60m,
                  },
                  {
                    engine: '350cc' as const,
                    terrain: 'open_desert' as const,
                    rider: 'double' as const,
                    label: '350cc Double Quad Bike — Open Red Dunes',
                    p30: offRoadPricing.quad350cc.doubleOpen30m,
                    p60: offRoadPricing.quad350cc.doubleOpen60m,
                  },
                ].map((row) => (
                  <div key={row.label} className="p-4 rounded-xl bg-[#14110C] border border-[#3A3122]/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <h3 className="text-base font-serif font-bold text-[#EDE6DA]">{row.label}</h3>
                      <p className="text-xs text-[#B8AB98] mt-1">
                        30 Min: <strong>{formatPrice(row.p30)}</strong> • 60 Min: <strong>{formatPrice(row.p60)}</strong>
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        onBookExperience('quad-bike-atv', {
                          quadEngine: row.engine,
                          quadTerrain: row.terrain,
                          quadRider: row.rider,
                          duration: '30m',
                        })
                      }
                      className="min-h-[40px] px-4 py-2 rounded-lg bg-[#8A6D2F] hover:bg-[#6E5626] text-white text-xs font-bold cursor-pointer shrink-0"
                    >
                      Book Quad
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Deck Pricing Breakdown for NYE 2027 Deira Creek Dhow Cruise */}
          {routeKey === '/nye-burj-khalifa-fireworks-dinner-cruise' && (
            <div className="bg-[#14110C] text-white rounded-2xl border border-amber-400/40 p-6 sm:p-8 space-y-4">
              <h2 className="text-xl sm:text-2xl font-serif font-bold text-white">
                Deira Creek Dhow Deck Tiers — Dec 31, 2026 / Jan 1, 2027
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="p-5 rounded-xl bg-white/5 border border-white/15 space-y-2">
                  <h3 className="text-lg font-serif font-bold text-amber-300">Lower Deck Indoor Air-Conditioned</h3>
                  <p className="text-2xl font-bold text-white">{formatPrice(1065)} <span className="text-xs font-normal text-[#CFC4B2]">(AED 1,065 / Guest)</span></p>
                  <p className="text-xs text-[#CFC4B2]">Reserved table inside the glass-window lower dining saloon with full 5-star gala buffet &amp; Tanoura show access.</p>
                </div>
                <div className="p-5 rounded-xl bg-amber-500/10 border border-amber-400/50 space-y-2">
                  <h3 className="text-lg font-serif font-bold text-amber-200">Upper Deck Panoramic Open-Air</h3>
                  <p className="text-2xl font-bold text-amber-200">{formatPrice(1836)} <span className="text-xs font-normal text-amber-100">(AED 1,836 / Guest)</span></p>
                  <p className="text-xs text-amber-100">Open-air rooftop seating as the dhow sails to the fireworks viewing area; exact view not guaranteed.</p>
                </div>
              </div>
            </div>
          )}

          {/* Visible Step-by-Step Timeline Itinerary */}
          <div className="bg-[#1B1712] rounded-2xl border border-[#3A3122]/80 p-6 sm:p-8 space-y-5">
            <h2 className="text-2xl font-serif font-bold text-[#EDE6DA]">
              Complete Step-by-Step Tour Itinerary
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {itinerarySteps.map((step, idx) => (
                <div key={idx} className="flex items-start gap-4 p-4 rounded-xl bg-[#14110C] border border-[#3A3122]">
                  <span className="px-2.5 py-1 rounded-md bg-[#14110C] text-amber-300 text-xs font-bold shrink-0">
                    {step.time}
                  </span>
                  <div>
                    <h3 className="text-sm sm:text-base font-bold text-[#EDE6DA]">{step.title}</h3>
                    <p className="text-xs sm:text-sm text-[#B8AB98] mt-1 leading-relaxed">{step.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Route-Specific FAQs */}
      <section className="w-full py-12 bg-[#1B1712] border-t border-[#3A3122]/60">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-16 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <h2 className="text-2xl sm:text-3xl font-serif font-bold text-[#EDE6DA]">
                Frequently Asked Questions
              </h2>
              <p className="text-sm text-[#B8AB98] mt-1">
                Verified answers for {routeSeo.h1}.
              </p>
            </div>
            <a
              href="/faq"
              onClick={(e) => handleLinkClick(e, '/faq')}
              className="text-xs font-bold text-[#C9A24B] hover:underline"
            >
              View Full Dubai Safari FAQ Hub &rarr;
            </a>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {routeFaqs.slice(0, 6).map((faq, idx) => (
              <article key={idx} className="p-5 rounded-xl bg-[#14110C] border border-[#3A3122]/70 space-y-2">
                <h3 className="text-sm sm:text-base font-serif font-bold text-[#EDE6DA]">{faq.question}</h3>
                <p className="text-xs sm:text-sm text-[#CFC4B2] leading-relaxed">{faq.answer}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Verified Guest Reviews */}
      <section className="w-full py-12 bg-[#14110C] border-t border-[#3A3122]/60">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-16 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-2xl sm:text-3xl font-serif font-bold text-[#EDE6DA]">
                Traveler reviews
              </h2>
              <p className="text-xs sm:text-sm text-[#B8AB98] mt-1">
                Feedback from guests booked directly via The Phoenix Business Bay dispatch.
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenWriteReview}
              className="min-h-[40px] px-4 py-2 rounded-lg border border-[#3A3122] bg-[#1B1712] hover:bg-[#1B1712] text-xs font-bold text-[#E3DACB] cursor-pointer self-start sm:self-auto"
            >
              Write a Guest Review
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {reviewsList.slice(0, 3).map((rev) => (
              <blockquote key={rev.id} className="p-5 rounded-xl bg-[#1B1712] border border-[#3A3122] shadow-xs space-y-3">
                <p className="text-xs sm:text-sm text-[#CFC4B2] leading-relaxed">{rev.content}</p>
                <footer className="text-xs text-[#B8AB98] font-semibold">
                  <strong className="text-[#EDE6DA]">{rev.author}</strong> • {rev.location} ({rev.experienceType})
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      {/* Internal Related Routes Cluster */}
      <section className="w-full py-10 bg-[#1B1712] border-t border-[#3A3122]/60">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-16">
          <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#EDE6DA] mb-5">
            Related Dubai Tours &amp; Experiences
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {spec.relatedRoutes.map((relPath) => {
              const meta = CANONICAL_ROUTES[relPath];
              if (!meta) return null;
              return (
                <a
                  key={relPath}
                  href={relPath}
                  onClick={(e) => handleLinkClick(e, relPath)}
                  className="p-4 rounded-xl bg-[#14110C] border border-[#2E2820] hover:border-[#C9A24B] transition-colors group block"
                >
                  <h3 className="text-sm font-serif font-bold text-[#EDE6DA] group-hover:text-[#C9A24B]">
                    {meta.h1}
                  </h3>
                  <p className="text-xs text-[#B8AB98] mt-1 line-clamp-2">{meta.description}</p>
                </a>
              );
            })}
          </div>
        </div>
      </section>

      <DirectOperatorSection onOpenWhatsApp={onOpenWhatsApp} cmsConfig={cmsConfig} />
    </>
  );
};
