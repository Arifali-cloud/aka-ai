import React from 'react';

interface MascotAvatarProps {
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  pulsing?: boolean;
  className?: string;
}

const SIZE_MAP = {
  xs: 'w-7 h-7',
  sm: 'w-9 h-9',
  md: 'w-11 h-11',
  lg: 'w-14 h-14',
  xl: 'w-16 h-16 sm:w-20 sm:h-20',
};

export const MascotAvatar: React.FC<MascotAvatarProps> = ({
  size = 'md',
  pulsing = false,
  className = '',
}) => {
  return (
    <div className={`relative inline-flex shrink-0 ${className}`}>
      <div
        className={`${SIZE_MAP[size]} rounded-full overflow-hidden border-2 border-emerald-200 bg-white shadow-sm ${
          pulsing ? 'animate-aka-pulse border-emerald-400' : ''
        }`}
      >
        <img
          src="/aka-mascot.png"
          alt="AKA AI Mascot"
          className="w-full h-full object-cover object-top scale-110"
        />
      </div>
      {pulsing && (
        <span
          aria-hidden="true"
          className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-emerald-500 border-2 border-white"
        />
      )}
    </div>
  );
};
