import React from 'react';
import { Currency, DestinationPhotoItem, Experience } from '../types';
import { CURRENCY_RATES } from '../data/safaris';
import { DEFAULT_PAGE_MEDIA } from '../data/pageMediaDefaults';
import { MaterialIcon } from './icons/MaterialIcon';

interface TopDestinationsSectionProps {
  currency: Currency;
  onBookExperience: (id: string) => void;
  onViewItinerary?: (id: string) => void;
  experiences?: Experience[];
  destinationsConfig?: DestinationPhotoItem[];
}

export const TopDestinationsSection: React.FC<TopDestinationsSectionProps> = ({
  currency,
  onBookExperience,
  destinationsConfig,
}) => {
  const destinations =
    destinationsConfig && destinationsConfig.length > 0
      ? destinationsConfig
      : DEFAULT_PAGE_MEDIA.destinations;

  return (
    <section id="destinations" className="w-full py-12 sm:py-16 bg-[#F8FAFC] border-b border-[#2E2820]/60 scroll-mt-20">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-16">
        {/* Section Header Row */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 sm:mb-10 gap-4">
          <div className="min-w-0">
            <span className="text-xs font-bold text-[#C9A24B] uppercase tracking-widest block mb-1">
              — POPULAR DESTINATIONS
            </span>
            <h2 className="text-2xl sm:text-4xl font-serif font-bold text-[#EDE6DA] tracking-tight">
              Top Destinations &amp; Experiences
            </h2>
            <p className="text-sm text-[#B8AB98] mt-1 max-w-xl">
              From bustling city sights to natural desert wonders, explore our most loved destinations.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onBookExperience('evening-desert-safari')}
            className="inline-flex items-center gap-1.5 min-h-[44px] text-xs sm:text-sm font-bold text-[#C9A24B] hover:text-[#C9A24B] transition-colors self-start md:self-auto cursor-pointer group"
          >
            <span>View All Destinations</span>
            <MaterialIcon name="arrow_forward" className="text-[18px] group-hover:translate-x-1 transition-transform" />
          </button>
        </div>

        {/* 5-Card Destination Grid (Matches uploaded design) */}
        <div className="grid grid-cols-1 min-[480px]:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-5">
          {destinations.map((item) => {
            const rateInfo = CURRENCY_RATES[currency] || { rate: 1, symbol: 'AED' };
            const formattedPrice = `${rateInfo.symbol} ${Math.round(item.priceAED * rateInfo.rate)}`;
            return (
              <article
                key={item.id}
                className="relative group bg-[#1B1712] rounded-2xl overflow-hidden border border-[#2E2820]/80 shadow-xs hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 flex flex-col"
              >
                <button
                  type="button"
                  onClick={() => onBookExperience(item.id)}
                  aria-label={`Book ${item.title} (${formattedPrice})`}
                  className="absolute inset-0 z-10 cursor-pointer rounded-2xl focus:outline-none focus:ring-2 focus:ring-[#C9A24B]"
                />
                {/* Photo Thumbnail */}
                <div className="relative h-44 w-full overflow-hidden bg-[#211B14] pointer-events-none">
                  <img
                    src={item.image}
                    alt={item.altText || item.title}
                    width={400}
                    height={300}
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      if (item.fallbackImage) {
                        (e.target as HTMLImageElement).src = item.fallbackImage;
                      }
                    }}
                    className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-500"
                    loading="lazy"
                    decoding="async"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent"></div>
                  {/* Floating Price Pill */}
                  <span className="absolute top-2.5 right-2.5 bg-[#171410]/95 backdrop-blur-md px-2.5 py-1 rounded-full text-[11px] font-bold text-[#EDE6DA] shadow-sm">
                    {formattedPrice}
                  </span>
                </div>

                {/* Card Info Content */}
                <div className="p-4 flex flex-col justify-between flex-1 min-w-0 pointer-events-none">
                  <div>
                    {/* Location Pin */}
                    <div className="flex items-center gap-1 text-[11px] font-bold text-[#C9A24B] mb-1">
                      <MaterialIcon name="location_on" className="text-[14px]" />
                      <span>{item.location}</span>
                    </div>

                    {/* Title */}
                    <h3 className="text-base font-serif font-bold text-[#EDE6DA] leading-snug group-hover:text-[#C9A24B] transition-colors">
                      {item.title}
                    </h3>

                    {/* Subtitle / Tagline */}
                    <p className="text-xs text-[#B8AB98] mt-1 leading-relaxed">
                      {item.tagline}
                    </p>
                  </div>

                  {/* Bottom Action Row with Circular Arrow Button */}
                  <div className="mt-4 pt-3 border-t border-[#2E2820] flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-[#B8AB98]">100% Pay on Arrival</span>
                    <div className="w-8 h-8 rounded-full bg-[#14110C] group-hover:bg-[#6E5626] text-white flex items-center justify-center shadow-xs transition-colors">
                      <MaterialIcon name="arrow_forward" className="text-[16px] group-hover:translate-x-0.5 transition-transform" />
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
