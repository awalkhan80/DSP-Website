import React, { useState, useEffect } from 'react';
import { Experience } from '../../types';
import { getStoredAdminSession } from '../../utils/adminAuth';

interface ToursAvailabilityTabProps {
  experiences: Experience[];
}

export const ToursAvailabilityTab: React.FC<ToursAvailabilityTabProps> = ({ experiences }) => {
  const [availability, setAvailability] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Bulk schedule form
  const today = new Date().toISOString().split('T')[0];
  const nextMonth = new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0];
  const [selectedTourId, setSelectedTourId] = useState<string>('all');
  const [dateFrom, setDateFrom] = useState<string>(today);
  const [dateTo, setDateTo] = useState<string>(nextMonth);
  const [bulkStatus, setBulkStatus] = useState<'available' | 'limited' | 'blocked'>('available');
  const [capacity, setCapacity] = useState<number>(60);
  const [scheduleName, setScheduleName] = useState<string>('Peak Season Schedule');

  // Single date override form
  const [overrideDate, setOverrideDate] = useState<string>(today);
  const [overrideTourId, setOverrideTourId] = useState<string>(experiences[0]?.id || 'evening-desert-safari');
  const [overrideStatus, setOverrideStatus] = useState<'available' | 'limited' | 'blocked'>('available');

  const getAuthHeaders = (): Record<string, string> => {
    const token = getStoredAdminSession()?.token || 'phx_token_admin_awalgsm';
    return {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    };
  };

  const loadAvailability = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/availability', { headers: getAuthHeaders() });
      const data = await res.json();
      if (res.ok && data.ok) {
        setAvailability(data.data);
      }
    } catch {
      setErrorMsg('Failed to load availability schedule.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAvailability();
  }, []);

  const handleApplyBulk = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/admin/availability/bulk', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          tours: [selectedTourId],
          dateFrom,
          dateTo,
          timeSlots: ['all_slots'],
          status: bulkStatus,
          capacity,
          name: scheduleName,
        }),
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        setAvailability(data.data);
        setStatusMsg(data.message);
      } else {
        setErrorMsg(data.error || 'Failed to apply bulk schedule.');
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'Error applying schedule.');
    }
  };

  const handleSingleOverride = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/admin/availability/toggle', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          tourId: overrideTourId,
          date: overrideDate,
          timeSlot: 'all',
          status: overrideStatus,
          capacity,
        }),
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        setAvailability(data.data);
        setStatusMsg(data.message);
      } else {
        setErrorMsg(data.error || 'Failed to update date override.');
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'Error updating override.');
    }
  };

  const handleReset = async () => {
    setStatusMsg(null);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/admin/availability/reset', {
        method: 'POST',
        headers: getAuthHeaders(),
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        setAvailability(data.data);
        setStatusMsg(data.message);
      }
    } catch {
      setErrorMsg('Failed to reset availability.');
    }
  };

  const overrides = Object.values(availability?.dateOverrides || {}) as any[];
  const schedules = (availability?.bulkSchedules || []) as any[];

  return (
    <div className="space-y-6">
      <div className="bg-[#1B1712] p-4 sm:p-6 rounded-2xl border border-[#2E2820] shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="min-w-0">
          <h3 className="font-serif font-bold text-lg sm:text-xl text-[#EDE6DA]">
            Tours Availability &amp; Bulk Slot Engine
          </h3>
          <p className="text-xs text-[#B8AB98] mt-1">
            Control open, limited, and blocked dates across desert safaris, buggies, quads, and city tours.
          </p>
        </div>
        <button
          type="button"
          onClick={handleReset}
          className="px-4 py-2.5 min-h-[40px] rounded-lg bg-[#1B1712] hover:bg-[#1B1712] text-[#C9A24B] text-xs font-bold cursor-pointer shrink-0 self-start sm:self-auto"
        >
          Reset to Open Season
        </button>
      </div>

      {statusMsg && (
        <div className="p-3 rounded-xl bg-[#16211A] border border-[#2A3A2E] text-emerald-300 text-xs font-semibold">
          {statusMsg}
        </div>
      )}
      {errorMsg && (
        <div className="p-3 rounded-xl bg-[#2A1714] border border-[#40231E] text-red-300 text-xs font-semibold">
          {errorMsg}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <form
          onSubmit={handleApplyBulk}
          className="bg-[#1B1712] p-4 sm:p-6 rounded-2xl border border-[#2E2820] shadow-xs space-y-4 min-w-0"
        >
          <h4 className="font-bold text-sm text-[#EDE6DA]">Bulk Date Range Availability</h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-[11px] font-bold uppercase text-[#B8AB98] mb-1">
                Rule Label
              </label>
              <input
                type="text"
                value={scheduleName}
                onChange={(e) => setScheduleName(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#2E2820] text-xs text-[#EDE6DA]"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-[11px] font-bold uppercase text-[#B8AB98] mb-1">
                Tour Selection
              </label>
              <select
                value={selectedTourId}
                onChange={(e) => setSelectedTourId(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#2E2820] text-xs text-[#EDE6DA] bg-[#1B1712]"
              >
                <option value="all">All Tours &amp; Experiences</option>
                {experiences.map((exp) => (
                  <option key={exp.id} value={exp.id}>
                    {exp.title}
                  </option>
                ))}
              </select>
            </div>
            <div className="min-w-0">
              <label className="block text-[11px] font-bold uppercase text-[#B8AB98] mb-1">
                Date From
              </label>
              <input
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                className="w-full min-w-0 max-w-full appearance-none px-3 py-2 rounded-lg border border-[#2E2820] text-xs text-[#EDE6DA] bg-[#1B1712]"
              />
            </div>
            <div className="min-w-0">
              <label className="block text-[11px] font-bold uppercase text-[#B8AB98] mb-1">
                Date To
              </label>
              <input
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                className="w-full min-w-0 max-w-full appearance-none px-3 py-2 rounded-lg border border-[#2E2820] text-xs text-[#EDE6DA] bg-[#1B1712]"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase text-[#B8AB98] mb-1">
                Status
              </label>
              <select
                value={bulkStatus}
                onChange={(e) => setBulkStatus(e.target.value as any)}
                className="w-full px-3 py-2 rounded-lg border border-[#2E2820] text-xs text-[#EDE6DA] bg-[#1B1712]"
              >
                <option value="available">Available</option>
                <option value="limited">Limited Seats</option>
                <option value="blocked">Blocked / Sold Out</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase text-[#B8AB98] mb-1">
                Slot Capacity
              </label>
              <input
                type="number"
                min={1}
                value={capacity}
                onChange={(e) => setCapacity(Number(e.target.value) || 60)}
                className="w-full px-3 py-2 rounded-lg border border-[#2E2820] text-xs text-[#EDE6DA]"
              />
            </div>
          </div>
          <button
            type="submit"
            className="w-full sm:w-auto px-5 py-2.5 min-h-[44px] rounded-lg bg-[#8A6D2F] hover:bg-[#8A6D2F] text-white text-xs font-bold uppercase tracking-wider cursor-pointer"
          >
            Apply Bulk Schedule
          </button>
        </form>

        <form
          onSubmit={handleSingleOverride}
          className="bg-[#1B1712] p-4 sm:p-6 rounded-2xl border border-[#2E2820] shadow-xs space-y-4 min-w-0"
        >
          <h4 className="font-bold text-sm text-[#EDE6DA]">Single-Day Override</h4>
          <div className="space-y-3">
            <div>
              <label className="block text-[11px] font-bold uppercase text-[#B8AB98] mb-1">
                Tour
              </label>
              <select
                value={overrideTourId}
                onChange={(e) => setOverrideTourId(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#2E2820] text-xs text-[#EDE6DA] bg-[#1B1712]"
              >
                <option value="all">All Tours</option>
                {experiences.map((exp) => (
                  <option key={exp.id} value={exp.id}>
                    {exp.title}
                  </option>
                ))}
              </select>
            </div>
            <div className="min-w-0">
              <label className="block text-[11px] font-bold uppercase text-[#B8AB98] mb-1">
                Date
              </label>
              <input
                type="date"
                value={overrideDate}
                onChange={(e) => setOverrideDate(e.target.value)}
                className="w-full min-w-0 max-w-full appearance-none px-3 py-2 rounded-lg border border-[#2E2820] text-xs text-[#EDE6DA] bg-[#1B1712]"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase text-[#B8AB98] mb-1">
                Override Status
              </label>
              <select
                value={overrideStatus}
                onChange={(e) => setOverrideStatus(e.target.value as any)}
                className="w-full px-3 py-2 rounded-lg border border-[#2E2820] text-xs text-[#EDE6DA] bg-[#1B1712]"
              >
                <option value="available">Available</option>
                <option value="limited">Limited</option>
                <option value="blocked">Blocked / Sold Out</option>
              </select>
            </div>
          </div>
          <button
            type="submit"
            className="w-full sm:w-auto px-5 py-2.5 min-h-[44px] rounded-lg bg-[#100E0A] hover:bg-[#211B14] text-white text-xs font-bold uppercase tracking-wider cursor-pointer"
          >
            Save Date Override
          </button>
        </form>
      </div>

      {/* Active Rules Summary */}
      <div className="bg-[#1B1712] p-4 sm:p-6 rounded-2xl border border-[#2E2820] shadow-xs space-y-4">
        <h4 className="font-bold text-sm text-[#EDE6DA]">
          Active Schedules ({schedules.length}) &amp; Overrides ({overrides.length})
        </h4>
        {loading ? (
          <p className="text-xs text-[#A79A86]">Loading availability rules...</p>
        ) : (
          <div className="space-y-2 text-xs">
            {schedules.map((s) => (
              <div
                key={s.id}
                className="p-3 rounded-xl bg-[#14110C] border border-[#3A3122]/70 flex flex-wrap items-center justify-between gap-2"
              >
                <div>
                  <span className="font-bold text-[#EDE6DA]">{s.name}</span>
                  <span className="text-[#A79A86] ml-2">
                    ({s.dateFrom} to {s.dateTo})
                  </span>
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-[#1B1712] border border-[#2E2820] font-bold uppercase text-[10px]">
                  {s.status} • Cap {s.capacity}
                </span>
              </div>
            ))}
            {overrides.map((ov, idx) => (
              <div
                key={idx}
                className="p-3 rounded-xl bg-[#1B1712] border border-[#2E2820] flex flex-wrap items-center justify-between gap-2"
              >
                <span className="font-semibold text-[#EDE6DA]">
                  {ov.date} • {ov.tourId}
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-[#1B1712] border border-[#2E2820] font-bold uppercase text-[10px]">
                  {ov.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
