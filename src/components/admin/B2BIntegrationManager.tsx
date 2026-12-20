import React, { useState, useEffect } from 'react';
import { Experience } from '../../types';

interface B2BIntegrationManagerProps {
  experiences: Experience[];
  onAddExperience: (newExp: Experience) => void;
  onUpdateExperience: (updated: Experience) => void;
  onDeleteExperience: (id: string) => void;
  showToast: (msg: string) => void;
}

export const B2BIntegrationManager: React.FC<B2BIntegrationManagerProps> = ({
  experiences,
  onAddExperience,
  showToast,
}) => {
  const [status, setStatus] = useState<any>(null);
  const [b2bTours, setB2bTours] = useState<any[]>([]);
  const [b2bBookings, setB2bBookings] = useState<any[]>([]);
  const [loadingStatus, setLoadingStatus] = useState(true);
  const [loadingTours, setLoadingTours] = useState(false);

  const loadStatusAndBookings = async () => {
    setLoadingStatus(true);
    try {
      const [statusRes, bookingsRes] = await Promise.all([
        fetch('/api/b2b/status'),
        fetch('/api/b2b/bookings'),
      ]);
      const statusJson = await statusRes.json().catch(() => ({ connected: false }));
      const bookingsJson = await bookingsRes.json().catch(() => ({ records: [] }));
      setStatus(statusJson);
      setB2bBookings(bookingsJson.records || []);
    } catch {
      setStatus({ connected: false, error: 'Could not reach B2B gateway.' });
    } finally {
      setLoadingStatus(false);
    }
  };

  useEffect(() => {
    loadStatusAndBookings();
  }, []);

  const handleLoadSupplierCatalog = async () => {
    setLoadingTours(true);
    try {
      const res = await fetch('/api/b2b/tours');
      const data = await res.json();
      if (res.ok) {
        const list = Array.isArray(data) ? data : data?.data || data?.tours || [];
        setB2bTours(list);
        showToast(`Loaded ${list.length} supplier tours from B2B.Tickets.`);
      } else {
        showToast(data?.error || 'Failed to load B2B supplier catalog.');
      }
    } catch {
      showToast('Network error loading B2B supplier catalog.');
    } finally {
      setLoadingTours(false);
    }
  };

  const handleImportTour = (tour: any) => {
    const newId = `b2b-${tour.id || Date.now()}`;
    if (experiences.some((e) => e.id === newId)) {
      showToast('This supplier tour is already in your catalog.');
      return;
    }

    const sellingPrice = Number(tour.sellingPrice || tour.price || 195);
    const newExperience: Experience = {
      id: newId,
      category: 'city-tours',
      categoryLabel: 'City Tours & Attractions',
      title: tour.title || tour.name || 'Dubai Attraction Pass',
      subtitle: 'Official B2B Partner Ticket',
      badge: 'Instant Barcode',
      duration: tour.duration || 'Flexible',
      priceAED: sellingPrice,
      priceUnit: 'Per Person',
      description: tour.description || 'Official Dubai attraction admission synced via B2B.Tickets.',
      image:
        tour.image ||
        'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=900&auto=format&fit=crop&q=80',
      altText: tour.title || 'Dubai Attraction Pass',
      highlights: ['Instant Mobile Voucher', 'Direct Partner Gateway', '24/7 Concierge Support'],
      hotelPickup: false,
      inventorySource: 'b2b_tickets',
      b2bTourId: tour.id,
      b2bOfferId: tour.defaultOfferId || tour.offerId || tour.id,
      b2bSupplierPriceAED: Number(tour.netPrice || tour.supplierPrice || Math.round(sellingPrice * 0.8)),
    };

    onAddExperience(newExperience);
    showToast(`Imported "${newExperience.title}" into live storefront catalog.`);
  };

  return (
    <div className="space-y-6">
      <div className="bg-[#1B1712] p-4 sm:p-6 rounded-2xl border border-[#2E2820] shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="min-w-0">
          <h3 className="font-serif font-bold text-lg sm:text-xl text-[#EDE6DA]">
            B2B.Tickets / Traveldesk Supplier Gateway
          </h3>
          <p className="text-xs text-[#B8AB98] mt-1">
            Monitor supplier API connectivity, agency credit balance, and synced B2B partner reservations.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={loadStatusAndBookings}
            className="px-4 py-2 min-h-[40px] rounded-lg bg-[#1B1712] hover:bg-[#1B1712] text-[#EDE6DA] text-xs font-bold cursor-pointer"
          >
            Refresh Status
          </button>
          <button
            type="button"
            onClick={handleLoadSupplierCatalog}
            disabled={loadingTours || !status?.connected}
            className="px-4 py-2 min-h-[40px] rounded-lg bg-[#8A6D2F] hover:bg-[#8A6D2F] text-white text-xs font-bold cursor-pointer disabled:opacity-50"
          >
            {loadingTours ? 'Loading...' : 'Fetch Supplier Tours'}
          </button>
        </div>
      </div>

      {/* Connection Status Card */}
      <div className="bg-[#1B1712] p-4 sm:p-6 rounded-2xl border border-[#2E2820] shadow-xs">
        {loadingStatus ? (
          <p className="text-xs text-[#A79A86]">Checking B2B.Tickets API connection...</p>
        ) : status?.connected ? (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 rounded-xl bg-[#16211A] border border-[#2A3A2E]">
              <span className="text-[11px] font-bold uppercase text-emerald-400 block">
                Gateway Status
              </span>
              <span className="text-base font-extrabold text-emerald-200">
                Connected (Agency #{status.agencyId})
              </span>
            </div>
            <div className="p-4 rounded-xl bg-[#14110C] border border-[#3A3122]">
              <span className="text-[11px] font-bold uppercase text-[#C9A24B] block">
                Available Balance
              </span>
              <span className="text-base font-extrabold text-[#EDE6DA]">
                AED {status.balance}
              </span>
            </div>
            <div className="p-4 rounded-xl bg-[#14110C] border border-[#3A3122]">
              <span className="text-[11px] font-bold uppercase text-[#C9A24B] block">
                Credit Facility
              </span>
              <span className="text-base font-extrabold text-[#EDE6DA]">
                AED {status.creditFacility}
              </span>
            </div>
          </div>
        ) : (
          <div className="p-4 rounded-xl bg-[#241E16] border border-[#3A3122] text-xs text-[#D9BC72]">
            <strong className="block mb-1">B2B.Tickets Gateway Not Configured</strong>
            <span>
              {status?.error || 'Add B2B_TICKETS_API_KEY in server environment secrets to enable live supplier catalog sync.'}
            </span>
          </div>
        )}
      </div>

      {/* Synced Supplier Catalog */}
      {b2bTours.length > 0 && (
        <div className="bg-[#1B1712] p-4 sm:p-6 rounded-2xl border border-[#2E2820] shadow-xs space-y-3">
          <h4 className="font-bold text-sm text-[#EDE6DA]">
            Available Supplier Tours ({b2bTours.length})
          </h4>
          <div className="divide-y divide-[#2E2820] max-h-80 overflow-y-auto">
            {b2bTours.map((tour: any, idx: number) => (
              <div key={tour.id || idx} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="min-w-0">
                  <span className="text-xs font-bold text-[#EDE6DA] block break-words">
                    {tour.title || tour.name}
                  </span>
                  <span className="text-[11px] text-[#A79A86]">Supplier ID: {tour.id}</span>
                </div>
                <button
                  type="button"
                  onClick={() => handleImportTour(tour)}
                  className="px-3.5 py-2 min-h-[38px] rounded-lg bg-[#241E16] hover:bg-[#8A6D2F] text-[#C9A24B] hover:text-white border border-[#3A3122] text-xs font-bold cursor-pointer transition-colors shrink-0 self-start sm:self-auto"
                >
                  Import to Catalog
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* B2B Bookings Log */}
      <div className="bg-[#1B1712] p-4 sm:p-6 rounded-2xl border border-[#2E2820] shadow-xs space-y-3">
        <h4 className="font-bold text-sm text-[#EDE6DA]">
          Recent B2B Partner Bookings ({b2bBookings.length})
        </h4>
        {b2bBookings.length === 0 ? (
          <p className="text-xs text-[#A79A86]">
            No supplier-dispatched bookings recorded in this session.
          </p>
        ) : (
          <div className="divide-y divide-[#2E2820]">
            {b2bBookings.map((rec) => (
              <div key={rec.id} className="py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div>
                  <span className="font-bold text-[#EDE6DA]">
                    {rec.phoenixRef} • {rec.tourName}
                  </span>
                  <span className="text-[#A79A86] block">
                    {rec.guestName} ({rec.pax} pax) • {rec.tourDate}
                  </span>
                </div>
                <span className="font-bold text-emerald-400">
                  AED {rec.totalAED} (Supplier Ref: {rec.b2bBookingId})
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
