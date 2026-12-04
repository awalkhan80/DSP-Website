export interface Experience {
  id: string;
  category: 'desert-safaris' | 'city-tours' | 'buggies' | 'private-convoys';
  categoryLabel: string;
  title: string;
  subtitle: string;
  badge: string;
  badgeColor?: string;
  duration: string;
  priceAED: number;
  priceUnit?: string;
  description: string;
  image: string;
  galleryImages?: string[];
  altText: string;
  highlights: string[];
  departureTime?: string;
  returnTime?: string;
  hotelPickup: boolean;
  pickupNotes?: string;
  featured?: boolean;
  vehicleType?: string;
  itinerary?: {
    time: string;
    title: string;
    description: string;
  }[];
  inventorySource?: 'direct' | 'b2b_tickets' | string;
  b2bTourId?: string | number;
  b2bOfferId?: string | number;
  b2bSupplierPriceAED?: number;
}

export interface RoutePageMedia {
  path: string;
  label: string;
  heroImage: string;
  heroTitle?: string;
  heroSubtitle?: string;
}

export interface DestinationPhotoItem {
  id: string;
  location: string;
  title: string;
  tagline: string;
  priceAED: number;
  image: string;
  altText?: string;
  fallbackImage?: string;
}

export interface GalleryStripPhoto {
  id: string;
  title: string;
  url: string;
}

export interface TravelGuidePhotoItem {
  id: string;
  title: string;
  image: string;
  altText: string;
}

export interface TestimonialAvatarItem {
  id: string;
  author: string;
  avatar: string;
}

export interface PageMediaConfig {
  heroScrimStrength?: 'light' | 'medium' | 'dark';
  aboutImage: string;
  aboutAlt: string;
  ctaBannerImage: string;
  destinations: DestinationPhotoItem[];
  galleryPhotos: GalleryStripPhoto[];
  travelGuides: Record<string, TravelGuidePhotoItem>;
  testimonialAvatars: Record<string, TestimonialAvatarItem>;
  routePages: Record<string, RoutePageMedia>;
}

export interface CMSConfig {
  heroTitle: string;
  heroSubtitle: string;
  heroImage: string;
  announcementTicker: string;
  showAnnouncement: boolean;
  defaultBookingExperience: string;
  directPhone: string;
  headquarters: string;
  whatsappWebhook: string;
  pageMedia?: PageMediaConfig;
}

export interface Review {
  id: string;
  author: string;
  location: string;
  experienceType: string;
  rating: number;
  date: string;
  content: string;
  avatarInitial: string;
  avatarBg: string;
  verified: boolean;
}

export type Currency = 'AED' | 'USD' | 'EUR' | 'GBP';

export interface QuadBikeVariantPricing {
  singleInside30m: number;
  singleInside60m: number;
  singleOpen30m: number;
  singleOpen60m: number;
  doubleInside30m: number;
  doubleInside60m: number;
  doubleOpen30m: number;
  doubleOpen60m: number;
}

export interface BuggyModelPricing {
  twoSeater30m: number;
  twoSeater60m: number;
  fourSeater30m: number;
  fourSeater60m: number;
}

export interface OffRoadPricingConfig {
  quad220cc: QuadBikeVariantPricing;
  quad350cc: QuadBikeVariantPricing;
  buggyPolaris: BuggyModelPricing;
  buggyCanAm: BuggyModelPricing;
}

export interface BookingState {
  experienceId: string;
  date: string;
  adults: number;
  children: number;
  timeSlot: string;
  transferType: 'shared' | 'private_4x4';
  hotelName: string;
  roomNumber: string;
  contactName: string;
  contactEmail: string;
  contactPhone: string;
  specialRequests: string;
  addOnQuad: boolean;
  addOnFalcon: boolean;
  addOnVipSeating: boolean;
}
