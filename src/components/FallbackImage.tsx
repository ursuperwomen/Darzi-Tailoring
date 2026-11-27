import React, { useState } from 'react';
import { Icon } from './Icon';

interface FallbackImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

export const FallbackImage: React.FC<FallbackImageProps> = ({
  src,
  alt,
  className = '',
  fallbackTitle = 'Master Tailor Craft',
}) => {
  const [hasError, setHasError] = useState(false);

  if (hasError || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-secondary-container via-surface to-primary-container text-on-surface p-4 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Icon name="content_cut" className="text-[36px] text-primary mb-1" />
        <span className="font-title text-[13px] font-bold text-on-surface-container">
          {fallbackTitle}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
};
