import React from 'react';
import { Currency, Experience } from '../types';
import { CURRENCY_RATES, EXPERIENCES } from '../data/safaris';
import { MaterialIcon } from './icons/MaterialIcon';

interface NewYearsEveSectionProps {
  currency: Currency;
  onBookExperience: (experienceId: string) => void;
  onViewItinerary: (experienceId: string) => void;
  experiences?: Experience[];
}

export const NewYearsEveSection: React.FC<NewYearsEveSectionProps> = ({
  currency,
  onBookExperience,
  onViewItinerary,
  experiences,
}) => {
  const formatPrice = (aedAmount: number) => {
    const rateInfo = CURRENCY_RATES[currency];
    const converted = Math.round(aedAmount * rateInfo.rate);
    return `${currency} ${converted.toLocaleString()}`;
  };

  const allExperiences = experiences && experiences.length > 0 ? experiences : EXPERIENCES;
  const nyeTour = allExperiences.find((exp) => exp.id === 'nye-burj-khalifa-fireworks-dinner-cruise') || allExperiences[0];

  if (!nyeTour) return null;

  return (
    <section id="nye-special" className="w-full py-12 sm:py-16 bg-gradient-to-b from-[#14110C] via-[#100E0A] to-[#14110C] text-white border-b border-amber-500/30 scroll-mt-24 relative overflow-hidden">
      {/* Decorative Glow */}
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none"></div>

      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-16 relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-10 space-y-3">
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-500/20 border border-amber-400/40 text-amber-300 text-xs font-bold uppercase tracking-widest shadow-lg">
            <MaterialIcon name="celebration" className="text-[16px]" />
            Featured New Year&apos;s Eve 2027 Special Event
          </span>
          <h2 className="text-3xl sm:text-5xl font-serif font-bold tracking-tight text-white">
            {nyeTour.title}
          </h2>
          <p className="text-sm sm:text-base text-[#CFC4B2] leading-relaxed">
            Ring in 2027 aboard a Deira Creek dhow sailing to the Burj Khalifa fireworks viewing area. The dhow sails to the fireworks viewing area; the exact view depends on sailing position, maritime instructions and weather and is not guaranteed.
            Choose between Lower Deck and Upper Deck dining experiences.
          </p>
        </div>

        {/* Featured Card */}
        <div className="bg-stone-900/90 rounded-3xl overflow-hidden border border-amber-500/30 shadow-2xl grid grid-cols-1 lg:grid-cols-12 gap-0 max-w-6xl mx-auto">
          {/* Left: Image / Slideshow */}
          <div className="lg:col-span-6 relative min-h-[320px] lg:min-h-full bg-[#100E0A] overflow-hidden">
            <img
              src={nyeTour.image}
              alt={nyeTour.altText || nyeTour.title}
              width={800}
              height={600}
              loading="lazy"
              decoding="async"
              className="absolute inset-0 w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-transparent to-black/30"></div>
            <div className="absolute top-4 left-4 flex flex-wrap gap-2">
              <span className="px-3.5 py-1.5 rounded-full bg-gradient-to-r from-[#8A6D2F] to-purple-800 text-white text-xs font-extrabold uppercase tracking-wider shadow-lg">
                {nyeTour.badge}
              </span>
              <span className="px-3.5 py-1.5 rounded-full bg-[#171410]/95 backdrop-blur-md text-[#EDE6DA] text-xs font-bold shadow-md">
                {nyeTour.duration}
              </span>
            </div>
          </div>

          {/* Right: Content & Deck Pricing Tiers */}
          <div className="lg:col-span-6 p-6 sm:p-10 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs uppercase font-bold tracking-widest text-[#C9A24B]">
                  {nyeTour.categoryLabel}
                </span>
                <span className="text-xs font-semibold text-emerald-300 bg-emerald-950/80 px-3 py-1 rounded-full border border-emerald-700/60">
                  Instant Confirmation
                </span>
              </div>

              <h3 className="text-xl sm:text-2xl font-serif font-bold text-white leading-snug">
                {nyeTour.title}
              </h3>
              <p className="text-xs sm:text-sm text-[#CFC4B2] leading-relaxed">
                {nyeTour.description}
              </p>

              {/* Deck Pricing Options Box */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <div className="p-4 rounded-2xl bg-stone-800/80 border border-[#3A3122] flex flex-col justify-between">
                  <div className="text-xs font-bold text-amber-300 uppercase tracking-wider">Lower Deck Seating</div>
                  <div className="my-2 flex items-baseline gap-1">
                    <span className="text-2xl font-bold font-serif text-white">{formatPrice(1065)}</span>
                    <span className="text-[11px] text-[#CFC4B2]">(AED 1,065)</span>
                  </div>
                  <span className="text-[11px] text-[#CFC4B2]">Cozy indoor air-conditioned deck with buffet access</span>
                </div>

                <div className="p-4 rounded-2xl bg-gradient-to-br from-amber-950/60 to-stone-800/80 border border-amber-500/50 flex flex-col justify-between shadow-lg">
                  <div className="text-xs font-bold text-amber-300 uppercase tracking-wider flex items-center gap-1">
                    <MaterialIcon name="star" className="text-[16px] text-amber-400" />
                    Upper Deck Open-Air
                  </div>
                  <div className="my-2 flex items-baseline gap-1">
                    <span className="text-2xl font-bold font-serif text-amber-200">{formatPrice(1836)}</span>
                    <span className="text-[11px] text-amber-200">(AED 1,836)</span>
                  </div>
                  <span className="text-[11px] text-amber-100">Open-air top deck &amp; starlit countdown</span>
                </div>
              </div>

              {/* Highlights */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-[#CFC4B2] pt-2">
                {nyeTour.highlights.slice(0, 4).map((h, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <MaterialIcon name="check_circle" className="text-amber-400 text-[16px] shrink-0" />
                    <span>{h}</span>
                  </div>
                ))}
              </div>
              <p className="text-xs text-amber-200 pt-1">
                Meeting point only — direct boarding at Deira Creek pier (Baniyas Road, opposite Deira Twin Towers). No hotel pickup for this cruise. Arrive by 9:15 PM; sails 10:00 PM sharp.
              </p>
            </div>

            {/* Action Buttons */}
            <div className="pt-4 border-t border-[#2E2820] flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <button
                type="button"
                onClick={() => onViewItinerary(nyeTour.id)}
                className="flex-1 min-h-[46px] px-5 py-3 rounded-xl bg-[#171410] hover:bg-stone-700 text-white text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer text-center"
              >
                View Itinerary &amp; Gallery
              </button>
              <button
                type="button"
                onClick={() => onBookExperience(nyeTour.id)}
                className="flex-1 min-h-[46px] px-6 py-3 rounded-xl bg-gradient-to-r from-[#8A6D2F] to-[#6E5626] hover:from-amber-600 hover:to-amber-700 text-[#EDE6DA] font-extrabold text-xs uppercase tracking-wider shadow-lg shadow-black/30 transition-all cursor-pointer text-center flex items-center justify-center gap-2"
              >
                <span>Book NYE Cruise Now</span>
                <MaterialIcon name="arrow_forward" className="text-[18px]" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
