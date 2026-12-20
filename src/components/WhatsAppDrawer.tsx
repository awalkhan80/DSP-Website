import React, { useState } from 'react';
import { MaterialIcon } from './icons/MaterialIcon';

interface WhatsAppDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onOpen: () => void;
}

export const WhatsAppDrawer: React.FC<WhatsAppDrawerProps> = ({ isOpen, onClose, onOpen }) => {
  const [customQuery, setCustomQuery] = useState('');

  const quickQueries = [
    'Check today\'s Evening Desert Safari availability',
    'Quote for Private Land Cruiser VIP Safari (up to 6 guests)',
    'Book Can-Am Buggy Maverick 1000cc for tomorrow',
    'Question about hotel pickup timings in Dubai Marina',
  ];

  const handleSend = (textToSend: string) => {
    const message = encodeURIComponent(
      `Hello Phoenix Desert Safari Concierge!\n\n${textToSend}`
    );
    window.open(`https://wa.me/971561505270?text=${message}`, '_blank');
  };

  return (
    <>
      {/* Floating Action Button at Bottom Right */}
      <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 flex flex-col items-end gap-2">
        {!isOpen && (
          <div className="hidden sm:flex items-center gap-2 bg-[#171410]/95 backdrop-blur-md px-3 py-1.5 rounded-full border border-[#3A3122] shadow-lg text-xs font-semibold text-[#E3DACB] animate-bounce duration-1000">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
            <span>24/7 VIP Concierge Online</span>
          </div>
        )}

        <button
          type="button"
          onClick={() => (isOpen ? onClose() : onOpen())}
          className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-gradient-to-r from-emerald-700 to-emerald-800 hover:from-emerald-800 hover:to-emerald-900 text-white shadow-xl shadow-emerald-600/30 flex items-center justify-center transition-all transform hover:scale-105 active:scale-95 cursor-pointer relative"
          aria-label="WhatsApp VIP Concierge"
        >
          <MaterialIcon name="chat" className="text-[24px] sm:text-[28px]" />
          <span className="absolute -top-1 -right-1 w-4 h-4 bg-[#8A6D2F] text-white text-[10px] font-bold rounded-full flex items-center justify-center">
            1
          </span>
        </button>
      </div>

      {/* Concierge Chat Popup Box */}
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="whatsapp-drawer-title"
          className="fixed bottom-20 left-3 right-3 sm:bottom-24 sm:left-auto sm:right-6 z-50 w-auto sm:w-96 bg-[#1B1712] rounded-2xl shadow-2xl border border-[#3A3122] overflow-hidden flex flex-col max-h-[75dvh] animate-in fade-in slide-in-from-bottom-5 duration-200"
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-emerald-700 to-teal-800 text-white p-3.5 sm:p-4 flex items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-3 min-w-0">
              <div className="relative shrink-0">
                <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center font-bold text-white">
                  <MaterialIcon name="support_agent" className="text-[22px]" />
                </div>
                <div className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-300 border-2 border-emerald-800"></div>
              </div>
              <div className="min-w-0">
                <h2 id="whatsapp-drawer-title" className="font-bold text-sm leading-tight truncate">Phoenix VIP Concierge</h2>
                <span className="text-[11px] text-emerald-100 flex items-center gap-1">
                  <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-300 animate-pulse shrink-0"></span>
                  <span className="truncate">Replies in &lt; 2 minutes</span>
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close WhatsApp Concierge"
              className="w-10 h-10 rounded-full bg-black/20 hover:bg-black/30 text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
            >
              <MaterialIcon name="close" className="text-[18px]" />
            </button>
          </div>

          {/* Body */}
          <div className="p-4 space-y-3 bg-[#14110C] flex-1 overflow-y-auto">
            {/* Operator greeting bubble */}
            <div className="bg-[#1B1712] p-3 rounded-2xl rounded-tl-xs border border-[#2E2820] text-xs text-[#E3DACB] space-y-1 shadow-2xs">
              <p className="font-semibold text-[#EDE6DA]">
                Marhaba! Welcome to The Phoenix Desert Safari Dubai.
              </p>
              <p className="text-[#B8AB98]">
                I am your direct safari marshal and guest coordinator at our Business Bay office. How
                may I assist your Arabian adventure today?
              </p>
              <span className="text-[10px] text-[#B8AB98] block text-right">Just now</span>
            </div>

            {/* Quick action buttons */}
            <div className="space-y-1.5 pt-1">
              <span className="text-[10px] uppercase font-bold text-[#B8AB98] block tracking-wider">
                Frequent Inquiries:
              </span>
              {quickQueries.map((query, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSend(query)}
                  className="w-full min-h-[44px] text-left text-xs bg-[#1B1712] hover:bg-[#241E16] p-2.5 rounded-xl border border-[#2E2820] text-[#E3DACB] transition-colors flex items-center justify-between gap-2 group cursor-pointer"
                >
                  <span className="min-w-0 flex-1 leading-snug">{query}</span>
                  <MaterialIcon name="arrow_forward" className="text-[16px] text-[#B8AB98] group-hover:text-emerald-700 shrink-0" />
                </button>
              ))}
            </div>

            {/* Custom input */}
            <div className="pt-2">
              <div className="flex items-center gap-1 bg-[#1B1712] border border-[#2E2820] rounded-xl p-1 shadow-2xs">
                <input
                  type="text"
                  aria-label="Type your WhatsApp inquiry"
                  placeholder="Type inquiry here..."
                  value={customQuery}
                  onChange={(e) => setCustomQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && customQuery.trim()) {
                      handleSend(customQuery);
                    }
                  }}
                  className="w-full min-w-0 text-xs px-2 py-2 outline-none text-[#E3DACB]"
                />
                <button
                  type="button"
                  onClick={() => customQuery.trim() && handleSend(customQuery)}
                  aria-label="Send WhatsApp Inquiry"
                  className="w-10 h-10 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white flex items-center justify-center shrink-0 cursor-pointer"
                >
                  <MaterialIcon name="send" className="text-[16px]" />
                </button>
              </div>
            </div>

            {/* Direct Call Alternative */}
            <div className="text-center pt-1">
              <a
                href="tel:0561505270"
                className="min-h-[36px] text-[11px] font-bold text-[#C9A24B] hover:underline flex items-center justify-center gap-1"
              >
                <MaterialIcon name="call" className="text-[14px]" />
                <span>Prefer a quick phone call? 056 150 5270</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
