import React from 'react';

interface IconProps {
  name: string;
  className?: string;
  filled?: boolean;
  ariaHidden?: boolean;
}

export const Icon: React.FC<IconProps> = ({
  name,
  className = '',
  filled = false,
  ariaHidden = true,
}) => {
  return (
    <span
      className={`material-symbols-outlined ${className}`}
      style={filled ? { fontVariationSettings: "'FILL' 1" } : undefined}
      aria-hidden={ariaHidden}
    >
      {name}
    </span>
  );
};
