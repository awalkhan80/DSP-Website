import React from 'react';
import { Currency } from '../types';
import { CURRENCY_RATES } from '../data/safaris';
import { MaterialIcon } from './icons/MaterialIcon';

interface PriceMatchComparisonSectionProps {
  currency: Currency;
  onBookExperience: (experienceId?: string) => void;
  onOpenWhatsApp: () => void;
}

export const PriceMatchComparisonSection: React.FC<PriceMatchComparisonSectionProps> = ({
  currency,
  onBookExperience,
  onOpenWhatsApp,
}) => {
  const rateInfo = CURRENCY_RATES[currency];
  const formatPrice = (aed: number) => `${currency} ${Math.round(aed * rateInfo.rate)}`;

  const comparisonRows = [
    {
      experienceId: 'evening-desert-safari',
      tour: 'Evening Desert Safari (Lahbab Red Dunes & BBQ)',
      directAED: 120,
      otaAED: 210,
      benefit: 'Free 4x4 doorstep pickup & live BBQ buffet included',
    },
    {
      experienceId: 'private-vip-safari',
      tour: 'Private VIP Land Cruiser (Up to 6 Guests)',
      directAED: 850,
      otaAED: 1350,
      benefit: 'Dedicated 4x4 vehicle & VIP Majlis table service',
    },
    {
      experienceId: 'can-am-buggy-safari',
      tour: 'Can-Am Maverick X3 2-Seater (30 Mins)',
      directAED: 700,
      otaAED: 1100,
      benefit: 'Direct fleet base rate with safety gear & marshal escort',
    },
    {
      experienceId: 'quad-bike-atv-rental',
      tour: 'Yamaha Raptor Quad Bike (Open Dunes)',
      directAED: 150,
      otaAED: 260,
      benefit: 'Zero reseller commission & pay on arrival flexibility',
    },
  ];

  return (
    <section
      id="price-match"
      className="w-full py-12 sm:py-20 bg-[#FAF6F0] border-b border-amber-200/60 scroll-mt-20"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-16">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8 sm:mb-10">
          <div className="max-w-2xl space-y-3 min-w-0">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 text-[#8D4B00] text-[11px] font-bold uppercase tracking-widest border border-amber-200">
<MaterialIcon name="verified" className="text-[15px]" />
              Direct Fleet Rate Guarantee
            </span>
            <h2 className="text-2xl sm:text-4xl font-serif font-bold text-[#1C1917] tracking-tight leading-tight">
              Direct Operator Rates vs. Third-Party Portals
            </h2>
            <p className="text-sm sm:text-base text-stone-600 leading-relaxed">
              Booking directly with The Phoenix eliminates third-party broker markups, unlocks priority
              Lahbab camp seating, and guarantees 100% Pay on Arrival with zero upfront deposit.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3">
            <button
              type="button"
              onClick={() => onBookExperience('evening-desert-safari')}
              className="w-full sm:w-auto min-h-[44px] px-6 py-3 rounded-xl bg-gradient-to-r from-[#C2410C] to-[#B45309] hover:from-[#9A3412] hover:to-[#C2410C] text-white text-xs sm:text-sm font-bold uppercase tracking-wider shadow-lg shadow-orange-500/20 transition-all cursor-pointer text-center"
            >
              Lock Direct Rate
            </button>
            <button
              type="button"
              onClick={onOpenWhatsApp}
              className="w-full sm:w-auto min-h-[44px] px-5 py-3 rounded-xl bg-white hover:bg-stone-50 text-stone-800 border border-stone-200 text-xs sm:text-sm font-bold transition-colors cursor-pointer flex items-center justify-center gap-2"
            >
              <MaterialIcon name="chat" className="text-[18px] text-emerald-700" />
              <span>Request Group Quote</span>
            </button>
          </div>
        </div>

        <div className="bg-white rounded-2xl sm:rounded-3xl border border-amber-200/80 shadow-xl shadow-amber-900/5 overflow-hidden">
          <div className="grid grid-cols-12 bg-[#1C1917] text-white px-4 sm:px-6 py-3.5 sm:py-4 text-[11px] font-bold uppercase tracking-wider">
            <div className="col-span-12 md:col-span-5">Expedition Package</div>
            <div className="hidden md:block md:col-span-2 text-center text-amber-300">Phoenix Direct</div>
            <div className="hidden md:block md:col-span-2 text-center text-stone-300">Reseller Portals</div>
            <div className="hidden md:block md:col-span-3 text-right">Instant Action</div>
          </div>

          <div className="divide-y divide-stone-100">
            {comparisonRows.map((row) => {
              const savings = Math.round(((row.otaAED - row.directAED) / row.otaAED) * 100);
              return (
                <div
                  key={row.experienceId}
                  className="grid grid-cols-12 items-center gap-3 sm:gap-4 px-4 sm:px-6 py-4 sm:py-5 hover:bg-amber-50/30 transition-colors"
                >
                  <div className="col-span-12 md:col-span-5 min-w-0">
                    <h3 className="text-sm sm:text-base font-bold text-stone-900">{row.tour}</h3>
                    <p className="text-xs text-stone-600 mt-0.5">{row.benefit}</p>
                  </div>

                  <div className="col-span-6 md:col-span-2 md:text-center">
                    <span className="text-[10px] uppercase font-bold text-stone-600 block md:hidden">
                      Phoenix Direct
                    </span>
                    <div className="inline-flex flex-col items-start md:items-center">
                      <span className="text-lg font-extrabold text-[#C2410C]">
                        {formatPrice(row.directAED)}
                      </span>
                      <span className="text-[10px] font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                        Save {savings}%
                      </span>
                    </div>
                  </div>

                  <div className="col-span-6 md:col-span-2 md:text-center">
                    <span className="text-[10px] uppercase font-bold text-stone-600 block md:hidden">
                      Reseller Portals
                    </span>
                    <span className="text-sm font-semibold text-stone-600 line-through">
                      {formatPrice(row.otaAED)}
                    </span>
                  </div>

                  <div className="col-span-12 md:col-span-3 flex md:justify-end">
                    <button
                      type="button"
                      onClick={() => onBookExperience(row.experienceId)}
                      className="w-full md:w-auto min-h-[44px] px-4 py-2.5 rounded-xl bg-amber-50 hover:bg-[#C2410C] text-[#8D4B00] hover:text-white border border-amber-200 hover:border-[#C2410C] text-xs font-bold transition-all cursor-pointer"
                    >
                      Book Direct • Pay on Arrival
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
