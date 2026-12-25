import React, { useEffect, useRef, useState } from 'react';
import { Experience } from '../../types';
import { MaterialIcon } from '../icons/MaterialIcon';
import { PhotoSlotEditor } from './PhotoSlotEditor';
import { uploadAdminImage } from './mediaUploadHelper';

interface TourEditorDrawerProps {
  isOpen: boolean;
  mode: 'edit' | 'create';
  initialTour: Experience | null;
  initialFocusSection?: string;
  capacity?: { booked: number; max: number };
  onAdjustCapacity?: (delta: number) => void;
  onClose: () => void;
  onSave: (tour: Experience) => void;
  onNotify: (msg: string) => void;
}

type DrawerTab = 'details' | 'pricing' | 'photos' | 'highlights-itinerary';

const CATEGORY_LABEL_MAP: Record<Experience['category'], string> = {
  'desert-safaris': 'Desert Safaris',
  buggies: 'Buggies & Quad Biking',
  'city-tours': 'City Sightseeing',
  'private-convoys': 'Private Royal Convoys',
};

const BADGE_COLOR_PRESETS = [
  { label: 'Amber Flame', value: 'from-[#8A6D2F] to-[#8A6D2F]' },
  { label: 'Azure Sky', value: 'from-[#0284C7] to-[#0EA5E9]' },
  { label: 'Royal Violet', value: 'from-purple-700 to-[#6E5626]' },
  { label: 'Emerald Gold', value: 'from-emerald-600 to-amber-500' },
];

const PRICE_UNIT_PRESETS = ['From', '/ Person', 'Car Price', '/ Session', '/ Buggy', 'Car + Tkts'];

