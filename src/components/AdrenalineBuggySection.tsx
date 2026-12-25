import React, { useState } from 'react';
import { Currency, Experience, OffRoadPricingConfig } from '../types';
import { CURRENCY_RATES, DEFAULT_OFF_ROAD_PRICING, EXPERIENCES, getBuggyPrice, getQuadBikePrice } from '../data/safaris';
import { MaterialIcon } from './icons/MaterialIcon';

interface AdrenalineBuggySectionProps {
  currency: Currency;
  onBookExperience: (
    experienceId: string,
    params?: {
      duration?: '30m' | '60m';
      machine?: string;
      timeSlot?: string;
      quadRider?: 'single' | 'double';
      quadTerrain?: 'inside_circle' | 'open_desert';
      quadEngine?: '250cc' | '350cc';
      buggyModel?: 'polaris' | 'canam';
      buggySeater?: '2-seater' | '4-seater';
    }
  ) => void;
  onViewItinerary: (experienceId: string) => void;
  experiences?: Experience[];
  offRoadPricing?: OffRoadPricingConfig;
}

export const AdrenalineBuggySection: React.FC<AdrenalineBuggySectionProps> = ({
  currency,
  onBookExperience,
  onViewItinerary,
  experiences,
  offRoadPricing = DEFAULT_OFF_ROAD_PRICING,
}) => {
  // Quad Bike State
  const [selectedAtvDuration, setSelectedAtvDuration] = useState<'30m' | '60m'>('30m');
  const [selectedAtvCc, setSelectedAtvCc] = useState<'250cc' | '350cc'>('250cc');
  const [selectedAtvRider, setSelectedAtvRider] = useState<'single' | 'double'>('single');
  const [selectedAtvTerrain, setSelectedAtvTerrain] = useState<'inside_circle' | 'open_desert'>('open_desert');
  const [selectedAtvSlot, setSelectedAtvSlot] = useState<string>('04:30 PM (Sunset Slot)');

  // Dune Buggy State (Polaris vs Can-Am)
  const [selectedBuggyModel, setSelectedBuggyModel] = useState<'polaris' | 'canam'>('canam');
  const [selectedBuggyDuration, setSelectedBuggyDuration] = useState<'30m' | '60m'>('60m');
  const [selectedBuggySeater, setSelectedBuggySeater] = useState<'2-seater' | '4-seater'>('2-seater');
  const [selectedBuggySlot, setSelectedBuggySlot] = useState<string>('05:00 PM (Golden Hour)');

  const allExperiences = experiences && experiences.length > 0 ? experiences : EXPERIENCES;
  const atvTour =
    allExperiences.find((e) => e.id === 'quad-bike-atv' || e.id === 'quad-bike-atv-rental') ||
    EXPERIENCES.find((e) => e.id === 'quad-bike-atv');
  const buggyTour =
    allExperiences.find((e) => e.id === 'can-am-buggy-safari' || e.id === 'can-am-dune-buggy') ||
    EXPERIENCES.find((e) => e.id === 'can-am-buggy-safari');

  const formatPrice = (aedAmount: number) => {
    const rateInfo = CURRENCY_RATES[currency];
    const converted = Math.round(aedAmount * rateInfo.rate);
    return `${currency} ${converted.toLocaleString()}`;
  };

  const atvPrice = getQuadBikePrice(
    offRoadPricing,
    selectedAtvCc,
    selectedAtvRider,
    selectedAtvTerrain,
    selectedAtvDuration
  );

  const buggyPrice = getBuggyPrice(
    offRoadPricing,
    selectedBuggyModel,
    selectedBuggySeater,
    selectedBuggyDuration
  );

  return (
    <section
      id="quad-and-buggy-rentals"
      className="w-full py-12 sm:py-16 bg-gradient-to-b from-[#14110C] via-[#F4ECE1] to-[#14110C] scroll-mt-24"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-16">
        {/* Headline & Subtitle */}
        <div className="max-w-3xl space-y-1.5 mb-8 sm:mb-10">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] uppercase tracking-widest text-[#C9A24B] font-bold">
              Adrenaline &amp; High-Horsepower • Self-Drive Red Dune Expeditions
            </span>
            <span className="px-2 py-0.5 rounded-full bg-[#2A2118] text-[#D9BC72] border border-[#3A3122] text-[10px] font-bold">
              Direct Meeting Point (Free) • Private 4x4 Available
            </span>
          </div>
          <h2 className="text-2xl sm:text-4xl text-[#EDE6DA] font-semibold font-serif">
            Dubai Dune Buggy &amp; Quad Bike ATV Rentals
          </h2>
          <p className="text-sm sm:text-base text-[#B8AB98]">
            Self-drive high-performance Can-Am Maverick X3 Turbo, Polaris RZR Buggies, and Quad Bikes across soaring Lahbab dunes. Pricing is for the whole vehicle. Direct arrival to desert base camp with free parking or optional private 4x4 chauffeur transfer.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8 items-stretch">
          {/* ===================== QUAD BIKE HIGHLIGHT CARD ===================== */}
          <div className="bg-[#1B1712] rounded-2xl p-4 sm:p-8 flex flex-col justify-between border border-[#3A3122] shadow-[0_8px_30px_rgba(217,119,6,0.08)] relative overflow-hidden min-w-0">
            <div className="space-y-4 z-10">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="px-3 py-1 rounded-full bg-[#2A2118] text-[#D9BC72] text-[11px] font-bold uppercase border border-[#3A3122]">
                  Rate per Quad Bike Vehicle
                </span>
                <div className="text-right">
                  <span className="text-2xl text-[#C9A24B] font-bold font-serif">
                    {formatPrice(atvPrice)}
                  </span>
                  <span className="text-xs text-[#B8AB98] font-normal font-sans ml-1">
                    / {selectedAtvDuration === '30m' ? '30 Mins' : '1 Hour'} ({selectedAtvRider === 'single' ? 'Single' : 'Double'})
                  </span>
                </div>
              </div>

              <div>
                <h3 className="text-2xl text-[#EDE6DA] font-semibold font-serif">
                  {atvTour?.title || 'Quad Bike ATV Rental'}
                </h3>
                <p className="text-sm text-[#B8AB98] leading-relaxed mt-1">
                  Ride a 250cc Single or 350cc Double Quad Bike. Choose between designated circle tracks or deep open red dune trails with marshals. Helmet, goggles, and fuel included.
                </p>
              </div>

              {/* 1. DURATION TOGGLE (30 MINS vs 1 HOUR) */}
              <div className="p-3 bg-[#14110C] rounded-xl border border-[#3A3122]/80 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-[#CFC4B2] font-bold flex items-center gap-1">
                    <MaterialIcon name="timer" className="text-[16px] text-[#C9A24B]" />
                    Select Duration:
                  </span>
                  <span className="text-[11px] text-[#C9A24B] font-semibold">
                    {selectedAtvDuration === '30m' ? 'Standard 30 Minutes' : 'Full 1 Hour (60 Mins)'}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedAtvDuration('30m')}
                    className={`min-h-[44px] py-2 px-3 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                      selectedAtvDuration === '30m'
                        ? 'bg-[#8A6D2F] text-white shadow-sm'
                        : 'bg-[#1B1712] text-[#CFC4B2] border border-[#2E2820] hover:bg-[#1B1712]'
                    }`}
                  >
                    <MaterialIcon name="schedule" className="text-[15px]" />
                    <span>30 Minutes</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedAtvDuration('60m')}
                    className={`min-h-[44px] py-2 px-3 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                      selectedAtvDuration === '60m'
                        ? 'bg-[#8A6D2F] text-white shadow-sm'
                        : 'bg-[#1B1712] text-[#CFC4B2] border border-[#2E2820] hover:bg-[#1B1712]'
                    }`}
                  >
                    <MaterialIcon name="schedule" className="text-[15px]" />
                    <span>1 Hour (60 Mins)</span>
                  </button>
                </div>
              </div>

              {/* 2. RIDER TYPE: SINGLE vs DOUBLE */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 pt-1">
                <span className="text-xs text-[#B8AB98] font-bold flex items-center gap-1">
<MaterialIcon name="person" className="text-[15px] text-[#C9A24B]" />
                  Riders on Bike:
                </span>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => { setSelectedAtvRider('single'); setSelectedAtvCc('250cc'); }}
                    className={`min-h-[40px] px-2.5 sm:px-3 py-1.5 text-xs rounded-lg font-bold transition-all cursor-pointer flex items-center justify-center gap-1 text-center ${
                      selectedAtvRider === 'single'
                        ? 'bg-[#8A6D2F] text-white shadow-xs'
                        : 'bg-[#211B14] text-[#CFC4B2] hover:bg-[#2A231A]'
                    }`}
                  >
                    <span>Single 250cc (1 Person)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => { setSelectedAtvRider('double'); setSelectedAtvCc('350cc'); }}
                    className={`min-h-[40px] px-2.5 sm:px-3 py-1.5 text-xs rounded-lg font-bold transition-all cursor-pointer flex items-center justify-center gap-1 text-center ${
                      selectedAtvRider === 'double'
                        ? 'bg-[#8A6D2F] text-white shadow-xs'
                        : 'bg-[#211B14] text-[#CFC4B2] hover:bg-[#2A231A]'
                    }`}
                  >
                    <span>Double 350cc (2 Persons)</span>
                  </button>
                </div>
              </div>

              {/* 3. TERRAIN: INSIDE CIRCLE vs OPEN DESERT */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 pt-1">
                <span className="text-xs text-[#B8AB98] font-bold flex items-center gap-1">
<MaterialIcon name="terrain" className="text-[15px] text-[#C9A24B]" />
                  Track Location:
                </span>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => setSelectedAtvTerrain('inside_circle')}
                    className={`min-h-[40px] px-2.5 sm:px-3 py-1.5 text-xs rounded-lg font-bold transition-all cursor-pointer text-center ${
                      selectedAtvTerrain === 'inside_circle'
                        ? 'bg-[#8A6D2F] text-white shadow-xs'
                        : 'bg-[#211B14] text-[#CFC4B2] hover:bg-[#2A231A]'
                    }`}
                  >
                    Inside Circle Track
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedAtvTerrain('open_desert')}
                    className={`min-h-[40px] px-2.5 sm:px-3 py-1.5 text-xs rounded-lg font-bold transition-all cursor-pointer text-center ${
                      selectedAtvTerrain === 'open_desert'
                        ? 'bg-[#8A6D2F] text-white shadow-xs'
                        : 'bg-[#211B14] text-[#CFC4B2] hover:bg-[#2A231A]'
                    }`}
                  >
                    Open Desert Dunes
                  </button>
                </div>
              </div>

              {/* 4. ENGINE CAPACITY: 220CC vs 350CC */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-1 pb-1">
                <span className="text-xs text-[#B8AB98] font-semibold">Engine Tier:</span>
                <div className="grid grid-cols-2 sm:flex sm:items-center gap-1.5">
                  {(['250cc', '350cc'] as const).map((cc) => (
                    <button
                      key={cc}
                      type="button"
                      onClick={() => { setSelectedAtvCc(cc); setSelectedAtvRider(cc === '250cc' ? 'single' : 'double'); }}
                      className={`min-h-[40px] px-3 py-1.5 text-xs rounded-lg font-bold transition-all cursor-pointer text-center ${
                        selectedAtvCc === cc
                          ? 'bg-[#8A6D2F] text-white shadow-xs'
                          : 'bg-[#211B14] text-[#CFC4B2] hover:bg-[#2A231A]'
                      }`}
                    >
                      {cc === '250cc' ? '250cc Single' : '350cc Double'} Quad Bike
                    </button>
                  ))}
                </div>
              </div>

              {/* 5. TIME SLOT SELECTION */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-1">
                <label htmlFor="atv-time-slot" className="text-xs text-[#B8AB98] font-semibold">Time Slot:</label>
                <select
                  id="atv-time-slot"
                  aria-label="Quad bike time slot"
                  value={selectedAtvSlot}
                  onChange={(e) => setSelectedAtvSlot(e.target.value)}
                  className="w-full sm:w-auto max-w-full min-w-0 min-h-[40px] bg-[#1B1712] border border-[#2E2820] text-xs font-semibold text-[#E3DACB] rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-[#C9A24B] cursor-pointer"
                >
                  <option value="07:30 AM (Sunrise Desert Run)">07:30 AM (Sunrise Desert Run)</option>
                  <option value="09:00 AM (Cool Morning)">09:00 AM (Cool Morning)</option>
                  <option value="10:30 AM (Mid-Morning Track)">10:30 AM (Mid-Morning Track)</option>
                  <option value="03:30 PM (Afternoon Dunes)">03:30 PM (Afternoon Dunes)</option>
                  <option value="04:30 PM (Sunset Slot)">04:30 PM (Sunset Slot)</option>
                  <option value="05:30 PM (Twilight Run)">05:30 PM (Twilight Run)</option>
                </select>
              </div>

              {/* Specs & Inclusions */}
              <div className="grid grid-cols-1 min-[380px]:grid-cols-2 gap-2 pt-1">
                <div className="p-2 bg-[#14110C] rounded-xl border border-[#2E2820]/70 flex items-center gap-2 min-w-0">
                  <MaterialIcon name="two_wheeler" className="text-[#C9A24B] text-[18px] shrink-0" />
                  <span className="text-xs text-[#E3DACB] font-semibold truncate">
                    {selectedAtvCc} ({selectedAtvRider === 'single' ? '1 Rider' : '2 Riders'})
                  </span>
                </div>
                <div className="p-2 bg-[#14110C] rounded-xl border border-[#2E2820]/70 flex items-center gap-2 min-w-0">
                  <MaterialIcon name="location_on" className="text-[#C9A24B] text-[18px] shrink-0" />
                  <span className="text-xs text-[#E3DACB] font-semibold truncate">
                    Camp Meeting / Private 4x4
                  </span>
                </div>
              </div>
            </div>

            {/* Visual Strip & Action Buttons */}
            <div className="mt-6 relative h-48 w-full rounded-xl overflow-hidden shadow-inner group">
              <img
                src={atvTour?.image || 'https://lh3.googleusercontent.com/aida-public/AB6AXuD3cf4jPrAC-DN5Da2vJ3_AGbHbR6Yx83Fa8N81kJ0Fe0oD87a2N_uLVWQbZW2Io8MdPi1Es_1bU7roSmN9lCjyb1fdk2uGtp0bKsod3-IPm9wxDqwXqvCZrgiEsYThx1JacNiHRBxVqp-EGOmKVV_iunEJuG04GQ9ta38QwMXXZBq_-KSto8HJDqypGth8xvt_T1PEBAqCFfEc9mE_AXABwf3Xc1lWLQKokQycJqqd6cGJtc6buc96jg'}
                alt={atvTour?.altText || 'Quad bike ATV adventure in Dubai red sand dunes'}
                width={600}
                height={384}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent flex flex-wrap sm:flex-nowrap items-end content-end p-3 sm:p-4 gap-2">
                <button
                  type="button"
                  onClick={() => onViewItinerary(atvTour?.id || 'quad-bike-atv')}
                  className="min-h-[44px] py-2.5 px-3 rounded-lg bg-[#171410]/95 hover:bg-[#211B14] text-[#EDE6DA] text-center text-xs uppercase tracking-wider font-bold shadow-md transition-all cursor-pointer"
                >
                  Itinerary
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onBookExperience(atvTour?.id || 'quad-bike-atv', {
                      duration: selectedAtvDuration,
                      machine: `${selectedAtvCc} Quad Bike (${selectedAtvRider === 'single' ? 'Single' : 'Double'} • ${selectedAtvTerrain === 'inside_circle' ? 'Circle Track' : 'Open Desert'})`,
                      timeSlot: selectedAtvSlot,
                      quadRider: selectedAtvRider,
                      quadTerrain: selectedAtvTerrain,
                      quadEngine: selectedAtvCc,
                    })
                  }
                  className="flex-1 min-h-[44px] py-2.5 px-3 rounded-lg bg-gradient-to-r from-[#8A6D2F] to-[#8A6D2F] hover:from-[#6E5626] hover:to-[#8A6D2F] text-white text-center text-xs uppercase tracking-wider font-bold shadow-md transition-all cursor-pointer"
                >
                  Book Quad ({selectedAtvDuration === '30m' ? '30 Min' : '1 Hr'} • AED {atvPrice})
                </button>
              </div>
            </div>
          </div>

          {/* ===================== DUNE BUGGY HIGHLIGHT CARD ===================== */}
          <div className="bg-[#1B1712] rounded-2xl p-4 sm:p-8 flex flex-col justify-between border border-[#3A3122] shadow-[0_8px_30px_rgba(217,119,6,0.08)] relative overflow-hidden min-w-0">
            <div className="space-y-4 z-10">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="px-3 py-1 rounded-full bg-orange-100 text-orange-900 text-[11px] font-bold uppercase border border-[#3A3122]">
                  Rate per Buggy Vehicle
                </span>
                <div className="text-right">
                  <span className="text-2xl text-[#C9A24B] font-bold font-serif">
                    {formatPrice(buggyPrice)}
                  </span>
                  <span className="text-xs text-[#B8AB98] font-normal font-sans ml-1">
                    / {selectedBuggyDuration === '30m' ? '30 Mins' : '1 Hour'} ({selectedBuggyModel === 'canam' ? 'Can-Am' : 'Polaris'} {selectedBuggySeater})
                  </span>
                </div>
              </div>

              <div>
                <h3 className="text-2xl text-[#EDE6DA] font-semibold font-serif">
                  {selectedBuggyModel === 'canam' ? 'Can-Am Maverick X3 Buggy' : 'Polaris RZR Dune Buggy'}
                </h3>
                <p className="text-sm text-[#B8AB98] leading-relaxed mt-1">
                  Choose between Can-Am Maverick X3 Turbo (1000cc) or Polaris RZR buggies in 2-seater and 4-seater models with full roll cage, 4-point harness, and escort guide.
                </p>
              </div>

              {/* 1. DURATION TOGGLE (30 MINS vs 1 HOUR) */}
              <div className="p-3 bg-[#14110C] rounded-xl border border-[#3A3122]/80 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-[#CFC4B2] font-bold flex items-center gap-1">
                    <MaterialIcon name="timer" className="text-[16px] text-[#C9A24B]" />
                    Select Duration:
                  </span>
                  <span className="text-[11px] text-[#C9A24B] font-semibold">
                    {selectedBuggyDuration === '30m' ? '30-Minute Sprint' : 'Full 1-Hour Expedition'}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedBuggyDuration('30m')}
                    className={`min-h-[44px] py-2 px-3 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                      selectedBuggyDuration === '30m'
                        ? 'bg-[#8A6D2F] text-white shadow-sm'
                        : 'bg-[#1B1712] text-[#CFC4B2] border border-[#2E2820] hover:bg-[#1B1712]'
                    }`}
                  >
                    <MaterialIcon name="schedule" className="text-[15px]" />
                    <span>30 Minutes</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedBuggyDuration('60m')}
                    className={`min-h-[44px] py-2 px-3 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                      selectedBuggyDuration === '60m'
                        ? 'bg-[#8A6D2F] text-white shadow-sm'
                        : 'bg-[#1B1712] text-[#CFC4B2] border border-[#2E2820] hover:bg-[#1B1712]'
                    }`}
                  >
                    <MaterialIcon name="schedule" className="text-[15px]" />
                    <span>1 Hour (60 Mins)</span>
                  </button>
                </div>
              </div>

              {/* 2. MODEL SELECTOR: POLARIS RZR vs CAN-AM MAVERICK */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 pt-1">
                <span className="text-xs text-[#B8AB98] font-bold flex items-center gap-1">
<MaterialIcon name="directions_car" className="text-[15px] text-[#C9A24B]" />
                  Buggy Model:
                </span>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => setSelectedBuggyModel('polaris')}
                    className={`min-h-[40px] px-2.5 sm:px-3 py-1.5 text-xs rounded-lg font-bold transition-all cursor-pointer text-center ${
                      selectedBuggyModel === 'polaris'
                        ? 'bg-[#8A6D2F] text-white shadow-xs'
                        : 'bg-[#211B14] text-[#CFC4B2] hover:bg-[#2A231A]'
                    }`}
                  >
                    Polaris RZR
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedBuggyModel('canam')}
                    className={`min-h-[40px] px-2.5 sm:px-3 py-1.5 text-xs rounded-lg font-bold transition-all cursor-pointer text-center ${
                      selectedBuggyModel === 'canam'
                        ? 'bg-[#8A6D2F] text-white shadow-xs'
                        : 'bg-[#211B14] text-[#CFC4B2] hover:bg-[#2A231A]'
                    }`}
                  >
                    Can-Am Maverick
                  </button>
                </div>
              </div>

              {/* 3. SEATER CONFIGURATION: 2-SEATER vs 4-SEATER */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-1 pb-1">
                <span className="text-xs text-[#B8AB98] font-semibold">Seater Capacity:</span>
                <div className="grid grid-cols-2 sm:flex sm:items-center gap-1.5">
                  {(['2-seater', '4-seater'] as const).map((seat) => (
                    <button
                      key={seat}
                      type="button"
                      onClick={() => setSelectedBuggySeater(seat)}
                      className={`min-h-[40px] px-3.5 py-1.5 text-xs rounded-lg font-bold transition-all cursor-pointer text-center ${
                        selectedBuggySeater === seat
                          ? 'bg-[#8A6D2F] text-white shadow-xs'
                          : 'bg-[#211B14] text-[#CFC4B2] hover:bg-[#2A231A]'
                      }`}
                    >
                      {seat.toUpperCase()}
                    </button>
                  ))}
                </div>
              </div>

              {/* 4. TIME SLOT SELECTION */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-1">
                <label htmlFor="buggy-time-slot" className="text-xs text-[#B8AB98] font-semibold">Time Slot:</label>
                <select
                  id="buggy-time-slot"
                  aria-label="Dune buggy time slot"
                  value={selectedBuggySlot}
                  onChange={(e) => setSelectedBuggySlot(e.target.value)}
                  className="w-full sm:w-auto max-w-full min-w-0 min-h-[40px] bg-[#1B1712] border border-[#2E2820] text-xs font-semibold text-[#E3DACB] rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-[#C9A24B] cursor-pointer"
                >
                  <option value="08:00 AM (Morning Desert Cruise)">08:00 AM (Morning Desert Cruise)</option>
                  <option value="10:00 AM (Mid-Day Adrenaline)">10:00 AM (Mid-Day Adrenaline)</option>
                  <option value="03:30 PM (Afternoon Desert Dunes)">03:30 PM (Afternoon Desert Dunes)</option>
                  <option value="05:00 PM (Golden Hour)">05:00 PM (Golden Hour)</option>
                  <option value="06:00 PM (Sunset &amp; Twilight)">06:00 PM (Sunset &amp; Twilight)</option>
                </select>
              </div>

              {/* Specs & Inclusions */}
              <div className="grid grid-cols-1 min-[380px]:grid-cols-2 gap-2 pt-1">
                <div className="p-2 bg-[#14110C] rounded-xl border border-[#2E2820]/70 flex items-center gap-2 min-w-0">
                  <MaterialIcon name="speed" className="text-[#C9A24B] text-[18px] shrink-0" />
                  <span className="text-xs text-[#E3DACB] font-semibold truncate">
                    {selectedBuggyModel === 'canam' ? 'Can-Am Maverick X3' : 'Polaris RZR'} ({selectedBuggySeater})
                  </span>
                </div>
                <div className="p-2 bg-[#14110C] rounded-xl border border-[#2E2820]/70 flex items-center gap-2 min-w-0">
                  <MaterialIcon name="location_on" className="text-[#C9A24B] text-[18px] shrink-0" />
                  <span className="text-xs text-[#E3DACB] font-semibold truncate">
                    Camp Meeting / Private 4x4
                  </span>
                </div>
              </div>
            </div>

            {/* Visual Strip & Action Buttons */}
            <div className="mt-6 relative h-48 w-full rounded-xl overflow-hidden shadow-inner group">
              <img
                src={buggyTour?.image || 'https://lh3.googleusercontent.com/aida-public/AB6AXuBmUuhU2zvZss3m2z-biFjAJWSc-FFBbo1m6ZnN3dfwWCVNQG6SnfV_9_rKM4lG_4ZxVczonwj4fFA8ROhBmd3wkntbAFTYyWk5iVKcvLmfug4xiWYsSITDwsR4KLWVGBghcaRz5lIZ-3lZl4hKk4yEG5pD_1nxWvvUe2jR7HOnv1ZMSUb2WelPbcAkCKqeglh2mmFr64taMzfh-Z42tEhCHT2lzyKMiOgMV3-AEgDrmDbgWeGZEJmFPw'}
                alt={buggyTour?.altText || 'Can-Am Maverick X3 Turbo dune buggy in Dubai desert dunes'}
                width={600}
                height={384}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent flex flex-wrap sm:flex-nowrap items-end content-end p-3 sm:p-4 gap-2">
                <button
                  type="button"
                  onClick={() => onViewItinerary(buggyTour?.id || 'can-am-buggy-safari')}
                  className="min-h-[44px] py-2.5 px-3 rounded-lg bg-[#171410]/95 hover:bg-[#211B14] text-[#EDE6DA] text-center text-xs uppercase tracking-wider font-bold shadow-md transition-all cursor-pointer"
                >
                  Itinerary
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onBookExperience(buggyTour?.id || 'can-am-buggy-safari', {
                      duration: selectedBuggyDuration,
                      machine: `${selectedBuggyModel === 'canam' ? 'Can-Am Maverick' : 'Polaris RZR'} (${selectedBuggySeater})`,
                      timeSlot: selectedBuggySlot,
                      buggyModel: selectedBuggyModel,
                      buggySeater: selectedBuggySeater,
                    })
                  }
                  className="flex-1 min-h-[44px] py-2.5 px-3 rounded-lg bg-gradient-to-r from-[#8A6D2F] to-[#8A6D2F] hover:from-[#6E5626] hover:to-[#8A6D2F] text-white text-center text-xs uppercase tracking-wider font-bold shadow-md transition-all cursor-pointer"
                >
                  Book Buggy ({selectedBuggyDuration === '30m' ? '30 Min' : '1 Hr'} • AED {buggyPrice})
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
