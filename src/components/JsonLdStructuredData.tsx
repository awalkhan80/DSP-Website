import React, { useEffect } from 'react';
import { EXPERIENCES, REVIEWS } from '../data/safaris';
import { FAQ_DATA } from './FAQSection';
import { TRAVEL_GUIDES } from './TravelGuidesSection';
import { getRouteSeoForPath } from '../utils/useCanonicalSeo';

const TOUR_CANONICAL_PATHS: Record<string, string> = {
  'nye-burj-khalifa-fireworks-dinner-cruise': '/nye-burj-khalifa-fireworks-dinner-cruise',
  'evening-desert-safari': '/evening-desert-safari',
  'morning-desert-safari': '/evening-desert-safari',
  'private-vip-safari': '/private-vip-safari',
  'can-am-buggy-safari': '/dune-buggy-dubai',
  'quad-bike-atv': '/quad-biking-dubai',
  'dubai-half-day-city-tour': '/abu-dhabi-city-tour-ferrari-world',
  'abu-dhabi-tour-from-dubai': '/abu-dhabi-city-tour-ferrari-world',
  'marina-luxury-dhow-cruise': '/alexandra-dhow-cruise-dubai-marina',
  'burj-khalifa-124-125': '/burj-khalifa-tickets',
  'burj-khalifa-fountain-lake-ride': '/burj-khalifa-tickets',
  'skydive-dubai-tandem-palm': '/skydive-dubai-palm',
  'miracle-garden-global-village-combo': '/miracle-garden-global-village-combo',
};

interface JsonLdStructuredDataProps {
  currentPath?: string;
}

