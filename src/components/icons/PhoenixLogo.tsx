import React from 'react';

interface PhoenixLogoProps {
  className?: string;
  variant?: 'full' | 'icon' | 'white' | 'dark';
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

/* Flat gold wordmark — replaces the illustrated badge, which mushed at
   header size and read as AI-generated. */
export const PhoenixLogo: React.FC<PhoenixLogoProps> = ({
  className = 'h-11 w-auto',
}) => {
  return (
    <span
      className={`inline-flex flex-col justify-center shrink-0 select-none leading-none ${className}`}
      role="img"
      aria-label="The Phoenix Travel and Tours Dubai"
    >
      <span className="font-serif font-bold tracking-[0.08em] text-[#C9A24B] text-lg sm:text-xl whitespace-nowrap">
        THE PHOENIX
      </span>
      <span className="mt-1 text-[8px] sm:text-[9px] font-semibold tracking-[0.32em] text-[#B8AB98] whitespace-nowrap">
        DESERT SAFARI DUBAI
      </span>
    </span>
  );
};
