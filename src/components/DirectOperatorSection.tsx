import React from 'react';
import { MaterialIcon } from './icons/MaterialIcon';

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
    <section id="direct-advantage" className="w-full py-12 sm:py-16 bg-[#14110C] scroll-mt-24">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-16">
        <div className="bg-gradient-to-br from-[#FFFDF9] via-[#FAF3EA] to-[#1B1712] border border-[#3A3122]/80 rounded-2xl sm:rounded-3xl p-5 sm:p-10 shadow-[0_12px_40px_rgba(217,119,6,0.08)] relative overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-center relative z-10">
            {/* Value Proposition */}
            <div className="lg:col-span-7 space-y-4 min-w-0">
              <span className="text-[11px] uppercase tracking-widest text-[#C9A24B] font-bold">
                Direct Operator Advantage
              </span>
              <h2 className="text-2xl sm:text-4xl text-[#EDE6DA] font-semibold font-serif">
                Why Book Directly With The Phoenix
              </h2>
              <p className="text-sm sm:text-base text-[#B8AB98]">
                Skip intermediary platform commissions — book direct for published rates, flexible
                rescheduling, and direct access to your designated safari convoy marshal.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="flex items-start gap-2.5">
                  <MaterialIcon name="price_check" className="text-[#C9A24B] text-[24px]" />
                  <div>
                    <h3 className="text-sm text-[#EDE6DA] font-bold">Published direct rates</h3>
                    <p className="text-xs text-[#B8AB98] mt-0.5">
                      Direct local pricing with zero hidden convenience fees.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <MaterialIcon name="published_with_changes" className="text-[#047857] text-[24px]" />
                  <div>
                    <h3 className="text-sm text-[#EDE6DA] font-bold">Free Date Modification</h3>
                    <p className="text-xs text-[#B8AB98] mt-0.5">
                      Easily reschedule your safari up to 12 hours prior.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <MaterialIcon name="headset_mic" className="text-[#C9A24B] text-[24px]" />
                  <div>
                    <h3 className="text-sm text-[#EDE6DA] font-bold">24/7 Dedicated Concierge</h3>
                    <p className="text-xs text-[#B8AB98] mt-0.5">
                      Immediate WhatsApp response for hotel pickup coordination.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <MaterialIcon name="verified" className="text-[#C9A24B] text-[24px]" />
                  <div>
                    <h3 className="text-sm text-[#EDE6DA] font-bold">Government Approved</h3>
                    <p className="text-xs text-[#B8AB98] mt-0.5">
                      Fully licensed by Dubai Economy and Tourism (DET).
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Direct Office Information & Quick Actions */}
            <div className="lg:col-span-5 bg-[#171410]/90 backdrop-blur-xl border border-[#3A3122]/90 p-5 sm:p-6 rounded-2xl shadow-[0_8px_30px_rgba(0,0,0,0.06)] space-y-4 min-w-0">
              <div>
                <span className="text-[11px] uppercase tracking-wider text-[#C9A24B] font-bold">
                  Headquarters &amp; Dispatch
                </span>
                <h3 className="text-xl sm:text-2xl text-[#EDE6DA] font-bold mt-1 font-serif">
                  The Phoenix Desert Safari Dubai
                </h3>
              </div>

              <div className="space-y-2.5 text-xs text-[#CFC4B2]">
                <address className="not-italic flex items-start gap-2">
                  <MaterialIcon name="apartment" className="text-[#C9A24B] shrink-0 text-[20px]" />
                  <div className="min-w-0 leading-snug">
                    <span>{address}</span>
                    <a
                      href="https://www.google.com/maps/search/?api=1&query=DAMAC+XL+Tower+Business+Bay+Dubai"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 ml-2 text-[#C9A24B] font-bold hover:underline"
                    >
                      <span>Directions</span>
                      <MaterialIcon name="open_in_new" className="text-[13px]" />
                    </a>
                  </div>
                </address>
                <div className="flex items-start gap-2">
                  <MaterialIcon name="landscape" className="text-[#C9A24B] shrink-0 text-[20px]" />
                  <span className="leading-snug">
                    Desert Base: <strong>Lahbab Red Dunes Camp</strong> (45 mins from Downtown Dubai)
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <MaterialIcon name="schedule" className="text-emerald-400 shrink-0 text-[20px]" />
                  <span className="text-[#EDE6DA] font-bold">Open 24 Hours • 7 Days a Week</span>
                </div>
                <div className="flex items-center gap-2">
                  <MaterialIcon name="call" className="text-[#C9A24B] shrink-0 text-[20px]" />
                  <a
                    href={`tel:${cleanPhone}`}
                    className="text-[#C9A24B] font-extrabold text-sm hover:underline"
                  >
                    Direct Line: {phone}
                  </a>
                </div>
              </div>

              <div className="pt-2 flex flex-col sm:flex-row gap-3">
                <a
                  className="flex-1 min-h-[44px] py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#8A6D2F] to-[#8A6D2F] hover:from-[#6E5626] hover:to-[#8A6D2F] text-white text-xs uppercase tracking-wider font-bold text-center flex items-center justify-center gap-2 shadow-md shadow-black/20 transition-all"
                  href={`tel:${cleanPhone}`}
                >
                  <MaterialIcon name="call" className="text-[18px]" />
                  <span>Call Concierge</span>
                </a>
                <button
                  type="button"
                  onClick={onOpenWhatsApp}
                  className="flex-1 min-h-[44px] py-2.5 px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs uppercase tracking-wider font-bold text-center flex items-center justify-center gap-2 transition-all shadow-md shadow-emerald-600/20 cursor-pointer"
                >
                  <MaterialIcon name="chat" className="text-[18px]" />
                  <span>WhatsApp Now</span>
                </button>
              </div>
            </div>
          </div>

          {/* Local SEO Service Area Coverage Strip */}
          <div className="mt-6 pt-5 border-t border-[#3A3122]/70 flex flex-col md:flex-row md:items-center justify-between gap-3 relative z-10">
            <div className="flex items-center gap-2 shrink-0">
              <MaterialIcon name="directions_car" className="text-[#C9A24B] text-[18px]" />
              <span className="text-xs font-bold text-[#EDE6DA] uppercase tracking-wider">
                Free 4x4 Pickup Zones in Dubai:
              </span>
            </div>
            <p className="text-xs text-[#CFC4B2] leading-relaxed">
              Downtown Dubai • Business Bay • DIFC • Dubai Marina • Palm Jumeirah • JBR • Deira • Bur Dubai • Al Barsha • Dubai Hills
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