export const JsonLdStructuredData: React.FC<JsonLdStructuredDataProps> = ({ currentPath }) => {
  useEffect(() => {
    const baseUrl = 'https://desertsafaridxbpro.com';
    const rawPath = currentPath || window.location.pathname || '/';
    const routeSeo = getRouteSeoForPath(rawPath);
    const canonicalPath = routeSeo?.canonicalPath || '/';
    const canonicalUrl = `${baseUrl}${canonicalPath === '/' ? '/' : canonicalPath}`;

    // 1. Organization & LocalBusiness (TravelAgency) Schema
    const localBusinessSchema = {
      '@context': 'https://schema.org',
      '@type': ['TravelAgency', 'LocalBusiness'],
      '@id': `${baseUrl}/#organization`,
      name: 'The Phoenix Desert Safari Dubai',
      legalName: 'The Phoenix Travel & Tours LLC',
      alternateName: ['Phoenix Desert Safari', 'Desert Safari DXB Pro'],
      description:
        'Direct Dubai desert safari tour operator offering luxury Arabian dune expeditions in Red Lahbab sands, 1000cc Can-Am Maverick dune buggies, quad bike rentals, and private VIP convoys.',
      url: baseUrl,
      telephone: '+971561505270',
      email: 'info@desertsafaridxbpro.com',
      hasMap: 'https://www.google.com/maps/search/?api=1&query=DAMAC+XL+Tower+Business+Bay+Dubai',
      image: [
        'https://lh3.googleusercontent.com/aida-public/AB6AXuAnHfQ_xD50mSdKpb_AX87krGRMEnUDwIXco_BEGwEs4j-EpVpiuGkmIUB5RwaW2iC42DL2UjCqzYVjEnvSEtZA-pMdChCLUsegIFFlflTsUd2y3BvsvfP5Q2Qunr7sWjRY9BCYTi9ANBMbBZ2SZ2Ps4ve8rYtJGe19JPv4az0YV1li5eXxA6Qd7PkZWZ3hpkfjU0G-jePPYEo66vWaKMQgeOdgBW4H_xBquYIVqQu8oHMDw6l00wWd8g',
      ],
      priceRange: 'AED 75 - AED 2700',
      currenciesAccepted: 'AED, USD, EUR, GBP',
      paymentAccepted: 'Cash, Credit Card, Apple Pay, Pay on Arrival',
      address: {
        '@type': 'PostalAddress',
        streetAddress: 'DAMAC XL Tower, Marasi Drive, Business Bay',
        addressLocality: 'Dubai',
        addressRegion: 'Dubai',
        postalCode: '00000',
        addressCountry: 'AE',
      },
      geo: {
        '@type': 'GeoCoordinates',
        latitude: 25.1856,
        longitude: 55.2708,
      },
      contactPoint: [
        {
          '@type': 'ContactPoint',
          telephone: '+971561505270',
          contactType: 'reservations',
          areaServed: 'AE',
          availableLanguage: ['English', 'Arabic', 'French', 'German'],
        },
      ],
      areaServed: [
        { '@type': 'City', name: 'Dubai' },
        { '@type': 'Place', name: 'Downtown Dubai' },
        { '@type': 'Place', name: 'Business Bay, Dubai' },
        { '@type': 'Place', name: 'DIFC, Dubai' },
        { '@type': 'Place', name: 'Dubai Marina' },
        { '@type': 'Place', name: 'Palm Jumeirah, Dubai' },
        { '@type': 'Place', name: 'Jumeirah Beach Residence (JBR), Dubai' },
        { '@type': 'Place', name: 'Deira, Dubai' },
        { '@type': 'Place', name: 'Bur Dubai' },
        { '@type': 'Place', name: 'Al Barsha, Dubai' },
        { '@type': 'Place', name: 'Dubai Hills Estate' },
        { '@type': 'Place', name: 'Lahbab Red Dunes, Dubai' },
      ],
      knowsAbout: [
        'Evening Desert Safari Dubai',
        'Morning Sunrise Desert Safari',
        'Lahbab Red Dunes Dune Bashing',
        'Can-Am Maverick X3 Dune Buggy Rental',
        'Yamaha Raptor Quad Bike ATV Tours',
        'Private VIP Bedouin Camp Dining',
        'Abu Dhabi & Dubai City Sightseeing',
      ],
      openingHoursSpecification: [
        {
          '@type': 'OpeningHoursSpecification',
          dayOfWeek: [
            'Monday',
            'Tuesday',
            'Wednesday',
            'Thursday',
            'Friday',
            'Saturday',
            'Sunday',
          ],
          opens: '00:00',
          closes: '23:59',
        },
      ],
      aggregateRating: {
        '@type': 'AggregateRating',
        ratingValue: '4.9',
        reviewCount: '2450',
        bestRating: '5',
        worstRating: '1',
      },
      review: REVIEWS.map((rev) => ({
        '@type': 'Review',
        author: {
          '@type': 'Person',
          name: rev.author,
        },
        reviewRating: {
          '@type': 'Rating',
          ratingValue: rev.rating.toString(),
          bestRating: '5',
          worstRating: '1',
        },
        reviewBody: rev.content.replace(/^"|"$/g, ''),
      })),
      hasOfferCatalog: {
        '@type': 'OfferCatalog',
        name: 'Dubai Desert Safaris, Buggies & City Tours',
        itemListElement: EXPERIENCES.slice(0, 6).map((exp) => ({
          '@type': 'Offer',
          itemOffered: {
            '@type': 'TouristTrip',
            name: exp.title,
            description: exp.description,
          },
          price: exp.priceAED.toString(),
          priceCurrency: 'AED',
          availability: 'https://schema.org/InStock',
        })),
      },
      sameAs: [
        'https://www.instagram.com/phoenixdesertsafari',
        'https://wa.me/971561505270',
      ],
    };

    // 2. Dynamic Route-Specific WebPage Schema
    const webPageSchema = {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      '@id': `${canonicalUrl}#webpage`,
      url: canonicalUrl,
      name: routeSeo?.h1 || 'Dubai Desert Safari, Buggy & Quad Tours | The Phoenix',
      description:
        routeSeo?.description ||
        'Book Dubai desert safaris from AED 120. Lahbab red dune bashing, Can-Am buggies, quad biking, 5-star BBQ camp & free hotel pickup. Pay on arrival.',
      inLanguage: 'en',
      isPartOf: { '@id': `${baseUrl}/#organization` },
      speakable: {
        '@type': 'SpeakableSpecification',
        cssSelector: ['h1', '#faq-quick-answers', '#direct-advantage'],
      },
    };

    // 3. Product & Tour Schemas
    const productSchemas = {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      itemListElement: EXPERIENCES.map((exp, idx) => {
        const cleanPath = TOUR_CANONICAL_PATHS[exp.id] || '/';
        const tourUrl = `${baseUrl}${cleanPath}`;
        return {
          '@type': 'ListItem',
          position: idx + 1,
          item: {
            '@type': ['Product', 'TouristTrip'],
            '@id': `${baseUrl}/#${exp.id}`,
            name: `${exp.title} - Dubai Desert Safari`,
            description: exp.description,
            image: exp.image,
            url: tourUrl,
            touristType: ['Adventure', 'Couples', 'Families', 'Luxury'],
            offers: {
              '@type': 'Offer',
              price: exp.priceAED.toString(),
              priceCurrency: 'AED',
              availability: 'https://schema.org/InStock',
              validFrom: '2026-01-01',
              url: tourUrl,
            },
            aggregateRating: {
              '@type': 'AggregateRating',
              ratingValue: '4.9',
              reviewCount: '420',
            },
          },
        };
      }),
    };

    // 4. FAQPage Schema (100% synced from visible FAQ_DATA)
    const faqSchema = {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: FAQ_DATA.map((item) => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.answer,
        },
      })),
    };

    // 5. Travel Guides Article Schemas
    const travelGuideArticlesSchema = {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: 'Dubai Desert Safari Travel Guides',
      itemListElement: TRAVEL_GUIDES.map((guide, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        item: {
          '@type': 'Article',
          headline: guide.title,
          description: guide.excerpt,
          image: guide.image,
          datePublished: '2026-12-01',
          dateModified: '2026-12-06',
          author: {
            '@type': 'Person',
            name: guide.author.split('•')[0].trim(),
          },
          publisher: {
            '@id': `${baseUrl}/#organization`,
          },
          mainEntityOfPage: `${baseUrl}/faq`,
        },
      })),
    };

    // 6. Route-Accurate BreadcrumbList Schema
    const breadcrumbSchema = {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement:
        canonicalPath === '/'
          ? [
              {
                '@type': 'ListItem',
                position: 1,
                name: 'Home',
                item: `${baseUrl}/`,
              },
            ]
          : [
              {
                '@type': 'ListItem',
                position: 1,
                name: 'Home',
                item: `${baseUrl}/`,
              },
              {
                '@type': 'ListItem',
                position: 2,
                name: routeSeo?.h1 || canonicalPath,
                item: canonicalUrl,
              },
            ],
    };

    // Inject into document head
    const scriptId = 'phoenix-json-ld-schemas';
    let scriptElement = document.getElementById(scriptId) as HTMLScriptElement | null;
    if (!scriptElement) {
      scriptElement = document.createElement('script');
      scriptElement.id = scriptId;
      scriptElement.type = 'application/ld+json';
      document.head.appendChild(scriptElement);
    }

    scriptElement.textContent = JSON.stringify([
      localBusinessSchema,
      webPageSchema,
      productSchemas,
      faqSchema,
      travelGuideArticlesSchema,
      breadcrumbSchema,
    ]);
  }, [currentPath]);

  return null;
};
