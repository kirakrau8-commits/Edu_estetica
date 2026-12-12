import React from 'react';

interface AutomotiveBrandMarkProps {
  size?: 'sm' | 'md';
}

/**
 * Stylized modern automotive studio emblem:
 * sleek sports coupe roofline silhouette with a subtle detailing gleam.
 */
export const AutomotiveBrandMark: React.FC<AutomotiveBrandMarkProps> = ({
  size = 'md',
}) => {
  const boxClass =
    size === 'sm'
      ? 'w-7 h-7 rounded-lg'
      : 'w-9 h-9 rounded-xl';
  const svgClass = size === 'sm' ? 'w-4 h-4' : 'w-5 h-5';

  return (
    <span
      aria-hidden="true"
      className={`${boxClass} shrink-0 inline-flex items-center justify-center bg-gradient-to-br from-blue-600 via-blue-500 to-cyan-400 text-white shadow-[0_0_16px_rgba(37,99,235,0.4)] ring-1 ring-white/20`}
    >
      <svg
        viewBox="0 0 28 28"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={svgClass}
      >
        {/* Sleek fastback coupe roofline */}
        <path
          d="M3 16.8C5.4 13.4 9.1 10.6 14.3 10.4C18.5 10.2 21.4 12.1 24.8 14.3"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        {/* Lower aerodynamic shoulder & front/rear wheel arches */}
        <path
          d="M2.6 18.8H6.1C6.5 17.3 7.8 16.4 9.2 16.4C10.6 16.4 11.9 17.3 12.3 18.8H16.9C17.3 17.3 18.6 16.4 20 16.4C21.4 16.4 22.7 17.3 23.1 18.8H25.4"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Wheel hubs */}
        <circle cx="9.2" cy="19.3" r="1.45" fill="currentColor" />
        <circle cx="20" cy="19.3" r="1.45" fill="currentColor" />
        {/* Detailing gloss sparkle above roofline */}
        <path
          d="M19.8 4.8L20.4 6.6L22.2 7.2L20.4 7.8L19.8 9.6L19.2 7.8L17.4 7.2L19.2 6.6L19.8 4.8Z"
          fill="#E0F2FE"
        />
      </svg>
    </span>
  );
};
