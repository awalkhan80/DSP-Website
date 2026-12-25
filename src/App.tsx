/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, Suspense, lazy } from 'react';
import { Currency, Experience, OffRoadPricingConfig, Review, CMSConfig } from './types';
import { DEFAULT_OFF_ROAD_PRICING, EXPERIENCES, REVIEWS } from './data/safaris';
import { mergeCmsWithDefaults, sanitizeExperiences, sanitizeOffRoadPricing } from './data/pageMediaDefaults';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { TopDestinationsSection } from './components/TopDestinationsSection';
import { AboutExperienceSection } from './components/AboutExperienceSection';
import { TravelServicesSection } from './components/TravelServicesSection';
import { NewYearsEveSection } from './components/NewYearsEveSection';
import { TestimonialsSection } from './components/TestimonialsSection';
import { PlanTripCtaBanner } from './components/PlanTripCtaBanner';
import { GalleryStrip } from './components/GalleryStrip';
import { SignatureExpeditions } from './components/SignatureExpeditions';
import { AdrenalineBuggySection } from './components/AdrenalineBuggySection';
import { CityToursSection } from './components/CityToursSection';
import { PriceMatchComparisonSection } from './components/PriceMatchComparisonSection';
import { TravelGuidesSection } from './components/TravelGuidesSection';
import { FAQSection } from './components/FAQSection';
import { ReviewsSection } from './components/ReviewsSection';
import { DirectOperatorSection } from './components/DirectOperatorSection';
import { Footer } from './components/Footer';
import { persistCmsStateToServer } from './components/admin/mediaUploadHelper';
import { getStoredAdminSession, clearAdminSession, AdminSession } from './utils/adminAuth';
import { getRouteSeoForPath, useCanonicalSeo } from './utils/useCanonicalSeo';
import { CanonicalRouteView } from './components/CanonicalRouteView';
import { MaterialIcon } from './components/icons/MaterialIcon';

const JsonLdStructuredData = lazy(() =>
  import('./components/JsonLdStructuredData').then((m) => ({ default: m.JsonLdStructuredData }))
);
const BookingModal = lazy(() =>
  import('./components/BookingModal').then((m) => ({ default: m.BookingModal }))
);
const ItineraryModal = lazy(() =>
  import('./components/ItineraryModal').then((m) => ({ default: m.ItineraryModal }))
);
const ReviewModal = lazy(() =>
  import('./components/ReviewModal').then((m) => ({ default: m.ReviewModal }))
);
const WhatsAppDrawer = lazy(() =>
  import('./components/WhatsAppDrawer').then((m) => ({ default: m.WhatsAppDrawer }))
);
const AiBookingAgentWidget = lazy(() =>
  import('./components/AiBookingAgentWidget').then((m) => ({ default: m.AiBookingAgentWidget }))
);
const InfoModal = lazy(() =>
  import('./components/InfoModal').then((m) => ({ default: m.InfoModal }))
);
const AdminDashboard = lazy(() =>
  import('./components/admin/AdminDashboard').then((m) => ({ default: m.AdminDashboard }))
);
const AdminLoginModal = lazy(() =>
  import('./components/admin/AdminLoginModal').then((m) => ({ default: m.AdminLoginModal }))
);