export const TourEditorDrawer: React.FC<TourEditorDrawerProps> = ({
  isOpen,
  mode,
  initialTour,
  initialFocusSection,
  capacity,
  onAdjustCapacity,
  onClose,
  onSave,
  onNotify,
}) => {
  const [activeTab, setActiveTab] = useState<DrawerTab>('details');
  const galleryFileRef = useRef<HTMLInputElement>(null);
  const [uploadingGallery, setUploadingGallery] = useState(false);
  const [newGalleryUrl, setNewGalleryUrl] = useState('');
  const [newHighlightText, setNewHighlightText] = useState('');

  // Form states covering EVERY Experience field
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [category, setCategory] = useState<Experience['category']>('desert-safaris');
  const [categoryLabel, setCategoryLabel] = useState('Desert Safaris');
  const [badge, setBadge] = useState('');
  const [badgeColor, setBadgeColor] = useState('from-[#8A6D2F] to-[#8A6D2F]');
  const [description, setDescription] = useState('');
  const [featured, setFeatured] = useState(true);

  const [priceAED, setPriceAED] = useState<number>(120);
  const [priceUnit, setPriceUnit] = useState('From');
  const [duration, setDuration] = useState('7 Hours');
  const [departureTime, setDepartureTime] = useState('02:30 PM - 03:15 PM');
  const [returnTime, setReturnTime] = useState('09:30 PM');
  const [hotelPickup, setHotelPickup] = useState(true);
  const [pickupNotes, setPickupNotes] = useState('Doorstep Home & Hotel Pickup across Dubai & Sharjah');
  const [vehicleType, setVehicleType] = useState('Toyota Land Cruiser 4x4');

  const [image, setImage] = useState('');
  const [altText, setAltText] = useState('');
  const [galleryImages, setGalleryImages] = useState<string[]>([]);

  const [highlights, setHighlights] = useState<string[]>([]);
  const [itinerary, setItinerary] = useState<{ time: string; title: string; description: string }[]>([]);

  useEffect(() => {
    if (!isOpen) return;
    if (mode === 'edit' && initialTour) {
      setTitle(initialTour.title || '');
      setSubtitle(initialTour.subtitle || '');
      setCategory(initialTour.category || 'desert-safaris');
      setCategoryLabel(initialTour.categoryLabel || CATEGORY_LABEL_MAP[initialTour.category]);
      setBadge(initialTour.badge || '');
      setBadgeColor(initialTour.badgeColor || 'from-[#8A6D2F] to-[#8A6D2F]');
      setDescription(initialTour.description || '');
      setFeatured(initialTour.featured ?? true);

      setPriceAED(initialTour.priceAED ?? 120);
      setPriceUnit(initialTour.priceUnit || 'From');
      setDuration(initialTour.duration || '7 Hours');
      setDepartureTime(initialTour.departureTime || '02:30 PM - 03:15 PM');
      setReturnTime(initialTour.returnTime || '09:30 PM');
      setHotelPickup(initialTour.hotelPickup ?? true);
      setPickupNotes(
        initialTour.pickupNotes ||
          (initialTour.hotelPickup
            ? 'Doorstep Home & Hotel Pickup across Dubai & Sharjah'
            : 'Direct Desert Base / Attraction Gate Meeting Point')
      );
      setVehicleType(initialTour.vehicleType || 'Toyota Land Cruiser 4x4');

      setImage(initialTour.image || '');
      setAltText(initialTour.altText || initialTour.title || '');
      setGalleryImages(Array.isArray(initialTour.galleryImages) ? [...initialTour.galleryImages] : []);
      setHighlights(Array.isArray(initialTour.highlights) ? [...initialTour.highlights] : []);
      setItinerary(
        Array.isArray(initialTour.itinerary) && initialTour.itinerary.length > 0
          ? initialTour.itinerary.map((step) => ({ ...step }))
          : []
      );
    } else {
      setTitle('');
      setSubtitle('Curated Phoenix Dubai Experience');
      setCategory('desert-safaris');
      setCategoryLabel('Desert Safaris');
      setBadge('New Experience');
      setBadgeColor('from-[#8A6D2F] to-[#8A6D2F]');
      setDescription(
        'Experience Arabian desert heritage, sunset dune bashing, and authentic Bedouin 5-star camp hospitality in the Dubai Desert Conservation Reserve.'
      );
      setFeatured(true);

      setPriceAED(250);
      setPriceUnit('From');
      setDuration('4 Hours');
      setDepartureTime('03:30 PM - 04:00 PM');
      setReturnTime('07:30 PM');
      setHotelPickup(true);
      setPickupNotes('Doorstep Home & Hotel Pickup across Dubai & Sharjah');
      setVehicleType('Toyota Land Cruiser 4x4');

      setImage(
        'https://lh3.googleusercontent.com/aida-public/AB6AXuAnHfQ_xD50mSdKpb_AX87krGRMEnUDwIXco_BEGwEs4j-EpVpiuGkmIUB5RwaW2iC42DL2UjCqzYVjEnvSEtZA-pMdChCLUsegIFFlflTsUd2y3BvsvfP5Q2Qunr7sWjRY9BCYTi9ANBMbBZ2SZ2Ps4ve8rYtJGe19JPv4az0YV1li5eXxA6Qd7PkZWZ3hpkfjU0G-jePPYEo66vWaKMQgeOdgBW4H_xBquYIVqQu8oHMDw6l00wWd8g'
      );
      setAltText('Phoenix Dubai Desert Safari expedition over golden red sand dunes');
      setGalleryImages([]);
      setHighlights(['45-min Dune Bashing', 'Hotel Chauffeur Pickup', '5-Star BBQ Buffet']);
      setItinerary([
        {
          time: '03:00 PM',
          title: 'Doorstep 4x4 Pickup',
          description: 'Air-conditioned Land Cruiser pick up from your hotel or home in Dubai/Sharjah.',
        },
        {
          time: '04:15 PM',
          title: 'Red Dune Bashing & Sandboarding',
          description: 'Thrilling 45-minute dune bashing over Lahbab red sand dunes and sandboarding.',
        },
        {
          time: '06:30 PM',
          title: '5-Star Bedouin Camp Hospitality',
          description: 'Arabic coffee, BBQ buffet dinner, camel rides & live cultural shows.',
        },
      ]);
    }

    if (initialFocusSection === 'itinerary') {
      setActiveTab('highlights-itinerary');
    } else if (initialFocusSection === 'photos') {
      setActiveTab('photos');
    } else {
      setActiveTab('details');
    }
  }, [isOpen, mode, initialTour, initialFocusSection]);

  if (!isOpen) return null;

  const handleCategoryChange = (nextCategory: Experience['category']) => {
    setCategory(nextCategory);
    setCategoryLabel(CATEGORY_LABEL_MAP[nextCategory]);
  };

  // Highlight list helpers
  const handleAddHighlight = () => {
    const clean = newHighlightText.trim();
    if (!clean) return;
    setHighlights((prev) => [...prev, clean]);
    setNewHighlightText('');
  };

  const handleUpdateHighlight = (idx: number, val: string) => {
    setHighlights((prev) => prev.map((h, i) => (i === idx ? val : h)));
  };

  const handleMoveHighlight = (idx: number, dir: 'up' | 'down') => {
    const target = dir === 'up' ? idx - 1 : idx + 1;
    if (target < 0 || target >= highlights.length) return;
    setHighlights((prev) => {
      const next = [...prev];
      const temp = next[idx];
      next[idx] = next[target];
      next[target] = temp;
      return next;
    });
  };

  const handleRemoveHighlight = (idx: number) => {
    setHighlights((prev) => prev.filter((_, i) => i !== idx));
  };

  // Itinerary helpers
  const handleAddStep = () => {
    setItinerary((prev) => [
      ...prev,
      { time: `Step ${prev.length + 1}`, title: 'New Activity Stop', description: '' },
    ]);
  };

  const handleUpdateStep = (idx: number, field: 'time' | 'title' | 'description', val: string) => {
    setItinerary((prev) => prev.map((s, i) => (i === idx ? { ...s, [field]: val } : s)));
  };

  const handleMoveStep = (idx: number, dir: 'up' | 'down') => {
    const target = dir === 'up' ? idx - 1 : idx + 1;
    if (target < 0 || target >= itinerary.length) return;
    setItinerary((prev) => {
      const next = [...prev];
      const temp = next[idx];
      next[idx] = next[target];
      next[target] = temp;
      return next;
    });
  };

  const handleRemoveStep = (idx: number) => {
    setItinerary((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleLoadItineraryPreset = (preset: 'safari' | 'offroad' | 'city' | 'clear') => {
    if (preset === 'clear') {
      setItinerary([]);
      return;
    }
    if (preset === 'safari') {
      setItinerary([
        { time: '03:00 PM', title: 'Home & Hotel Chauffeur Pickup', description: 'Air-conditioned 4x4 Land Cruiser pickup from your Dubai hotel or residence.' },
        { time: '04:15 PM', title: 'Red Lahbab Dune Bashing', description: '45-minute thrilling dune drive across high red sand ridges and sandboarding.' },
        { time: '05:30 PM', title: 'Sunset Photography Stop', description: 'Golden-hour stop atop towering dunes for panoramic photos.' },
        { time: '06:30 PM', title: '5-Star Bedouin Camp & BBQ Dinner', description: 'Arabic coffee, camel rides, henna, live BBQ buffet & 3 stage shows.' },
        { time: '09:30 PM', title: 'Return Transfer', description: 'Comfortable drop-off back at your hotel or residence.' },
      ]);
    } else if (preset === 'offroad') {
      setItinerary([
        { time: '0-15 Min', title: 'Gear Fitting & Safety Brief', description: 'Helmet, dust goggles fitting, and controls briefing by lead desert marshal.' },
        { time: '15-45 Min', title: 'Guided Open Desert Ride', description: 'Follow lead marshal across exhilarating open red dunes and ridgelines.' },
        { time: '45-60 Min', title: 'High Crest Photo Break', description: 'Stop atop tall dunes for photos and chilled refreshments.' },
      ]);
    } else if (preset === 'city') {
      setItinerary([
        { time: '09:00 AM', title: 'Hotel Chauffeur Pickup', description: 'Pickup from your hotel in luxury air-conditioned vehicle.' },
        { time: '10:00 AM', title: 'Heritage & Landmark Tour', description: 'Guided visits to key architectural icons, waterfronts, and cultural districts.' },
        { time: '02:00 PM', title: 'Downtown Return Drop-Off', description: 'Comfortable drop-off back at your hotel or chosen city landmark.' },
      ]);
    }
  };

  // Gallery photo upload & URL add
  const handleUploadGalleryFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploadingGallery(true);
    try {
      const uploadedUrls: string[] = [];
      for (let i = 0; i < files.length; i++) {
        const url = await uploadAdminImage(files[i]);
        uploadedUrls.push(url);
      }
      setGalleryImages((prev) => [...prev, ...uploadedUrls]);
      onNotify(`Added ${uploadedUrls.length} gallery photo(s) to tour.`);
    } catch (err: any) {
      onNotify(err?.message || 'Gallery upload failed.');
    } finally {
      setUploadingGallery(false);
      e.target.value = '';
    }
  };

  const handleAddGalleryUrl = () => {
    const clean = newGalleryUrl.trim();
    if (!clean) return;
    setGalleryImages((prev) => [...prev, clean]);
    setNewGalleryUrl('');
  };

  const handleMoveGalleryImage = (idx: number, dir: 'up' | 'down') => {
    const target = dir === 'up' ? idx - 1 : idx + 1;
    if (target < 0 || target >= galleryImages.length) return;
    setGalleryImages((prev) => {
      const next = [...prev];
      const temp = next[idx];
      next[idx] = next[target];
      next[target] = temp;
      return next;
    });
  };

  const handleSaveClick = () => {
    if (!title.trim()) {
      onNotify('Please enter a tour title before saving.');
      setActiveTab('details');
      return;
    }

    const cleanHighlights = highlights.map((h) => h.trim()).filter(Boolean);
    const cleanItinerary = itinerary.filter(
      (step) => step.title.trim() !== '' || step.time.trim() !== '' || step.description.trim() !== ''
    );
    const cleanGallery = galleryImages.map((g) => g.trim()).filter(Boolean);

    const savedTour: Experience = {
      ...(initialTour || {}),
      id: mode === 'edit' && initialTour ? initialTour.id : `tour-${Date.now()}`,
      title: title.trim(),
      subtitle: subtitle.trim() || 'Curated Phoenix Dubai Experience',
      category,
      categoryLabel: categoryLabel.trim() || CATEGORY_LABEL_MAP[category],
      badge: badge.trim(),
      badgeColor,
      duration: duration.trim() || '4 Hours',
      priceAED: Math.max(0, Number(priceAED) || 0),
      priceUnit: priceUnit.trim() || 'From',
      description: description.trim(),
      image: image.trim() || initialTour?.image || '',
      galleryImages: cleanGallery,
      altText: altText.trim() || title.trim(),
      highlights: cleanHighlights.length > 0 ? cleanHighlights : ['Direct Tour Operator', 'Verified Guides'],
      departureTime: departureTime.trim(),
      returnTime: returnTime.trim(),
      hotelPickup,
      pickupNotes: pickupNotes.trim(),
      vehicleType: vehicleType.trim(),
      featured,
      itinerary: cleanItinerary,
    };

    onSave(savedTour);
  };

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-xs z-[99] transition-opacity animate-in fade-in duration-200"
        onClick={onClose}
      />

      {/* Wide Slide-Over Drawer */}
      <div className="fixed inset-y-0 right-0 w-full sm:max-w-2xl bg-[#1B1712] border-l border-[#2E2820] shadow-2xl z-[100] flex flex-col justify-between animate-in slide-in-from-right duration-200">
        {/* Top Drawer Header */}
        <div className="px-5 sm:px-6 pt-4 pb-3 border-b border-[#2E2820] bg-[#171410] shrink-0">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <span className="text-[10px] font-bold text-[#C9A24B] uppercase tracking-wider block">
                {mode === 'edit' ? `Editing Tour ID: ${initialTour?.id}` : 'Create New Tour Package'}
              </span>
              <h3 className="font-serif font-bold text-lg sm:text-xl text-[#EDE6DA] truncate">
                {title || (mode === 'edit' ? initialTour?.title : 'New Dubai Tour Experience')}
              </h3>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-full hover:bg-[#1B1712] text-[#B8AB98] transition-colors cursor-pointer shrink-0"
              aria-label="Close tour editor"
            >
              <MaterialIcon name="close" className="text-[20px]" />
            </button>
          </div>

          {/* 4 Focused Editor Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pt-3 pb-0.5">
            {[
              { id: 'details', label: 'Overview & Copy', icon: 'edit_note' },
              { id: 'pricing', label: 'Pricing & Logistics', icon: 'payments' },
              { id: 'photos', label: `Photos (${1 + galleryImages.length})`, icon: 'photo_camera' },
              { id: 'highlights-itinerary', label: `Highlights & Timeline (${highlights.length}/${itinerary.length})`, icon: 'route' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as DrawerTab)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap flex items-center gap-1.5 transition-colors cursor-pointer ${
                  activeTab === tab.id
                    ? 'bg-[#8A6D2F] text-white'
                    : 'bg-[#1B1712] text-[#B8AB98] border border-[#2E2820] hover:text-[#EDE6DA]'
                }`}
              >
                <MaterialIcon name={tab.icon} className="text-[15px]" />
                <span>{tab.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Scrollable Form Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
          {/* TAB 1: OVERVIEW & COPY */}
          {activeTab === 'details' && (
            <div className="space-y-4">
              {mode === 'edit' && capacity && onAdjustCapacity && (
                <div className="p-3.5 rounded-xl bg-[#171410] border border-[#2E2820] flex items-center justify-between gap-3">
                  <div>
                    <span className="text-[10px] font-bold text-[#C9A24B] uppercase tracking-wider block">
                      Daily Permitted Capacity
                    </span>
                    <span className="text-xs font-semibold text-[#EDE6DA]">
                      Adjust live camp / vehicle slot allocation
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onAdjustCapacity(-5)}
                      className="w-8 h-8 rounded-lg bg-[#1B1712] border border-[#2E2820] font-bold text-[#EDE6DA] hover:bg-[#1B1712] cursor-pointer"
                    >
                      -
                    </button>
                    <span className="font-serif font-bold text-sm text-[#C9A24B] min-w-[68px] text-center tabular-nums">
                      {capacity.booked} / {capacity.max}
                    </span>
                    <button
                      type="button"
                      onClick={() => onAdjustCapacity(5)}
                      className="w-8 h-8 rounded-lg bg-[#1B1712] border border-[#2E2820] font-bold text-[#EDE6DA] hover:bg-[#1B1712] cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2 flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-[#B8AB98]">Tour Title *</label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Evening Desert Safari"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#1B1712] text-xs font-bold text-[#EDE6DA] border border-[#2E2820] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C9A24B]"
                  />
                </div>

                <div className="sm:col-span-2 flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-[#B8AB98]">Subtitle / Eyebrow Tagline</label>
                  <input
                    type="text"
                    value={subtitle}
                    onChange={(e) => setSubtitle(e.target.value)}
                    placeholder="e.g. Full Evening Experience"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#1B1712] text-xs text-[#EDE6DA] border border-[#2E2820] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C9A24B]"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-[#B8AB98]">Storefront Category</label>
                  <select
                    value={category}
                    onChange={(e) => handleCategoryChange(e.target.value as Experience['category'])}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#1B1712] text-xs font-bold text-[#EDE6DA] border border-[#2E2820] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C9A24B]"
                  >
                    <option value="desert-safaris">Desert Safaris</option>
                    <option value="buggies">Buggies &amp; Quad ATVs</option>
                    <option value="city-tours">City Excursions</option>
                    <option value="private-convoys">Private Royal Convoys</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-[#B8AB98]">Category Display Label</label>
                  <input
                    type="text"
                    value={categoryLabel}
                    onChange={(e) => setCategoryLabel(e.target.value)}
                    placeholder="e.g. Desert Safaris"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#1B1712] text-xs text-[#EDE6DA] border border-[#2E2820] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C9A24B]"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-[#B8AB98]">Promotional Badge Text</label>
                  <input
                    type="text"
                    value={badge}
                    onChange={(e) => setBadge(e.target.value)}
                    placeholder="e.g. Best Seller, Premium Camp"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#1B1712] text-xs text-[#EDE6DA] border border-[#2E2820] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C9A24B]"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-[#B8AB98]">Badge Accent Style</label>
                  <select
                    value={badgeColor}
                    onChange={(e) => setBadgeColor(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#1B1712] text-xs font-semibold text-[#EDE6DA] border border-[#2E2820] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C9A24B]"
                  >
                    {BADGE_COLOR_PRESETS.map((p) => (
                      <option key={p.value} value={p.value}>
                        {p.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between text-xs">
                  <label className="font-bold text-[#B8AB98]">Full Tour Description</label>
                  <span className="text-[10px] text-[#B8AB98] tabular-nums">{description.length} chars</span>
                </div>
                <textarea
                  rows={5}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe the complete experience, dune bashing, camp hospitality, and inclusions..."
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#1B1712] text-xs text-[#EDE6DA] border border-[#2E2820] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C9A24B] leading-relaxed"
                />
              </div>

              <label className="p-3.5 rounded-xl bg-[#171410] border border-[#2E2820] flex items-center justify-between cursor-pointer">
                <div>
                  <span className="text-xs font-bold text-[#EDE6DA] block">Feature on Storefront Spotlight</span>
                  <span className="text-[11px] text-[#B8AB98]">Prioritize this experience in featured filters &amp; widgets</span>
                </div>
                <input
                  type="checkbox"
                  checked={featured}
                  onChange={(e) => setFeatured(e.target.checked)}
                  className="h-4 w-4 accent-[#C9A24B] cursor-pointer"
                />
              </label>
            </div>
          )}

          {/* TAB 2: PRICING & LOGISTICS */}
          {activeTab === 'pricing' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-[#B8AB98]">Base Rate (AED)</label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#B8AB98] font-bold text-xs">AED</span>
                    <input
                      type="number"
                      min={0}
                      value={priceAED}
                      onChange={(e) => setPriceAED(Number(e.target.value) || 0)}
                      className="w-full pl-14 pr-4 py-2.5 rounded-lg bg-[#1B1712] text-xs font-bold text-[#EDE6DA] border border-[#2E2820] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C9A24B] tabular-nums"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-[#B8AB98]">Price Unit Label</label>
                  <input
                    type="text"
                    value={priceUnit}
                    onChange={(e) => setPriceUnit(e.target.value)}
                    placeholder="e.g. From, / Person, Car Price"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#1B1712] text-xs font-bold text-[#EDE6DA] border border-[#2E2820] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C9A24B]"
                  />
                  <div className="flex flex-wrap gap-1 pt-0.5">
                    {PRICE_UNIT_PRESETS.map((unit) => (
                      <button
                        key={unit}
                        type="button"
                        onClick={() => setPriceUnit(unit)}
                        className={`px-2 py-0.5 rounded text-[10px] font-bold cursor-pointer border ${
                          priceUnit === unit
                            ? 'bg-[#8A6D2F] text-white border-[#C9A24B]'
                            : 'bg-[#1B1712] text-[#B8AB98] border-[#2E2820] hover:bg-[#1B1712]'
                        }`}
                      >
                        {unit}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-[#B8AB98]">Duration</label>
                  <input
                    type="text"
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                    placeholder="e.g. 7 Hours, 8h 30m, 30 Minutes"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#1B1712] text-xs font-semibold text-[#EDE6DA] border border-[#2E2820] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C9A24B]"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-[#B8AB98]">Vehicle / Vessel / Gate</label>
                  <input
                    type="text"
                    value={vehicleType}
                    onChange={(e) => setVehicleType(e.target.value)}
                    placeholder="e.g. Toyota Land Cruiser 4x4"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#1B1712] text-xs font-semibold text-[#EDE6DA] border border-[#2E2820] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C9A24B]"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-[#B8AB98]">Departure Window</label>
                  <input
                    type="text"
                    value={departureTime}
                    onChange={(e) => setDepartureTime(e.target.value)}
                    placeholder="e.g. 02:30 PM - 03:15 PM"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#1B1712] text-xs text-[#EDE6DA] border border-[#2E2820] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C9A24B]"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-[#B8AB98]">Return / Drop-Off Window</label>
                  <input
                    type="text"
                    value={returnTime}
                    onChange={(e) => setReturnTime(e.target.value)}
                    placeholder="e.g. 09:30 PM"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#1B1712] text-xs text-[#EDE6DA] border border-[#2E2820] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C9A24B]"
                  />
                </div>
              </div>

              <label className="p-3.5 rounded-xl bg-[#171410] border border-[#2E2820] flex items-center justify-between cursor-pointer">
                <div>
                  <span className="text-xs font-bold text-[#EDE6DA] block">Complimentary Hotel &amp; Home Pickup</span>
                  <span className="text-[11px] text-[#B8AB98]">
                    When off, displays Direct Meeting Point / Private Transfer option
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={hotelPickup}
                  onChange={(e) => setHotelPickup(e.target.checked)}
                  className="h-4 w-4 accent-[#C9A24B] cursor-pointer"
                />
              </label>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-[#B8AB98]">Pickup / Meeting Point Instructions</label>
                <input
                  type="text"
                  value={pickupNotes}
                  onChange={(e) => setPickupNotes(e.target.value)}
                  placeholder="e.g. Doorstep 4x4 Pickup across Dubai & Sharjah"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#1B1712] text-xs text-[#EDE6DA] border border-[#2E2820] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C9A24B]"
                />
              </div>
            </div>
          )}

          {/* TAB 3: PHOTOS & MULTI-PHOTO GALLERY */}
          {activeTab === 'photos' && (
            <div className="space-y-5">
              <PhotoSlotEditor
                label="Primary Tour Cover Photo"
                sublabel="Displayed on Tour Cards, Quick Search, Booking Modal & Itinerary Header"
                imageUrl={image}
                onChangeImage={setImage}
                altText={altText}
                onChangeAltText={setAltText}
                defaultUrl={initialTour?.image}
                aspectClass="h-48"
                onNotify={onNotify}
              />

              {/* Multi-Photo Tour Gallery Manager */}
              <div className="bg-[#171410] rounded-xl border border-[#2E2820] p-4 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h4 className="text-xs font-bold text-[#EDE6DA] flex items-center gap-1.5">
                      <MaterialIcon name="collections" className="text-[16px] text-[#C9A24B]" />
                      <span>Extra Tour Gallery Photos ({galleryImages.length})</span>
                    </h4>
                    <p className="text-[11px] text-[#B8AB98]">
                      Additional photos appear as a clickable gallery inside the guest Itinerary viewer.
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={uploadingGallery}
                    onClick={() => galleryFileRef.current?.click()}
                    className="px-3 py-1.5 rounded-lg bg-[#8A6D2F] hover:bg-[#8A6D2F] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer shrink-0 disabled:opacity-60"
                  >
                    <MaterialIcon name="add_photo_alternate" className="text-[15px]" />
                    <span>{uploadingGallery ? 'Uploading...' : 'Upload Photos'}</span>
                  </button>
                </div>

                {/* Add by URL */}
                <div className="flex items-center gap-2">
                  <input
                    type="url"
                    value={newGalleryUrl}
                    onChange={(e) => setNewGalleryUrl(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddGalleryUrl();
                      }
                    }}
                    placeholder="Paste gallery image URL and press Add..."
                    className="flex-1 px-3 py-2 rounded-lg bg-[#1B1712] text-xs text-[#EDE6DA] border border-[#2E2820] focus:outline-none focus:ring-1 focus:ring-[#C9A24B]"
                  />
                  <button
                    type="button"
                    onClick={handleAddGalleryUrl}
                    className="px-3 py-2 rounded-lg bg-[#1B1712] border border-[#2E2820] hover:bg-[#1B1712] text-xs font-bold text-[#EDE6DA] cursor-pointer"
                  >
                    Add URL
                  </button>
                </div>

                {galleryImages.length === 0 ? (
                  <div className="p-4 rounded-lg bg-[#1B1712] border border-dashed border-[#2E2820] text-center text-xs text-[#B8AB98]">
                    No extra gallery photos yet. Upload photos or paste image URLs above.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {galleryImages.map((gUrl, idx) => (
                      <div key={`${gUrl}-${idx}`} className="bg-[#1B1712] rounded-lg border border-[#2E2820] p-2 space-y-2">
                        <div className="relative h-28 rounded overflow-hidden bg-[#1B1712]">
                          <img src={gUrl} alt={`Gallery ${idx + 1}`} className="w-full h-full object-cover" />
                        </div>
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-[10px] font-bold text-[#B8AB98] tabular-nums">Photo #{idx + 1}</span>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => setImage(gUrl)}
                              className="px-2 py-0.5 rounded bg-[#1B1712] hover:bg-[#1B1712] text-[10px] font-bold text-[#C9A24B] cursor-pointer"
                              title="Set as Primary Cover"
                            >
                              Make Cover
                            </button>
                            <button
                              type="button"
                              disabled={idx === 0}
                              onClick={() => handleMoveGalleryImage(idx, 'up')}
                              className="p-1 rounded hover:bg-[#1B1712] text-[#B8AB98] disabled:opacity-30 cursor-pointer"
                              title="Move left"
                            >
                              <MaterialIcon name="arrow_back" className="text-[14px]" />
                            </button>
                            <button
                              type="button"
                              disabled={idx === galleryImages.length - 1}
                              onClick={() => handleMoveGalleryImage(idx, 'down')}
                              className="p-1 rounded hover:bg-[#1B1712] text-[#B8AB98] disabled:opacity-30 cursor-pointer"
                              title="Move right"
                            >
                              <MaterialIcon name="arrow_forward" className="text-[14px]" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setGalleryImages((prev) => prev.filter((_, i) => i !== idx))}
                              className="p-1 rounded hover:bg-[#2A1714] text-red-400 cursor-pointer"
                              title="Remove photo"
                            >
                              <MaterialIcon name="delete" className="text-[14px]" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <input
                  ref={galleryFileRef}
                  type="file"
                  multiple
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  onChange={handleUploadGalleryFile}
                  className="hidden"
                />
              </div>
            </div>
          )}

          {/* TAB 4: HIGHLIGHTS & ITINERARY TIMELINE */}
          {activeTab === 'highlights-itinerary' && (
            <div className="space-y-5">
              {/* Key Inclusions / Highlights Builder */}
              <div className="p-4 rounded-xl bg-[#171410] border border-[#2E2820] space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-serif font-bold text-sm text-[#EDE6DA]">
                      Tour Highlights &amp; Inclusions ({highlights.length})
                    </h4>
                    <p className="text-[11px] text-[#B8AB98]">
                      Bullet highlights shown on tour cards and itinerary modal.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={newHighlightText}
                    onChange={(e) => setNewHighlightText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddHighlight();
                      }
                    }}
                    placeholder="Add highlight (e.g. 45-min Red Dune Bashing)"
                    className="flex-1 px-3 py-2 rounded-lg bg-[#1B1712] text-xs text-[#EDE6DA] border border-[#2E2820] focus:outline-none focus:ring-1 focus:ring-[#C9A24B]"
                  />
                  <button
                    type="button"
                    onClick={handleAddHighlight}
                    className="px-3 py-2 rounded-lg bg-[#8A6D2F] hover:bg-[#8A6D2F] text-white text-xs font-bold cursor-pointer shrink-0"
                  >
                    + Add
                  </button>
                </div>

                <div className="space-y-2">
                  {highlights.map((item, idx) => (
                    <div key={idx} className="flex items-center gap-2 bg-[#1B1712] p-2 rounded-lg border border-[#2E2820]">
                      <span className="text-[11px] font-bold text-[#C9A24B] w-5 text-center tabular-nums">
                        {idx + 1}
                      </span>
                      <input
                        type="text"
                        value={item}
                        onChange={(e) => handleUpdateHighlight(idx, e.target.value)}
                        className="flex-1 px-2 py-1 rounded bg-[#1B1712] text-xs font-medium text-[#EDE6DA] border border-transparent focus:border-[#C9A24B] focus:bg-white focus:outline-none"
                      />
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => handleMoveHighlight(idx, 'up')}
                        className="p-1 rounded hover:bg-[#1B1712] text-[#B8AB98] disabled:opacity-30 cursor-pointer"
                        title="Move up"
                      >
                        <MaterialIcon name="arrow_upward" className="text-[14px]" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === highlights.length - 1}
                        onClick={() => handleMoveHighlight(idx, 'down')}
                        className="p-1 rounded hover:bg-[#1B1712] text-[#B8AB98] disabled:opacity-30 cursor-pointer"
                        title="Move down"
                      >
                        <MaterialIcon name="arrow_downward" className="text-[14px]" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemoveHighlight(idx)}
                        className="p-1 rounded hover:bg-[#2A1714] text-red-400 cursor-pointer"
                        title="Remove highlight"
                      >
                        <MaterialIcon name="delete" className="text-[14px]" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Itinerary Timeline Builder */}
              <div id="drawer-itinerary-section" className="p-4 rounded-xl bg-[#171410] border border-[#C9A24B]/30 space-y-3">
                <div className="flex items-center justify-between border-b border-[#2E2820] pb-2.5">
                  <div className="flex items-center gap-2">
                    <MaterialIcon name="route" className="text-[#C9A24B] text-[20px]" />
                    <div>
                      <span className="font-serif font-bold text-sm text-[#EDE6DA] block">
                        Expedition Itinerary Timeline ({itinerary.length} Steps)
                      </span>
                      <span className="text-[10px] text-[#B8AB98]">Customer-visible step-by-step schedule</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleAddStep}
                    className="px-2.5 py-1.5 rounded-lg bg-[#8A6D2F] hover:bg-[#8A6D2F] text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <MaterialIcon name="add" className="text-[14px]" />
                    <span>Add Step</span>
                  </button>
                </div>

                {/* Preset Templates */}
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                  <span className="text-[10px] text-[#B8AB98] font-bold uppercase shrink-0">Presets:</span>
                  <button
                    type="button"
                    onClick={() => handleLoadItineraryPreset('safari')}
                    className="px-2 py-1 rounded bg-[#1B1712] border border-[#2E2820] hover:bg-[#1B1712] text-[10px] font-bold text-[#C9A24B] shrink-0 cursor-pointer"
                  >
                    Desert Safari
                  </button>
                  <button
                    type="button"
                    onClick={() => handleLoadItineraryPreset('offroad')}
                    className="px-2 py-1 rounded bg-[#1B1712] border border-[#2E2820] hover:bg-[#1B1712] text-[10px] font-bold text-[#C9A24B] shrink-0 cursor-pointer"
                  >
                    Quad &amp; Buggy
                  </button>
                  <button
                    type="button"
                    onClick={() => handleLoadItineraryPreset('city')}
                    className="px-2 py-1 rounded bg-[#1B1712] border border-[#2E2820] hover:bg-[#1B1712] text-[10px] font-bold text-[#C9A24B] shrink-0 cursor-pointer"
                  >
                    City Excursion
                  </button>
                  <button
                    type="button"
                    onClick={() => handleLoadItineraryPreset('clear')}
                    className="px-2 py-1 rounded bg-[#1B1712] border border-[#40231E] hover:bg-[#2A1714] text-[10px] font-bold text-red-400 shrink-0 cursor-pointer ml-auto"
                  >
                    Clear All
                  </button>
                </div>

                {itinerary.length === 0 ? (
                  <div className="p-4 rounded-lg bg-[#1B1712] border border-dashed border-[#2E2820] text-center text-xs text-[#B8AB98]">
                    No itinerary steps added yet. Click <strong>+ Add Step</strong> or load a template preset above.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {itinerary.map((step, idx) => (
                      <div key={idx} className="p-3 rounded-lg bg-[#1B1712] border border-[#2E2820] space-y-2">
                        <div className="flex items-center justify-between gap-2 border-b border-[#2E2820] pb-1.5">
                          <span className="text-[11px] font-bold text-[#C9A24B] tabular-nums">
                            Step #{idx + 1}
                          </span>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              disabled={idx === 0}
                              onClick={() => handleMoveStep(idx, 'up')}
                              className="p-1 rounded hover:bg-[#1B1712] text-[#B8AB98] disabled:opacity-30 cursor-pointer"
                              title="Move Up"
                            >
                              <MaterialIcon name="arrow_upward" className="text-[15px]" />
                            </button>
                            <button
                              type="button"
                              disabled={idx === itinerary.length - 1}
                              onClick={() => handleMoveStep(idx, 'down')}
                              className="p-1 rounded hover:bg-[#1B1712] text-[#B8AB98] disabled:opacity-30 cursor-pointer"
                              title="Move Down"
                            >
                              <MaterialIcon name="arrow_downward" className="text-[15px]" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleRemoveStep(idx)}
                              className="p-1 rounded hover:bg-[#2A1714] text-red-400 cursor-pointer ml-1"
                              title="Delete Step"
                            >
                              <MaterialIcon name="delete" className="text-[15px]" />
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                          <div>
                            <label className="text-[10px] font-bold text-[#B8AB98] block mb-0.5">Time Window</label>
                            <input
                              type="text"
                              value={step.time}
                              onChange={(e) => handleUpdateStep(idx, 'time', e.target.value)}
                              className="w-full px-2.5 py-1.5 rounded bg-[#1B1712] text-xs font-bold text-[#EDE6DA] border border-[#2E2820]"
                            />
                          </div>
                          <div className="sm:col-span-2">
                            <label className="text-[10px] font-bold text-[#B8AB98] block mb-0.5">Step Title</label>
                            <input
                              type="text"
                              value={step.title}
                              onChange={(e) => handleUpdateStep(idx, 'title', e.target.value)}
                              className="w-full px-2.5 py-1.5 rounded bg-[#1B1712] text-xs font-bold text-[#EDE6DA] border border-[#2E2820]"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="text-[10px] font-bold text-[#B8AB98] block mb-0.5">Description</label>
                          <textarea
                            rows={2}
                            value={step.description}
                            onChange={(e) => handleUpdateStep(idx, 'description', e.target.value)}
                            className="w-full px-2.5 py-1.5 rounded bg-[#1B1712] text-xs text-[#EDE6DA] border border-[#2E2820] resize-none"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Sticky Footer */}
        <div className="p-4 sm:p-5 bg-[#171410] border-t border-[#2E2820] flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-2.5 rounded-lg bg-[#1B1712] border border-[#2E2820] hover:bg-[#1B1712] text-xs font-bold uppercase tracking-wider text-[#EDE6DA] transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSaveClick}
            className="flex-1 py-2.5 rounded-lg bg-[#8A6D2F] hover:bg-[#8A6D2F] text-white text-xs font-bold uppercase tracking-wider shadow-sm transition-all cursor-pointer flex items-center justify-center gap-1.5"
          >
            <MaterialIcon name="save" className="text-[16px]" />
            <span>{mode === 'edit' ? 'Save Tour Changes' : 'Create Tour'}</span>
          </button>
        </div>
      </div>
    </>
  );
};
