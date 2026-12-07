import React from 'react';
import { Experience } from '../types';
import { PhoenixLogo } from './icons/PhoenixLogo';
import { MaterialIcon } from './icons/MaterialIcon';

interface FooterProps {
  onSelectExperience: (experienceId: string) => void;
  onOpenPrivacy: (topic: string) => void;
  onOpenAdmin?: () => void;
  cmsConfig?: {
    directPhone?: string;
    headquarters?: string;
  };
  experiences?: Experience[];
}

const TOUR_CANONICAL_HREFS: Record<string, string> = {
  'nye-burj-khalifa-fireworks-dinner-cruise': '/nye-burj-khalifa-fireworks-dinner-cruise',
  'evening-desert-safari': '/evening-desert-safari',
  'morning-desert-safari': '/evening-desert-safari',
  'private-vip-safari': '/private-vip-safari',
  'quad-bike-atv': '/quad-biking-dubai',
  'can-am-buggy-safari': '/dune-buggy-dubai',
  'dubai-half-day-city-tour': '/abu-dhabi-city-tour-ferrari-world',
  'abu-dhabi-tour-from-dubai': '/abu-dhabi-city-tour-ferrari-world',
  'marina-luxury-dhow-cruise': '/alexandra-dhow-cruise-dubai-marina',
  'burj-khalifa-124-125': '/burj-khalifa-tickets',
  'burj-khalifa-fountain-lake-ride': '/burj-khalifa-tickets',
  'skydive-dubai-tandem-palm': '/skydive-dubai-palm',
  'miracle-garden-global-village-combo': '/miracle-garden-global-village-combo',
};

const ALL_SITEMAP_DIRECTORY_LINKS = [
  { href: '/nye-burj-khalifa-fireworks-dinner-cruise', label: 'NYE 2027 Burj Khalifa Cruise' },
  { href: '/evening-desert-safari', label: 'Evening Desert Safari' },
  { href: '/dune-buggy-dubai', label: 'Can-Am Dune Buggy Dubai' },
  { href: '/quad-biking-dubai', label: 'Quad Biking Dubai' },
  { href: '/private-vip-safari', label: 'Private VIP Safari' },
  { href: '/abu-dhabi-city-tour-ferrari-world', label: 'Abu Dhabi Grand Mosque Tour' },
  { href: '/miracle-garden-global-village-combo', label: 'Miracle Garden & Global Village' },
  { href: '/alexandra-dhow-cruise-dubai-marina', label: 'Dubai Marina Dhow Cruise' },
  { href: '/burj-khalifa-tickets', label: 'Burj Khalifa & Fountain Tickets' },
  { href: '/skydive-dubai-palm', label: 'Skydive Dubai Palm Jumeirah' },
  { href: '/aya-universe-dubai-experience', label: 'AYA Universe Dubai' },
  { href: '/faq', label: 'FAQs & Safari Travel Guides' },
];

