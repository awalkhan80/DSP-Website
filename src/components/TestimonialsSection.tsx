import React from 'react';
import { TestimonialAvatarItem } from '../types';
import { MaterialIcon } from './icons/MaterialIcon';

interface TestimonialsSectionProps {
  onOpenWriteReview?: () => void;
  onSeeMoreReviews?: () => void;
  avatarOverrides?: Record<string, TestimonialAvatarItem>;
}

export const TestimonialsSection: React.FC<TestimonialsSectionProps> = ({
  onOpenWriteReview,
  onSeeMoreReviews,
  avatarOverrides,
}) => {
  const reviews = [
    {
      id: 'rev-1',
      stars: 5,
      quote:
        'The Phoenix Tours made our Dubai trip absolutely unforgettable. Everything from the red dune bashing to the live camp BBQ was perfectly planned!',
      author: 'Sarah M.',
      country: 'USA',
      flag: '🇺🇸',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
    },
    {
      id: 'rev-2',
      stars: 5,
      quote:
        'Amazing service, great communication, and the best direct travel deals. Zero deposit required — we paid directly on arrival. Highly recommended!',
      author: 'James T.',
      country: 'California, USA',
      flag: '🇺🇸',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    },
    {
      id: 'rev-3',
      stars: 5,
      quote:
        'From start to finish, our experience was flawless. The driver was so polite and the Can-Am buggies were incredible. The team truly cares about their customers.',
      author: 'Emily R.',
      country: 'London, UK',
      flag: '🇬🇧',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    },
  ];

  return (
    <section id="testimonials" className="w-full py-12 sm:py-20 bg-[#F8FAFC] border-b border-[#2E2820]/60 scroll-mt-20">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-16">
        {/* Header Row */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 sm:mb-10 gap-4">
          <div className="min-w-0">
            <span className="text-xs font-bold text-[#C9A24B] uppercase tracking-widest block mb-1">
              TESTIMONIALS
            </span>
            <h2 className="text-2xl sm:text-4xl font-serif font-bold text-[#EDE6DA] tracking-tight">
              What Our Travelers Say
            </h2>
            <p className="text-sm text-[#B8AB98] mt-1 max-w-xl">
              Real feedback from guests who explored Dubai with our direct fleet and guides.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {onOpenWriteReview && (
              <button
                type="button"
                onClick={onOpenWriteReview}
                className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-full border border-[#3A3122] hover:border-[#C9A24B] bg-[#1B1712] text-xs font-bold text-[#CFC4B2] hover:text-[#C9A24B] transition-all cursor-pointer shadow-xs"
              >
                <MaterialIcon name="rate_review" className="text-[16px] text-[#C9A24B]" />
                <span>Write a Review</span>
              </button>
            )}
            <button
              type="button"
              onClick={onSeeMoreReviews}
              className="inline-flex items-center gap-1.5 min-h-[44px] text-xs sm:text-sm font-bold text-[#C9A24B] hover:text-[#C9A24B] transition-colors cursor-pointer group"
            >
              <span>See More Reviews</span>
              <MaterialIcon name="arrow_forward" className="text-[18px] group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </div>

        {/* 3 Review Cards (Matches reference design) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
          {reviews.map((rev) => {
            const avatarSrc = avatarOverrides?.[rev.id]?.avatar || rev.avatar;
            return (
              <div
                key={rev.id}
                className="bg-[#1B1712] p-5 sm:p-7 rounded-2xl border border-[#2E2820]/80 shadow-xs hover:shadow-lg transition-all flex flex-col justify-between min-w-0"
              >
                <div>
                  {/* 5 Gold Stars */}
                  <div className="flex items-center gap-1 text-amber-400 mb-3">
                    {[...Array(rev.stars)].map((_, i) => (
                      <MaterialIcon name="star" key={i} className="text-[18px]" style={{ fontVariationSettings:"'FILL' 1" }} />
                    ))}
                  </div>

                  {/* Quote */}
                  <p className="text-xs sm:text-sm text-[#CFC4B2] leading-relaxed italic mb-6">
                    &ldquo;{rev.quote}&rdquo;
                  </p>
                </div>

                {/* Reviewer Info Row */}
                <div className="flex items-center gap-3.5 pt-4 border-t border-[#2E2820]">
                  <img
                    src={avatarSrc}
                    alt={rev.author}
                    width={44}
                    height={44}
                    className="w-11 h-11 rounded-full object-cover border-2 border-[#2E2820] shrink-0"
                    loading="lazy"
                    decoding="async"
                  />
                <div>
                  <div className="text-sm font-bold text-[#EDE6DA] leading-tight">{rev.author}</div>
                  <div className="text-xs text-[#B8AB98] flex items-center gap-1 mt-0.5">
                    <span>{rev.flag}</span>
                    <span>{rev.country}</span>
                  </div>
                </div>
              </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
