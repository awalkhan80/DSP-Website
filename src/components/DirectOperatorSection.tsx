import React from 'react';

interface DirectOperatorSectionProps {
  onOpenWhatsApp: () => void;
  cmsConfig?: {
    directPhone?: string;
    headquarters?: string;
  };
}

export const DirectOperatorSection: React.FC<DirectOperatorSectionProps> = ({
  onOpenWhatsApp,
  cmsConfig,
}) => {
  const phone = cmsConfig?.directPhone || '+971 56 150 5270';
  const cleanPhone = phone.replace(/\s+/g, '');
  const address =
    cmsConfig?.headquarters || 'DAMAC XL Tower, Business Bay, Dubai, United Arab Emirates';

  return (
    <section id="direct-advantage" className="w-full py-12 sm:py-16 bg-[#FAF6F0] scroll-mt-24">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-16">
        <div className="bg-gradient-to-br from-[#FFFDF9] via-[#FAF3EA] to-[#F5ECE1] border border-amber-200/80 rounded-2xl sm:rounded-3xl p-5 sm:p-10 shadow-[0_12px_40px_rgba(217,119,6,0.08)] relative overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-center relative z-10">
            {/* Value Proposition */}
            <div className="lg:col-span-7 space-y-4 min-w-0">
              <span className="text-[11px] uppercase tracking-widest text-[#C2410C] font-bold">
                Direct Operator Advantage
              </span>
              <h2 className="text-2xl sm:text-4xl text-stone-900 font-semibold font-serif">
                Why Book Directly With The Phoenix
              </h2>
              <p className="text-sm sm:text-base text-stone-600">
                Skip intermediary platform commissions and enjoy guaranteed best rates, flexible
                rescheduling, and direct access to your designated safari convoy marshal.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="flex items-start gap-2.5">
                  <span className="material-symbols-outlined text-[#EA580C] text-[24px]">
                    price_check
                  </span>
                  <div>
                    <h4 className="text-sm text-stone-900 font-bold">Best Rate Guarantee</h4>
                    <p className="text-xs text-stone-600 mt-0.5">
                      Direct local pricing with zero hidden convenience fees.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <span className="material-symbols-outlined text-[#059669] text-[24px]">
                    published_with_changes
                  </span>
                  <div>
                    <h4 className="text-sm text-stone-900 font-bold">Free Date Modification</h4>
                    <p className="text-xs text-stone-600 mt-0.5">
                      Easily reschedule your safari up to 12 hours prior.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <span className="material-symbols-outlined text-[#0284C7] text-[24px]">
                    headset_mic
                  </span>
                  <div>
                    <h4 className="text-sm text-stone-900 font-bold">24/7 Dedicated Concierge</h4>
                    <p className="text-xs text-stone-600 mt-0.5">
                      Immediate WhatsApp response for hotel pickup coordination.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <span className="material-symbols-outlined text-[#EA580C] text-[24px]">
                    verified
                  </span>
                  <div>
                    <h4 className="text-sm text-stone-900 font-bold">Government Approved</h4>
                    <p className="text-xs text-stone-600 mt-0.5">
                      Fully licensed by Dubai Economy and Tourism (DET).
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Direct Office Information & Quick Actions */}
            <div className="lg:col-span-5 bg-white/90 backdrop-blur-xl border border-amber-200/90 p-5 sm:p-6 rounded-2xl shadow-[0_8px_30px_rgba(0,0,0,0.06)] space-y-4 min-w-0">
              <div>
                <span className="text-[11px] uppercase tracking-wider text-[#C2410C] font-bold">
                  Headquarters &amp; Dispatch
                </span>
                <h3 className="text-xl sm:text-2xl text-stone-900 font-bold mt-1 font-serif">
                  The Phoenix Desert Safari Dubai
                </h3>
              </div>

              <div className="space-y-2.5 text-xs text-stone-700">
                <address className="not-italic flex items-start gap-2">
                  <span className="material-symbols-outlined text-[#EA580C] shrink-0 text-[20px]">
                    apartment
                  </span>
                  <div className="min-w-0 leading-snug">
                    <span>{address}</span>
                    <a
                      href="https://www.google.com/maps/search/?api=1&query=DAMAC+XL+Tower+Business+Bay+Dubai"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 ml-2 text-[#0284C7] font-bold hover:underline"
                    >
                      <span>Directions</span>
                      <span className="material-symbols-outlined text-[13px]">open_in_new</span>
                    </a>
                  </div>
                </address>
                <div className="flex items-start gap-2">
                  <span className="material-symbols-outlined text-[#EA580C] shrink-0 text-[20px]">
                    landscape
                  </span>
                  <span className="leading-snug">
                    Desert Base: <strong>Lahbab Red Dunes Camp</strong> (45 mins from Downtown Dubai)
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-emerald-600 shrink-0 text-[20px]">
                    schedule
                  </span>
                  <span className="text-stone-900 font-bold">Open 24 Hours • 7 Days a Week</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[#EA580C] shrink-0 text-[20px]">
                    call
                  </span>
                  <a
                    href={`tel:${cleanPhone}`}
                    className="text-[#EA580C] font-extrabold text-sm hover:underline"
                  >
                    Direct Line: {phone}
                  </a>
                </div>
              </div>

              <div className="pt-2 flex flex-col sm:flex-row gap-3">
                <a
                  className="flex-1 min-h-[44px] py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#EA580C] to-[#D97706] text-white text-xs uppercase tracking-wider font-bold text-center flex items-center justify-center gap-2 hover:brightness-105 shadow-md shadow-orange-500/20 transition-all"
                  href={`tel:${cleanPhone}`}
                >
                  <span className="material-symbols-outlined text-[18px]">call</span>
                  <span>Call Concierge</span>
                </a>
                <button
                  type="button"
                  onClick={onOpenWhatsApp}
                  className="flex-1 min-h-[44px] py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs uppercase tracking-wider font-bold text-center flex items-center justify-center gap-2 transition-all shadow-md shadow-emerald-600/20 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]">chat</span>
                  <span>WhatsApp Now</span>
                </button>
              </div>
            </div>
          </div>

          {/* Local SEO Service Area Coverage Strip */}
          <div className="mt-6 pt-5 border-t border-amber-200/70 flex flex-col md:flex-row md:items-center justify-between gap-3 relative z-10">
            <div className="flex items-center gap-2 shrink-0">
              <span className="material-symbols-outlined text-[#EA580C] text-[18px]">directions_car</span>
              <span className="text-xs font-bold text-stone-900 uppercase tracking-wider">
                Free 4x4 Pickup Zones in Dubai:
              </span>
            </div>
            <p className="text-xs text-stone-700 leading-relaxed">
              Downtown Dubai • Business Bay • DIFC • Dubai Marina • Palm Jumeirah • JBR • Deira • Bur Dubai • Al Barsha • Dubai Hills
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

