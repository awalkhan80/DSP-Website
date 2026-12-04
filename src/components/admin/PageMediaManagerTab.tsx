import React, { useMemo, useState } from 'react';
import { CMSConfig, DestinationPhotoItem, PageMediaConfig } from '../../types';
import { DEFAULT_PAGE_MEDIA, mergePageMediaWithDefaults } from '../../data/pageMediaDefaults';
import { CANONICAL_ROUTES } from '../../utils/useCanonicalSeo';
import { MaterialIcon } from '../icons/MaterialIcon';
import { PhotoSlotEditor } from './PhotoSlotEditor';

interface PageMediaManagerTabProps {
  cmsConfig: CMSConfig;
  onUpdateCmsConfig: (updated: CMSConfig) => void;
  onNotify: (msg: string) => void;
  onSwitchToStorefront: () => void;
}

type MediaFilterSection = 'all' | 'routes' | 'homepage-sections' | 'destinations' | 'gallery' | 'guides-reviews';

export const PageMediaManagerTab: React.FC<PageMediaManagerTabProps> = ({
  cmsConfig,
  onUpdateCmsConfig,
  onNotify,
  onSwitchToStorefront,
}) => {
  const [sectionFilter, setSectionFilter] = useState<MediaFilterSection>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [draftMedia, setDraftMedia] = useState<PageMediaConfig>(() =>
    mergePageMediaWithDefaults(cmsConfig.pageMedia)
  );

  // Sync draft when cmsConfig changes externally (e.g. restore backup or factory reset)
  React.useEffect(() => {
    setDraftMedia(mergePageMediaWithDefaults(cmsConfig.pageMedia));
  }, [cmsConfig.pageMedia]);

  const commitMedia = (nextMedia: PageMediaConfig, toastMsg?: string) => {
    setDraftMedia(nextMedia);
    const nextHero = nextMedia.routePages['/']?.heroImage || cmsConfig.heroImage;
    const nextHeroTitle = nextMedia.routePages['/']?.heroTitle ?? cmsConfig.heroTitle;
    const nextHeroSubtitle = nextMedia.routePages['/']?.heroSubtitle ?? cmsConfig.heroSubtitle;
    onUpdateCmsConfig({
      ...cmsConfig,
      heroImage: nextHero,
      heroTitle: nextHeroTitle,
      heroSubtitle: nextHeroSubtitle,
      pageMedia: nextMedia,
    });
    if (toastMsg) onNotify(toastMsg);
  };

  const handlePublishAll = () => {
    commitMedia(draftMedia, 'All page & section photos published live across the website!');
  };

  const handleResetAllMedia = () => {
    const fresh = mergePageMediaWithDefaults(DEFAULT_PAGE_MEDIA);
    commitMedia(fresh, 'All page and section photos reset to defaults.');
  };

  const updateRoutePage = (path: string, patch: Partial<{ heroImage: string; heroTitle: string; heroSubtitle: string }>) => {
    const existing = draftMedia.routePages[path] || DEFAULT_PAGE_MEDIA.routePages[path];
    const nextMedia: PageMediaConfig = {
      ...draftMedia,
      routePages: {
        ...draftMedia.routePages,
        [path]: {
          ...existing,
          ...patch,
        },
      },
    };
    setDraftMedia(nextMedia);
  };

  const updateDestination = (idx: number, patch: Partial<DestinationPhotoItem>) => {
    const nextDests = draftMedia.destinations.map((item, i) => (i === idx ? { ...item, ...patch } : item));
    setDraftMedia({ ...draftMedia, destinations: nextDests });
  };

  const updateGalleryPhoto = (idx: number, patch: Partial<{ title: string; url: string }>) => {
    const nextGallery = draftMedia.galleryPhotos.map((item, i) => (i === idx ? { ...item, ...patch } : item));
    setDraftMedia({ ...draftMedia, galleryPhotos: nextGallery });
  };

  const updateGuidePhoto = (id: string, patch: Partial<{ image: string; altText: string }>) => {
    const current = draftMedia.travelGuides[id] || DEFAULT_PAGE_MEDIA.travelGuides[id];
    setDraftMedia({
      ...draftMedia,
      travelGuides: {
        ...draftMedia.travelGuides,
        [id]: { ...current, ...patch },
      },
    });
  };

  const updateAvatarPhoto = (id: string, avatar: string) => {
    const current = draftMedia.testimonialAvatars[id] || DEFAULT_PAGE_MEDIA.testimonialAvatars[id];
    setDraftMedia({
      ...draftMedia,
      testimonialAvatars: {
        ...draftMedia.testimonialAvatars,
        [id]: { ...current, avatar },
      },
    });
  };

  const routeEntries = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return Object.entries(CANONICAL_ROUTES).filter(([routePath, meta]) => {
      if (!q) return true;
      return (
        routePath.toLowerCase().includes(q) ||
        meta.title.toLowerCase().includes(q) ||
        meta.h1.toLowerCase().includes(q)
      );
    });
  }, [searchTerm]);

  const totalManagedPhotos =
    Object.keys(CANONICAL_ROUTES).length +
    2 +
    draftMedia.destinations.length +
    draftMedia.galleryPhotos.length +
    Object.keys(draftMedia.travelGuides).length +
    Object.keys(draftMedia.testimonialAvatars).length;

  return (
    <div className="space-y-6">
      {/* Sticky Summary & Action Header */}
      <div className="bg-white rounded-xl border border-[#E9E1DF] p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <h2 className="font-serif font-bold text-xl text-[#1E1B1A]">
              All-Pages Photo &amp; Visual Manager
            </h2>
            <span className="px-2.5 py-0.5 rounded-full bg-[#F5ECEA] text-[#8D4B00] text-[11px] font-bold tabular-nums">
              {totalManagedPhotos} Editable Slots
            </span>
          </div>
          <p className="text-xs text-[#554336] max-w-2xl">
            Upload local photos, paste HTTPS image URLs, or pick from curated Dubai 4K assets for every canonical route, homepage banner, destination card, gallery tile, and travel guide.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleResetAllMedia}
            className="px-3.5 py-2 rounded-lg bg-[#F5ECEA] hover:bg-[#EFE6E4] text-[#554336] hover:text-[#1E1B1A] text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5"
          >
            <MaterialIcon name="restart_alt" className="text-[16px]" />
            <span>Reset Defaults</span>
          </button>
          <button
            type="button"
            onClick={onSwitchToStorefront}
            className="px-3.5 py-2 rounded-lg bg-white border border-[#E9E1DF] hover:bg-[#F5ECEA] text-[#1E1B1A] text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5"
          >
            <MaterialIcon name="open_in_new" className="text-[16px]" />
            <span>Preview Site</span>
          </button>
          <button
            type="button"
            onClick={handlePublishAll}
            className="px-4 py-2 rounded-lg bg-[#8D4B00] hover:bg-[#B15F00] text-white text-xs font-bold uppercase tracking-wider shadow-sm transition-all cursor-pointer flex items-center gap-1.5"
          >
            <MaterialIcon name="publish" className="text-[16px]" />
            <span>Publish All Page Photos</span>
          </button>
        </div>
      </div>

      {/* Filter Bar & Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {[
            { id: 'all', label: 'All Pages & Sections' },
            { id: 'routes', label: `All 12 Page Heroes (${Object.keys(CANONICAL_ROUTES).length})` },
            { id: 'homepage-sections', label: 'About & CTA Banners (2)' },
            { id: 'destinations', label: `Top Destinations (${draftMedia.destinations.length})` },
            { id: 'gallery', label: `Gallery Strip (${draftMedia.galleryPhotos.length})` },
            { id: 'guides-reviews', label: 'Guides & Testimonials (6)' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSectionFilter(tab.id as MediaFilterSection)}
              className={`px-3.5 py-2 rounded-lg text-xs font-bold whitespace-nowrap transition-colors cursor-pointer ${
                sectionFilter === tab.id
                  ? 'bg-[#8D4B00] text-white'
                  : 'bg-white text-[#554336] border border-[#E9E1DF] hover:text-[#1E1B1A]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-64 shrink-0">
          <MaterialIcon name="search" className="absolute left-3 top-1/2 -translate-y-1/2 text-[#554336] text-[16px]" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Filter pages or sections..."
            className="w-full pl-9 pr-3 py-2 rounded-lg bg-white border border-[#E9E1DF] text-xs text-[#1E1B1A] focus:outline-none focus:ring-2 focus:ring-[#8D4B00]"
          />
        </div>
      </div>

      {/* 1. ALL 12 CANONICAL SEO PAGE HERO BANNERS */}
      {(sectionFilter === 'all' || sectionFilter === 'routes') && (
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-[#E9E1DF]">
            <div>
              <h3 className="font-serif font-bold text-lg text-[#1E1B1A]">
                All Canonical Pages Hero Photos &amp; Contrast Scrim ({routeEntries.length})
              </h3>
              <p className="text-xs text-[#554336]">
                Each canonical URL route can display its own bespoke hero banner photo, headline, and subtitle.
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <span className="text-xs font-bold text-[#554336]">Hero Overlay Scrim:</span>
              <div className="inline-flex rounded-lg border border-[#E9E1DF] bg-white p-0.5">
                {(['light', 'medium', 'dark'] as const).map((level) => (
                  <button
                    key={level}
                    type="button"
                    onClick={() => {
                      const next = { ...draftMedia, heroScrimStrength: level };
                      commitMedia(next, `Hero contrast scrim set to ${level}.`);
                    }}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-bold capitalize cursor-pointer ${
                      (draftMedia.heroScrimStrength || 'medium') === level
                        ? 'bg-[#8D4B00] text-white'
                        : 'text-[#554336] hover:text-[#1E1B1A]'
                    }`}
                  >
                    {level}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {routeEntries.map(([routePath, meta]) => {
              const current = draftMedia.routePages[routePath] || DEFAULT_PAGE_MEDIA.routePages[routePath];
              const defRoute = DEFAULT_PAGE_MEDIA.routePages[routePath];
              return (
                <div key={routePath} className="space-y-2.5 flex flex-col">
                  <PhotoSlotEditor
                    label={current?.label || meta.title}
                    sublabel={`Route: ${routePath}`}
                    imageUrl={current?.heroImage || cmsConfig.heroImage}
                    defaultUrl={defRoute?.heroImage}
                    aspectClass="h-40"
                    onNotify={onNotify}
                    onChangeImage={(url) => updateRoutePage(routePath, { heroImage: url })}
                  />
                  <div className="bg-white rounded-xl border border-[#E9E1DF] p-3 space-y-2">
                    <div>
                      <label className="text-[10px] font-bold uppercase tracking-wider text-[#554336] block">
                        Page Hero Headline (H1 Override)
                      </label>
                      <input
                        type="text"
                        value={current?.heroTitle ?? ''}
                        onChange={(e) => updateRoutePage(routePath, { heroTitle: e.target.value })}
                        placeholder={meta.h1}
                        className="w-full mt-1 px-2.5 py-1.5 rounded-lg bg-[#F5ECEA] text-xs font-semibold text-[#1E1B1A] border border-[#E9E1DF] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#8D4B00]"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold uppercase tracking-wider text-[#554336] block">
                        Page Hero Subtitle Override
                      </label>
                      <input
                        type="text"
                        value={current?.heroSubtitle ?? ''}
                        onChange={(e) => updateRoutePage(routePath, { heroSubtitle: e.target.value })}
                        placeholder={meta.subtitle}
                        className="w-full mt-1 px-2.5 py-1.5 rounded-lg bg-[#F5ECEA] text-xs text-[#1E1B1A] border border-[#E9E1DF] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#8D4B00]"
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* 2. HOMEPAGE ABOUT & CTA BANNERS */}
      {(sectionFilter === 'all' || sectionFilter === 'homepage-sections') && (
        <section className="space-y-4">
          <div className="pb-2 border-b border-[#E9E1DF]">
            <h3 className="font-serif font-bold text-lg text-[#1E1B1A]">
              About Experience Portrait &amp; Plan-Trip CTA Banner
            </h3>
            <p className="text-xs text-[#554336]">
              Full-bleed photography featured inside the Homepage storytelling and conversion banner sections.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <PhotoSlotEditor
              label="About Section Lifestyle Portrait"
              sublabel="Section: About Phoenix Tours (#about-experience)"
              imageUrl={draftMedia.aboutImage}
              defaultUrl={DEFAULT_PAGE_MEDIA.aboutImage}
              altText={draftMedia.aboutAlt}
              onChangeAltText={(alt) => setDraftMedia({ ...draftMedia, aboutAlt: alt })}
              aspectClass="h-52"
              onNotify={onNotify}
              onChangeImage={(url) => setDraftMedia({ ...draftMedia, aboutImage: url })}
            />
            <PhotoSlotEditor
              label="Plan Your Dream Trip CTA Backdrop"
              sublabel="Section: Full-width bottom CTA banner overlay"
              imageUrl={draftMedia.ctaBannerImage}
              defaultUrl={DEFAULT_PAGE_MEDIA.ctaBannerImage}
              aspectClass="h-52"
              onNotify={onNotify}
              onChangeImage={(url) => setDraftMedia({ ...draftMedia, ctaBannerImage: url })}
            />
          </div>
        </section>
      )}

      {/* 3. TOP DESTINATIONS 5-CARD SECTION */}
      {(sectionFilter === 'all' || sectionFilter === 'destinations') && (
        <section className="space-y-4">
          <div className="pb-2 border-b border-[#E9E1DF]">
            <h3 className="font-serif font-bold text-lg text-[#1E1B1A]">
              Top Destinations 5-Card Grid Photos &amp; Captions
            </h3>
            <p className="text-xs text-[#554336]">
              Edit every card image, title, location label, tagline, and display rate in the Top Destinations strip.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {draftMedia.destinations.map((dest, idx) => (
              <div key={dest.id} className="space-y-2.5 flex flex-col">
                <PhotoSlotEditor
                  label={`Destination #${idx + 1}: ${dest.title}`}
                  sublabel={`Links to tour ID: ${dest.id}`}
                  imageUrl={dest.image}
                  defaultUrl={DEFAULT_PAGE_MEDIA.destinations[idx]?.image}
                  altText={dest.altText}
                  onChangeAltText={(alt) => updateDestination(idx, { altText: alt })}
                  aspectClass="h-40"
                  onNotify={onNotify}
                  onChangeImage={(url) => updateDestination(idx, { image: url })}
                  compact
                />
                <div className="bg-white rounded-xl border border-[#E9E1DF] p-3 grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[10px] font-bold uppercase text-[#554336] block">Title</label>
                    <input
                      type="text"
                      value={dest.title}
                      onChange={(e) => updateDestination(idx, { title: e.target.value })}
                      className="w-full mt-1 px-2.5 py-1.5 rounded bg-[#F5ECEA] text-xs font-bold text-[#1E1B1A] border border-[#E9E1DF]"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold uppercase text-[#554336] block">Location</label>
                    <input
                      type="text"
                      value={dest.location}
                      onChange={(e) => updateDestination(idx, { location: e.target.value })}
                      className="w-full mt-1 px-2.5 py-1.5 rounded bg-[#F5ECEA] text-xs text-[#1E1B1A] border border-[#E9E1DF]"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold uppercase text-[#554336] block">Tagline</label>
                    <input
                      type="text"
                      value={dest.tagline}
                      onChange={(e) => updateDestination(idx, { tagline: e.target.value })}
                      className="w-full mt-1 px-2.5 py-1.5 rounded bg-[#F5ECEA] text-xs text-[#1E1B1A] border border-[#E9E1DF]"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold uppercase text-[#554336] block">Badge AED</label>
                    <input
                      type="number"
                      value={dest.priceAED}
                      onChange={(e) => updateDestination(idx, { priceAED: Number(e.target.value) || 0 })}
                      className="w-full mt-1 px-2.5 py-1.5 rounded bg-[#F5ECEA] text-xs font-bold text-[#1E1B1A] border border-[#E9E1DF] tabular-nums"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 4. GALLERY STRIP (6 PHOTOS) */}
      {(sectionFilter === 'all' || sectionFilter === 'gallery') && (
        <section className="space-y-4">
          <div className="pb-2 border-b border-[#E9E1DF]">
            <h3 className="font-serif font-bold text-lg text-[#1E1B1A]">
              Travel More Gallery Strip (6 Showcase Tiles)
            </h3>
            <p className="text-xs text-[#554336]">
              Horizontal showcase strip rendered above the Travel Guides section.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {draftMedia.galleryPhotos.map((photo, idx) => (
              <PhotoSlotEditor
                key={photo.id}
                label={`Gallery Tile #${idx + 1}: ${photo.title}`}
                sublabel="Alt / Hover caption editable below"
                imageUrl={photo.url}
                defaultUrl={DEFAULT_PAGE_MEDIA.galleryPhotos[idx]?.url}
                altText={photo.title}
                onChangeAltText={(title) => updateGalleryPhoto(idx, { title })}
                aspectClass="h-36"
                onNotify={onNotify}
                onChangeImage={(url) => updateGalleryPhoto(idx, { url })}
                compact
              />
            ))}
          </div>
        </section>
      )}

      {/* 5. TRAVEL GUIDES & TESTIMONIAL AVATARS */}
      {(sectionFilter === 'all' || sectionFilter === 'guides-reviews') && (
        <section className="space-y-4">
          <div className="pb-2 border-b border-[#E9E1DF]">
            <h3 className="font-serif font-bold text-lg text-[#1E1B1A]">
              Travel Guides Cover Photos &amp; Guest Testimonial Avatars
            </h3>
            <p className="text-xs text-[#554336]">
              Replace editorial cover imagery for your 3 Desert Guides and guest profile portraits.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {Object.values(draftMedia.travelGuides).map((guide) => (
              <PhotoSlotEditor
                key={guide.id}
                label={guide.title}
                sublabel="Travel Guide Article Cover"
                imageUrl={guide.image}
                defaultUrl={DEFAULT_PAGE_MEDIA.travelGuides[guide.id]?.image}
                altText={guide.altText}
                onChangeAltText={(altText) => updateGuidePhoto(guide.id, { altText })}
                aspectClass="h-40"
                onNotify={onNotify}
                onChangeImage={(image) => updateGuidePhoto(guide.id, { image })}
                compact
              />
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
            {Object.values(draftMedia.testimonialAvatars).map((item) => (
              <PhotoSlotEditor
                key={item.id}
                label={`Reviewer Avatar: ${item.author}`}
                sublabel="Testimonials Section Portrait"
                imageUrl={item.avatar}
                defaultUrl={DEFAULT_PAGE_MEDIA.testimonialAvatars[item.id]?.avatar}
                aspectClass="h-36"
                onNotify={onNotify}
                onChangeImage={(url) => updateAvatarPhoto(item.id, url)}
                compact
              />
            ))}
          </div>
        </section>
      )}

      {/* Bottom Sticky Save Strip */}
      <div className="bg-white rounded-xl border border-[#E9E1DF] p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
        <span className="text-xs text-[#554336]">
          Click Publish to apply all edited page &amp; section images immediately across the storefront.
        </span>
        <button
          type="button"
          onClick={handlePublishAll}
          className="w-full sm:w-auto px-5 py-2.5 rounded-lg bg-[#8D4B00] hover:bg-[#B15F00] text-white text-xs font-bold uppercase tracking-wider shadow-sm transition-all cursor-pointer flex items-center justify-center gap-1.5"
        >
          <MaterialIcon name="check_circle" className="text-[16px]" />
          <span>Save &amp; Publish All Page Photos</span>
        </button>
      </div>
    </div>
  );
};
