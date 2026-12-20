import React from 'react';
import { Currency, Experience } from '../types';
import { CURRENCY_RATES, EXPERIENCES } from '../data/safaris';
import { MaterialIcon } from './icons/MaterialIcon';

interface SignatureExpeditionsProps {
  currency: Currency;
  onBookExperience: (experienceId: string) => void;
  onViewItinerary: (experienceId: string) => void;
  experiences?: Experience[];
}

export const SignatureExpeditions: React.FC<SignatureExpeditionsProps> = ({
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
  const safariList = allExperiences.filter(
    (exp) => exp.category === 'desert-safaris' || exp.category === 'private-convoys'
  );

  return (
    <section id="desert-safaris" className="w-full py-12 sm:py-16 bg-[#14110C] scroll-mt-24">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-16">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 sm:mb-10 gap-4">
          <div className="space-y-1 max-w-2xl min-w-0">
            <span className="text-[11px] uppercase tracking-widest text-[#C9A24B] font-bold block">
              Signature Red Dune Expeditions • Direct Tour Operator
            </span>
            <h2 className="text-2xl sm:text-4xl text-[#EDE6DA] font-semibold font-serif">
              Dubai Desert Safari Tours &amp; VIP Expeditions
            </h2>
            <p className="text-sm sm:text-base text-[#B8AB98]">
              Red Lahbab dunes, licensed English-speaking
              safari captains, 45-minute 4x4 dune bashing, and 5-star desert camp hospitality.
            </p>
          </div>
          <div className="flex items-center gap-2 bg-[#241E16] border border-[#3A3122] px-3.5 py-2 rounded-full self-start md:self-auto shrink-0 max-w-full">
            <span className="text-[11px] text-[#D9BC72] uppercase tracking-wider font-bold">
              Complimentary Home &amp; Hotel Pickup &amp; Drop Included
            </span>
            <div className="w-2.5 h-2.5 rounded-full bg-[#8A6D2F] animate-pulse shrink-0"></div>
          </div>
        </div>

        {/* Packages Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {safariList.map((tour) => {
            const isBestSeller = tour.badge === 'Best Seller' || tour.id === 'evening-desert-safari';
            const isMorning = tour.id.includes('morning');

            return (
              <article
                key={tour.id}
                className="group flex flex-col bg-[#1B1712] rounded-2xl overflow-hidden border border-[#3A3122] shadow-[0_6px_24px_rgba(217,119,6,0.08)] transition-all duration-300 hover:shadow-[0_12px_36px_rgba(217,119,6,0.16)] hover:-translate-y-1"
              >
                {/* Image Container */}
                <div className="relative h-64 w-full overflow-hidden">
                  <button
                    type="button"
                    onClick={() => onViewItinerary(tour.id)}
                    aria-label={`View itinerary for ${tour.title}`}
                    className="absolute inset-0 z-10 cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#C9A24B]"
                  />
                  <img
                    src={tour.image}
                    alt={tour.altText || tour.title}
                    width={600}
                    height={400}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105 pointer-events-none"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-black/30 pointer-events-none"></div>
                  <div className="absolute top-4 left-4 flex gap-2 pointer-events-none">
                    {tour.badge && (
                      <span
                        className={`px-3 py-1 rounded-full text-white text-[11px] uppercase tracking-wider font-extrabold shadow-sm ${
                          isBestSeller
                            ? 'bg-gradient-to-r from-[#8A6D2F] to-[#8A6D2F]'
                            : isMorning
                            ? 'bg-gradient-to-r from-[#6E5626] to-[#6E5626]'
                            : 'bg-gradient-to-r from-[#6E5626] to-[#8A6D2F]'
                        }`}
                      >
                        {tour.badge}
                      </span>
                    )}
                    <span className="px-3 py-1 rounded-full bg-[#171410]/95 backdrop-blur-md text-[#EDE6DA] text-[11px] font-semibold">
                      {tour.duration || '7 Hours'}
                    </span>
                  </div>
                  <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-2 pointer-events-none">
                    <div className="min-w-0 flex-1">
                      <span className="text-[11px] uppercase tracking-wider text-amber-300 font-bold drop-shadow block truncate">
                        {tour.subtitle || 'Full Experience'}
                      </span>
                      <h3 className="text-lg sm:text-2xl text-white drop-shadow font-serif font-semibold leading-tight">
                        {tour.title}
                      </h3>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="text-[11px] text-amber-200 block uppercase font-bold drop-shadow">
                        From
                      </span>
                      <span className="text-xl sm:text-3xl text-white font-bold leading-none drop-shadow">
                        {formatPrice(tour.priceAED)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Package Details */}
                <div className="p-4 sm:p-6 flex-1 flex flex-col justify-between space-y-4 min-w-0">
                  <div className="space-y-3">
                    <p className="text-sm text-[#B8AB98] leading-relaxed">
                      {tour.description}
                    </p>
                    {/* Inclusions Chips */}
                    <div className="grid grid-cols-1 min-[380px]:grid-cols-2 gap-y-2 gap-x-3 pt-1 text-xs text-[#E3DACB]">
                      {tour.highlights && tour.highlights.length > 0 ? (
                        tour.highlights.slice(0, 6).map((h, i) => (
                          <span key={i} className="flex items-center gap-1.5 font-medium truncate" title={h}>
                            <MaterialIcon name="check_circle" className="text-[#C9A24B] text-[18px] shrink-0" />
                            <span className="truncate">{h}</span>
                          </span>
                        ))
                      ) : (
                        <>
                          <span className="flex items-center gap-1.5 font-medium">
                            <MaterialIcon name="check_circle" className="text-[#C9A24B] text-[18px]" />
                            45-min Dune Bashing
                          </span>
                          <span className="flex items-center gap-1.5 font-medium">
<MaterialIcon name="check_circle" className="text-[#C9A24B] text-[18px]" />
                            Sunset Photo Stop
                          </span>
                          <span className="flex items-center gap-1.5 font-medium">
<MaterialIcon name="check_circle" className="text-[#C9A24B] text-[18px]" />
                            Camel Trek
                          </span>
                          <span className="flex items-center gap-1.5 font-medium">
<MaterialIcon name="check_circle" className="text-[#C9A24B] text-[18px]" />
                            Sandboarding
                          </span>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Booking Action */}
                  <div className="pt-4 border-t border-[#2E2820] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex flex-col text-left min-w-0">
                      <div className="flex items-center gap-1.5 text-[#B8AB98] text-xs font-medium">
                        <MaterialIcon name="done_all" className="text-emerald-400 text-[18px] shrink-0" />
                        <span>Doorstep 4x4 Transfer Included</span>
                      </div>
                      <span className="text-[10px] font-bold text-emerald-300 bg-[#16211A] px-2 py-0.5 rounded border border-[#2A3A2E] w-fit mt-1">
                        100% Pay on Arrival (Cash/Card)
                      </span>
                    </div>
                    <div className="flex items-center gap-2 w-full sm:w-auto">
                      <button
                        type="button"
                        onClick={() => onViewItinerary(tour.id)}
                        className="flex-1 sm:flex-initial min-h-[44px] px-3 py-2 rounded-lg bg-[#211B14] sm:bg-transparent text-xs font-semibold text-[#CFC4B2] hover:text-[#C9A24B] transition-colors cursor-pointer"
                      >
                        Itinerary
                      </button>
                      <button
                        type="button"
                        onClick={() => onBookExperience(tour.id)}
                        className="flex-1 sm:flex-initial min-h-[44px] px-4 py-2.5 rounded-lg bg-[#100E0A] hover:bg-[#8A6D2F] text-white text-xs uppercase tracking-wider font-bold transition-all shadow-sm cursor-pointer"
                      >
                        Book Online
                      </button>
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
