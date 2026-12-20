import React, { useState } from 'react';
import { Review } from '../types';
import { MaterialIcon } from './icons/MaterialIcon';

interface ReviewsSectionProps {
  reviews: Review[];
  onOpenWriteReview: () => void;
}

export const ReviewsSection: React.FC<ReviewsSectionProps> = ({ reviews, onOpenWriteReview }) => {
  const [filter, setFilter] = useState<string>('all');

  const filteredReviews = filter === 'all'
    ? reviews
    : reviews.filter((r) => r.experienceType.toLowerCase().includes(filter.toLowerCase()));

  return (
    <section id="reviews" className="w-full py-12 sm:py-16 bg-[#1B1712] scroll-mt-24">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-16">
        {/* Review Header Badge */}
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between mb-8 sm:mb-10 gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5 mb-1">
              <div className="flex text-[#F59E0B]">
                {[...Array(5)].map((_, i) => (
                  <MaterialIcon name="star" key={i} className="text-[20px] sm:text-[24px]" style={{ fontVariationSettings:"'FILL' 1" }} />
                ))}
              </div>
              <span className="text-base sm:text-xl text-[#EDE6DA] font-bold ml-1 font-serif">
                What guests say after the safari
              </span>
            </div>
            <h2 className="text-2xl sm:text-4xl text-[#EDE6DA] font-semibold font-serif">
              Verified Google Guest Experiences
            </h2>
            <p className="text-sm text-[#B8AB98] mt-1">
              Real testimonials from tourists and VIP clients exploring Dubai with The Phoenix.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 w-full sm:w-auto">
            <a
              className="min-h-[44px] px-4 py-2.5 rounded-full bg-[#1B1712] border border-[#2E2820] text-[#E3DACB] hover:text-[#C9A24B] flex items-center justify-center gap-2 text-xs font-semibold transition-colors shadow-sm"
              href="https://instagram.com"
              target="_blank"
              rel="noopener noreferrer"
            >
              <MaterialIcon name="photo_camera" className="text-[18px]" />
              <span>@phoenixdesertsafari</span>
            </a>
            <button
              type="button"
              onClick={onOpenWriteReview}
              className="min-h-[44px] px-4 py-2.5 rounded-full bg-gradient-to-r from-[#8A6D2F] to-[#8A6D2F] hover:from-[#6E5626] hover:to-[#8A6D2F] text-white flex items-center justify-center gap-2 text-xs font-bold shadow-md shadow-black/20 transition-all cursor-pointer"
            >
              <MaterialIcon name="reviews" className="text-[18px]" />
              <span>Write a Google Review</span>
            </button>
          </div>
        </div>

        {/* Filter tags */}
        <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-2 scrollbar-none">
          <span className="text-xs text-[#B8AB98] font-semibold uppercase tracking-wider mr-1 shrink-0">
            Filter:
          </span>
          {[
            { id: 'all', label: 'All Reviews' },
            { id: 'evening', label: 'Evening Safari' },
            { id: 'vip', label: 'VIP Private' },
            { id: 'buggy', label: 'Can-Am & Buggy' },
            { id: 'city', label: 'City Tours' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilter(tab.id)}
              className={`min-h-[40px] px-3.5 py-2 rounded-full text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                filter === tab.id
                  ? 'bg-[#100E0A] text-white font-bold'
                  : 'bg-[#171410]/80 text-[#CFC4B2] hover:bg-[#211B14]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Reviews Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
          {filteredReviews.map((rev) => (
            <div
              key={rev.id}
              className="p-5 sm:p-6 rounded-2xl bg-[#1B1712] border border-[#3A3122] flex flex-col justify-between shadow-[0_4px_16px_rgba(0,0,0,0.04)] hover:shadow-md transition-shadow min-w-0"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex text-[#F59E0B]">
                    {[...Array(rev.rating)].map((_, i) => (
                      <MaterialIcon name="star" key={i} className="text-[18px]" style={{ fontVariationSettings:"'FILL' 1" }} />
                    ))}
                  </div>
                  <span className="text-[11px] text-emerald-300 font-bold bg-[#16211A] px-2 py-0.5 rounded">
                    Verified Google Traveler
                  </span>
                </div>
                <p className="text-sm text-[#CFC4B2] italic leading-relaxed">{rev.content}</p>
              </div>

              <div className="pt-4 flex items-center gap-3 border-t border-[#2E2820] mt-4">
                <div
                  className={`w-10 h-10 rounded-full font-serif font-bold text-lg flex items-center justify-center shrink-0 ${rev.avatarBg}`}
                >
                  {rev.avatarInitial}
                </div>
                <div className="min-w-0">
                  <span className="text-xs text-[#EDE6DA] block font-bold truncate">
                    {rev.author}
                  </span>
                  <span className="text-[11px] text-[#B8AB98] truncate block">
                    {rev.location} • {rev.experienceType}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
