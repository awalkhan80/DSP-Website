import React, { useEffect, useState } from 'react';
import { Currency, Experience } from '../types';
import { CURRENCY_RATES, EXPERIENCES } from '../data/safaris';
import { MaterialIcon } from './icons/MaterialIcon';

interface ItineraryModalProps {
  experienceId: string;
  currency: Currency;
  onClose: () => void;
  onBookNow: (experienceId: string) => void;
  experiences?: Experience[];
}

export const ItineraryModal: React.FC<ItineraryModalProps> = ({
  experienceId,
  currency,
  onClose,
  onBookNow,
  experiences,
}) => {
  const allExperiences = experiences && experiences.length > 0 ? experiences : EXPERIENCES;
  const experience: Experience =
    allExperiences.find((e) => e.id === experienceId) || allExperiences[0] || EXPERIENCES[0];

  const allPhotos = [
    experience.image,
    ...(experience.galleryImages || []).filter((img) => img && img !== experience.image),
  ].filter(Boolean);

  const [activePhotoIndex, setActivePhotoIndex] = useState(0);

  useEffect(() => {
    setActivePhotoIndex(0);
  }, [experienceId]);

  const activePhotoUrl = allPhotos[activePhotoIndex] || experience.image;
  const rateInfo = CURRENCY_RATES[currency];
  const converted = Math.round(experience.priceAED * rateInfo.rate);

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-200">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="itinerary-modal-title"
        className="bg-[#FAF6F0] rounded-t-2xl sm:rounded-3xl border border-amber-200/80 shadow-2xl max-w-2xl w-full max-h-[92dvh] flex flex-col overflow-hidden text-stone-900 relative"
      >
        {/* Banner with Image */}
        <div className="relative h-48 sm:h-64 w-full overflow-hidden shrink-0">
          <img
            src={activePhotoUrl}
            alt={experience.altText}
            width={800}
            height={450}
            decoding="async"
            className="w-full h-full object-cover transition-all duration-300"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-black/20"></div>

          {/* Close button */}
          <button
            type="button"
            onClick={onClose}
            className="absolute top-3 right-3 sm:top-4 sm:right-4 w-10 h-10 rounded-full bg-black/60 hover:bg-black/80 text-white flex items-center justify-center backdrop-blur-md transition-colors cursor-pointer"
            aria-label="Close itinerary"
          >
            <MaterialIcon name="close" className="text-[20px]" />
          </button>

          {/* Title info */}
          <div className="absolute bottom-3 left-4 right-4 sm:bottom-4 sm:left-6 sm:right-6 flex items-end justify-between gap-2">
            <div className="min-w-0 flex-1">
              <span className="text-[11px] sm:text-xs uppercase tracking-wider text-amber-300 font-bold drop-shadow block truncate">
                {experience.subtitle}
              </span>
              <h2 id="itinerary-modal-title" className="text-lg sm:text-3xl font-serif font-bold text-white drop-shadow leading-tight">
                {experience.title}
              </h2>
            </div>
            <div className="text-right shrink-0">
              <span className="text-[10px] uppercase font-bold text-amber-200 block drop-shadow">
                {experience.priceUnit || 'Rate From'}
              </span>
              <span className="text-lg sm:text-2xl font-bold text-white drop-shadow">
                {currency} {converted.toLocaleString()}
              </span>
            </div>
          </div>
        </div>

        {/* Clickable Multi-Photo Thumbnail Strip (when gallery photos configured) */}
        {allPhotos.length > 1 && (
          <div className="flex items-center gap-2 px-4 sm:px-6 py-2.5 bg-white border-b border-amber-200/70 overflow-x-auto shrink-0">
            {allPhotos.map((photoUrl, idx) => (
              <button
                key={`${photoUrl}-${idx}`}
                type="button"
                onClick={() => setActivePhotoIndex(idx)}
                className={`relative w-16 h-11 rounded-lg overflow-hidden shrink-0 border-2 transition-all cursor-pointer ${
                  activePhotoIndex === idx
                    ? 'border-[#C2410C] ring-2 ring-amber-400/40 scale-105'
                    : 'border-stone-200 opacity-75 hover:opacity-100'
                }`}
                aria-label={`View photo ${idx + 1}`}
              >
                <img
                  src={photoUrl}
                  alt={`${experience.title} ${idx + 1}`}
                  width={64}
                  height={44}
                  decoding="async"
                  className="w-full h-full object-cover"
                />
              </button>
            ))}
          </div>
        )}

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5 sm:space-y-6">
          {/* Quick Specs Pill Row */}
          <div className="flex flex-wrap gap-2 text-xs">
            <span className="px-3 py-1 bg-white border border-stone-200 rounded-full font-semibold text-stone-800 flex items-center gap-1.5 shadow-2xs">
              <MaterialIcon name="schedule" className="text-[16px] text-[#C2410C]" />
              Duration: {experience.duration}
            </span>
            {experience.departureTime && (
              <span className="px-3 py-1 bg-white border border-stone-200 rounded-full font-semibold text-stone-800 flex items-center gap-1.5 shadow-2xs">
                <MaterialIcon name="departure_board" className="text-[16px] text-[#C2410C]" />
                {experience.departureTime}
                {experience.returnTime ? ` → ${experience.returnTime}` : ''}
              </span>
            )}
            {experience.vehicleType && (
              <span className="px-3 py-1 bg-white border border-stone-200 rounded-full font-semibold text-stone-800 flex items-center gap-1.5 shadow-2xs">
                <MaterialIcon name="directions_car" className="text-[16px] text-[#C2410C]" />
                Vehicle: {experience.vehicleType}
              </span>
            )}
            <span className="px-3 py-1 bg-white border border-stone-200 rounded-full font-semibold text-stone-800 flex items-center gap-1.5 shadow-2xs">
              <MaterialIcon name="done_all" className="text-[16px] text-emerald-700" />
              {experience.pickupNotes
                ? experience.pickupNotes
                : experience.hotelPickup
                ? 'Home & Hotel Pick & Drop: Included'
                : 'Direct Meeting Point (Free) • Private 4x4 Available'}
            </span>
          </div>

          {/* Description */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-stone-600 mb-1">
              Overview
            </h3>
            <p className="text-sm text-stone-700 leading-relaxed">{experience.description}</p>
          </div>

          {/* Inclusions Highlights */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-stone-600 mb-2">
              Key Inclusions
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-stone-800">
              {experience.highlights.map((h, i) => (
                <div key={i} className="flex items-center gap-2">
                  <MaterialIcon name="check_circle" className="text-[#C2410C] text-[18px]" />
                  <span>{h}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Detailed Timeline Steps */}
          {experience.itinerary && experience.itinerary.length > 0 && (
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-stone-600 mb-3">
                Expedition Itinerary Timeline
              </h3>
              <div className="space-y-4 border-l-2 border-amber-200 pl-4 ml-2">
                {experience.itinerary.map((step, idx) => (
                  <div key={idx} className="relative">
                    <div className="absolute -left-[23px] top-1 w-3 h-3 rounded-full bg-[#C2410C] border-2 border-[#FAF6F0]"></div>
                    <span className="text-[11px] font-bold text-[#C2410C] block">{step.time}</span>
                    <h4 className="text-sm font-bold text-stone-900">{step.title}</h4>
                    <p className="text-xs text-stone-600 mt-0.5">{step.description}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Important Advice */}
          <div className="bg-amber-50 p-4 rounded-xl border border-amber-200 text-xs text-stone-700 space-y-1">
            <h3 className="font-bold text-amber-950 flex items-center gap-1.5">
              <MaterialIcon name="info" className="text-[16px] text-[#C2410C]" />
              Good to Know Before You Go
            </h3>
            <p>
              • <strong>Attire:</strong> Comfortable loose casual clothes, sandals or sneakers, and
              sunglasses.
            </p>
            <p>
              • <strong>Safety:</strong> Dune bashing is not recommended for pregnant women or
              guests with severe back/neck conditions (gentle cruising available upon request).
            </p>
            <p>
              • <strong>Cancellation:</strong> 100% free cancellation or rescheduling up to 12 hours
              prior to departure.
            </p>
          </div>
        </div>

        {/* Modal Bottom CTA */}
        <div className="p-4 sm:p-6 bg-white border-t border-amber-200 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 shrink-0 pb-safe">
          <div className="flex items-center justify-between sm:block">
            <span className="text-[10px] text-stone-600 uppercase font-bold block">
              {experience.priceUnit || 'Rate'}
            </span>
            <span className="text-xl font-bold font-serif text-[#C2410C]">
              {currency} {converted.toLocaleString()}{' '}
              <span className="text-xs text-stone-600 font-sans font-normal">
                (AED {experience.priceAED})
              </span>
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 sm:flex-initial min-h-[44px] px-4 py-2.5 rounded-lg border border-stone-200 text-stone-700 hover:bg-stone-50 text-xs font-bold cursor-pointer"
            >
              Close
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onBookNow(experience.id);
              }}
              className="flex-2 sm:flex-initial min-h-[44px] px-5 py-2.5 rounded-lg bg-gradient-to-r from-[#C2410C] to-[#B45309] hover:from-[#9A3412] hover:to-[#C2410C] text-white text-xs uppercase tracking-wider font-bold shadow-md shadow-orange-500/20 cursor-pointer"
            >
              Book This Tour Now
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
