import React, { useState } from 'react';
import { Review } from '../types';
import { MaterialIcon } from './icons/MaterialIcon';

interface ReviewModalProps {
  onClose: () => void;
  onSubmitReview: (review: Review) => void;
}

export const ReviewModal: React.FC<ReviewModalProps> = ({ onClose, onSubmitReview }) => {
  const [author, setAuthor] = useState('');
  const [location, setLocation] = useState('');
  const [experienceType, setExperienceType] = useState('Evening Desert Safari');
  const [rating, setRating] = useState(5);
  const [content, setContent] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!author.trim() || !content.trim()) return;

    const initial = author.trim().charAt(0).toUpperCase();
    const newRev: Review = {
      id: 'rev-' + Date.now(),
      author: author.trim(),
      location: location.trim() || 'Dubai Visitor',
      experienceType,
      rating,
      date: 'Just now',
      content: `"${content.trim()}"`,
      avatarInitial: initial,
      avatarBg: 'bg-[#2A2118] text-[#C9A24B]',
      verified: true,
    };

    onSubmitReview(newRev);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-200">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="review-modal-title"
        className="bg-[#14110C] rounded-t-2xl sm:rounded-3xl border border-[#3A3122]/80 shadow-2xl max-w-lg w-full max-h-[92dvh] flex flex-col overflow-hidden text-[#EDE6DA] relative"
      >
        <div className="bg-gradient-to-r from-[#8A6D2F] to-[#8A6D2F] text-white px-4 sm:px-6 py-4 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <MaterialIcon name="reviews" className="text-[24px] shrink-0" />
            <div className="min-w-0">
              <h2 id="review-modal-title" className="font-serif font-bold text-base sm:text-lg truncate">Write a Google Review</h2>
              <span className="text-[11px] text-amber-100 uppercase tracking-widest font-semibold block truncate">
                Desert Safari Dubai - The Phoenix
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close review form"
            className="w-10 h-10 rounded-full bg-white/20 hover:bg-white/30 text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <MaterialIcon name="close" className="text-[20px]" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-4 flex-1 overflow-y-auto pb-safe">
          <div>
            <span id="review-star-rating-label" className="text-xs font-bold text-[#CFC4B2] block mb-1">Star Rating</span>
            <div role="group" aria-labelledby="review-star-rating-label" className="flex items-center gap-1 text-[#C9A24B]">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  aria-label={`Rate ${star} star${star > 1 ? 's' : ''}`}
                  aria-pressed={star <= rating}
                  onClick={() => setRating(star)}
                  className="p-1 hover:scale-110 transition-transform cursor-pointer"
                >
                  <MaterialIcon name="star" className="text-[30px]" style={{ fontVariationSettings: star <= rating ?"'FILL' 1" :"'FILL' 0" }} />
                </button>
              ))}
              <span className="text-sm font-bold text-[#CFC4B2] ml-2">{rating}.0 / 5.0</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="review-author" className="text-xs font-bold text-[#CFC4B2] block mb-1">
                Your Name <span className="text-red-400">*</span>
              </label>
              <input
                id="review-author"
                type="text"
                required
                placeholder="e.g. Sarah Jenkins"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                className="w-full text-sm p-2.5 rounded-lg border border-[#2E2820] bg-[#1B1712] focus:border-[#C9A24B] outline-none"
              />
            </div>
            <div>
              <label htmlFor="review-location" className="text-xs font-bold text-[#CFC4B2] block mb-1">
                Origin / Country
              </label>
              <input
                id="review-location"
                type="text"
                placeholder="e.g. Sydney, Australia"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full text-sm p-2.5 rounded-lg border border-[#2E2820] bg-[#1B1712] focus:border-[#C9A24B] outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="review-experience" className="text-xs font-bold text-[#CFC4B2] block mb-1">Safari Experience</label>
            <select
              id="review-experience"
              value={experienceType}
              onChange={(e) => setExperienceType(e.target.value)}
              className="w-full text-sm p-2.5 rounded-lg border border-[#2E2820] bg-[#1B1712] focus:border-[#C9A24B] outline-none"
            >
              <option value="Evening Desert Safari">Evening Desert Safari</option>
              <option value="Morning Desert Safari">Morning Desert Safari</option>
              <option value="Private VIP Safari">Private Desert Safari VIP</option>
              <option value="Can-Am Dune Buggy">Can-Am Dune Buggy 1000cc</option>
              <option value="Quad Bike ATV Rental">Quad Bike ATV Rental</option>
              <option value="Dubai Half-Day City Tour">Dubai Half-Day City Tour</option>
              <option value="Abu Dhabi City Tour">Abu Dhabi City Tour</option>
              <option value="Marina Luxury Dhow Cruise">Marina Luxury Dhow Cruise</option>
            </select>
          </div>

          <div>
            <label htmlFor="review-content" className="text-xs font-bold text-[#CFC4B2] block mb-1">
              Your Review / Feedback <span className="text-red-400">*</span>
            </label>
            <textarea
              id="review-content"
              required
              rows={4}
              placeholder="Tell other travelers about your dune bashing marshal, camp dinner quality, and overall service..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="w-full text-sm p-2.5 rounded-lg border border-[#2E2820] bg-[#1B1712] focus:border-[#C9A24B] outline-none resize-none"
            />
          </div>

          <div className="pt-3 flex items-center justify-end gap-2 border-t border-[#3A3122]">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] px-4 py-2 text-xs font-bold text-[#CFC4B2] hover:text-[#EDE6DA] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#8A6D2F] to-[#8A6D2F] hover:from-[#6E5626] hover:to-[#8A6D2F] text-white font-bold text-xs uppercase tracking-wider shadow-md shadow-black/20 cursor-pointer"
            >
              Post Review
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
