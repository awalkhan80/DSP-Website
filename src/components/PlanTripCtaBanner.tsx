import React from 'react';
import { MaterialIcon } from './icons/MaterialIcon';

interface PlanTripCtaBannerProps {
  onPlanTrip: () => void;
  onOpenWhatsApp?: () => void;
  ctaBannerImage?: string;
}

export const PlanTripCtaBanner: React.FC<PlanTripCtaBannerProps> = ({
  onPlanTrip,
  onOpenWhatsApp,
  ctaBannerImage,
}) => {
  const bannerBg =
    ctaBannerImage ||
    'https://images.unsplash.com/photo-1518684079-3c830dcef090?w=1400&auto=format&fit=crop&q=80';

  return (
    <section className="w-full py-10 sm:py-12 bg-white">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-16">
        <div className="relative rounded-2xl sm:rounded-3xl overflow-hidden bg-gradient-to-r from-[#0C325B] via-[#082342] to-[#041427] text-white p-6 sm:p-12 lg:p-16 shadow-2xl flex flex-col md:flex-row items-center justify-between gap-6 sm:gap-8">
          {/* Background Scenic Overlay */}
          <div
            className="absolute inset-0 bg-cover bg-center opacity-30 mix-blend-overlay pointer-events-none"
            style={{
              backgroundImage: `url('${bannerBg}')`,
            }}
          ></div>
          <div className="absolute -right-20 -bottom-20 w-80 h-80 bg-[#0284C7]/30 rounded-full blur-3xl pointer-events-none"></div>

          {/* Text Content */}
          <div className="relative z-10 max-w-2xl space-y-2 text-center md:text-left min-w-0">
            <span className="text-xs font-bold text-[#38BDF8] uppercase tracking-widest block">
              READY FOR YOUR NEXT ADVENTURE?
            </span>
            <h2 className="text-2xl sm:text-4xl lg:text-5xl font-serif font-bold text-white tracking-tight leading-tight">
              Let&apos;s Plan Your Dream Trip Today!
            </h2>
            <p className="text-sm sm:text-base text-stone-200 pt-1 leading-relaxed">
              Get in touch with our travel experts and start exploring the untamed golden dunes and sights of Dubai.
            </p>
          </div>

          {/* Action Buttons */}
          <div className="relative z-10 w-full md:w-auto flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onPlanTrip}
              className="w-full sm:w-auto min-h-[48px] px-7 py-3.5 rounded-full bg-[#0066CC] hover:bg-[#0052A3] text-white text-sm font-bold shadow-lg shadow-sky-500/30 hover:shadow-sky-500/50 hover:scale-102 active:scale-98 transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              <span>Plan Your Trip</span>
              <MaterialIcon name="arrow_forward" className="text-[18px]" />
            </button>
            {onOpenWhatsApp && (
              <button
                type="button"
                onClick={onOpenWhatsApp}
                className="w-full sm:w-auto min-h-[48px] px-6 py-3.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-white text-sm font-bold backdrop-blur-md transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                <span>WhatsApp VIP</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
