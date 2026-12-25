import React, { useState, useEffect } from 'react';
import { Currency, Experience, OffRoadPricingConfig } from '../types';
import {
  CURRENCY_RATES,
  DEFAULT_OFF_ROAD_PRICING,
  EXPERIENCES,
  calculatePrivateVehiclePrice,
  getBuggyPrice,
  getQuadBikePrice,
} from '../data/safaris';
import { WhatsAppLogo } from './icons/WhatsAppLogo';
import { MaterialIcon } from './icons/MaterialIcon';

interface BookingModalProps {
  initialExperienceId?: string;
  initialDate?: string;
  initialAdults?: number;
  initialChildren?: number;
  initialDuration?: '30m' | '60m';
  initialMachine?: string;
  initialTimeSlot?: string;
  initialQuadRider?: 'single' | 'double';
  initialQuadTerrain?: 'inside_circle' | 'open_desert';
  initialQuadEngine?: '250cc' | '350cc';
  initialBuggyModel?: 'polaris' | 'canam';
  initialBuggySeater?: '2-seater' | '4-seater';
  currency: Currency;
  onClose: () => void;
  experiences?: Experience[];
  offRoadPricing?: OffRoadPricingConfig;
}

const checkIsAbuDhabiTour = (exp: Experience) =>
  exp.id.toLowerCase().includes('abu-dhabi') || exp.title.toLowerCase().includes('abu dhabi');

const checkIsDubaiCityTour = (exp: Experience) => {
  const idLower = exp.id.toLowerCase();
  const titleLower = exp.title.toLowerCase();
  return (
    idLower === 'dubai-half-day-city-tour' ||
    idLower.includes('dubai-city-tour') ||
    titleLower.includes('dubai half-day city tour') ||
    titleLower.includes('dubai city tour')
  );
};

const getAvailableTimeSlotsForExperience = (
  exp: Experience,
  isQuad: boolean,
  isBuggy: boolean
): string[] => {
  if (isQuad || isBuggy) {
    return [
      '07:30 AM (Sunrise Desert Run)',
      '09:00 AM (Cool Morning)',
      '10:30 AM (Mid-Morning Track)',
      '03:30 PM (Afternoon Dunes)',
      '04:30 PM (Golden Sunset Slot)',
      '05:30 PM (Twilight & Stargazing)',
    ];
  }
  if (checkIsAbuDhabiTour(exp)) {
    return [
      '08:00 AM - 08:30 AM (Morning Pickup)',
      '08:30 AM - 09:00 AM (Morning Departure)',
      '09:00 AM - 09:30 AM (Late Morning)',
    ];
  }
  if (checkIsDubaiCityTour(exp)) {
    return [
      '08:30 AM - 09:00 AM (Morning Pickup)',
      '09:00 AM - 09:30 AM (Morning Departure)',
      '09:30 AM - 10:00 AM (Late Morning)',
    ];
  }
  if (exp.id === 'burj-khalifa-124-125') {
    return [
      '10:00 AM (Morning Panorama)',
      '02:00 PM (Afternoon Clear View)',
      '04:30 PM (Prime Sunset - High Demand)',
      '06:30 PM (Evening Skyline & City Lights)',
      '08:30 PM (Night Panorama)',
    ];
  }
  if (exp.id === 'burj-khalifa-fountain-lake-ride') {
    return [
      '06:00 PM (Sunset Fountain Show)',
      '07:00 PM (Evening Fountain Display)',
      '08:00 PM (Prime Gala Fountain Show)',
      '09:00 PM (Night Lake Abra Cruise)',
      '10:00 PM (Late Night Water Dance)',
    ];
  }
  if (exp.id === 'skydive-dubai-tandem-palm') {
    return [
      '07:30 AM (Sunrise Early Jump DZ)',
      '09:00 AM (Morning Clear Skies)',
      '10:30 AM (Mid-Morning Tandem)',
      '12:00 PM (Noon Sky Dive Session)',
    ];
  }
  if (exp.id === 'miracle-garden-global-village-combo') {
    return [
      '02:30 PM (Recommended Dual Itinerary)',
      '03:00 PM (Afternoon Departure)',
      '03:30 PM (Evening-Focused Tour)',
    ];
  }
  return [
    '03:00 PM (Afternoon / Golden Sunset)',
    '05:00 AM (Crisp Sunrise Run)',
    '08:30 AM (Morning City / Safari Excursion)',
  ];
};

