import React, { useState } from 'react';
import { Experience } from '../types';
import { EXPERIENCES } from '../data/safaris';
import { MaterialIcon } from './icons/MaterialIcon';

interface HeroProps {
  onCheckLiveRates: (bookingParams: {
    experienceId: string;
    date: string;
    adults: number;
    children: number;
  }) => void;
  onOpenConcierge: () => void;
  heroTitle?: string;
  heroSubtitle?: string;
  heroImage?: string;
  scrimStrength?: 'light' | 'medium' | 'dark';
  experiences?: Experience[];
  phone?: string;
  announcementText?: string;
}

export const Hero: React.FC<HeroProps> = ({
  onCheckLiveRates,
  onOpenConcierge,
  heroTitle,
  heroSubtitle,
  heroImage,
  scrimStrength = 'medium',
  experiences,
  phone = '+971 56 150 5270',
}) => {
  const [activeTab, setActiveTab] = useState<'desert-safaris' | 'city-tours' | 'buggies' | 'private-convoys'>(
    'desert-safaris'
  );

  const allExperiences = experiences && experiences.length > 0 ? experiences : EXPERIENCES;

  // Filter experiences by active tab
  const filteredExperiences = allExperiences.filter((exp) => exp.category === activeTab);
  const [selectedExperienceId, setSelectedExperienceId] = useState<string>(
    filteredExperiences[0]?.id || 'evening-desert-safari'
  );

  const handleTabChange = (tab: 'desert-safaris' | 'city-tours' | 'buggies' | 'private-convoys') => {
    setActiveTab(tab);
    const matches = allExperiences.filter((exp) => exp.category === tab);
    if (matches.length > 0) {
      setSelectedExperienceId(matches[0].id);
    }
  };

  const getTomorrowDate = () => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().split('T')[0];
  };

  const [safariDate, setSafariDate] = useState<string>(getTomorrowDate());
  const [adults, setAdults] = useState<number>(2);
  const [children, setChildren] = useState<number>(0);

  const handlePlus = () => {
    if (adults < 14) setAdults((prev) => prev + 1);
  };

  const handleMinus = () => {
    if (adults > 1) setAdults((prev) => prev - 1);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onCheckLiveRates({
      experienceId: selectedExperienceId,
      date: safariDate,
      adults,
      children,
    });
  };

  const bgImageUrl =
    heroImage ||
    'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=1800&auto=format&fit=crop&q=85';

  const verticalScrim =
    scrimStrength === 'light'
      ? 'from-[#100E0A]/90 via-[#100E0A]/45 to-[#100E0A]/20'
      : scrimStrength === 'dark'
      ? 'from-[#100E0A] via-[#100E0A]/88 to-[#100E0A]/65'
      : 'from-[#100E0A] via-[#100E0A]/75 to-[#100E0A]/40';

  const horizontalScrim =
    scrimStrength === 'light'
      ? 'from-[#100E0A]/75 via-[#100E0A]/45 to-transparent'
      : scrimStrength === 'dark'
      ? 'from-[#100E0A]/95 via-[#100E0A]/85 to-[#100E0A]/25'
      : 'from-[#100E0A]/90 via-[#100E0A]/70 to-transparent';

  return (
    <section id="home" className="relative w-full pt-20 sm:pt-32 lg:pt-36 pb-0 overflow-hidden bg-[#100E0A]">
      {/* Cinematic Panoramic Background with Gradient Overlays */}
      <div className="absolute inset-0 w-full h-full overflow-hidden">
        <img
          src={bgImageUrl}
          alt=""
          aria-hidden="true"
          width={1800}
          height={1000}
          fetchPriority="high"
          decoding="async"
          className="w-full h-full object-cover transition-all duration-700"
        />
        <div className={`absolute inset-0 bg-gradient-to-t ${verticalScrim} transition-all duration-500`}></div>
        <div className={`absolute inset-0 bg-gradient-to-r ${horizontalScrim} transition-all duration-500`}></div>
      </div>

      {/* Main Hero Content */}
      <div className="relative z-10 max-w-[1440px] w-full mx-auto px-4 sm:px-8 lg:px-16 pt-6 sm:pt-8 pb-10 sm:pb-16 flex flex-col justify-end">
        {/* Eyebrow with trailing dash */}
        <div className="flex items-center gap-2 mb-2.5 sm:mb-3">
          <span className="text-[11px] sm:text-sm font-bold tracking-[0.14em] sm:tracking-[0.25em] text-[#C9A24B] uppercase">
            LAHBAB RED DUNES · DUBAI
          </span>
        </div>

        {/* Grand Headline */}
        <div className="max-w-3xl space-y-3 sm:space-y-4">
          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-serif font-bold text-white tracking-tight leading-[1.1]">
            {heroTitle ? (
              heroTitle
            ) : (
              <>
                The dunes by day.<br />
                Dinner <span className="text-[#C9A24B]">under the stars.</span>
              </>
            )}
          </h1>
          <p className="text-sm sm:text-base lg:text-lg text-[#E3DACB] leading-relaxed max-w-2xl">
            {heroSubtitle ||
              'Evening desert safari from AED 120 — Lahbab red dune bashing, sandboarding, camel ride and BBQ dinner at the camp. Pay on arrival.'}
          </p>
        </div>

        {/* Dual CTA Buttons */}
        <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 sm:gap-4 mt-6 sm:mt-8">
          <button
            type="button"
            onClick={() => {
              const el = document.getElementById('destinations');
              if (el) el.scrollIntoView({ behavior: 'smooth' });
            }}
            className="w-full sm:w-auto min-h-[48px] px-7 py-3.5 rounded-full bg-[#8A6D2F] hover:bg-[#6E5626] text-white text-xs sm:text-sm font-bold shadow-xl shadow-black/30 hover:shadow-black/50 hover:scale-102 active:scale-98 transition-all cursor-pointer flex items-center justify-center gap-2.5"
          >
            <MaterialIcon name="local_activity" className="text-[18px]" />
            <span>Book your safari</span>
            <MaterialIcon name="arrow_forward" className="text-[18px]" />
          </button>

          <button
            type="button"
            onClick={onOpenConcierge}
            className="w-full sm:w-auto min-h-[48px] px-6 py-3.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs sm:text-sm font-semibold transition-all cursor-pointer flex items-center justify-center gap-2"
          >
            <MaterialIcon name="chat" className="text-[18px] text-[#C9A24B]" />
            <span>Chat on WhatsApp</span>
          </button>
        </div>

        {/* Quick Interactive Search / Rate Check Bar */}
        <div className="mt-8 sm:mt-12 w-full bg-[#171410] rounded-2xl border border-[#2E2820]/80 shadow-2xl p-4 sm:p-6 text-[#EDE6DA]">
          <div role="tablist" aria-label="Tour categories" className="flex items-center gap-2 overflow-x-auto pb-2 mb-3 scrollbar-none">
            <button
              role="tab"
              aria-selected={activeTab === 'desert-safaris'}
              onClick={() => handleTabChange('desert-safaris')}
              className={`px-4 min-h-[44px] py-1.5 rounded-full text-xs transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'desert-safaris'
                  ? 'bg-[#8A6D2F] text-white font-bold shadow-sm'
                  : 'bg-[#211B14] text-[#CFC4B2] hover:bg-[#2A231A]'
              }`}
              type="button"
            >
              Desert Safaris
            </button>
            <button
              role="tab"
              aria-selected={activeTab === 'city-tours'}
              onClick={() => handleTabChange('city-tours')}
              className={`px-4 min-h-[44px] py-1.5 rounded-full text-xs transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'city-tours'
                  ? 'bg-[#8A6D2F] text-white font-bold shadow-sm'
                  : 'bg-[#211B14] text-[#CFC4B2] hover:bg-[#2A231A]'
              }`}
              type="button"
            >
              City Tours
            </button>
            <button
              role="tab"
              aria-selected={activeTab === 'buggies'}
              onClick={() => handleTabChange('buggies')}
              className={`px-4 min-h-[44px] py-1.5 rounded-full text-xs transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'buggies'
                  ? 'bg-[#8A6D2F] text-white font-bold shadow-sm'
                  : 'bg-[#211B14] text-[#CFC4B2] hover:bg-[#2A231A]'
              }`}
              type="button"
            >
              Can-Am Buggies &amp; ATVs
            </button>
            <button
              role="tab"
              aria-selected={activeTab === 'private-convoys'}
              onClick={() => handleTabChange('private-convoys')}
              className={`px-4 min-h-[44px] py-1.5 rounded-full text-xs transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'private-convoys'
                  ? 'bg-[#8A6D2F] text-white font-bold shadow-sm'
                  : 'bg-[#211B14] text-[#CFC4B2] hover:bg-[#2A231A]'
              }`}
              type="button"
            >
              Private VIP Convoys
            </button>
          </div>

          <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
            <div className="flex flex-col min-w-0">
              <label htmlFor="experience" className="text-[11px] font-bold text-[#B8AB98] uppercase mb-1">
                Select Tour
              </label>
              <div className="relative min-w-0">
                <select
                  id="experience"
                  value={selectedExperienceId}
                  onChange={(e) => setSelectedExperienceId(e.target.value)}
                  className="w-full min-w-0 max-w-full bg-[#1B1712] border border-[#2E2820] rounded-xl pl-3.5 pr-9 py-3 min-h-[46px] text-xs sm:text-sm font-semibold text-[#EDE6DA] focus:outline-none focus:ring-2 focus:ring-[#C9A24B] appearance-none cursor-pointer truncate"
                >
                  {filteredExperiences.map((exp) => (
                    <option key={exp.id} value={exp.id}>
                      {exp.title} (AED {exp.priceAED})
                    </option>
                  ))}
                  {filteredExperiences.length === 0 && (
                    <option value="evening-desert-safari">Evening Desert Safari (AED 120)</option>
                  )}
                </select>
                <MaterialIcon name="expand_more" className="absolute right-3 top-1/2 -translate-y-1/2 text-[#B8AB98] pointer-events-none text-[20px]" />
              </div>
            </div>

            <div className="flex flex-col min-w-0">
              <label htmlFor="safari-date" className="text-[11px] font-bold text-[#B8AB98] uppercase mb-1">
                Date
              </label>
              <input
                type="date"
                id="safari-date"
                value={safariDate}
                min={new Date().toISOString().split('T')[0]}
                onChange={(e) => setSafariDate(e.target.value)}
                className="w-full min-w-0 max-w-full bg-[#1B1712] border border-[#2E2820] rounded-xl px-3.5 py-3 min-h-[46px] text-xs sm:text-sm font-semibold text-[#EDE6DA] focus:outline-none focus:ring-2 focus:ring-[#C9A24B] cursor-pointer appearance-none"
              />
            </div>

            <div className="flex flex-col min-w-0">
              <span id="hero-guests-label" className="text-[11px] font-bold text-[#B8AB98] uppercase mb-1">Guests</span>
              <div role="group" aria-labelledby="hero-guests-label" className="flex items-center justify-between bg-[#1B1712] border border-[#2E2820] rounded-xl px-3 py-1.5 min-h-[46px] gap-2">
                <span className="text-xs sm:text-sm font-semibold text-[#EDE6DA] truncate">
                  {adults} {adults === 1 ? 'Adult' : 'Adults'}
                  {children > 0 && `, ${children} ${children === 1 ? 'Child' : 'Children'}`}
                </span>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={handleMinus}
                    aria-label="Decrease adults"
                    className="w-11 h-11 rounded-lg bg-[#2A231A] hover:bg-[#332A1F] text-[#EDE6DA] flex items-center justify-center font-bold text-base transition-colors cursor-pointer"
                  >
                    -
                  </button>
                  <button
                    type="button"
                    onClick={handlePlus}
                    aria-label="Increase adults"
                    className="w-11 h-11 rounded-lg bg-[#8A6D2F] hover:bg-[#6E5626] text-white flex items-center justify-center font-bold text-base transition-colors cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>

            <div className="flex flex-col justify-end min-w-0">
              <button
                type="submit"
                className="w-full min-h-[48px] py-3.5 px-6 rounded-xl bg-[#8A6D2F] hover:bg-[#6E5626] text-white text-xs sm:text-sm uppercase tracking-wider font-extrabold shadow-lg shadow-black/25 hover:shadow-black/40 active:scale-[0.99] transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Check Live Rates</span>
                <MaterialIcon name="arrow_forward" className="text-[18px]" />
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* 5-Column Trust & Value Bar */}
      <div className="w-full bg-[#14110C] border-t border-[#3A3122]/40 py-5">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-16">
          <div className="grid grid-cols-1 min-[380px]:grid-cols-2 md:grid-cols-5 gap-3.5 sm:gap-4 lg:gap-6 text-white">
            {/* Pillar 1 */}
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center text-[#C9A24B] shrink-0">
                <MaterialIcon name="shield" className="text-[20px]" />
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-xs font-bold leading-tight">Safe &amp; Secure</span>
                <span className="text-[11px] text-[#CFC4B2] truncate">100% Pay on Arrival</span>
              </div>
            </div>

            {/* Pillar 2 */}
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center text-[#C9A24B] shrink-0">
                <MaterialIcon name="headset_mic" className="text-[20px]" />
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-xs font-bold leading-tight">24/7 Support</span>
                <span className="text-[11px] text-[#CFC4B2] truncate">WhatsApp +971 56 150 5270</span>
              </div>
            </div>

            {/* Pillar 3 */}
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center text-[#C9A24B] shrink-0">
                <MaterialIcon name="star" className="text-[20px]" />
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-xs font-bold leading-tight">Lahbab red dunes</span>
                <span className="text-[11px] text-[#CFC4B2] truncate">45 min dune bashing</span>
              </div>
            </div>

            {/* Pillar 4 */}
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center text-[#C9A24B] shrink-0">
                <MaterialIcon name="sell" className="text-[20px]" />
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-xs font-bold leading-tight">Direct operator</span>
                <span className="text-[11px] text-[#CFC4B2] truncate">Book direct, pay on arrival</span>
              </div>
            </div>

            {/* Pillar 5 */}
            <div className="flex items-center gap-3 min-[380px]:col-span-2 md:col-span-1 justify-start min-[380px]:justify-center md:justify-start min-w-0">
              <div className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center text-[#C9A24B] shrink-0">
                <MaterialIcon name="group" className="text-[20px]" />
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-xs font-bold leading-tight">Hotel pickup</span>
                <span className="text-[11px] text-[#CFC4B2] truncate">Dubai & Sharjah, 4x4</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
