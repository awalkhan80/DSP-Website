import React from 'react';
import { GalleryStripPhoto } from '../types';
import { DEFAULT_PAGE_MEDIA } from '../data/pageMediaDefaults';
import { MaterialIcon } from './icons/MaterialIcon';

interface GalleryStripProps {
  photos?: GalleryStripPhoto[];
}

export const GalleryStrip: React.FC<GalleryStripProps> = ({ photos: photosProp }) => {
  const photos =
    photosProp && photosProp.length > 0 ? photosProp : DEFAULT_PAGE_MEDIA.galleryPhotos;

  return (
    <section className="w-full py-8 sm:py-10 bg-[#1B1712] border-b border-[#2E2820]/60 overflow-hidden">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-16 flex flex-col md:flex-row items-center justify-between gap-6">
        {/* 6 Thumbnail Row (Matches reference design) */}
        <div className="grid grid-cols-2 min-[420px]:grid-cols-3 sm:grid-cols-6 gap-2.5 sm:gap-3 flex-1 w-full">
          {photos.map((photo) => (
            <div
              key={photo.id}
              className="relative h-20 sm:h-24 rounded-xl sm:rounded-2xl overflow-hidden border border-[#2E2820] shadow-xs hover:shadow-md hover:scale-105 transition-all duration-300 group"
            >
              <img
                src={photo.url}
                alt={photo.title}
                width={300}
                height={200}
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                loading="lazy"
                decoding="async"
              />
              <div className="absolute inset-0 bg-black/20 group-hover:bg-transparent transition-colors"></div>
            </div>
          ))}
        </div>

        {/* Script Accent: Travel More ✈️ */}
        <div className="shrink-0 flex items-center justify-center md:pl-4">
          <div className="flex flex-col items-center select-none text-[#E3DACB]">
            <span className="text-2xl sm:text-3xl font-serif italic text-[#0B1E33] tracking-wide flex items-center gap-1.5" style={{ fontFamily: "'Playfair Display', Georgia, cursive" }}>
              Travel More <MaterialIcon name="flight" className="text-[20px] text-[#C9A24B] not-italic rotate-45" />
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};
