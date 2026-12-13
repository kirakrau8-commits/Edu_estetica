import React, { useEffect, useState } from 'react';
import { VonixxProduct } from '../data/vonixxDatabase';
import { resolveAssetPath } from '../utils/assetPath';

interface VonixxBottleMockupProps {
  product: VonixxProduct & { brand?: string };
  size?: 'sm' | 'md' | 'lg';
}

const SIZE_CLASSES: Record<'sm' | 'md' | 'lg', { box: string; img: string }> = {
  sm: { box: 'w-20 h-24', img: 'w-16 h-20' },
  md: { box: 'w-24 h-28', img: 'w-20 h-24' },
  lg: { box: 'w-28 h-32', img: 'w-24 h-28' },
};

export const VonixxBottleMockup: React.FC<VonixxBottleMockupProps> = ({
  product,
  size = 'md',
}) => {
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    setImageError(false);
  }, [product.imagePath]);

  const { bodyColor, labelAccent, capColor, bottleShape } = product.bottleStyle;
  const brandLabel = (product.brand || 'VONIXX').toUpperCase().slice(0, 10);
  const shortName = product.name.split(' ')[0].toUpperCase();
  const dims = SIZE_CLASSES[size];
  const hasImageSource = Boolean(product.imagePath && product.imagePath.trim());

  return (
    <div
      className={`relative ${dims.box} shrink-0 rounded-xl bg-gradient-to-b from-zinc-900/90 via-[#0d0d11] to-[#09090b] border border-[#27272a] flex flex-col items-center justify-center p-1.5 overflow-hidden select-none group`}
      data-image-path={product.imagePath}
      title={product.name}
    >
      {/* Subtle studio lighting radial backdrop */}
      <div
        className="absolute inset-0 opacity-25 pointer-events-none"
        style={{
          background: `radial-gradient(circle at 50% 50%, ${labelAccent}, transparent 74%)`,
        }}
      />

      {hasImageSource && !imageError ? (
        <img
          src={resolveAssetPath(product.imagePath)}
          alt={`Frasco oficial ${product.name}`}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setImageError(true)}
          className={`relative z-10 ${dims.img} object-contain drop-shadow-[0_8px_14px_rgba(0,0,0,0.75)] transition-transform duration-150 group-hover:scale-105`}
        />
      ) : (
        <svg
          viewBox="0 0 80 100"
          className="relative z-10 w-16 h-20 drop-shadow-[0_6px_10px_rgba(0,0,0,0.75)] transition-transform duration-150 group-hover:scale-105"
          role="img"
          aria-label={`Mockup 3D do frasco ${product.name}`}
        >
          <defs>
            <linearGradient id={`body-${product.id}`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#09090b" />
              <stop offset="28%" stopColor={bodyColor} />
              <stop offset="55%" stopColor="#3f3f46" />
              <stop offset="85%" stopColor={bodyColor} />
              <stop offset="100%" stopColor="#09090b" />
            </linearGradient>
            <linearGradient id={`accent-${product.id}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={labelAccent} />
              <stop offset="100%" stopColor="#18181b" />
            </linearGradient>
          </defs>

          {bottleShape === 'trigger' && (
            <g>
              {/* Trigger Spray Head */}
              <path
                d="M27 12 H50 V18 H44 V25 H34 V18 H24 L21 15 Z"
                fill={capColor}
              />
              {/* Trigger lever */}
              <path
                d="M25 18 L21 26"
                stroke={labelAccent}
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              {/* Neck collar */}
              <rect x="33" y="23" width="12" height="5" rx="1.5" fill="#52525b" />
              {/* Bottle Body */}
              <path
                d="M32 28 L24 42 C22 45 21 50 21 55 V86 C21 90 24 92 28 92 H52 C56 92 59 90 59 86 V55 C59 50 58 45 56 42 L46 28 Z"
                fill={`url(#body-${product.id})`}
                stroke="#52525b"
                strokeWidth="1"
              />
              {/* Specular 3D Highlight */}
              <path
                d="M26 46 V84"
                stroke="rgba(255,255,255,0.22)"
                strokeWidth="2"
                strokeLinecap="round"
              />
              {/* Label */}
              <rect x="23" y="48" width="34" height="33" rx="3" fill="#09090b" stroke={labelAccent} strokeWidth="1" />
              <rect x="23" y="48" width="34" height="6" rx="1" fill={labelAccent} />
              <text x="40" y="53" textAnchor="middle" fill="#ffffff" fontSize="4.2" fontWeight="800" letterSpacing="0.6">
                {brandLabel}
              </text>
              <text x="40" y="66" textAnchor="middle" fill="#ffffff" fontSize="6.2" fontWeight="800">
                {shortName.slice(0, 8)}
              </text>
              <rect x="28" y="72" width="24" height="2.2" rx="1" fill={labelAccent} opacity="0.85" />
            </g>
          )}

          {bottleShape === 'cylindrical' && (
            <g>
              {/* Flip Cap */}
              <rect x="33" y="12" width="14" height="10" rx="2" fill={capColor} />
              <rect x="35" y="10" width="10" height="3" rx="1" fill={labelAccent} />
              {/* Bottle Shoulder & Cylinder */}
              <path
                d="M33 22 L23 34 C22 36 21 39 21 42 V86 C21 90 24 92 28 92 H52 C56 92 59 90 59 86 V42 C59 39 58 36 57 34 L47 22 Z"
                fill={`url(#body-${product.id})`}
                stroke="#52525b"
                strokeWidth="1"
              />
              {/* Specular 3D Highlight */}
              <path
                d="M26 39 V84"
                stroke="rgba(255,255,255,0.24)"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
              {/* Label */}
              <rect x="23" y="42" width="34" height="38" rx="3" fill="#09090b" stroke={labelAccent} strokeWidth="1" />
              <rect x="23" y="42" width="34" height="7" fill={labelAccent} />
              <text x="40" y="47.5" textAnchor="middle" fill="#ffffff" fontSize="4.2" fontWeight="800" letterSpacing="0.6">
                {brandLabel}
              </text>
              <text x="40" y="62" textAnchor="middle" fill="#ffffff" fontSize="6.2" fontWeight="800">
                {shortName.slice(0, 8)}
              </text>
              <rect x="28" y="69" width="24" height="2.5" rx="1" fill={labelAccent} opacity="0.85" />
            </g>
          )}

          {bottleShape === 'gallon' && (
            <g>
              {/* Gallon Screw Cap */}
              <rect x="26" y="13" width="13" height="8" rx="2" fill={capColor} />
              {/* 1.5L Gallon Body with Side Handle */}
              <path
                d="M25 21 L18 32 V86 C18 90 21 92 25 92 H55 C59 92 62 90 62 86 V36 C62 30 57 24 50 22 L39 21 Z"
                fill={`url(#body-${product.id})`}
                stroke="#52525b"
                strokeWidth="1"
              />
              {/* Handle cutout */}
              <rect x="49" y="29" width="7" height="17" rx="3.5" fill="#09090b" stroke="#3f3f46" strokeWidth="1" />
              {/* Specular 3D Highlight */}
              <path
                d="M23 36 V84"
                stroke="rgba(255,255,255,0.2)"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              {/* Label */}
              <rect x="21" y="50" width="36" height="32" rx="3" fill="#09090b" stroke={labelAccent} strokeWidth="1" />
              <rect x="21" y="50" width="36" height="6.5" fill={labelAccent} />
              <text x="39" y="55" textAnchor="middle" fill="#ffffff" fontSize="4.2" fontWeight="800" letterSpacing="0.6">
                {brandLabel}
              </text>
              <text x="39" y="68" textAnchor="middle" fill="#ffffff" fontSize="6.2" fontWeight="800">
                {shortName.slice(0, 8)}
              </text>
              <rect x="27" y="74" width="24" height="2.5" rx="1" fill={labelAccent} opacity="0.85" />
            </g>
          )}

          {bottleShape === 'paste' && (
            <g>
              {/* Paste Wax Canister Lid */}
              <rect x="14" y="34" width="52" height="12" rx="4" fill="#27272a" stroke={labelAccent} strokeWidth="1" />
              {/* Paste Wax Tin Body */}
              <rect
                x="16"
                y="45"
                width="48"
                height="38"
                rx="5"
                fill={`url(#body-${product.id})`}
                stroke="#52525b"
                strokeWidth="1"
              />
              <rect x="19" y="50" width="42" height="26" rx="3" fill="#09090b" stroke={labelAccent} strokeWidth="1" />
              <rect x="19" y="50" width="42" height="6" fill={labelAccent} />
              <text x="40" y="54.8" textAnchor="middle" fill="#ffffff" fontSize="4" fontWeight="800" letterSpacing="0.6">
                {brandLabel}
              </text>
              <text x="40" y="67" textAnchor="middle" fill="#ffffff" fontSize="6.5" fontWeight="800">
                {shortName.slice(0, 8)}
              </text>
            </g>
          )}
        </svg>
      )}
    </div>
  );
};
