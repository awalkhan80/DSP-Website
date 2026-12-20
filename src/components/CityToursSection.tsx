import React from 'react';
import { Currency, Experience } from '../types';
import { CURRENCY_RATES, EXPERIENCES } from '../data/safaris';
import { MaterialIcon } from './icons/MaterialIcon';

interface CityToursSectionProps {
  currency: Currency;
  onViewItinerary: (experienceId: string) => void;
  onBookExperience: (experienceId: string) => void;
  experiences?: Experience[];
}

export const CityToursSection: React.FC<CityToursSectionProps> = ({
  currency,
  onViewItinerary,
  onBookExperience,
  experiences,
}) => {
  const formatPrice = (aedAmount: number) => {
    const rateInfo = CURRENCY_RATES[currency];
    const converted = Math.round(aedAmount * rateInfo.rate);
    return `${currency} ${converted.toLocaleString()}`;
  };

  const allExperiences = experiences && experiences.length > 0 ? experiences : EXPERIENCES;
  const cityList = allExperiences.filter((exp) => exp.category === 'city-tours');

  return (
    <section id="city-tours" className="w-full py-12 sm:py-16 bg-[#14110C] scroll-mt-24">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-16">
        {/* Section Title */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 sm:mb-10 gap-4">
          <div className="space-y-1 max-w-2xl min-w-0">
            <span className="text-[11px] uppercase tracking-widest text-[#C9A24B] font-bold">
              Beyond The Sand
            </span>
            <h2 className="text-2xl sm:text-4xl text-[#EDE6DA] font-semibold font-serif">
              Sightseeing &amp; UAE City Excursions
            </h2>
            <p className="text-sm sm:text-base text-[#B8AB98]">
              Explore the futuristic architectural wonders of Dubai and Abu Dhabi with fully guided
              luxury air-conditioned coaches and private vehicles.
            </p>
          </div>
          <div className="shrink-0 self-start md:self-auto">
            <span className="inline-block text-xs text-[#C9A24B] bg-[#241E16] border border-[#3A3122] px-4 py-1.5 rounded-full font-bold">
              Daily Scheduled Departures
            </span>
          </div>
        </div>

        {/* City Tours Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {cityList.map((tour) => (
            <article
              key={tour.id}
              className="bg-[#1B1712] rounded-2xl overflow-hidden border border-[#2E2820]/80 shadow-[0_6px_20px_rgba(0,0,0,0.05)] flex flex-col justify-between group hover:shadow-[0_12px_30px_rgba(0,0,0,0.1)] transition-all min-w-0"
            >
              <div>
                <button
                  type="button"
                  aria-label={`View itinerary for ${tour.title}`}
                  className="relative block h-56 w-full overflow-hidden cursor-pointer text-left"
                  onClick={() => onViewItinerary(tour.id)}
                >
                  <img
                    src={tour.image}
                    alt={tour.altText || tour.title}
                    width={600}
                    height={400}
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>
                  <div className="absolute top-4 right-4 px-3 py-1 rounded-full bg-[#171410]/95 text-[#EDE6DA] text-[11px] font-bold shadow-sm">
                    {tour.duration || '6 Hours'}
                  </div>
                  {tour.badge && (
                    <div className="absolute top-4 left-4 px-3 py-1 rounded-full bg-gradient-to-r from-[#6E5626] to-[#6E5626] text-white text-[11px] font-bold shadow-sm">
                      {tour.badge}
                    </div>
                  )}
                </button>

                <div className="p-4 sm:p-6 space-y-3 min-w-0">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-[11px] uppercase tracking-wider text-[#C9A24B] font-bold truncate min-w-0 flex-1">
                      {tour.subtitle || 'Discover UAE'}
                    </span>
                    <span className="text-lg sm:text-xl text-[#C9A24B] font-bold font-serif shrink-0">
                      {formatPrice(tour.priceAED)}
                    </span>
                  </div>
                  <h3 className="text-lg sm:text-xl text-[#EDE6DA] font-semibold mb-2 font-serif">
                    {tour.title}
                  </h3>
                  <p className="text-xs text-[#B8AB98] leading-relaxed line-clamp-3">
                    {tour.description}
                  </p>
                  <div className="mt-3 space-y-1.5 text-xs text-[#CFC4B2]">
                    {tour.highlights && tour.highlights.length > 0 ? (
                      tour.highlights.slice(0, 2).map((h, i) => (
                        <div key={i} className="flex items-center gap-2 min-w-0">
                          <MaterialIcon name="check" className="text-emerald-400 text-[18px] shrink-0" />
                          <span className="truncate">{h}</span>
                        </div>
                      ))
                    ) : (
                      <>
                        <div className="flex items-center gap-2">
                          <MaterialIcon name="check" className="text-emerald-400 text-[18px] shrink-0" />
                          <span>AC Transport &amp; Professional Tour Guide</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <MaterialIcon name="check" className="text-emerald-400 text-[18px] shrink-0" />
                          <span>Instant Mobile Voucher Confirmation</span>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </div>

              <div className="p-4 sm:p-6 pt-0 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onViewItinerary(tour.id)}
                  className="flex-1 min-h-[44px] py-2.5 rounded-lg bg-[#211B14] hover:bg-[#6E5626] text-[#E3DACB] hover:text-white text-center text-xs uppercase tracking-wider font-bold transition-all cursor-pointer"
                >
                  Itinerary
                </button>
                <button
                  type="button"
                  onClick={() => onBookExperience(tour.id)}
                  className="flex-1 min-h-[44px] py-2.5 rounded-lg bg-[#100E0A] hover:bg-[#8A6D2F] text-white text-center text-xs uppercase tracking-wider font-bold transition-all shadow-sm cursor-pointer"
                >
                  Book Tour
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};