export const BookingModal: React.FC<BookingModalProps> = ({
  initialExperienceId,
  initialDate,
  initialAdults = 2,
  initialChildren = 0,
  initialDuration = '30m',
  initialMachine,
  initialTimeSlot,
  initialQuadRider = 'single',
  initialQuadTerrain = 'open_desert',
  initialQuadEngine = '250cc',
  initialBuggyModel = 'canam',
  initialBuggySeater = '2-seater',
  currency,
  onClose,
  experiences,
  offRoadPricing = DEFAULT_OFF_ROAD_PRICING,
}) => {
  const allExperiences = experiences && experiences.length > 0 ? experiences : EXPERIENCES;

  const initialExpId = initialExperienceId || allExperiences[0]?.id || 'evening-desert-safari';
  const initialExp =
    allExperiences.find((e) => e.id === initialExpId) || allExperiences[0] || EXPERIENCES[0];

  const [selectedExperienceId, setSelectedExperienceId] = useState<string>(initialExpId);
  const [safariDate, setSafariDate] = useState<string>(
    initialDate || new Date(Date.now() + 86400000).toISOString().split('T')[0]
  );
  const [adults, setAdults] = useState<number>(initialAdults);
  const [children, setChildren] = useState<number>(initialChildren);
  const [timeSlot, setTimeSlot] = useState<string>(() => {
    const initQuad =
      initialExp.id === 'quad-bike-atv' ||
      initialExp.id === 'quad-bike-atv-rental' ||
      initialExp.title.toLowerCase().includes('quad');
    const initBuggy =
      initialExp.id === 'can-am-buggy-safari' ||
      initialExp.id === 'can-am-dune-buggy' ||
      initialExp.title.toLowerCase().includes('buggy');
    const validSlots = getAvailableTimeSlotsForExperience(initialExp, initQuad, initBuggy);
    if (initialTimeSlot && validSlots.includes(initialTimeSlot)) {
      return initialTimeSlot;
    }
    return validSlots[0] || '03:00 PM (Afternoon / Golden Sunset)';
  });
  const [transferType, setTransferType] = useState<'shared' | 'private_4x4' | 'meeting_point'>('shared');

  // Adrenaline / Off-Road Vehicle Configuration
  const [duration, setDuration] = useState<'30m' | '60m'>(initialDuration);
  
  // Quad Bike Specific States (Whole Vehicle)
  const [quadEngine, setQuadEngine] = useState<'250cc' | '350cc'>(initialQuadEngine);
  const [quadRider, setQuadRider] = useState<'single' | 'double'>(initialQuadRider);
  const [quadTerrain, setQuadTerrain] = useState<'inside_circle' | 'open_desert'>(initialQuadTerrain);
  const [quadQuantity, setQuadQuantity] = useState<number>(1);

  // Buggy Specific States (Whole Vehicle)
  const [buggyModel, setBuggyModel] = useState<'polaris' | 'canam'>(initialBuggyModel);
  const [buggySeater, setBuggySeater] = useState<'2-seater' | '4-seater'>(initialBuggySeater);
  const [buggyQuantity, setBuggyQuantity] = useState<number>(1);

  // Popular Add-ons (Exclusively for Desert Safaris)
  const [addOnQuad, setAddOnQuad] = useState<boolean>(false);
  const [addOnQuadDuration, setAddOnQuadDuration] = useState<'30m' | '60m'>('30m');
  const [addOnQuadTerrain, setAddOnQuadTerrain] = useState<'inside_circle' | 'open_desert'>('open_desert');
  
  const [addOnBuggy, setAddOnBuggy] = useState<boolean>(false);
  const [addOnBuggyDuration, setAddOnBuggyDuration] = useState<'30m' | '60m'>('30m');

  const [addOnFalcon, setAddOnFalcon] = useState<boolean>(false);
  const [addOnVipTable, setAddOnVipTable] = useState<boolean>(false);

  // Guest Details & Doorstep Pickup / Meeting Point
  const [guestName, setGuestName] = useState<string>('');
  const [guestPhone, setGuestPhone] = useState<string>('');
  const [guestEmail, setGuestEmail] = useState<string>('');
  const [pickupAddressType, setPickupAddressType] = useState<'hotel' | 'home'>('hotel');
  const [hotelOrHomeAddress, setHotelOrHomeAddress] = useState<string>('');
  const [roomOrVillaNumber, setRoomOrVillaNumber] = useState<string>('');
  const [specialRequests, setSpecialRequests] = useState<string>('');

  const [step, setStep] = useState<'customize' | 'details' | 'confirmation'>('customize');
  const [bookingRef, setBookingRef] = useState<string>('');
  const [emailSendingStatus, setEmailSendingStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [emailSendError, setEmailSendError] = useState<string>('');
  const [availabilityData, setAvailabilityData] = useState<any>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  useEffect(() => {
    fetch('/api/availability')
      .then((res) => res.json())
      .then((data) => {
        if (data.ok && data.data) {
          setAvailabilityData(data.data);
        }
      })
      .catch(() => {});
  }, []);

  const currentSlotStatus = React.useMemo(() => {
    if (!availabilityData) return 'available';
    const specificKey = `${safariDate}_${selectedExperienceId}_${timeSlot}`;
    if (availabilityData.dateOverrides?.[specificKey]) {
      return availabilityData.dateOverrides[specificKey].status;
    }
    const tourDayKey = `${safariDate}_${selectedExperienceId}_all`;
    if (availabilityData.dateOverrides?.[tourDayKey]) {
      return availabilityData.dateOverrides[tourDayKey].status;
    }
    const allDayKey = `${safariDate}_all_all`;
    if (availabilityData.dateOverrides?.[allDayKey]) {
      return availabilityData.dateOverrides[allDayKey].status;
    }
    for (const sched of (availabilityData.bulkSchedules || [])) {
      if (safariDate >= sched.dateFrom && safariDate <= sched.dateTo) {
        const matchesTour = sched.tours?.includes('all') || sched.tours?.includes(selectedExperienceId);
        const matchesSlot = sched.timeSlots?.includes('all_slots') || sched.timeSlots?.includes(timeSlot);
        if (matchesTour && matchesSlot) {
          return sched.status;
        }
      }
    }
    return 'available';
  }, [availabilityData, safariDate, selectedExperienceId, timeSlot]);

  const currentExperience: Experience =
    allExperiences.find((e) => e.id === selectedExperienceId) || allExperiences[0] || EXPERIENCES[0];

  const isQuadTour =
    currentExperience.id === 'quad-bike-atv' ||
    currentExperience.id === 'quad-bike-atv-rental' ||
    currentExperience.title.toLowerCase().includes('quad');

  const isBuggyTour =
    currentExperience.id === 'can-am-buggy-safari' ||
    currentExperience.id === 'can-am-dune-buggy' ||
    currentExperience.title.toLowerCase().includes('buggy');

  const isOvernightSafari =
    currentExperience.id === 'overnight-desert-safari' ||
    currentExperience.id === 'overnight-desert-safari-premium-camp';
  const overnightMinPax = 4;
  const overnightBelowMin = isOvernightSafari && adults + children < overnightMinPax;

  const isDesertSafariTour =
    (currentExperience.category === 'desert-safaris' ||
      currentExperience.id.includes('desert-safari') ||
      currentExperience.id === 'evening-desert-safari' ||
      currentExperience.id === 'morning-desert-safari' ||
      currentExperience.id === 'overnight-desert-safari' ||
      currentExperience.id === 'evening-desert-safari-premium-camp') &&
    !isQuadTour &&
    !isBuggyTour &&
    currentExperience.category !== 'city-tours';

  // Excursion Tickets require advance payment (Burj Khalifa, Skydive, Miracle Garden), while Safaris, City Tours, Cruises, and Buggies are Pay on Arrival
  const isExcursionTicket =
    currentExperience.id.includes('burj-khalifa') ||
    currentExperience.id.includes('skydive') ||
    currentExperience.id.includes('miracle-garden');

  const isAbuDhabiTour = checkIsAbuDhabiTour(currentExperience);
  const isDubaiCityTour = checkIsDubaiCityTour(currentExperience);
  const isCityMorningTour = isAbuDhabiTour || isDubaiCityTour;

  const availableTimeSlots = React.useMemo(
    () => getAvailableTimeSlotsForExperience(currentExperience, isQuadTour, isBuggyTour),
    [currentExperience, isQuadTour, isBuggyTour]
  );

  // Ensure timeSlot always belongs to the active experience's valid slots (e.g. Morning-only for Abu Dhabi & Dubai City Tours)
  useEffect(() => {
    if (availableTimeSlots.length > 0 && !availableTimeSlots.includes(timeSlot)) {
      setTimeSlot(availableTimeSlots[0]);
    }
  }, [availableTimeSlots, timeSlot]);

  // Enforce meeting point vs private transfer for quad & buggy, and cap add-on durations on shared safari
  useEffect(() => {
    if (isQuadTour || isBuggyTour) {
      if (transferType === 'shared') {
        setTransferType('meeting_point');
      }
    } else {
      if (transferType === 'meeting_point') {
        setTransferType('shared');
      }
    }

    // When sharing desert safari is selected, remove 1-hour quad/buggy options
    if (transferType === 'shared') {
      if (addOnQuadDuration === '60m') setAddOnQuadDuration('30m');
      if (addOnBuggyDuration === '60m') setAddOnBuggyDuration('30m');
    }
  }, [selectedExperienceId, isQuadTour, isBuggyTour, transferType, addOnQuadDuration, addOnBuggyDuration]);

  // Sync initial machine props if provided
  useEffect(() => {
    if (initialMachine) {
      if (initialMachine.includes('350cc')) setQuadEngine('350cc');
      else if (initialMachine.includes('250cc')) setQuadEngine('250cc');

      if (initialMachine.toLowerCase().includes('double')) setQuadRider('double');
      else if (initialMachine.toLowerCase().includes('single')) setQuadRider('single');

      if (initialMachine.toLowerCase().includes('circle')) setQuadTerrain('inside_circle');
      else if (initialMachine.toLowerCase().includes('open')) setQuadTerrain('open_desert');

      if (initialMachine.toLowerCase().includes('polaris')) setBuggyModel('polaris');
      else if (initialMachine.toLowerCase().includes('can-am') || initialMachine.toLowerCase().includes('canam')) setBuggyModel('canam');

      if (initialMachine.includes('4-seater') || initialMachine.includes('4-Seater')) {
        setBuggySeater('4-seater');
      } else if (initialMachine.includes('2-seater') || initialMachine.includes('2-Seater')) {
        setBuggySeater('2-seater');
      }
    }
  }, [initialMachine]);

  // Passenger count for private vehicle calculation
  const totalPax = isQuadTour
    ? Math.max(1, quadQuantity * (quadRider === 'single' ? 1 : 2))
    : isBuggyTour
    ? Math.max(1, buggyQuantity * (buggySeater === '2-seater' ? 2 : 4))
    : Math.max(1, adults + children);

  const privateVehicleCost = calculatePrivateVehiclePrice(totalPax);

  // Dynamic Price Calculation (Per Whole Vehicle for Quad & Buggy)
  let totalAED = 0;
  let vehicleUnitPrice = 0;

  if (isQuadTour) {
    vehicleUnitPrice = getQuadBikePrice(
      offRoadPricing,
      quadEngine,
      quadRider,
      quadTerrain,
      duration
    );
    totalAED = vehicleUnitPrice * quadQuantity;
  } else if (isBuggyTour) {
    vehicleUnitPrice = getBuggyPrice(
      offRoadPricing,
      buggyModel,
      buggySeater,
      duration
    );
    totalAED = vehicleUnitPrice * buggyQuantity;
  } else if (currentExperience.id === 'miracle-garden-global-village-combo') {
    // Miracle Garden + Global Village: 500 AED Private Car for 1-2 pax (+50 AED/pax after 2) + 130 AED/Person Combo Tickets
    const totalGuests = Math.max(1, adults + children);
    const privateCarBase = calculatePrivateVehiclePrice(totalGuests);
    const ticketsTotal = totalGuests * 130;
    totalAED = privateCarBase + ticketsTotal;
  } else {
    // Regular Safari or City Excursion
    const basePricePerAdult = currentExperience.priceAED;
    const basePricePerChild = Math.round(currentExperience.priceAED * 0.7);
    totalAED = adults * basePricePerAdult + children * basePricePerChild;
  }

  // Private 4x4 surcharge if selected (AED 500 for 1-2 pax, +AED 50 per extra pax after 2 pax)
  if (
    transferType === 'private_4x4' &&
    currentExperience.id !== 'miracle-garden-global-village-combo'
  ) {
    totalAED += privateVehicleCost;
  }

  // Add-ons calculation (Only applies to desert safari tours)
  if (isDesertSafariTour) {
    if (addOnQuad) {
      const quadAddonRate =
        addOnQuadTerrain === 'inside_circle'
          ? 120
          : addOnQuadDuration === '30m'
          ? 150
          : 250;
      totalAED += quadAddonRate * adults;
    }
    if (addOnBuggy) {
      const buggyAddonRate = addOnBuggyDuration === '30m' ? 1000 : 1500;
      totalAED += buggyAddonRate;
    }
    if (addOnFalcon) totalAED += 50 * (adults + children);
    if (addOnVipTable) totalAED += 200;
  }

  const rateInfo = CURRENCY_RATES[currency];
  const convertedTotal = Math.round(totalAED * rateInfo.rate);

  const sendBookingConfirmationEmail = async (refCode: string) => {
    if (!guestEmail || !guestEmail.includes('@')) return;
    setEmailSendingStatus('sending');
    setEmailSendError('');
    try {
      const response = await fetch('/api/send-booking-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookingRef: refCode,
          guestName: guestName.trim() || 'Valued Guest',
          guestEmail: guestEmail.trim(),
          guestPhone: guestPhone.trim(),
          experienceTitle: currentExperience.title,
          tourDate: safariDate,
          timeSlot: timeSlot,
          adults: isQuadTour || isBuggyTour ? 1 : adults,
          children: isQuadTour || isBuggyTour ? 0 : children,
          transferType:
            transferType === 'meeting_point'
              ? 'Direct to Desert Meeting Point (Lahbab Base Camp)'
              : isCityMorningTour
              ? transferType === 'private_4x4'
                ? 'Private Tour (Exclusive Vehicle Pickup)'
                : 'Sharing Tour (AC Coach Home/Hotel Pickup)'
              : transferType === 'private_4x4'
              ? 'Private 4x4 Luxury Transfer'
              : 'Shared 4x4 Home/Hotel Pickup',
          pickupLocation:
            transferType === 'meeting_point'
              ? 'Lahbab Desert Meeting Point (Free Parking & GPS Pin provided)'
              : `${pickupAddressType === 'hotel' ? 'Hotel Lobby' : 'Home Residence'}: ${hotelOrHomeAddress}`,
          hotelRoom: roomOrVillaNumber,
          totalAED: totalAED,
          currency: currency,
          convertedTotal: convertedTotal,
          paymentMethod: isExcursionTicket
            ? 'Advance Payment Required (Official Barcode Admission Ticket)'
            : 'Cash on Pickup / Card on Arrival (100% Pay on Arrival)',
          specialRequests: specialRequests,
          machine: isQuadTour
            ? `${quadQuantity}x ${quadRider === 'single' ? '250cc Single' : '350cc Double'} Quad Bike (${quadRider === 'single' ? 'Single' : 'Double'}, ${quadTerrain === 'inside_circle' ? 'Circle Track' : 'Open Dunes'})`
            : isBuggyTour
            ? `${buggyQuantity}x ${buggyModel === 'canam' ? 'Can-Am Maverick' : 'Polaris RZR'} (${buggySeater})`
            : undefined,
          duration: duration === '30m' ? '30 Minutes' : '1 Hour',
          itinerary: currentExperience.itinerary,
        }),
      });

      const resJson = await response.json();
      if (response.ok && resJson.success) {
        setEmailSendingStatus('sent');
      } else {
        setEmailSendingStatus('error');
        setEmailSendError(resJson.error || 'Failed to dispatch confirmation email');
      }
    } catch (err: any) {
      console.warn('Error dispatching booking confirmation email:', err);
      setEmailSendingStatus('error');
      setEmailSendError(err?.message || 'Network connection error');
    }
  };

  const handleConfirmBooking = (e: React.FormEvent) => {
    e.preventDefault();
    const randomRef = 'PHX-' + Math.floor(100000 + Math.random() * 900000);
    setBookingRef(randomRef);
    setStep('confirmation');
    sendBookingConfirmationEmail(randomRef);

    // If B2B.Tickets inventory source, sync booking with supplier gateway
    if (currentExperience.inventorySource === 'b2b_tickets' || currentExperience.b2bOfferId) {
      fetch('/api/b2b/book', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phoenixRef: randomRef,
          tourId: currentExperience.b2bTourId || currentExperience.id,
          tourName: currentExperience.title,
          offerId: currentExperience.b2bOfferId || 1221,
          date: safariDate,
          paxAdults: adults,
          paxChildren: children,
          leadGuestName: guestName,
          leadGuestEmail: guestEmail,
          leadGuestPhone: guestPhone,
          hotelName: hotelOrHomeAddress,
          roomNumber: roomOrVillaNumber,
          totalSellingAED: totalAED,
          supplierCostAED: (currentExperience.b2bSupplierPriceAED || 125) * adults,
        }),
      }).catch((e) => console.warn('B2B supplier booking dispatch warning:', e));
    }
  };

  const handleSendToWhatsApp = () => {
    let addOnsText = '';
    if (isDesertSafariTour) {
      if (addOnQuad) {
        addOnsText += `• Add-On Quad Bike: ${addOnQuadTerrain === 'inside_circle' ? 'Circle Track' : 'Open Desert'} (${addOnQuadDuration === '30m' ? '30 Mins' : '1 Hour'})\n`;
      }
      if (addOnBuggy) {
        addOnsText += `• Add-On Dune Buggy: Can-Am Maverick (${addOnBuggyDuration === '30m' ? '30 Mins' : '1 Hour'})\n`;
      }
      if (addOnFalcon) addOnsText += `• Add-On: Falcon Photography\n`;
      if (addOnVipTable) addOnsText += `• Add-On: Reserved Majlis Table\n`;
    }

    const durationText = isQuadTour
      ? `• Vehicle: ${quadQuantity}x ${quadRider === 'single' ? '250cc Single' : '350cc Double'} Quad Bike (${quadRider === 'single' ? 'Single 1-Rider' : 'Double 2-Riders'}, ${quadTerrain === 'inside_circle' ? 'Circle Track' : 'Open Desert'})\n• Duration: ${duration === '30m' ? '30 Minutes' : '1 Hour (60 Mins)'}\n`
      : isBuggyTour
      ? `• Vehicle: ${buggyQuantity}x ${buggyModel === 'canam' ? 'Can-Am Maverick Turbo' : 'Polaris RZR'} (${buggySeater})\n• Duration: ${duration === '30m' ? '30 Minutes' : '1 Hour (60 Mins)'}\n`
      : addOnsText;

    const guestsText = isQuadTour
      ? `• Total Bikes: ${quadQuantity} Quad Bike(s)\n`
      : isBuggyTour
      ? `• Total Buggies: ${buggyQuantity} Buggy Unit(s)\n`
      : `• Guests: ${adults} Adults${children > 0 ? `, ${children} Children` : ''}\n`;

    const transferText =
      transferType === 'meeting_point'
        ? `• Transfer: Direct to Desert Meeting Point (Lahbab Base Camp)\n`
        : isCityMorningTour
        ? transferType === 'private_4x4'
          ? `• Tour Option: Private Tour (Exclusive Vehicle +AED ${privateVehicleCost} for ${totalPax} pax)\n• Doorstep Pickup: ${pickupAddressType === 'home' ? 'Home Residence' : 'Hotel'}: ${hotelOrHomeAddress || 'Pending Address'} ${roomOrVillaNumber ? `(${roomOrVillaNumber})` : ''}\n`
          : `• Tour Option: Sharing Tour (AC Coach Pickup Included)\n• Doorstep Pickup: ${pickupAddressType === 'home' ? 'Home Residence' : 'Hotel'}: ${hotelOrHomeAddress || 'Pending Address'} ${roomOrVillaNumber ? `(${roomOrVillaNumber})` : ''}\n`
        : transferType === 'private_4x4'
        ? `• Transfer: Private 4x4 Luxury Transfer (+AED ${privateVehicleCost} for ${totalPax} pax)\n• Doorstep Pickup: ${pickupAddressType === 'home' ? 'Home Residence' : 'Hotel'}: ${hotelOrHomeAddress || 'Pending Address'} ${roomOrVillaNumber ? `(${roomOrVillaNumber})` : ''}\n`
        : `• Transfer: Shared 4x4 Home/Hotel Pickup (Included)\n• Doorstep Pickup: ${pickupAddressType === 'home' ? 'Home Residence' : 'Hotel'}: ${hotelOrHomeAddress || 'Pending Address'} ${roomOrVillaNumber ? `(${roomOrVillaNumber})` : ''}\n`;

    const text = encodeURIComponent(
      `Hello Phoenix Desert Safari Concierge!\n\nI have confirmed booking *${bookingRef}* for:\n• Experience: ${currentExperience.title}\n• Date: ${safariDate}\n• Time Slot: ${timeSlot}\n${durationText}${guestsText}${transferText}• Guest Name: ${guestName || 'Guest'}\n• Mobile: ${guestPhone}\n• Total Amount: AED ${totalAED} (${currency} ${convertedTotal})\n\nPlease send me the booking confirmation voucher and GPS coordinates.`
    );
    window.open(`https://wa.me/971561505270?text=${text}`, '_blank');
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-200">
      <div role="dialog" aria-modal="true" aria-labelledby="booking-modal-title" className="bg-[#14110C] rounded-t-2xl sm:rounded-3xl border border-[#3A3122]/80 shadow-2xl max-w-2xl w-full max-h-[94dvh] sm:max-h-[90dvh] flex flex-col overflow-hidden text-[#EDE6DA] relative">
        {/* Modal Top Header */}
        <div className="bg-gradient-to-r from-[#8A6D2F] via-[#8A6D2F] to-[#6E5626] text-white px-4 sm:px-6 py-3.5 sm:py-4 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <MaterialIcon name="explore" className="text-[24px] shrink-0" />
            <div className="min-w-0">
              <h2 id="booking-modal-title" className="font-serif font-bold text-base sm:text-lg leading-tight truncate">
                {step === 'confirmation'
                  ? 'Booking Confirmed!'
                  : isCityMorningTour
                  ? 'Book Morning City Tour'
                  : 'Book Desert Expedition'}
              </h2>
              <span className="text-[10px] sm:text-[11px] text-amber-100 uppercase tracking-wider sm:tracking-widest font-semibold flex items-center gap-1 truncate">
                {isQuadTour || isBuggyTour ? (
                  <span>Rate per Whole Vehicle • Meeting Point or Private 4x4</span>
                ) : isCityMorningTour ? (
                  <span>Morning Departure Only • Private or Sharing • Doorstep Pickup</span>
                ) : (
                  <span>Free Home &amp; Hotel Doorstep Pickup • Direct Operator</span>
                )}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-10 h-10 rounded-full bg-white/20 hover:bg-white/30 text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
            aria-label="Close"
          >
            <MaterialIcon name="close" className="text-[20px]" />
          </button>
        </div>

        {/* STEP 1: CUSTOMIZE */}
        {step === 'customize' && (
          <div className="p-4 sm:p-6 space-y-4 sm:space-y-5 flex-1 overflow-y-auto">
            {/* Experience Selector Card */}
            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 bg-[#1B1712] p-3.5 sm:p-4 rounded-xl border border-[#3A3122] shadow-xs">
              <img
                src={currentExperience.image}
                alt={currentExperience.title}
                width={160}
                height={120}
                decoding="async"
                className="w-full sm:w-28 h-28 sm:h-24 object-cover rounded-lg shrink-0"
              />
              <div className="flex-1 min-w-0">
                <label htmlFor="booking-experience-select" className="text-[10px] text-[#C9A24B] font-bold uppercase tracking-wider block">
                  Select Experience
                </label>
                <select
                  id="booking-experience-select"
                  value={selectedExperienceId}
                  onChange={(e) => setSelectedExperienceId(e.target.value)}
                  className="w-full max-w-full min-w-0 text-sm sm:text-base font-bold text-[#EDE6DA] bg-transparent border-b border-[#3A3122] py-1.5 outline-none cursor-pointer focus:border-[#C9A24B]"
                >
                  {allExperiences.map((exp) => (
                    <option key={exp.id} value={exp.id}>
                      {exp.title} - AED {exp.priceAED} ({exp.duration})
                    </option>
                  ))}
                </select>
                <p className="text-xs text-[#B8AB98] mt-1 line-clamp-2">
                  {currentExperience.description}
                </p>
              </div>
            </div>

            {/* ================= QUAD BIKE OFF-ROAD CONTROLS ================= */}
            {isQuadTour && (
              <div className="bg-amber-50/90 p-4 rounded-xl border border-[#3A3122] space-y-3.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-[#171410] uppercase tracking-wider flex items-center gap-1.5">
                    <MaterialIcon name="two_wheeler" className="text-[18px] text-[#C9A24B]" />
                    Quad Bike Vehicle Options
                  </span>
                  <span className="text-xs text-[#C9A24B] font-bold">
                    AED {vehicleUnitPrice} / Quad Bike
                  </span>
                </div>

                {/* 1. Duration (30m vs 60m) */}
                <div>
                  <span className="text-[11px] font-bold text-[#CFC4B2] block mb-1">
                    Duration:
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setDuration('30m')}
                      className={`py-2 px-3 rounded-lg text-xs font-bold transition-all cursor-pointer border flex items-center justify-center gap-1.5 ${
                        duration === '30m'
                          ? 'bg-[#8A6D2F] text-white border-[#C9A24B] shadow-sm'
                          : 'bg-[#1B1712] text-[#CFC4B2] border-[#2E2820] hover:bg-[#1B1712]'
                      }`}
                    >
                      <MaterialIcon name="schedule" className="text-[15px]" />
                      <span>30 Minutes Session</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setDuration('60m')}
                      className={`py-2 px-3 rounded-lg text-xs font-bold transition-all cursor-pointer border flex items-center justify-center gap-1.5 ${
                        duration === '60m'
                          ? 'bg-[#8A6D2F] text-white border-[#C9A24B] shadow-sm'
                          : 'bg-[#1B1712] text-[#CFC4B2] border-[#2E2820] hover:bg-[#1B1712]'
                      }`}
                    >
                      <MaterialIcon name="schedule" className="text-[15px]" />
                      <span>1 Hour (60 Mins)</span>
                    </button>
                  </div>
                </div>

                {/* 2. Rider Mode: Single (1) vs Double (2) */}
                <div>
                  <span className="text-[11px] font-bold text-[#CFC4B2] block mb-1">
                    Riders per Quad Bike:
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => { setQuadRider('single'); setQuadEngine('250cc'); }}
                      className={`py-2 px-2 text-xs rounded-lg font-bold transition-all cursor-pointer border flex items-center justify-center gap-1 ${
                        quadRider === 'single'
                          ? 'bg-[#8A6D2F] text-white border-[#C9A24B] shadow-xs'
                          : 'bg-[#1B1712] text-[#CFC4B2] border-[#2E2820] hover:bg-[#241E16]'
                      }`}
                    >
                      <span>Single 250cc (1 Rider)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => { setQuadRider('double'); setQuadEngine('350cc'); }}
                      className={`py-2 px-2 text-xs rounded-lg font-bold transition-all cursor-pointer border flex items-center justify-center gap-1 ${
                        quadRider === 'double'
                          ? 'bg-[#8A6D2F] text-white border-[#C9A24B] shadow-xs'
                          : 'bg-[#1B1712] text-[#CFC4B2] border-[#2E2820] hover:bg-[#241E16]'
                      }`}
                    >
                      <span>Double 350cc (2 Riders)</span>
                    </button>
                  </div>
                </div>

                {/* 3. Terrain: Inside the Circle vs Open Desert */}
                <div>
                  <span className="text-[11px] font-bold text-[#CFC4B2] block mb-1">
                    Track Location / Terrain:
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setQuadTerrain('inside_circle')}
                      className={`py-2 px-2 text-xs rounded-lg font-bold transition-all cursor-pointer border ${
                        quadTerrain === 'inside_circle'
                          ? 'bg-[#8A6D2F] text-white border-[#C9A24B] shadow-xs'
                          : 'bg-[#1B1712] text-[#CFC4B2] border-[#2E2820] hover:bg-[#241E16]'
                      }`}
                    >
                      Inside the Circle Track
                    </button>
                    <button
                      type="button"
                      onClick={() => setQuadTerrain('open_desert')}
                      className={`py-2 px-2 text-xs rounded-lg font-bold transition-all cursor-pointer border ${
                        quadTerrain === 'open_desert'
                          ? 'bg-[#8A6D2F] text-white border-[#C9A24B] shadow-xs'
                          : 'bg-[#1B1712] text-[#CFC4B2] border-[#2E2820] hover:bg-[#241E16]'
                      }`}
                    >
                      Open Desert Red Dunes
                    </button>
                  </div>
                </div>

                {/* 4. Engine Capacity */}
                <div>
                  <span className="text-[11px] font-bold text-[#CFC4B2] block mb-1">
                    Quad Bike Engine Capacity:
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    {(['250cc', '350cc'] as const).map((cc) => (
                      <button
                        key={cc}
                        type="button"
                        onClick={() => { setQuadEngine(cc); setQuadRider(cc === '250cc' ? 'single' : 'double'); }}
                        className={`py-2 px-2 text-xs rounded-lg font-bold transition-all cursor-pointer border ${
                          quadEngine === cc
                            ? 'bg-[#8A6D2F] text-white border-[#C9A24B] shadow-xs'
                            : 'bg-[#1B1712] text-[#CFC4B2] border-[#2E2820] hover:bg-[#241E16]'
                        }`}
                      >
                        {cc === '250cc' ? '250cc Single Quad Bike' : '350cc Double Quad Bike'}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 5. Quantity of Quad Bikes */}
                <div className="flex items-center justify-between pt-1 border-t border-[#3A3122]/80">
                  <span className="text-xs font-bold text-[#E3DACB]">Number of Quad Bikes:</span>
                  <div className="flex items-center border border-[#3A3122] rounded-lg overflow-hidden bg-[#1B1712]">
                    <button
                      type="button"
                      aria-label="Decrease quad bikes"
                      onClick={() => setQuadQuantity((prev) => Math.max(1, prev - 1))}
                      className="px-3 py-1 hover:bg-[#2A2118] text-[#E3DACB] font-bold cursor-pointer"
                    >
                      -
                    </button>
                    <span className="px-4 py-1 font-bold text-xs">{quadQuantity} Bike(s)</span>
                    <button
                      type="button"
                      aria-label="Increase quad bikes"
                      onClick={() => setQuadQuantity((prev) => prev + 1)}
                      className="px-3 py-1 hover:bg-[#2A2118] text-[#E3DACB] font-bold cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* ================= DUNE BUGGY OFF-ROAD CONTROLS ================= */}
            {isBuggyTour && (
              <div className="bg-amber-50/90 p-4 rounded-xl border border-[#3A3122] space-y-3.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-[#171410] uppercase tracking-wider flex items-center gap-1.5">
                    <MaterialIcon name="speed" className="text-[18px] text-[#C9A24B]" />
                    Buggy Vehicle Options
                  </span>
                  <span className="text-xs text-[#C9A24B] font-bold">
                    AED {vehicleUnitPrice} / Buggy
                  </span>
                </div>

                {/* 1. Duration (30m vs 60m) */}
                <div>
                  <span className="text-[11px] font-bold text-[#CFC4B2] block mb-1">
                    Duration:
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setDuration('30m')}
                      className={`py-2 px-3 rounded-lg text-xs font-bold transition-all cursor-pointer border flex items-center justify-center gap-1.5 ${
                        duration === '30m'
                          ? 'bg-[#8A6D2F] text-white border-[#C9A24B] shadow-sm'
                          : 'bg-[#1B1712] text-[#CFC4B2] border-[#2E2820] hover:bg-[#1B1712]'
                      }`}
                    >
                      <MaterialIcon name="schedule" className="text-[15px]" />
                      <span>30 Minutes Sprint</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setDuration('60m')}
                      className={`py-2 px-3 rounded-lg text-xs font-bold transition-all cursor-pointer border flex items-center justify-center gap-1.5 ${
                        duration === '60m'
                          ? 'bg-[#8A6D2F] text-white border-[#C9A24B] shadow-sm'
                          : 'bg-[#1B1712] text-[#CFC4B2] border-[#2E2820] hover:bg-[#1B1712]'
                      }`}
                    >
                      <MaterialIcon name="schedule" className="text-[15px]" />
                      <span>1 Hour (60 Mins)</span>
                    </button>
                  </div>
                </div>

                {/* 2. Buggy Model: Polaris RZR vs Can-Am Maverick */}
                <div>
                  <span className="text-[11px] font-bold text-[#CFC4B2] block mb-1">
                    Buggy Model:
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setBuggyModel('polaris')}
                      className={`py-2 px-2 text-xs rounded-lg font-bold transition-all cursor-pointer border ${
                        buggyModel === 'polaris'
                          ? 'bg-[#8A6D2F] text-white border-[#C9A24B] shadow-xs'
                          : 'bg-[#1B1712] text-[#CFC4B2] border-[#2E2820] hover:bg-[#241E16]'
                      }`}
                    >
                      Polaris RZR
                    </button>
                    <button
                      type="button"
                      onClick={() => setBuggyModel('canam')}
                      className={`py-2 px-2 text-xs rounded-lg font-bold transition-all cursor-pointer border ${
                        buggyModel === 'canam'
                          ? 'bg-[#8A6D2F] text-white border-[#C9A24B] shadow-xs'
                          : 'bg-[#1B1712] text-[#CFC4B2] border-[#2E2820] hover:bg-[#241E16]'
                      }`}
                    >
                      Can-Am Maverick Turbo
                    </button>
                  </div>
                </div>

                {/* 3. Seater Configuration: 2-Seater vs 4-Seater */}
                <div>
                  <span className="text-[11px] font-bold text-[#CFC4B2] block mb-1">
                    Seating Configuration:
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    {(['2-seater', '4-seater'] as const).map((seat) => (
                      <button
                        key={seat}
                        type="button"
                        onClick={() => setBuggySeater(seat)}
                        className={`py-2 px-2 text-xs rounded-lg font-bold transition-all cursor-pointer border ${
                          buggySeater === seat
                            ? 'bg-[#8A6D2F] text-white border-[#C9A24B] shadow-xs'
                            : 'bg-[#1B1712] text-[#CFC4B2] border-[#2E2820] hover:bg-[#241E16]'
                        }`}
                      >
                        {seat.toUpperCase()} ({seat === '2-seater' ? '2 Passengers' : '4 Passengers'})
                      </button>
                    ))}
                  </div>
                </div>

                {/* 4. Quantity of Buggies */}
                <div className="flex items-center justify-between pt-1 border-t border-[#3A3122]/80">
                  <span className="text-xs font-bold text-[#E3DACB]">Number of Buggies:</span>
                  <div className="flex items-center border border-[#3A3122] rounded-lg overflow-hidden bg-[#1B1712]">
                    <button
                      type="button"
                      aria-label="Decrease buggies"
                      onClick={() => setBuggyQuantity((prev) => Math.max(1, prev - 1))}
                      className="px-3 py-1 hover:bg-[#2A2118] text-[#E3DACB] font-bold cursor-pointer"
                    >
                      -
                    </button>
                    <span className="px-4 py-1 font-bold text-xs">{buggyQuantity} Buggy</span>
                    <button
                      type="button"
                      aria-label="Increase buggies"
                      onClick={() => setBuggyQuantity((prev) => prev + 1)}
                      className="px-3 py-1 hover:bg-[#2A2118] text-[#E3DACB] font-bold cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Date & Time Slot */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              <div className="bg-[#1B1712] p-3 rounded-xl border border-[#2E2820] min-w-0">
                <label htmlFor="booking-safari-date" className="text-xs font-bold text-[#CFC4B2] block mb-1">Expedition Date</label>
                <input
                  id="booking-safari-date"
                  type="date"
                  value={safariDate}
                  min={new Date().toISOString().split('T')[0]}
                  onChange={(e) => setSafariDate(e.target.value)}
                  className="w-full max-w-full min-w-0 appearance-none bg-transparent text-sm font-semibold text-[#EDE6DA] outline-none cursor-pointer"
                />
              </div>

              <div className="bg-[#1B1712] p-3 rounded-xl border border-[#2E2820] min-w-0">
                <div className="flex items-center justify-between gap-2 mb-1">
                  <label htmlFor="booking-time-slot" className="text-xs font-bold text-[#CFC4B2] block">
                    Time Slot
                  </label>
                  {isCityMorningTour && (
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#241E16] text-[#C9A24B] border border-[#3A3122]">
                      Morning Only
                    </span>
                  )}
                </div>
                <select
                  id="booking-time-slot"
                  value={availableTimeSlots.includes(timeSlot) ? timeSlot : availableTimeSlots[0]}
                  onChange={(e) => setTimeSlot(e.target.value)}
                  className="w-full max-w-full min-w-0 text-xs sm:text-sm font-semibold text-[#EDE6DA] outline-none bg-transparent cursor-pointer"
                >
                  {availableTimeSlots.map((slot) => (
                    <option key={slot} value={slot}>
                      {slot}
                    </option>
                  ))}
                </select>
                {isCityMorningTour && (
                  <p className="text-[11px] text-[#B8AB98] mt-1">
                    Morning departure only — no afternoon or evening slots available.
                  </p>
                )}
              </div>
            </div>

            {/* Live Fleet Availability Indicator */}
            {currentSlotStatus === 'blocked' ? (
              <div className="p-3 bg-[#2A1714] border border-red-300 rounded-xl text-xs text-red-200 flex items-start gap-2.5">
                <MaterialIcon name="block" className="text-red-400 text-[20px] shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold block">Slot Blackout / Fully Booked</span>
                  <span>This departure timing on {safariDate} is currently at max capacity or blocked. Please select another timing or date.</span>
                </div>
              </div>
            ) : currentSlotStatus === 'limited' ? (
              <div className="p-2.5 bg-[#241E16] border border-[#3A3122] rounded-xl text-xs text-[#171410] flex items-center justify-between">
                <span className="flex items-center gap-1.5 font-bold">
                  <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></span>
                  High Demand &bull; Limited Availability ({safariDate})
                </span>
                <span className="text-[10px] bg-[#2A2118] text-[#D9BC72] font-bold px-2 py-0.5 rounded-full">
                  Fast Selling
                </span>
              </div>
            ) : (
              <div className="p-2.5 bg-[#16211A] border border-[#2A3A2E] rounded-xl text-xs text-emerald-950 flex items-center justify-between">
                <span className="flex items-center gap-1.5 font-bold">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                  Instant Confirmation Guaranteed ({safariDate})
                </span>
                <span className="text-[10px] bg-[#1B2A20] text-emerald-300 font-bold px-2 py-0.5 rounded-full">
                  Direct Fleet Allotment
                </span>
              </div>
            )}

            {/* Guests Counter (For regular safaris & city excursions) */}
            {!isQuadTour && !isBuggyTour && (
              <div className="bg-[#1B1712] p-3.5 sm:p-4 rounded-xl border border-[#2E2820] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4">
                <div className="min-w-0">
                  <span className="text-xs font-bold text-[#E3DACB] block">Party Size</span>
                  <span className="text-xs text-[#B8AB98]">
                    {currentExperience.id === 'miracle-garden-global-village-combo'
                      ? 'Private vehicle included. Tickets priced per guest.'
                      : currentExperience.id === 'burj-khalifa-124-125' || currentExperience.id === 'burj-khalifa-fountain-lake-ride' || currentExperience.id === 'skydive-dubai-tandem-palm'
                      ? 'Official direct admission per participant.'
                      : isOvernightSafari
                      ? 'Overnight safari: minimum 4 pax. Standard camp AED 350 / Premium camp AED 550 per person.'
                      : 'Children under 3 ride free. Children 3-10 receive 30% discount.'}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-3 sm:gap-4 w-full sm:w-auto">
                  {/* Adults */}
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-[#CFC4B2]">Adults:</span>
                    <div className="flex items-center border border-[#3A3122] rounded-lg overflow-hidden bg-amber-50/50">
                      <button
                        type="button"
                        onClick={() => setAdults((prev) => Math.max(1, prev - 1))}
                        aria-label="Decrease adults"
                        className="w-11 h-11 hover:bg-[#2A2118] text-[#E3DACB] font-bold cursor-pointer flex items-center justify-center"
                      >
                        -
                      </button>
                      <span className="px-3 py-1 font-bold text-xs">{adults}</span>
                      <button
                        type="button"
                        onClick={() => setAdults((prev) => prev + 1)}
                        aria-label="Increase adults"
                        className="w-11 h-11 hover:bg-[#2A2118] text-[#E3DACB] font-bold cursor-pointer flex items-center justify-center"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  {/* Kids */}
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-[#CFC4B2]">Kids:</span>
                    <div className="flex items-center border border-[#3A3122] rounded-lg overflow-hidden bg-amber-50/50">
                      <button
                        type="button"
                        onClick={() => setChildren((prev) => Math.max(0, prev - 1))}
                        aria-label="Decrease children"
                        className="w-11 h-11 hover:bg-[#2A2118] text-[#E3DACB] font-bold cursor-pointer flex items-center justify-center"
                      >
                        -
                      </button>
                      <span className="px-3 py-1 font-bold text-xs">{children}</span>
                      <button
                        type="button"
                        onClick={() => setChildren((prev) => prev + 1)}
                        aria-label="Increase children"
                        className="w-11 h-11 hover:bg-[#2A2118] text-[#E3DACB] font-bold cursor-pointer flex items-center justify-center"
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Special Pricing Breakdown for Miracle Garden + Global Village */}
            {currentExperience.id === 'miracle-garden-global-village-combo' && (
              <div className="bg-gradient-to-r from-purple-50 to-amber-50 p-3.5 rounded-xl border border-purple-200/80 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-purple-950 flex items-center gap-1.5">
                    <MaterialIcon name="directions_car" className="text-[16px] text-[#C9A24B]" />
                    Private Dedicated Vehicle (Door-to-Door Chauffeur)
                  </span>
                  <div className="text-right">
                    <span className="font-bold text-purple-900 block">
                      AED {calculatePrivateVehiclePrice(adults + children)}
                    </span>
                    <span className="text-[10px] text-[#B8AB98]">
                      AED 500 for 1-2 pax{adults + children > 2 ? ` (+AED ${(adults + children - 2) * 50} for ${adults + children - 2} extra pax)` : ''}
                    </span>
                  </div>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-purple-950 flex items-center gap-1.5">
                    <MaterialIcon name="confirmation_number" className="text-[16px] text-emerald-600" />
                    Combo Entry Tickets ({adults + children} Guests × AED 130)
                  </span>
                  <span className="font-bold text-emerald-300">AED {(adults + children) * 130}</span>
                </div>
                <div className="pt-2 border-t border-purple-200/60 flex items-center justify-between text-xs font-bold text-[#C9A24B]">
                  <span>Total Package Price:</span>
                  <span className="text-sm">AED {calculatePrivateVehiclePrice(adults + children) + (adults + children) * 130}</span>
                </div>
              </div>
            )}

            {/* Transfer Mode - Quad & Buggy (Direct Camp Meeting vs Private 4x4 Only) */}
            {isQuadTour || isBuggyTour ? (
              <div className="bg-[#1B1712] p-4 rounded-xl border border-[#2E2820] space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#E3DACB] block">
                    Transportation / Arrival Mode
                  </span>
                  <span className="text-[10px] text-[#C9A24B] bg-[#2A2118] px-2 py-0.5 rounded-full font-bold">
                    No Shared Pickup for Quad/Buggy
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setTransferType('meeting_point')}
                    className={`p-3 rounded-lg border text-left flex items-start gap-2 cursor-pointer transition-colors ${
                      transferType === 'meeting_point'
                        ? 'border-[#C9A24B] bg-[#241E16]/40 text-[#EDE6DA]'
                        : 'border-[#2E2820] hover:border-[#3A3122] text-[#B8AB98]'
                    }`}
                  >
                    <MaterialIcon name="location_on" className="text-[18px] text-[#C9A24B]" />
                    <div>
                      <span className="text-xs font-bold block">Direct to Desert Meeting Point</span>
                      <span className="text-[11px] text-[#B8AB98]">
                        Self-Drive / Taxi to Camp (Free / Included)
                      </span>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setTransferType('private_4x4')}
                    className={`p-3 rounded-lg border text-left flex items-start gap-2 cursor-pointer transition-colors ${
                      transferType === 'private_4x4'
                        ? 'border-[#C9A24B] bg-[#241E16]/40 text-[#EDE6DA]'
                        : 'border-[#2E2820] hover:border-[#3A3122] text-[#B8AB98]'
                    }`}
                  >
                    <MaterialIcon name="workspace_premium" className="text-[18px] text-[#C9A24B]" />
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold block">Private 4x4 Luxury Transfer</span>
                        <span className="text-xs font-bold text-[#C9A24B]">+AED {privateVehicleCost}</span>
                      </div>
                      <span className="text-[11px] text-[#B8AB98] block">
                        AED 500 for 1-2 pax{totalPax > 2 ? ` (+AED ${(totalPax - 2) * 50} for ${totalPax - 2} extra pax)` : ''} &bull; {totalPax} pax
                      </span>
                    </div>
                  </button>
                </div>
              </div>
            ) : isCityMorningTour ? (
              /* City Sightseeing Tour Type: Sharing vs Private */
              <div className="bg-[#1B1712] p-4 rounded-xl border border-[#2E2820] space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span id="city-tour-type-label" className="text-xs font-bold text-[#E3DACB] block">
                    Tour Option: Private or Sharing
                  </span>
                  <span className="text-[11px] text-emerald-400 font-bold flex items-center gap-1">
                    <MaterialIcon name="check_circle" className="text-[14px]" />
                    Morning Hotel / Home Pickup Included
                  </span>
                </div>
                <div
                  role="radiogroup"
                  aria-labelledby="city-tour-type-label"
                  className="grid grid-cols-1 sm:grid-cols-2 gap-2"
                >
                  <button
                    type="button"
                    role="radio"
                    aria-checked={transferType === 'shared'}
                    onClick={() => setTransferType('shared')}
                    className={`p-3 rounded-lg border text-left flex items-start gap-2 cursor-pointer transition-colors ${
                      transferType === 'shared'
                        ? 'border-[#C9A24B] bg-[#241E16]/40 text-[#EDE6DA]'
                        : 'border-[#2E2820] hover:border-[#3A3122] text-[#B8AB98]'
                    }`}
                  >
                    <MaterialIcon name="directions_bus" className="text-[18px] text-[#C9A24B]" />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-xs font-bold block">Sharing Tour</span>
                        <span className="text-xs font-bold text-emerald-400">
                          AED {currentExperience.priceAED}/adult
                        </span>
                      </div>
                      <span className="text-[11px] text-[#B8AB98] block">
                        Shared luxury AC coach/minibus with guide
                      </span>
                    </div>
                  </button>

                  <button
                    type="button"
                    role="radio"
                    aria-checked={transferType === 'private_4x4'}
                    onClick={() => setTransferType('private_4x4')}
                    className={`p-3 rounded-lg border text-left flex items-start gap-2 cursor-pointer transition-colors ${
                      transferType === 'private_4x4'
                        ? 'border-[#C9A24B] bg-[#241E16]/40 text-[#EDE6DA]'
                        : 'border-[#2E2820] hover:border-[#3A3122] text-[#B8AB98]'
                    }`}
                  >
                    <MaterialIcon name="workspace_premium" className="text-[18px] text-[#C9A24B]" />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-xs font-bold block">Private Tour</span>
                        <span className="text-xs font-bold text-[#C9A24B]">+AED {privateVehicleCost}</span>
                      </div>
                      <span className="text-[11px] text-[#B8AB98] block">
                        Exclusive vehicle for your group ({totalPax} pax)
                      </span>
                    </div>
                  </button>
                </div>
              </div>
            ) : (
              /* Regular Safari Doorstep Pickup */
              <div className="bg-[#1B1712] p-4 rounded-xl border border-[#2E2820] space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#E3DACB] block">
                    Doorstep Pickup Mode (Home or Hotel)
                  </span>
                  <span className="text-[11px] text-emerald-400 font-bold flex items-center gap-1">
                    <MaterialIcon name="check_circle" className="text-[14px]" />
                    Direct Pickup from any Home / Hotel
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setTransferType('shared')}
                    className={`p-3 rounded-lg border text-left flex items-start gap-2 cursor-pointer transition-colors ${
                      transferType === 'shared'
                        ? 'border-[#C9A24B] bg-[#241E16]/40 text-[#EDE6DA]'
                        : 'border-[#2E2820] hover:border-[#3A3122] text-[#B8AB98]'
                    }`}
                  >
                    <MaterialIcon name="directions_car" className="text-[18px] text-[#C9A24B]" />
                    <div>
                      <span className="text-xs font-bold block">Shared 4x4 Home/Hotel Pickup</span>
                      <span className="text-[11px] text-[#B8AB98]">
                        Included in package (Door-to-door)
                      </span>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setTransferType('private_4x4')}
                    className={`p-3 rounded-lg border text-left flex items-start gap-2 cursor-pointer transition-colors ${
                      transferType === 'private_4x4'
                        ? 'border-[#C9A24B] bg-[#241E16]/40 text-[#EDE6DA]'
                        : 'border-[#2E2820] hover:border-[#3A3122] text-[#B8AB98]'
                    }`}
                  >
                    <MaterialIcon name="workspace_premium" className="text-[18px] text-[#C9A24B]" />
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold block">Private 4x4 Exclusive Car</span>
                        <span className="text-xs font-bold text-[#C9A24B]">+AED {privateVehicleCost}</span>
                      </div>
                      <span className="text-[11px] text-[#B8AB98] block">
                        AED 500 for 1-2 pax{totalPax > 2 ? ` (+AED ${(totalPax - 2) * 50} for ${totalPax - 2} extra pax)` : ''} &bull; {totalPax} pax
                      </span>
                    </div>
                  </button>
                </div>
              </div>
            )}

            {/* Optional Add-ons for desert safari tours only */}
            {isDesertSafariTour && (
              <div className="bg-[#1B1712] p-4 rounded-xl border border-[#2E2820] space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#E3DACB] block">Desert Safari Add-Ons</span>
                  {transferType === 'shared' && (
                    <span className="text-[10px] text-[#C9A24B] bg-[#241E16] px-2 py-0.5 rounded border border-[#3A3122] font-medium">
                      Sharing Safari limited to 30-min quad/buggy add-ons
                    </span>
                  )}
                </div>

                <div className="space-y-3">
                  {/* 1. Self-Drive Quad Bike Addon */}
                  <div className="p-3 rounded-lg border border-[#3A3122]/80 bg-amber-50/40 space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={addOnQuad}
                          onChange={(e) => setAddOnQuad(e.target.checked)}
                          className="accent-[#C9A24B] w-4 h-4 rounded cursor-pointer"
                        />
                        <span className="text-xs font-bold text-[#EDE6DA]">
                          Add 250 CC Quad Bike ATV
                        </span>
                      </label>
                      <span className="text-xs font-bold text-[#C9A24B]">
                        +{addOnQuadTerrain === 'inside_circle' ? 'AED 120' : addOnQuadDuration === '30m' ? 'AED 150' : 'AED 250'} / person
                      </span>
                    </div>

                    {addOnQuad && (
                      <div className="mt-2 space-y-2 pl-0 sm:pl-6">
                        {/* Terrain Choice: Inside Circle vs Open Desert */}
                        <div>
                          <span className="text-[11px] text-[#B8AB98] font-bold block mb-1">Track &amp; Location:</span>
                          <div className="grid grid-cols-1 min-[380px]:grid-cols-2 gap-1.5">
                            <button
                              type="button"
                              onClick={() => setAddOnQuadTerrain('inside_circle')}
                              className={`min-h-[38px] py-1.5 px-2 text-[11px] rounded-lg font-bold border cursor-pointer transition-colors ${
                                addOnQuadTerrain === 'inside_circle'
                                  ? 'bg-[#8A6D2F] text-white border-[#C9A24B]'
                                  : 'bg-[#1B1712] text-[#CFC4B2] border-[#2E2820] hover:bg-[#1B1712]'
                              }`}
                            >
                              Inside Circle Track (AED 120)
                            </button>
                            <button
                              type="button"
                              onClick={() => setAddOnQuadTerrain('open_desert')}
                              className={`min-h-[38px] py-1.5 px-2 text-[11px] rounded-lg font-bold border cursor-pointer transition-colors ${
                                addOnQuadTerrain === 'open_desert'
                                  ? 'bg-[#8A6D2F] text-white border-[#C9A24B]'
                                  : 'bg-[#1B1712] text-[#CFC4B2] border-[#2E2820] hover:bg-[#1B1712]'
                              }`}
                            >
                              Open Desert Red Dunes
                            </button>
                          </div>
                        </div>

                        {/* Duration Choice (Hidden 1-hour if sharing) */}
                        {addOnQuadTerrain === 'open_desert' && (
                          <div>
                            <span className="text-[11px] text-[#B8AB98] font-bold block mb-1">Session Duration:</span>
                            <div className="flex flex-wrap items-center gap-2">
                              <button
                                type="button"
                                onClick={() => setAddOnQuadDuration('30m')}
                                className={`min-h-[38px] px-3 py-1 text-[11px] rounded-lg font-bold border cursor-pointer ${
                                  addOnQuadDuration === '30m'
                                    ? 'bg-[#8A6D2F] text-white border-[#C9A24B]'
                                    : 'bg-[#1B1712] text-[#CFC4B2] border-[#2E2820]'
                                }`}
                              >
                                30 Minutes (AED 150)
                              </button>
                              
                              {transferType === 'private_4x4' ? (
                                <button
                                  type="button"
                                  onClick={() => setAddOnQuadDuration('60m')}
                                  className={`min-h-[38px] px-3 py-1 text-[11px] rounded-lg font-bold border cursor-pointer ${
                                    addOnQuadDuration === '60m'
                                      ? 'bg-[#8A6D2F] text-white border-[#C9A24B]'
                                      : 'bg-[#1B1712] text-[#CFC4B2] border-[#2E2820]'
                                  }`}
                                >
                                  1 Hour (AED 250)
                                </button>
                              ) : (
                                <span className="text-[10px] text-[#B8AB98] italic">
                                  (1-Hour quad only available on Private Safari transfer)
                                </span>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* 2. Self-Drive Dune Buggy Addon */}
                  <div className="p-3 rounded-lg border border-[#3A3122]/80 bg-amber-50/40 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={addOnBuggy}
                          onChange={(e) => setAddOnBuggy(e.target.checked)}
                          className="accent-[#C9A24B] w-4 h-4 rounded cursor-pointer"
                        />
                        <span className="text-xs font-bold text-[#EDE6DA]">
                          Add Can-Am 2-Seater Dune Buggy
                        </span>
                      </label>
                      <span className="text-xs font-bold text-[#C9A24B]">
                        +{addOnBuggyDuration === '30m' ? 'AED 1,000' : 'AED 1,500'} / buggy
                      </span>
                    </div>

                    {addOnBuggy && (
                      <div className="mt-2 pl-0 sm:pl-6 space-y-2">
                        <span className="text-[11px] text-[#B8AB98] font-bold block">Buggy Session Duration:</span>
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setAddOnBuggyDuration('30m')}
                            className={`min-h-[38px] px-3 py-1 text-[11px] rounded-lg font-bold border cursor-pointer ${
                              addOnBuggyDuration === '30m'
                                ? 'bg-[#8A6D2F] text-white border-[#C9A24B]'
                                : 'bg-[#1B1712] text-[#CFC4B2] border-[#2E2820]'
                            }`}
                          >
                            30 Minutes (AED 1,000)
                          </button>

                          {transferType === 'private_4x4' ? (
                            <button
                              type="button"
                              onClick={() => setAddOnBuggyDuration('60m')}
                              className={`min-h-[38px] px-3 py-1 text-[11px] rounded-lg font-bold border cursor-pointer ${
                                addOnBuggyDuration === '60m'
                                  ? 'bg-[#8A6D2F] text-white border-[#C9A24B]'
                                  : 'bg-[#1B1712] text-[#CFC4B2] border-[#2E2820]'
                              }`}
                            >
                              1 Hour (AED 1,500)
                            </button>
                          ) : (
                            <span className="text-[10px] text-[#B8AB98] italic">
                              (1-Hour buggy session only available on Private Safari)
                            </span>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  <label className="flex items-center justify-between gap-2 p-2 rounded-lg hover:bg-[#1B1712] cursor-pointer">
                    <div className="flex items-center gap-2 min-w-0">
                      <input
                        type="checkbox"
                        checked={addOnFalcon}
                        onChange={(e) => setAddOnFalcon(e.target.checked)}
                        className="accent-[#C9A24B] w-4 h-4 rounded cursor-pointer shrink-0"
                      />
                      <span className="text-xs font-semibold text-[#E3DACB]">
                        Hunting Falcon Photo Shoot
                      </span>
                    </div>
                    <span className="text-xs font-bold text-[#C9A24B] shrink-0">+AED 50 / person</span>
                  </label>

                  <label className="flex items-center justify-between gap-2 p-2 rounded-lg hover:bg-[#1B1712] cursor-pointer">
                    <div className="flex items-center gap-2 min-w-0">
                      <input
                        type="checkbox"
                        checked={addOnVipTable}
                        onChange={(e) => setAddOnVipTable(e.target.checked)}
                        className="accent-[#C9A24B] w-4 h-4 rounded cursor-pointer shrink-0"
                      />
                      <span className="text-xs font-semibold text-[#E3DACB]">
                        Reserved Majlis Table &amp; Table-Side BBQ Service
                      </span>
                    </div>
                    <span className="text-xs font-bold text-[#C9A24B] shrink-0">+AED 200 / table</span>
                  </label>
                </div>
              </div>
            )}

            {/* Total Price Bar & Next Button */}
            <div className="pt-3 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 border-t border-[#3A3122] pb-safe">
              <div>
                <span className="text-xs text-[#B8AB98] uppercase tracking-wider block font-bold">
                  Estimated Total {isQuadTour ? `(${quadQuantity} Quad Bike${quadQuantity > 1 ? 's' : ''})` : isBuggyTour ? `(${buggyQuantity} Buggy Unit${buggyQuantity > 1 ? 's' : ''})` : ''}
                </span>
                <span className="text-2xl font-bold font-serif text-[#C9A24B]">
                  {currency} {convertedTotal.toLocaleString()}{' '}
                  <span className="text-xs text-[#B8AB98] font-sans font-normal">
                    (AED {totalAED})
                  </span>
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  if (currentSlotStatus === 'blocked' || overnightBelowMin) return;
                  setStep('details');
                }}
                disabled={currentSlotStatus === 'blocked' || overnightBelowMin}
                className={`w-full sm:w-auto min-h-[48px] px-6 py-3 rounded-xl font-bold text-xs uppercase tracking-wider shadow-lg transition-all active:scale-98 ${
                  currentSlotStatus === 'blocked'
                    ? 'bg-[#332A1F] text-[#B8AB98] cursor-not-allowed shadow-none'
                    : 'bg-gradient-to-r from-[#8A6D2F] to-[#8A6D2F] hover:from-[#6E5626] hover:to-[#8A6D2F] text-white shadow-black/20 cursor-pointer'
                }`}
              >
                {currentSlotStatus === 'blocked'
                  ? 'Timing Blackout / Sold Out'
                  : overnightBelowMin
                  ? `Minimum ${overnightMinPax} Pax Required (${adults + children}/${overnightMinPax} selected)`
                  : 'Continue to Contact Details →'}
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: GUEST & DOORSTEP PICKUP / MEETING POINT DETAILS */}
        {step === 'details' && (
          <form onSubmit={handleConfirmBooking} className="p-4 sm:p-6 space-y-4 flex-1 overflow-y-auto">
            {/* Summary Bar */}
            <div className="bg-[#241E16] p-3 rounded-xl border border-[#3A3122] flex items-start sm:items-center justify-between gap-3">
              <div className="min-w-0">
                <span className="text-xs font-bold text-[#D9BC72] block">
                  {currentExperience.title}
                </span>
                <span className="text-[11px] text-[#B8AB98] leading-relaxed block">
                  {safariDate} • {timeSlot}
                  {isQuadTour && ` • ${quadQuantity}x ${quadEngine} (${quadRider === 'single' ? 'Single' : 'Double'}, ${quadTerrain === 'inside_circle' ? 'Circle Track' : 'Open Desert'}, ${duration === '30m' ? '30 Min' : '1 Hr'})`}
                  {isBuggyTour && ` • ${buggyQuantity}x ${buggyModel === 'canam' ? 'Can-Am' : 'Polaris'} ${buggySeater} (${duration === '30m' ? '30 Min' : '1 Hr'})`}
                  {' • '}
                  {transferType === 'meeting_point'
                    ? 'Direct Meeting Point'
                    : isCityMorningTour
                    ? transferType === 'private_4x4'
                      ? `Private Tour (+AED ${privateVehicleCost})`
                      : 'Sharing Tour'
                    : transferType === 'private_4x4'
                    ? `Private 4x4 Transfer (+AED ${privateVehicleCost})`
                    : 'Shared Transfer'}
                  {' • '}
                  Total: AED {totalAED} ({currency} {convertedTotal})
                </span>
              </div>
              <button
                type="button"
                onClick={() => setStep('customize')}
                className="text-xs text-[#C9A24B] font-bold underline cursor-pointer shrink-0 min-h-[36px] px-1"
              >
                Edit
              </button>
            </div>

            {/* DIRECT MEETING POINT INFO (If selected) */}
            {transferType === 'meeting_point' && (
              <div className="p-3.5 bg-[#241E16] rounded-xl border border-blue-200 space-y-1 text-xs text-blue-950">
                <div className="flex items-center gap-1.5 font-bold text-[#D9BC72]">
                  <MaterialIcon name="location_on" className="text-[18px] text-[#C9A24B]" />
                  <span>Direct Desert Meeting Point Location:</span>
                </div>
                <p className="text-[#CFC4B2] leading-relaxed">
                  <strong>Phoenix Desert Base Camp, Lahbab Red Dunes, Dubai</strong> (Approx. 45-min drive from Downtown Dubai). Free customer parking on site. Exact Google Maps pin &amp; directions sent immediately to your WhatsApp.
                </p>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="booking-guest-name" className="text-xs font-bold text-[#CFC4B2] block mb-1">
                  Full Name <span className="text-red-400">*</span>
                </label>
                <input
                  id="booking-guest-name"
                  type="text"
                  required
                  placeholder="e.g. John Doe"
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  className="w-full text-sm p-2.5 rounded-lg border border-[#2E2820] bg-[#1B1712] focus:border-[#C9A24B] outline-none"
                />
              </div>

              <div>
                <label htmlFor="booking-guest-phone" className="text-xs font-bold text-[#CFC4B2] block mb-1">
                  WhatsApp Mobile Number <span className="text-red-400">*</span>
                </label>
                <input
                  id="booking-guest-phone"
                  type="tel"
                  required
                  placeholder="e.g. +971 50 123 4567"
                  value={guestPhone}
                  onChange={(e) => setGuestPhone(e.target.value)}
                  className="w-full text-sm p-2.5 rounded-lg border border-[#2E2820] bg-[#1B1712] focus:border-[#C9A24B] outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="booking-guest-email" className="text-xs font-bold text-[#CFC4B2] block mb-1">
                  Email Address <span className="text-red-400">*</span>
                </label>
                <input
                  id="booking-guest-email"
                  type="email"
                  required
                  placeholder="e.g. traveler@example.com"
                  value={guestEmail}
                  onChange={(e) => setGuestEmail(e.target.value)}
                  className="w-full text-sm p-2.5 rounded-lg border border-[#2E2820] bg-[#1B1712] focus:border-[#C9A24B] outline-none"
                />
              </div>

              {/* Pickup Type: Hotel or Home (Only required if chauffeur transfer is selected) */}
              {transferType !== 'meeting_point' ? (
                <div>
                  <span className="text-xs font-bold text-[#CFC4B2] block mb-1">
                    Pickup Location Type <span className="text-red-400">*</span>
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setPickupAddressType('hotel')}
                      className={`py-2 px-2 text-xs rounded-lg font-bold flex items-center justify-center gap-1 cursor-pointer border ${
                        pickupAddressType === 'hotel'
                          ? 'bg-[#8A6D2F] text-white border-[#C9A24B]'
                          : 'bg-[#1B1712] text-[#CFC4B2] border-[#2E2820]'
                      }`}
                    >
                      <MaterialIcon name="apartment" className="text-[16px]" />
                      <span>Hotel / Resort</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setPickupAddressType('home')}
                      className={`py-2 px-2 text-xs rounded-lg font-bold flex items-center justify-center gap-1 cursor-pointer border ${
                        pickupAddressType === 'home'
                          ? 'bg-[#8A6D2F] text-white border-[#C9A24B]'
                          : 'bg-[#1B1712] text-[#CFC4B2] border-[#2E2820]'
                      }`}
                    >
                      <MaterialIcon name="home" className="text-[16px]" />
                      <span>Home / Villa</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div>
                  <span className="text-xs font-bold text-[#CFC4B2] block mb-1">
                    Preferred Contact Language
                  </span>
                  <div className="p-2.5 rounded-lg border border-[#2E2820] bg-[#1B1712] text-xs font-semibold text-[#CFC4B2]">
                    English / Arabic / Russian / French / Hindi
                  </div>
                </div>
              )}
            </div>

            {/* Doorstep Address Input (Only if Private 4x4 or Shared Pickup) */}
            {transferType !== 'meeting_point' && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <label htmlFor="booking-pickup-address" className="text-xs font-bold text-[#CFC4B2] block mb-1">
                    {pickupAddressType === 'hotel'
                      ? 'Hotel / Resort Name in Dubai or Sharjah'
                      : 'Home / Villa / Residence Address in Dubai or Sharjah'}{' '}
                    <span className="text-red-400">*</span>
                  </label>
                  <input
                    id="booking-pickup-address"
                    type="text"
                    required
                    placeholder={
                      pickupAddressType === 'hotel'
                        ? 'e.g. Atlantis The Palm / Address Downtown'
                        : 'e.g. Villa 24, Arabian Ranches / Downtown Dubai Apt'
                    }
                    value={hotelOrHomeAddress}
                    onChange={(e) => setHotelOrHomeAddress(e.target.value)}
                    className="w-full text-sm p-2.5 rounded-lg border border-[#2E2820] bg-[#1B1712] focus:border-[#C9A24B] outline-none"
                  />
                  <span className="text-[11px] text-[#B8AB98] mt-1 block">
                    ✓ Doorstep pickup &amp; drop directly from your home address or hotel lobby.
                  </span>
                </div>

                <div>
                  <label htmlFor="booking-room-number" className="text-xs font-bold text-[#CFC4B2] block mb-1">
                    {pickupAddressType === 'hotel' ? 'Room / Suite #' : 'Villa / Flat #'} (Optional)
                  </label>
                  <input
                    id="booking-room-number"
                    type="text"
                    placeholder={pickupAddressType === 'hotel' ? 'e.g. Rm 1402' : 'e.g. Villa 12B'}
                    value={roomOrVillaNumber}
                    onChange={(e) => setRoomOrVillaNumber(e.target.value)}
                    className="w-full text-sm p-2.5 rounded-lg border border-[#2E2820] bg-[#1B1712] focus:border-[#C9A24B] outline-none"
                  />
                </div>
              </div>
            )}

            <div>
              <label htmlFor="booking-special-requests" className="text-xs font-bold text-[#CFC4B2] block mb-1">
                Special Requests or Notes (Optional)
              </label>
              <input
                id="booking-special-requests"
                type="text"
                placeholder="e.g. GoPro chest harness request, vegetarian meal, birthday group surprise"
                value={specialRequests}
                onChange={(e) => setSpecialRequests(e.target.value)}
                className="w-full text-sm p-2.5 rounded-lg border border-[#2E2820] bg-[#1B1712] focus:border-[#C9A24B] outline-none"
              />
            </div>

            {/* Payment Policy Notice: Advance Only for Excursion Tickets vs 100% Pay on Arrival for Safaris, City Tours, Cruises, Buggies */}
            {isExcursionTicket ? (
              <div className="p-3 bg-[#241E16] rounded-xl border border-[#3A3122] flex items-start gap-2.5">
                <MaterialIcon name="confirmation_number" className="text-[#C9A24B] text-[20px] shrink-0 mt-0.5" />
                <div className="text-xs text-[#171410]">
                  <span className="font-bold block">Advance Payment Required for Excursion Tickets</span>
                  <span>
                    Official attraction and gate tickets (Burj Khalifa, SkyDive Dubai, Miracle Garden) require advance payment to generate official electronic admission barcodes. Secure payment link &amp; instant voucher will be issued immediately.
                  </span>
                </div>
              </div>
            ) : (
              <div className="p-3 bg-[#16211A] rounded-xl border border-[#2A3A2E] flex items-start gap-2.5">
                <MaterialIcon name="verified_user" className="text-emerald-400 text-[20px] shrink-0 mt-0.5" />
                <div className="text-xs text-emerald-950">
                  <span className="font-bold block">100% Pay on Arrival (Zero Advance Deposit)</span>
                  <span>
                    Desert Safaris, Guided City Tours, Dhow Cruises, and Quad/Buggy rentals are paid on arrival via Cash (AED, USD, EUR, GBP) or Credit/Debit Card directly to your chauffeur.
                  </span>
                </div>
              </div>
            )}

            {/* Buttons */}
            <div className="pt-3 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-2.5 border-t border-[#3A3122] pb-safe">
              <button
                type="button"
                onClick={() => setStep('customize')}
                className="min-h-[44px] px-4 py-2.5 text-xs font-bold text-[#CFC4B2] hover:text-[#EDE6DA] cursor-pointer text-center"
              >
                ← Back
              </button>
              <button
                type="submit"
                className="w-full sm:w-auto min-h-[48px] px-6 py-3 rounded-xl bg-gradient-to-r from-[#8A6D2F] to-[#8A6D2F] hover:from-[#6E5626] hover:to-[#8A6D2F] text-white font-bold text-xs uppercase tracking-wider shadow-lg shadow-black/25 cursor-pointer transition-all active:scale-98 flex items-center justify-center gap-1.5"
              >
                <MaterialIcon name="check_circle" className="text-[18px]" />
                <span>Confirm &amp; Generate Voucher</span>
              </button>
            </div>
          </form>
        )}

        {/* STEP 3: CONFIRMATION & VOUCHER */}
        {step === 'confirmation' && (
          <div className="p-4 sm:p-6 space-y-4 sm:space-y-5 text-center flex-1 overflow-y-auto pb-safe">
            <div className="w-16 h-16 rounded-full bg-[#1B2A20] text-emerald-400 flex items-center justify-center mx-auto shadow-inner">
              <MaterialIcon name="verified" className="text-[36px]" />
            </div>

            <div>
              <span className="px-3 py-1 rounded-full bg-[#2A2118] text-[#D9BC72] text-xs font-mono font-bold">
                Booking Reference: {bookingRef}
              </span>
              <h3 className="text-xl sm:text-2xl font-serif font-bold text-[#EDE6DA] mt-2">
                {isCityMorningTour ? 'Your City Tour is Reserved!' : 'Your Safari is Reserved!'}
              </h3>
              <p className="text-xs text-[#B8AB98] max-w-md mx-auto mt-1">
                A confirmation has been logged. Our operations captain will reach out via WhatsApp with your booking details and driver/meeting information.
              </p>
            </div>

            {/* Voucher Details Card */}
            <div className="bg-[#1B1712] p-4 rounded-xl border border-[#3A3122] text-left text-xs space-y-2.5 font-medium">
              <div className="flex flex-col sm:flex-row sm:justify-between gap-0.5 sm:gap-3 border-b border-[#2E2820] pb-2">
                <span className="text-[#B8AB98] shrink-0">Experience:</span>
                <span className="font-bold text-[#EDE6DA] sm:text-right">{currentExperience.title}</span>
              </div>
              {isQuadTour && (
                <div className="flex flex-col sm:flex-row sm:justify-between gap-0.5 sm:gap-3 border-b border-[#2E2820] pb-2">
                  <span className="text-[#B8AB98] shrink-0">Machine &amp; Duration:</span>
                  <span className="font-bold text-[#C9A24B] sm:text-right">
                    {quadQuantity}x {quadRider === 'single' ? '250cc Single' : '350cc Double'} Quad Bike ({quadRider === 'single' ? 'Single' : 'Double'}, {quadTerrain === 'inside_circle' ? 'Circle Track' : 'Open Dunes'}) • {duration === '30m' ? '30 Mins' : '1 Hour'}
                  </span>
                </div>
              )}
              {isBuggyTour && (
                <div className="flex flex-col sm:flex-row sm:justify-between gap-0.5 sm:gap-3 border-b border-[#2E2820] pb-2">
                  <span className="text-[#B8AB98] shrink-0">Buggy Model &amp; Seater:</span>
                  <span className="font-bold text-[#C9A24B] sm:text-right">
                    {buggyQuantity}x {buggyModel === 'canam' ? 'Can-Am Maverick' : 'Polaris RZR'} ({buggySeater}) • {duration === '30m' ? '30 Mins' : '1 Hour'}
                  </span>
                </div>
              )}
              {isDesertSafariTour && (addOnQuad || addOnBuggy || addOnFalcon || addOnVipTable) && (
                <div className="flex flex-col sm:flex-row sm:justify-between gap-0.5 sm:gap-3 border-b border-[#2E2820] pb-2">
                  <span className="text-[#B8AB98] shrink-0">Add-Ons Selected:</span>
                  <span className="font-bold text-[#C9A24B] sm:text-right">
                    {addOnQuad && `250 CC Quad (${addOnQuadTerrain === 'inside_circle' ? 'Circle' : 'Open Dunes'} ${addOnQuadDuration}) `}
                    {addOnBuggy && `Can-Am Buggy (${addOnBuggyDuration}) `}
                    {addOnFalcon && `Falcon Photo `}
                    {addOnVipTable && `Reserved Table `}
                  </span>
                </div>
              )}
              <div className="flex flex-col sm:flex-row sm:justify-between gap-0.5 sm:gap-3 border-b border-[#2E2820] pb-2">
                <span className="text-[#B8AB98] shrink-0">Date &amp; Time:</span>
                <span className="font-bold text-[#EDE6DA] sm:text-right">
                  {safariDate} • {timeSlot}
                </span>
              </div>
              <div className="flex flex-col sm:flex-row sm:justify-between gap-0.5 sm:gap-3 border-b border-[#2E2820] pb-2">
                <span className="text-[#B8AB98] shrink-0">Transportation / Pickup:</span>
                <span className="font-bold text-[#EDE6DA] sm:text-right break-words">
                  {transferType === 'meeting_point'
                    ? 'Direct to Desert Camp (Lahbab Red Dunes GPS Pin)'
                    : isCityMorningTour
                    ? transferType === 'private_4x4'
                      ? `Private Tour (Exclusive Vehicle): ${hotelOrHomeAddress || 'Pending Address'}`
                      : `Sharing Tour (AC Coach Pickup): ${hotelOrHomeAddress || 'Pending Address'}`
                    : transferType === 'private_4x4'
                    ? `Private 4x4 Luxury Pickup: ${hotelOrHomeAddress || 'Pending Address'}`
                    : `Shared 4x4 Pickup: ${hotelOrHomeAddress || 'Pending Address'}`}
                </span>
              </div>
              <div className="flex flex-col sm:flex-row sm:justify-between gap-0.5 sm:gap-3 border-b border-[#2E2820] pb-2">
                <span className="text-[#B8AB98] shrink-0">Guest Name:</span>
                <span className="font-bold text-[#EDE6DA] sm:text-right">{guestName || 'Guest'}</span>
              </div>
              <div className="flex flex-col sm:flex-row sm:justify-between gap-0.5 sm:gap-3 pt-1 text-sm font-bold">
                <span className="text-[#EDE6DA]">
                  {isExcursionTicket ? 'Total Amount (Advance Payment Required):' : 'Total Due on Pickup / Arrival:'}
                </span>
                <span className="text-[#C9A24B]">
                  {currency} {convertedTotal.toLocaleString()} (AED {totalAED})
                </span>
              </div>
            </div>

            {/* Email Confirmation Dispatch Status Card */}
            {guestEmail && (
              <div className="p-3.5 rounded-xl border text-left text-xs space-y-1.5 transition-all bg-[#1B1712] border-[#2E2820]">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <MaterialIcon name="mail" className="text-[18px] text-[#C9A24B]" />
                    <span className="font-bold text-[#EDE6DA]">Email Confirmation &amp; PDF Voucher</span>
                  </div>
                  {emailSendingStatus === 'sending' && (
                    <span className="text-[11px] font-bold text-[#C9A24B] flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></span>
                      Dispatching email...
                    </span>
                  )}
                  {emailSendingStatus === 'sent' && (
                    <span className="text-[11px] font-bold text-emerald-600 flex items-center gap-1">
                      <MaterialIcon name="check_circle" className="text-[14px]" />
                      Sent to {guestEmail}
                    </span>
                  )}
                  {emailSendingStatus === 'error' && (
                    <span className="text-[11px] font-bold text-red-400 flex items-center gap-1">
<MaterialIcon name="error" className="text-[14px]" />
                      Delivery pending
                    </span>
                  )}
                </div>

                <p className="text-[#B8AB98] text-[11px] leading-relaxed">
                  {emailSendingStatus === 'sent' ? (
                    <>
                      Official booking voucher and safari timeline details have been sent to <strong>{guestEmail}</strong> (and operator dispatch). Please check your inbox or spam folder.
                    </>
                  ) : emailSendingStatus === 'sending' ? (
                    <>Generating official booking voucher email for <strong>{guestEmail}</strong>...</>
                  ) : (
                    <>
                      {emailSendError ? `Notice: ${emailSendError}. ` : ''}You can resend the voucher email anytime.
                    </>
                  )}
                </p>

                {emailSendingStatus !== 'sending' && (
                  <button
                    type="button"
                    onClick={() => sendBookingConfirmationEmail(bookingRef)}
                    className="mt-1 text-[11px] font-bold text-[#C9A24B] hover:underline cursor-pointer flex items-center gap-1"
                  >
                    <MaterialIcon name="refresh" className="text-[14px]" />
                    <span>Resend Confirmation Email</span>
                  </button>
                )}
              </div>
            )}

            {isExcursionTicket && (
              <div className="p-3 bg-[#241E16] rounded-xl border border-[#3A3122] text-left text-xs text-[#171410] space-y-1">
                <span className="font-bold flex items-center gap-1 text-[#C9A24B]">
<MaterialIcon name="info" className="text-[16px]" />
                  Advance Payment for Official Barcodes
                </span>
                <p className="text-[11px] leading-relaxed">
                  To generate and release your official electronic barcode entry tickets for <strong>{currentExperience.title}</strong>, please finalize payment via our 24/7 WhatsApp desk or the secure payment link sent to your email.
                </p>
              </div>
            )}

            {/* Actions */}
            <div className="space-y-2 pt-2">
              <button
                type="button"
                onClick={handleSendToWhatsApp}
                className="w-full min-h-[48px] py-3.5 px-4 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white font-bold text-xs uppercase tracking-wider shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-98"
              >
                <WhatsAppLogo className="w-5 h-5" />
                <span>Send Booking to WhatsApp Concierge</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                className="w-full min-h-[44px] py-2.5 rounded-xl bg-[#211B14] hover:bg-[#2A231A] text-[#CFC4B2] font-bold text-xs cursor-pointer transition-colors"
              >
                Close &amp; Return to Home
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