export const Footer: React.FC<FooterProps> = ({
  onSelectExperience,
  onOpenPrivacy,
  onOpenAdmin,
  cmsConfig,
  experiences,
}) => {
  const phone = cmsConfig?.directPhone || '+971 56 150 5270';
  const cleanPhone = phone.replace(/\s+/g, '');
  const address =
    cmsConfig?.headquarters || 'DAMAC XL Tower, Business Bay, Dubai, United Arab Emirates';

  const toursList = experiences && experiences.length > 0 ? experiences.slice(0, 5) : [];
  return (
    <footer className="w-full bg-[#071727] border-t border-sky-950 text-stone-300 pt-12 sm:pt-16 pb-20 sm:pb-8">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 pb-10 sm:pb-12">
          {/* Column 1: Brand & Licenses */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <a
                href="/"
                onClick={(e) => {
                  e.preventDefault();
                  if (window.location.pathname !== '/') {
                    window.history.pushState({}, '', '/');
                    window.dispatchEvent(new PopStateEvent('popstate'));
                  }
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="cursor-pointer"
              >
                <PhoenixLogo className="h-10 w-auto" />
              </a>
            </div>
            <p className="text-xs text-stone-300 leading-relaxed">
              The Phoenix Travel &amp; Tours Dubai redefines luxury Arabian dune expeditions. From
              bespoke VIP camp dining to high-octane Can-Am buggies and private convoys in Business
              Bay.
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <div className="px-3 py-1 rounded-full bg-white/5 border border-white/10 flex items-center gap-1.5 shadow-xs">
                <MaterialIcon name="star" className="text-[#F59E0B] text-[16px]" style={{ fontVariationSettings:"'FILL' 1" }} />
                <span className="text-[11px] text-stone-200 font-bold">
                  4.9 / 5.0 Google Reviews (2,450+)
                </span>
              </div>
              <div className="px-3 py-1 rounded-full bg-white/5 border border-white/10 flex items-center gap-1.5 shadow-xs">
                <MaterialIcon name="verified" className="text-[#38BDF8] text-[16px]" />
                <span className="text-[11px] text-stone-200 font-bold">Direct Tour Operator</span>
              </div>
            </div>
          </div>

          {/* Column 2: Experiences (Crawlable Canonical Internal Links) */}
          <nav aria-label="Footer experiences" className="space-y-4">
            <h2 className="text-lg text-white font-bold font-serif">Experiences</h2>
            <ul className="space-y-2 text-xs text-stone-300">
              {toursList.length > 0 ? (
                toursList.map((tour) => {
                  const href = TOUR_CANONICAL_HREFS[tour.id] || '/evening-desert-safari';
                  return (
                    <li key={tour.id}>
                      <a
                        href={href}
                        onClick={(e) => {
                          e.preventDefault();
                          window.history.pushState({}, '', href);
                          window.dispatchEvent(new PopStateEvent('popstate'));
                          onSelectExperience(tour.id);
                        }}
                        className="inline-block min-h-[36px] py-1 hover:text-[#38BDF8] transition-colors cursor-pointer text-left truncate max-w-full"
                      >
                        {tour.title}
                      </a>
                    </li>
                  );
                })
              ) : (
                <>
                  <li>
                    <a
                      href="/evening-desert-safari"
                      onClick={(e) => {
                        e.preventDefault();
                        onSelectExperience('evening-desert-safari');
                      }}
                      className="hover:text-[#38BDF8] transition-colors cursor-pointer text-left"
                    >
                      Evening Red Dune Safari
                    </a>
                  </li>
                  <li>
                    <a
                      href="/dune-buggy-dubai"
                      onClick={(e) => {
                        e.preventDefault();
                        onSelectExperience('can-am-buggy-safari');
                      }}
                      className="hover:text-[#38BDF8] transition-colors cursor-pointer text-left"
                    >
                      Can-Am Buggy &amp; Polaris RZR
                    </a>
                  </li>
                  <li>
                    <a
                      href="/quad-biking-dubai"
                      onClick={(e) => {
                        e.preventDefault();
                        onSelectExperience('quad-bike-atv');
                      }}
                      className="hover:text-[#38BDF8] transition-colors cursor-pointer text-left"
                    >
                      Quad Biking Dubai (220cc &amp; 350cc)
                    </a>
                  </li>
                  <li>
                    <a
                      href="/private-vip-safari"
                      onClick={(e) => {
                        e.preventDefault();
                        onSelectExperience('private-vip-safari');
                      }}
                      className="hover:text-[#38BDF8] transition-colors cursor-pointer text-left"
                    >
                      Private VIP Desert Convoy
                    </a>
                  </li>
                </>
              )}
              <li>
                <a
                  href="/abu-dhabi-city-tour-ferrari-world"
                  onClick={(e) => {
                    e.preventDefault();
                    window.history.pushState({}, '', '/abu-dhabi-city-tour-ferrari-world');
                    window.dispatchEvent(new PopStateEvent('popstate'));
                    onSelectExperience('abu-dhabi-tour-from-dubai');
                  }}
                  className="inline-block min-h-[36px] py-1 hover:text-[#38BDF8] transition-colors cursor-pointer"
                >
                  Abu Dhabi &amp; Grand Mosque Tour
                </a>
              </li>
              <li>
                <a
                  href="/burj-khalifa-tickets"
                  onClick={(e) => {
                    e.preventDefault();
                    window.history.pushState({}, '', '/burj-khalifa-tickets');
                    window.dispatchEvent(new PopStateEvent('popstate'));
                    onSelectExperience('burj-khalifa-124-125');
                  }}
                  className="inline-block min-h-[36px] py-1 hover:text-[#38BDF8] transition-colors cursor-pointer"
                >
                  Burj Khalifa &amp; Fountain Tickets
                </a>
              </li>
              <li>
                <a
                  href="/faq"
                  onClick={(e) => {
                    e.preventDefault();
                    window.history.pushState({}, '', '/faq');
                    window.dispatchEvent(new PopStateEvent('popstate'));
                    document.getElementById('faqs')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="inline-block min-h-[36px] py-1 hover:text-[#38BDF8] transition-colors cursor-pointer"
                >
                  Dubai Desert Safari FAQs
                </a>
              </li>
            </ul>
          </nav>

          {/* Column 3: Direct Contact */}
          <div className="space-y-4">
            <h2 className="text-lg text-white font-bold font-serif">Direct Contact</h2>
            <div className="space-y-2.5 text-xs text-stone-300">
              <div className="flex items-start gap-2">
                <MaterialIcon name="location_on" className="text-[#38BDF8] shrink-0 text-[18px]" />
                <span>{address}</span>
              </div>
              <div className="flex items-center gap-2">
                <MaterialIcon name="call" className="text-[#38BDF8] shrink-0 text-[18px]" />
                <a href={`tel:${cleanPhone}`} className="text-white font-bold hover:text-[#38BDF8]">
                  {phone} (Call &amp; WhatsApp)
                </a>
              </div>
              <div className="flex items-center gap-2">
                <MaterialIcon name="schedule" className="text-emerald-400 shrink-0 text-[18px]" />
                <span>Open 24 Hours • 7 Days a Week</span>
              </div>
              <div className="flex items-center gap-2">
                <MaterialIcon name="mail" className="text-[#38BDF8] shrink-0 text-[18px]" />
                <a
                  href="mailto:info@desertsafaridxbpro.com"
                  className="hover:text-[#38BDF8] transition-colors"
                >
                  info@desertsafaridxbpro.com
                </a>
              </div>
            </div>
          </div>

          {/* Column 4: Follow & Verification */}
          <div className="space-y-4">
            <h2 className="text-lg text-white font-bold font-serif">Follow &amp; Verification</h2>
            <p className="text-xs text-stone-300">
              Connect with our VIP guest concierges across verified social channels and travel communities:
            </p>
            <div className="flex items-center gap-3">
              <a
                className="w-10 h-10 rounded-full bg-white/5 border border-white/10 shadow-xs flex items-center justify-center text-stone-200 hover:bg-[#0066CC] hover:text-white transition-colors"
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                title="Instagram"
                aria-label="Follow The Phoenix on Instagram"
              >
                <MaterialIcon name="photo_camera" className="text-[20px]" />
              </a>
              <a
                className="w-10 h-10 rounded-full bg-white/5 border border-white/10 shadow-xs flex items-center justify-center text-stone-200 hover:bg-[#0066CC] hover:text-white transition-colors"
                href="https://tripadvisor.com"
                target="_blank"
                rel="noopener noreferrer"
                title="TripAdvisor"
                aria-label="View The Phoenix reviews on TripAdvisor"
              >
                <MaterialIcon name="public" className="text-[20px]" />
              </a>
              <a
                className="w-10 h-10 rounded-full bg-white/5 border border-white/10 shadow-xs flex items-center justify-center text-stone-200 hover:bg-[#0066CC] hover:text-white transition-colors"
                href="https://google.com"
                target="_blank"
                rel="noopener noreferrer"
                title="Google Reviews"
                aria-label="View The Phoenix Google Reviews"
              >
                <MaterialIcon name="reviews" className="text-[20px]" />
              </a>
            </div>
          </div>
        </div>

        {/* Complete Sitemap Crawl Directory */}
        <nav aria-label="All Dubai tours and guides" className="py-5 border-t border-white/10 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-stone-300">
          <span className="text-[11px] font-bold uppercase tracking-wider text-amber-300 mr-1">
            Popular Routes:
          </span>
          {ALL_SITEMAP_DIRECTORY_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={(e) => {
                e.preventDefault();
                window.history.pushState({}, '', link.href);
                window.dispatchEvent(new PopStateEvent('popstate'));
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="hover:text-[#38BDF8] transition-colors"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Legal & Copyright */}
        <div className="pt-6 border-t border-white/10 flex flex-col md:flex-row items-center justify-between text-xs text-stone-300 gap-3 text-center md:text-left">
          <p>© 2026 The Phoenix Travel &amp; Tours Dubai. All rights reserved. DAMAC XL Tower, Business Bay.</p>
          <div className="flex flex-wrap items-center justify-center md:justify-end gap-x-4 gap-y-2">
            <button
              onClick={() => onOpenPrivacy('privacy')}
              className="py-1 hover:text-[#38BDF8] transition-colors cursor-pointer"
            >
              Privacy Policy
            </button>
            <button
              onClick={() => onOpenPrivacy('terms')}
              className="py-1 hover:text-[#38BDF8] transition-colors cursor-pointer"
            >
              Terms of Service
            </button>
            <button
              onClick={() => onOpenPrivacy('safety')}
              className="py-1 hover:text-[#38BDF8] transition-colors cursor-pointer"
            >
              Safety Guidelines
            </button>
            {onOpenAdmin && (
              <button
                onClick={onOpenAdmin}
                className="py-1 text-[#38BDF8] font-bold hover:text-white transition-colors cursor-pointer flex items-center gap-1"
              >
                <MaterialIcon name="admin_panel_settings" className="text-[14px]" />
                <span>Admin Portal</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
};