export default function App() {
  // Navigation View State: 'storefront' or 'admin'
  const [currentView, setCurrentView] = useState<'storefront' | 'admin'>('storefront');

  // Admin Authentication State
  const [adminSession, setAdminSession] = useState<AdminSession | null>(() => getStoredAdminSession());
  const [adminLoginModalOpen, setAdminLoginModalOpen] = useState(false);

  const [currency, setCurrency] = useState<Currency>('AED');
  const [currentPath, setCurrentPath] = useState<string>(() => window.location.pathname || '/');
  const [activeSection, setActiveSection] = useState<string>(() => {
    const slug = (window.location.pathname || '/').replace(/^\/+|\/+$/g, '').toLowerCase();
    return slug || 'home';
  });
  const [reviewsList, setReviewsList] = useState<Review[]>(REVIEWS);

  // Dynamic CMS Configuration
  const [cmsConfig, setCmsConfig] = useState<CMSConfig>(() => {
    try {
      const saved = localStorage.getItem('phoenix_cms_config');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.announcementTicker) {
          parsed.announcementTicker = parsed.announcementTicker
            .replace(/DTCM\s*(?:-|\s*Licensed\s*)?Operator\s*•?\s*/gi, 'Direct Tour Operator • ')
            .replace(/DTCM\s*Licensed\s*/gi, '')
            .trim();
        }
        return mergeCmsWithDefaults(parsed);
      }
    } catch (e) {
      console.warn('Error reading stored cmsConfig', e);
    }
    return mergeCmsWithDefaults();
  });

  // Dynamic Tours Catalog
  const [experiences, setExperiences] = useState<Experience[]>(() => {
    try {
      const saved = localStorage.getItem('phoenix_experiences');
      if (saved) {
        const parsed: Experience[] = JSON.parse(saved);
        const legacyBuggyUrl =
          'https://lh3.googleusercontent.com/aida-public/AB6AXuBmUuhU2zvZss3m2z-biFjAJWSc-FFBbo1m6ZnN3dfwWCVNQG6SnfV_9_rKM4lG_4ZxVczonwj4fFA8ROhBmd3wkntbAFTYyWk5iVKcvLmfug4xiWYsSITDwsR4KLWVGBghcaRz5lIZ-3lZl4hKk4yEG5pD_1nxWvvUe2jR7HOnv1ZMSUb2WelPbcAkCKqeglh2mmFr64taMzfh-Z42tEhCHT2lzyKMiOgMV3-AEgDrmDbgWeGZEJmFPw';
        const legacyMorningSafariUrl =
          'https://lh3.googleusercontent.com/aida-public/AB6AXuDhLKdZSpsI-THhAJCLrcsZPNj-gOSpy8oKdNCLk_Zbr7pJwpG0jCxyp74F-3k7VZkmFRWFZbnaUpoPIH789ox6geGZguTZMFP8P0kNyi2i-PY8OU5uSU2q5W64R-ZCeVSYZ9fkU-5ow2gcgYY9c06-rE3xXfSpfRXLh6fhnP4-y4kRs2vLFL-8TPusZfPXu8neq_IKYLv0jhNER6PQK0Ng-Ijnzn4LL0IgWfLjrxBHGnr51csBfKnYPg';
        const legacySkydiveUrls = [
          'https://images.unsplash.com/photo-1521673845931-7b0fb2a73dd7?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1508614589041-895b88991e3e?auto=format&fit=crop&w=1200&q=80',
        ];
        const legacyMiracleGardenUrl =
          'https://images.unsplash.com/photo-1582268611958-ebfd161ef9cf?auto=format&fit=crop&w=1200&q=80';
        return sanitizeExperiences(parsed).map((exp) => {
          if (exp.id === 'can-am-buggy-safari' && exp.image === legacyBuggyUrl) {
            return { ...exp, image: '/assets/images/can-am-maverick-buggy.jpg' };
          }
          if (exp.id === 'morning-desert-safari' && exp.image === legacyMorningSafariUrl) {
            return { ...exp, image: '/assets/images/bedouin-sunrise-camp.jpg' };
          }
          if (exp.id === 'skydive-dubai-tandem-palm' && legacySkydiveUrls.includes(exp.image)) {
            return { ...exp, image: '/assets/images/skydive-dubai-palm.jpg' };
          }
          if (exp.id === 'miracle-garden-global-village-combo' && exp.image === legacyMiracleGardenUrl) {
            return { ...exp, image: '/assets/images/miracle-garden-global-village.jpg' };
          }
          return exp;
        });
      }
    } catch (e) {
      console.warn('Error reading stored experiences', e);
    }
    return EXPERIENCES;
  });

  // Dynamic Off-Road Machine & Vehicle Rates (Quad Bikes & Buggies)
  const [offRoadPricing, setOffRoadPricing] = useState<OffRoadPricingConfig>(() => {
    try {
      const saved = localStorage.getItem('phoenix_offroad_pricing');
      if (saved) return { ...DEFAULT_OFF_ROAD_PRICING, ...sanitizeOffRoadPricing(JSON.parse(saved)) };
    } catch (e) {
      console.warn('Error reading stored offroad pricing', e);
    }
    return DEFAULT_OFF_ROAD_PRICING;
  });

  // Modal States
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [bookingModalParams, setBookingModalParams] = useState<{
    experienceId?: string;
    date?: string;
    adults?: number;
    children?: number;
    duration?: '30m' | '60m';
    machine?: string;
    timeSlot?: string;
    quadRider?: 'single' | 'double';
    quadTerrain?: 'inside_circle' | 'open_desert';
    quadEngine?: '250cc' | '350cc';
    buggyModel?: 'polaris' | 'canam';
    buggySeater?: '2-seater' | '4-seater';
  }>({});

  const [itineraryModalOpen, setItineraryModalOpen] = useState(false);
  const [itineraryExperienceId, setItineraryExperienceId] = useState<string>('evening-desert-safari');

  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [whatsAppOpen, setWhatsAppOpen] = useState(false);
  const [infoModalTopic, setInfoModalTopic] = useState<'privacy' | 'terms' | 'safety' | null>(null);

  // Path-based Canonical & OpenGraph SEO Sync (matches SSR canonical 1:1)
  useCanonicalSeo(currentPath);
  const routeSeo = getRouteSeoForPath(currentPath);
  const isSubRoute = !!(routeSeo && routeSeo.canonicalPath !== '/');
  const activeRouteKey = routeSeo?.canonicalPath || '/';
  const routeMedia = cmsConfig.pageMedia?.routePages?.[activeRouteKey];
  const resolvedHeroImage = routeMedia?.heroImage || cmsConfig.heroImage;
  const resolvedHeroTitle =
    (routeMedia?.heroTitle && routeMedia.heroTitle.trim()) ||
    (isSubRoute && routeSeo ? routeSeo.h1 : cmsConfig.heroTitle);
  const resolvedHeroSubtitle =
    (routeMedia?.heroSubtitle && routeMedia.heroSubtitle.trim()) ||
    (isSubRoute && routeSeo ? routeSeo.subtitle : cmsConfig.heroSubtitle);

  // Toast Notification
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 4500);
  };

  const handleOpenBooking = (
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
  ) => {
    setBookingModalParams({ experienceId, ...params });
    setBookingModalOpen(true);
  };

  const handleCheckLiveRates = (params: {
    experienceId: string;
    date: string;
    adults: number;
    children: number;
    duration?: '30m' | '60m';
    machine?: string;
    timeSlot?: string;
  }) => {
    setBookingModalParams(params);
    setBookingModalOpen(true);
  };

  const handleViewItinerary = (experienceId: string) => {
    setItineraryExperienceId(experienceId);
    setItineraryModalOpen(true);
  };

  const handleAddReview = (newRev: Review) => {
    setReviewsList([newRev, ...reviewsList]);
    setReviewModalOpen(false);
    showToast('Thank you for your 5-star review! It has been posted to our verified wall.');
  };

  const navigateToRoute = (path: string) => {
    const cleanTarget = path.startsWith('/') ? path : `/${path}`;
    if (window.location.pathname !== cleanTarget) {
      window.history.pushState({}, '', cleanTarget);
      window.dispatchEvent(new PopStateEvent('popstate'));
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const scrollToSection = (sectionId: string) => {
    setActiveSection(sectionId);
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    if (window.location.pathname !== '/') {
      window.history.pushState({}, '', '/');
      window.dispatchEvent(new PopStateEvent('popstate'));
      setTimeout(() => {
        const homeEl = document.getElementById(sectionId);
        if (homeEl) homeEl.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    }
  };

  // Hydrate server-persisted CMS & tour edits across visitors if newer than local cache
  useEffect(() => {
    let cancelled = false;
    fetch('/api/cms-state')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled || !data?.state) return;
        const serverTs = data.state.updatedAt ? Date.parse(data.state.updatedAt) : 0;
        const localTsStr = localStorage.getItem('phoenix_cms_updated_at');
        const localTs = localTsStr ? Date.parse(localTsStr) : 0;
        if (serverTs > localTs) {
          if (data.state.cmsConfig) {
            const merged = mergeCmsWithDefaults(data.state.cmsConfig);
            setCmsConfig(merged);
            try {
              localStorage.setItem('phoenix_cms_config', JSON.stringify(merged));
            } catch {}
          }
          if (Array.isArray(data.state.experiences) && data.state.experiences.length > 0) {
            const cleanExperiences = sanitizeExperiences(data.state.experiences);
            setExperiences(cleanExperiences);
            try {
              localStorage.setItem('phoenix_experiences', JSON.stringify(cleanExperiences));
            } catch {}
          }
          if (data.state.offRoadPricing) {
            setOffRoadPricing(sanitizeOffRoadPricing(data.state.offRoadPricing));
            try {
              localStorage.setItem('phoenix_offroad_pricing', JSON.stringify(data.state.offRoadPricing));
            } catch {}
          }
          if (data.state.updatedAt) {
            try {
              localStorage.setItem('phoenix_cms_updated_at', data.state.updatedAt);
            } catch {}
          }
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const syncServerState = (nextCms: CMSConfig, nextExps: Experience[], nextOffRoad: OffRoadPricingConfig) => {
    try {
      localStorage.setItem('phoenix_cms_updated_at', new Date().toISOString());
    } catch {}
    if (adminSession) {
      persistCmsStateToServer({
        cmsConfig: nextCms,
        experiences: nextExps,
        offRoadPricing: nextOffRoad,
      });
    }
  };

  // CMS Handlers
  const handleUpdateCmsConfig = (updated: CMSConfig) => {
    const merged = mergeCmsWithDefaults(updated);
    setCmsConfig(merged);
    try {
      localStorage.setItem('phoenix_cms_config', JSON.stringify(merged));
    } catch (e) {
      console.warn('Error saving cmsConfig', e);
    }
    syncServerState(merged, experiences, offRoadPricing);
  };

  // Tour Handlers
  const handleUpdateExperience = (updated: Experience) => {
    const next = experiences.map((exp) => (exp.id === updated.id ? updated : exp));
    setExperiences(next);
    try {
      localStorage.setItem('phoenix_experiences', JSON.stringify(next));
    } catch (e) {
      console.warn('Error saving experiences', e);
    }
    syncServerState(cmsConfig, next, offRoadPricing);
  };

  const handleAddExperience = (newExp: Experience) => {
    const next = [newExp, ...experiences];
    setExperiences(next);
    try {
      localStorage.setItem('phoenix_experiences', JSON.stringify(next));
    } catch (e) {
      console.warn('Error saving experiences', e);
    }
    syncServerState(cmsConfig, next, offRoadPricing);
  };

  const handleDeleteExperience = (id: string) => {
    const next = experiences.filter((exp) => exp.id !== id);
    setExperiences(next);
    try {
      localStorage.setItem('phoenix_experiences', JSON.stringify(next));
    } catch (e) {
      console.warn('Error saving experiences', e);
    }
    syncServerState(cmsConfig, next, offRoadPricing);
  };

  // Off-Road Machine Pricing Handler
  const handleUpdateOffRoadPricing = (updated: OffRoadPricingConfig) => {
    setOffRoadPricing(updated);
    try {
      localStorage.setItem('phoenix_offroad_pricing', JSON.stringify(updated));
    } catch (e) {
      console.warn('Error saving offroad pricing', e);
    }
    syncServerState(cmsConfig, experiences, updated);
  };

  // Full System Restore Handler
  const handleRestoreAll = (
    newCmsConfig: CMSConfig,
    newExperiences: Experience[],
    newOffRoadPricing?: OffRoadPricingConfig
  ) => {
    const mergedCms = mergeCmsWithDefaults(newCmsConfig);
    const nextOffRoad = newOffRoadPricing || offRoadPricing;
    setCmsConfig(mergedCms);
    setExperiences(newExperiences);
    if (newOffRoadPricing) {
      setOffRoadPricing(newOffRoadPricing);
      try {
        localStorage.setItem('phoenix_offroad_pricing', JSON.stringify(newOffRoadPricing));
      } catch (e) {
        console.warn('Error saving restored offroad pricing', e);
      }
    }
    try {
      localStorage.setItem('phoenix_cms_config', JSON.stringify(mergedCms));
      localStorage.setItem('phoenix_experiences', JSON.stringify(newExperiences));
    } catch (e) {
      console.warn('Error saving restored data', e);
    }
    syncServerState(mergedCms, newExperiences, nextOffRoad);
  };

  // Admin Authentication Actions
  const handleOpenAdmin = () => {
    if (adminSession) {
      setCurrentView('admin');
    } else {
      setAdminLoginModalOpen(true);
    }
  };

  useEffect(() => {
    const handleUrlTrigger = () => {
      if (window.location.hash === '#admin' || window.location.search.includes('admin=true')) {
        handleOpenAdmin();
      }
    };
    handleUrlTrigger();
    window.addEventListener('hashchange', handleUrlTrigger);
    return () => window.removeEventListener('hashchange', handleUrlTrigger);
  }, [adminSession]);

  // Clean URL Deep-Link Routing for Sitemap & SEO Paths
  useEffect(() => {
    const syncFromPathname = () => {
      const nextPath = window.location.pathname || '/';
      setCurrentPath(nextPath);
      const slug = nextPath.replace(/^\/+|\/+$/g, '').toLowerCase();
      setActiveSection(slug || 'home');
      window.scrollTo({ top: 0, behavior: 'auto' });
    };

    syncFromPathname();
    window.addEventListener('popstate', syncFromPathname);
    return () => window.removeEventListener('popstate', syncFromPathname);
  }, []);

  const handleAdminLoginSuccess = (session: AdminSession) => {
    setAdminSession(session);
    setAdminLoginModalOpen(false);
    setCurrentView('admin');
    showToast(`Access Granted. Welcome, ${session.name} (${session.email})`);
  };

  const handleAdminSignOut = () => {
    clearAdminSession();
    setAdminSession(null);
    setCurrentView('storefront');
    showToast('Signed out of Operator Admin. Portal locked.');
  };

  // If in Admin Dashboard view, render the Admin Portal (gated by auth)
  if (currentView === 'admin') {
    if (!adminSession) {
      return (
        <div className="bg-[#181514] min-h-screen flex items-center justify-center p-4">
          <Suspense fallback={<div className="text-white text-sm">Loading Admin Login...</div>}>
            <AdminLoginModal
              isOpen={true}
              onClose={() => setCurrentView('storefront')}
              onSuccess={handleAdminLoginSuccess}
            />
          </Suspense>
        </div>
      );
    }

    return (
      <Suspense fallback={<div className="bg-[#181514] min-h-screen flex items-center justify-center text-white text-sm">Loading Admin Dashboard...</div>}>
        <AdminDashboard
          cmsConfig={cmsConfig}
          onUpdateCmsConfig={handleUpdateCmsConfig}
          experiences={experiences}
          onUpdateExperience={handleUpdateExperience}
          onAddExperience={handleAddExperience}
          onDeleteExperience={handleDeleteExperience}
          onSwitchToStorefront={() => setCurrentView('storefront')}
          adminSession={adminSession}
          onSignOut={handleAdminSignOut}
          onRestoreAll={handleRestoreAll}
          offRoadPricing={offRoadPricing}
          onUpdateOffRoadPricing={handleUpdateOffRoadPricing}
        />
      </Suspense>
    );
  }

  // Otherwise, render the customer-facing Storefront
  return (
    <div className="bg-[#14110C] text-[#EDE6DA] min-h-screen flex flex-col overflow-x-clip selection:bg-amber-100 selection:text-amber-900 font-sans relative">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:bg-[#14110C] focus:text-white focus:px-4 focus:py-2 focus:rounded-lg focus:text-xs focus:font-bold focus:shadow-xl"
      >
        Skip to main content
      </a>
      {/* Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-20 sm:top-24 left-4 right-4 sm:left-auto sm:right-8 sm:max-w-md z-50 bg-[#100E0A] text-white px-4 sm:px-5 py-3 rounded-xl shadow-2xl border border-amber-500/40 flex items-center gap-3 animate-in fade-in slide-from-top-4 duration-300"
        >
          <MaterialIcon name="verified" className="text-emerald-400 text-[22px] shrink-0" />
          <span className="text-xs font-semibold flex-1 min-w-0">{toastMessage}</span>
          <button
            onClick={() => setToastMessage(null)}
            aria-label="Dismiss notification"
            className="text-[#968A76] hover:text-white ml-1 min-w-[32px] min-h-[32px] flex items-center justify-center text-xs cursor-pointer shrink-0"
          >
            ✕
          </button>
        </div>
      )}

      {/* Sticky Header with Announcement Bar & Navigation */}
      <Header
        currency={currency}
        onCurrencyChange={setCurrency}
        onOpenBooking={() => handleOpenBooking()}
        onOpenWhatsApp={() => setWhatsAppOpen(true)}
        activeSection={activeSection}
        onNavigate={scrollToSection}
        onOpenAdmin={handleOpenAdmin}
        isAdminLoggedIn={!!adminSession}
        announcementText={cmsConfig.announcementTicker}
        showAnnouncement={cmsConfig.showAnnouncement}
        phone={cmsConfig.directPhone}
      />

      {/* Main Experience Layout */}
      <main id="main-content" tabIndex={-1} className="flex-1 flex flex-col min-w-0 outline-none">
        {isSubRoute && routeSeo ? (
          <CanonicalRouteView
            routeKey={activeRouteKey}
            routeSeo={routeSeo}
            currency={currency}
            experiences={experiences}
            offRoadPricing={offRoadPricing}
            reviewsList={reviewsList}
            cmsConfig={cmsConfig}
            resolvedHeroImage={resolvedHeroImage}
            resolvedHeroTitle={resolvedHeroTitle}
            resolvedHeroSubtitle={resolvedHeroSubtitle}
            onBookExperience={handleOpenBooking}
            onViewItinerary={handleViewItinerary}
            onOpenWhatsApp={() => setWhatsAppOpen(true)}
            onOpenWriteReview={() => setReviewModalOpen(true)}
            onNavigateRoute={navigateToRoute}
          />
        ) : (
          <>
            {/* Section 1: Hero with 5-Column Trust Pillars Bar & Quick Rate Checker */}
            <Hero
              onCheckLiveRates={handleCheckLiveRates}
              onOpenConcierge={() => setWhatsAppOpen(true)}
              heroTitle={resolvedHeroTitle}
              heroSubtitle={resolvedHeroSubtitle}
              heroImage={resolvedHeroImage}
              scrimStrength={cmsConfig.pageMedia?.heroScrimStrength || 'medium'}
              experiences={experiences}
              phone={cmsConfig.directPhone}
              announcementText={cmsConfig.announcementTicker}
            />

            {/* New Year's Eve 2027 Burj Khalifa Fireworks Dinner Cruise Featured Banner (Placed at the Top) */}
            <NewYearsEveSection
              currency={currency}
              onBookExperience={(id) => handleOpenBooking(id)}
              onViewItinerary={handleViewItinerary}
              experiences={experiences}
            />

            {/* Section 2: Top Destinations (5 Cards from reference design) */}
            <TopDestinationsSection
              currency={currency}
              onBookExperience={(id) => handleOpenBooking(id)}
              onViewItinerary={handleViewItinerary}
              experiences={experiences}
              destinationsConfig={cmsConfig.pageMedia?.destinations}
            />

            {/* Section 3: More Than Just a Trip, It's a Lifetime Experience (About from reference design) */}
            <AboutExperienceSection
              onLearnMore={() => scrollToSection('about-experience')}
              onOpenBooking={() => handleOpenBooking()}
              aboutImage={cmsConfig.pageMedia?.aboutImage}
              aboutAlt={cmsConfig.pageMedia?.aboutAlt}
            />

            {/* Section 4: Travel Services We Offer (Deep Navy Grid from reference design) */}
            <TravelServicesSection
              onSelectService={() => handleOpenBooking()}
              onOpenBooking={() => handleOpenBooking()}
              onOpenWhatsApp={() => setWhatsAppOpen(true)}
            />

            {/* Section 5: Signature Desert Safaris & Camp Expeditions */}
            <SignatureExpeditions
              currency={currency}
              onBookExperience={(id) => handleOpenBooking(id)}
              onViewItinerary={handleViewItinerary}
              experiences={experiences}
            />

            {/* Buggy & Quad Bikes */}
            <AdrenalineBuggySection
              currency={currency}
              onBookExperience={(id, params) => handleOpenBooking(id, params)}
              onViewItinerary={handleViewItinerary}
              experiences={experiences}
              offRoadPricing={offRoadPricing}
            />

            {/* City Tours */}
            <CityToursSection
              currency={currency}
              onViewItinerary={handleViewItinerary}
              onBookExperience={(id) => handleOpenBooking(id)}
              experiences={experiences}
            />

            {/* Price Match & Wholesale Assurance */}
            <PriceMatchComparisonSection
              currency={currency}
              onBookExperience={(id) => handleOpenBooking(id)}
              onOpenWhatsApp={() => setWhatsAppOpen(true)}
            />

            {/* Section 6: What Our Travelers Say (Testimonials from reference design) */}
            <TestimonialsSection
              onOpenWriteReview={() => setReviewModalOpen(true)}
              onSeeMoreReviews={() => scrollToSection('reviews')}
              avatarOverrides={cmsConfig.pageMedia?.testimonialAvatars}
            />

            {/* Verified Google Reviews & Filterable Guest Wall */}
            <ReviewsSection
              reviews={reviewsList}
              onOpenWriteReview={() => setReviewModalOpen(true)}
            />

            {/* Section 7: Let's Plan Your Dream Trip Today (Call to Action Banner from reference design) */}
            <PlanTripCtaBanner
              onPlanTrip={() => handleOpenBooking()}
              onOpenWhatsApp={() => setWhatsAppOpen(true)}
              ctaBannerImage={cmsConfig.pageMedia?.ctaBannerImage}
            />

            {/* Section 8: Bottom Gallery Strip with 'Travel More ✈️' */}
            <GalleryStrip photos={cmsConfig.pageMedia?.galleryPhotos} />

            {/* Safari Guides & FAQs */}
            <TravelGuidesSection guidePhotos={cmsConfig.pageMedia?.travelGuides} />
            <FAQSection />

            <DirectOperatorSection
              onOpenWhatsApp={() => setWhatsAppOpen(true)}
              cmsConfig={cmsConfig}
            />
          </>
        )}
      </main>

      <Suspense fallback={null}>
        <JsonLdStructuredData currentPath={currentPath} />
      </Suspense>

      {/* Luxury Footer */}
      <Footer
        onSelectExperience={(id) => handleViewItinerary(id)}
        onOpenPrivacy={(topic) => setInfoModalTopic(topic as 'privacy' | 'terms' | 'safety')}
        onOpenAdmin={handleOpenAdmin}
        cmsConfig={cmsConfig}
        experiences={experiences}
      />

      {/* Booking Checkout Modal */}
      {bookingModalOpen && (
        <Suspense fallback={null}>
          <BookingModal
            initialExperienceId={bookingModalParams.experienceId}
            initialDate={bookingModalParams.date}
            initialAdults={bookingModalParams.adults}
            initialChildren={bookingModalParams.children}
            initialDuration={bookingModalParams.duration}
            initialMachine={bookingModalParams.machine}
            initialTimeSlot={bookingModalParams.timeSlot}
            initialQuadRider={bookingModalParams.quadRider}
            initialQuadTerrain={bookingModalParams.quadTerrain}
            initialQuadEngine={bookingModalParams.quadEngine}
            initialBuggyModel={bookingModalParams.buggyModel}
            initialBuggySeater={bookingModalParams.buggySeater}
            currency={currency}
            onClose={() => setBookingModalOpen(false)}
            experiences={experiences}
            offRoadPricing={offRoadPricing}
          />
        </Suspense>
      )}

      {/* Itinerary Viewer Modal */}
      {itineraryModalOpen && (
        <Suspense fallback={null}>
          <ItineraryModal
            experienceId={itineraryExperienceId}
            currency={currency}
            onClose={() => setItineraryModalOpen(false)}
            onBookNow={(id) => {
              setItineraryModalOpen(false);
              handleOpenBooking(id);
            }}
            experiences={experiences}
          />
        </Suspense>
      )}

      {/* Review Submission Modal */}
      {reviewModalOpen && (
        <Suspense fallback={null}>
          <ReviewModal
            onClose={() => setReviewModalOpen(false)}
            onSubmitReview={handleAddReview}
          />
        </Suspense>
      )}

      {/* Admin Login Modal */}
      {adminLoginModalOpen && (
        <Suspense fallback={null}>
          <AdminLoginModal
            isOpen={adminLoginModalOpen}
            onClose={() => setAdminLoginModalOpen(false)}
            onSuccess={handleAdminLoginSuccess}
          />
        </Suspense>
      )}

      {/* Phoenix AI Booking Concierge Widget */}
      <Suspense fallback={null}>
        <AiBookingAgentWidget
          currency={currency}
          onOpenBooking={(id) => handleOpenBooking(id)}
          onOpenWhatsApp={() => setWhatsAppOpen(true)}
          experiences={experiences}
        />
      </Suspense>

      {/* UltraMsg WhatsApp Direct Concierge Drawer */}
      <Suspense fallback={null}>
        <WhatsAppDrawer
          isOpen={whatsAppOpen}
          onClose={() => setWhatsAppOpen(false)}
          onOpen={() => setWhatsAppOpen(true)}
        />
      </Suspense>

      {/* Privacy, Terms, and Safety Modal */}
      {infoModalTopic && (
        <Suspense fallback={null}>
          <InfoModal
            topic={infoModalTopic}
            onClose={() => setInfoModalTopic(null)}
          />
        </Suspense>
      )}
    </div>
  );
}
