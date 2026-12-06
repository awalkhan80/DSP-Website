import React from 'react';

interface PhoenixLogoProps {
  className?: string;
  variant?: 'full' | 'icon' | 'white' | 'dark';
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

export const PhoenixLogo: React.FC<PhoenixLogoProps> = ({
  className = 'h-11 w-auto',
}) => {
  return (
    <div className="inline-flex items-center bg-transparent shrink-0 select-none">
      <img
        src="/assets/aistudio/Phoenix_Logo_4c3d52f8.svg"
        alt="The Phoenix Travel & Tours Dubai"
        width={402}
        height={136}
        className={`object-contain block bg-transparent mix-blend-screen ${className}`}
        loading="eager"
        decoding="async"
      />
    </div>
  );
};
