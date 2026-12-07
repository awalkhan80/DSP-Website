import React, { useState } from 'react';
import { Currency } from '../types';
import { CURRENCY_RATES } from '../data/safaris';
import { WhatsAppLogo } from './icons/WhatsAppLogo';
import { PhoenixLogo } from './icons/PhoenixLogo';
import { MaterialIcon } from './icons/MaterialIcon';

interface HeaderProps {
  currency: Currency;
  onCurrencyChange: (c: Currency) => void;
  onOpenBooking: (experienceId?: string) => void;
  onOpenWhatsApp: () => void;
  activeSection: string;
  onNavigate: (sectionId: string) => void;
  onOpenAdmin?: () => void;
  isAdminLoggedIn?: boolean;
  announcementText?: string;
  showAnnouncement?: boolean;
  phone?: string;
}

export const Header: React.FC<HeaderProps> = ({
  currency,
  onCurrencyChange,
  onOpenBooking,
  onOpenWhatsApp,
  activeSection,
  onNavigate,
  onOpenAdmin,
  isAdminLoggedIn = false,
  announcementText,
  showAnnouncement = true,
  phone = '+971 56 150 5270',
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [currencyDropdownOpen, setCurrencyDropdownOpen] = useState(false);
  const [destinationsOpen, setDestinationsOpen] = useState(false);

  // Clean announcement ticker to ensure no DTCM licensed wording appears
  const cleanAnnouncement = (announcementText || '')
    .replace(/DTCM\s*(?:-|\s*Licensed\s*)?Operator\s*•?\s*/gi, 'Direct Tour Operator • ')
    .replace(/DTCM\s*Licensed\s*/gi, '')
    .trim();

  const navItems = [
    { id: 'home', label: 'Home', isDropdown: false },
    { id: 'destinations', label: 'Destinations', isDropdown: true },
    { id: 'quad-and-buggy-rentals', label: 'Tours', isDropdown: true },
    { id: 'about-experience', label: 'About Us', isDropdown: false },
    { id: 'services', label: 'Services', isDropdown: false },
    { id: 'reviews', label: 'Reviews', isDropdown: false },
    { id: 'faqs', label: 'Contact Us', isDropdown: false },
  ];

  const destinationDropdownItems = [
    { id: 'evening-desert-safari', label: 'Lahbab Red Dunes', desc: 'Dune Bashing & 5-Star Camp' },
    { id: 'can-am-buggy-safari', label: 'Dune Buggy Arena', desc: '1000cc Can-Am Maverick Rentals' },
    { id: 'quad-bike-atv', label: 'Quad Biking Dunes', desc: 'Yamaha 250cc & 350cc ATVs' },
    { id: 'dubai-half-day-city-tour', label: 'Dubai City & Marina', desc: 'Burj Khalifa, Souks & Creek' },
    { id: 'abu-dhabi-tour-from-dubai', label: 'Abu Dhabi Grand Mosque', desc: 'Palace & Ferrari World' },
  ];

  return (
    <header className="fixed top-0 w-full z-50 transition-all duration-300">
      {/* Top Announcement Ticker Bar */}
      {showAnnouncement && (
        <div className="bg-[#071727] text-stone-300 text-[11px] font-semibold py-1.5 px-4 sm:px-8 lg:px-16 border-b border-sky-950/80 hidden md:block">
          <div className="max-w-[1440px] mx-auto flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
              <span className="tracking-wide">
                {cleanAnnouncement ||
                  'Direct Tour Operator • Free Home & Hotel Pickup Across Dubai • Located at DAMAC XL Tower, Business Bay'}
              </span>
            </div>
            <div className="flex items-center gap-5">
              <span className="flex items-center gap-1.5 text-stone-300">
                <MaterialIcon name="verified" className="text-[15px] text-[#38BDF8]" />
                Official Luxury Operator
              </span>
              <span className="flex items-center gap-1.5 text-stone-300">
<MaterialIcon name="schedule" className="text-[15px] text-amber-400" />
                24/7 Concierge: {phone}
              </span>

              {onOpenAdmin && (
                <button
                  type="button"
                  onClick={onOpenAdmin}
                  className="flex items-center gap-1 text-stone-300 hover:text-white bg-white/10 hover:bg-white/20 px-2 py-0.5 rounded text-[10px] font-semibold transition-colors cursor-pointer"
                  title="Direct Admin Portal"
                >
                  <MaterialIcon name="lock" className="text-[12px] text-amber-300" />
                  <span>{isAdminLoggedIn ? 'Dashboard' : 'Admin'}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Main Navbar (Deep Navy matching reference design) */}
      <div className="bg-[#0B1E33]/95 backdrop-blur-xl border-b border-sky-900/40 shadow-xl">
        <div className="h-16 sm:h-20 max-w-[1440px] mx-auto px-3 sm:px-8 lg:px-12 xl:px-16 flex items-center justify-between gap-2">
          {/* Brand Logo */}
          <div className="flex items-center min-w-0 shrink-0">
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                if (window.location.pathname !== '/') {
                  window.history.pushState({}, '', '/');
                  window.dispatchEvent(new PopStateEvent('popstate'));
                }
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="flex items-center group cursor-pointer"
            >
              <PhoenixLogo className="h-8 sm:h-10 lg:h-11 w-auto" />
            </a>
          </div>

          {/* Desktop Navigation Links (Matches reference design) */}
          <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-4 xl:gap-7">
            {navItems.map((item) => {
              const isActive = activeSection === item.id;
              if (item.isDropdown && item.id === 'destinations') {
                return (
                  <div
                    key={item.id}
                    className="relative"
                    onMouseEnter={() => setDestinationsOpen(true)}
                    onMouseLeave={() => setDestinationsOpen(false)}
                  >
                    <button
                      type="button"
                      aria-haspopup="menu"
                      aria-expanded={destinationsOpen}
                      onClick={() => onNavigate('destinations')}
                      className={`flex items-center gap-1 text-xs xl:text-sm font-semibold transition-colors py-2 whitespace-nowrap cursor-pointer ${
                        isActive ? 'text-[#38BDF8]' : 'text-stone-200 hover:text-white'
                      }`}
                    >
                      <span>{item.label}</span>
                      <MaterialIcon name="keyboard_arrow_down" className="text-[16px] text-stone-300" />
                    </button>

                    {/* Dropdown Menu */}
                    {destinationsOpen && (
                      <div className="absolute left-0 top-full pt-1 w-64 z-50">
                        <div className="bg-[#0B1E33] border border-sky-900/60 rounded-2xl shadow-2xl p-2 space-y-1">
                          {destinationDropdownItems.map((dest) => (
                            <button
                              key={dest.id}
                              type="button"
                              onClick={() => {
                                onOpenBooking(dest.id);
                                setDestinationsOpen(false);
                              }}
                              className="w-full text-left px-3 py-2 rounded-xl hover:bg-white/10 transition-colors flex flex-col group cursor-pointer"
                            >
                              <span className="text-xs font-bold text-white group-hover:text-[#38BDF8]">
                                {dest.label}
                              </span>
                              <span className="text-[10px] text-stone-300">{dest.desc}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              }

              return (
                <button
                  key={item.id}
                  onClick={() => {
                    if (item.id === 'home') {
                      if (window.location.pathname !== '/') {
                        window.history.pushState({}, '', '/');
                        window.dispatchEvent(new PopStateEvent('popstate'));
                      }
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    } else {
                      onNavigate(item.id);
                    }
                  }}
                  className={`flex items-center gap-1 text-xs xl:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    isActive ? 'text-[#38BDF8] font-bold' : 'text-stone-200 hover:text-white'
                  }`}
                >
                  <span>{item.label}</span>
                  {item.isDropdown && (
                    <MaterialIcon name="keyboard_arrow_down" className="text-[16px] text-stone-300" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right Action Cluster */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 lg:gap-3 shrink-0">
            {/* Currency Selector */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setCurrencyDropdownOpen(!currencyDropdownOpen)}
                aria-label="Select currency"
                aria-haspopup="listbox"
                aria-expanded={currencyDropdownOpen}
                className="flex items-center gap-1 bg-white/10 hover:bg-white/15 px-2.5 sm:px-3 min-h-[40px] sm:min-h-[36px] rounded-full text-xs font-bold text-white transition-all cursor-pointer whitespace-nowrap"
              >
                <span>{currency === 'USD' ? '🇺🇸' : currency === 'AED' ? '🇦🇪' : currency === 'GBP' ? '🇬🇧' : currency === 'EUR' ? '🇪🇺' : '🌐'}</span>
                <span>{currency}</span>
                <MaterialIcon name="keyboard_arrow_down" className="text-[16px] text-stone-300" />
              </button>
              {currencyDropdownOpen && (
                <div className="absolute right-0 mt-2 w-28 bg-[#0B1E33] border border-sky-900/60 rounded-xl shadow-2xl py-1 z-50">
                  {(Object.keys(CURRENCY_RATES) as Currency[]).map((curr) => (
                    <button
                      key={curr}
                      onClick={() => {
                        onCurrencyChange(curr);
                        setCurrencyDropdownOpen(false);
                      }}
                      className={`w-full text-left px-3 py-2.5 text-xs flex items-center justify-between hover:bg-white/10 cursor-pointer ${
                        currency === curr ? 'font-bold text-[#38BDF8] bg-white/5' : 'text-stone-200'
                      }`}
                    >
                      <span>{curr}</span>
                      <span className="text-[10px] text-stone-300">{CURRENCY_RATES[curr].symbol}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Quick Search / Inquiry Icon (Tablet & Desktop) */}
            <button
              type="button"
              onClick={onOpenWhatsApp}
              title="Search & Quick Inquiry"
              aria-label="Quick inquiry"
              className="hidden sm:flex w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 text-white items-center justify-center transition-colors cursor-pointer shrink-0"
            >
              <MaterialIcon name="search" className="text-[18px]" />
            </button>

            {/* Plan Your Trip Button (Hidden on <640px so 320px-430px header stays spacious; prominent in drawer & hero) */}
            <button
              type="button"
              onClick={() => onOpenBooking()}
              className="hidden sm:inline-flex items-center justify-center px-4 md:px-5 py-2.5 rounded-full bg-[#0066CC] hover:bg-[#0052A3] text-white text-xs md:text-sm font-bold shadow-lg shadow-sky-500/25 hover:shadow-sky-500/40 active:scale-98 transition-all cursor-pointer whitespace-nowrap"
            >
              Plan Your Trip
            </button>

            {/* Mobile Menu Hamburger */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-stone-200 hover:text-white hover:bg-white/10 focus:outline-none cursor-pointer"
              aria-label="Toggle menu"
              aria-expanded={mobileMenuOpen}
            >
              <MaterialIcon name={mobileMenuOpen ? 'close' : 'menu'} className="text-[24px]" />
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-[#0B1E33] border-b border-sky-900/60 px-4 sm:px-6 py-4 shadow-2xl space-y-3 animate-in fade-in slide-in-from-top-4 duration-200 text-white max-h-[calc(100dvh-4rem)] overflow-y-auto">
          <div className="flex items-center justify-between pb-3 border-b border-white/10 gap-2">
            <span className="text-xs font-bold text-stone-300 uppercase tracking-wider">Navigation</span>
            <div className="flex items-center gap-2">
              <label htmlFor="mobile-currency-select" className="text-xs text-stone-300">Currency:</label>
              <select
                id="mobile-currency-select"
                aria-label="Select currency"
                value={currency}
                onChange={(e) => onCurrencyChange(e.target.value as Currency)}
                className="text-xs font-bold bg-white/10 border border-white/20 rounded-lg px-2.5 py-1.5 text-white min-h-[36px]"
              >
                {(Object.keys(CURRENCY_RATES) as Currency[]).map((curr) => (
                  <option key={curr} value={curr} className="bg-[#0B1E33] text-white">
                    {curr} ({CURRENCY_RATES[curr].symbol})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <nav aria-label="Mobile navigation" className="space-y-1">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  if (item.id === 'home') {
                    if (window.location.pathname !== '/') {
                      window.history.pushState({}, '', '/');
                      window.dispatchEvent(new PopStateEvent('popstate'));
                    }
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  } else {
                    onNavigate(item.id);
                  }
                  setMobileMenuOpen(false);
                }}
                className={`flex items-center justify-between w-full text-left px-3 min-h-[44px] rounded-xl font-semibold text-sm transition-colors cursor-pointer ${
                  activeSection === item.id
                    ? 'bg-white/10 text-[#38BDF8]'
                    : 'text-stone-200 hover:text-[#38BDF8] hover:bg-white/5'
                }`}
              >
                <span>{item.label}</span>
                <MaterialIcon name="chevron_right" className="text-[18px] text-stone-300" />
              </button>
            ))}
          </nav>

          {/* Quick Destinations Shortcut Grid */}
          <div className="pt-2 border-t border-white/10">
            <span className="text-[10px] font-bold text-stone-300 uppercase tracking-wider block mb-2 px-1">
              Quick Book Popular Tours
            </span>
            <div className="grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-2 gap-1.5">
              {destinationDropdownItems.map((dest) => (
                <button
                  key={dest.id}
                  type="button"
                  onClick={() => {
                    onOpenBooking(dest.id);
                    setMobileMenuOpen(false);
                  }}
                  className="text-left px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 transition-colors flex flex-col cursor-pointer"
                >
                  <span className="text-xs font-bold text-white">{dest.label}</span>
                  <span className="text-[10px] text-stone-300 truncate">{dest.desc}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="pt-3 border-t border-white/10 flex flex-col gap-2.5">
            <button
              type="button"
              onClick={() => {
                onOpenBooking();
                setMobileMenuOpen(false);
              }}
              className="w-full min-h-[48px] py-3 rounded-full bg-[#0066CC] hover:bg-[#0052A3] text-white font-bold text-sm text-center shadow-md transition-all cursor-pointer"
            >
              Plan Your Trip Now
            </button>
            <button
              type="button"
              onClick={() => {
                onOpenWhatsApp();
                setMobileMenuOpen(false);
              }}
              className="flex items-center justify-center gap-2 min-h-[44px] py-2.5 rounded-full bg-[#15803D] hover:bg-[#166534] text-white font-semibold text-sm transition-colors cursor-pointer"
            >
              <WhatsAppLogo className="w-5 h-5" />
              <span>WhatsApp VIP Concierge</span>
            </button>
            {onOpenAdmin && (
              <button
                type="button"
                onClick={() => {
                  onOpenAdmin();
                  setMobileMenuOpen(false);
                }}
                className="flex items-center justify-center gap-1.5 min-h-[40px] py-2 rounded-full bg-white/10 hover:bg-white/15 text-stone-200 text-xs font-semibold transition-colors cursor-pointer"
              >
                <MaterialIcon name="lock" className="text-[16px] text-amber-300" />
                <span>{isAdminLoggedIn ? 'Operator Dashboard' : 'Operator Admin Portal'}</span>
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
