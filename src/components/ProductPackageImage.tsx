import React, { useState, useEffect } from 'react';
import { PackageType } from '../data/proDetailerCatalog';
import { resolveAssetPath } from '../utils/assetPath';

interface ProductPackageImageProps {
  src: string;
  brand: string;
  productName: string;
  volume?: string;
  packageType?: PackageType;
  accentColor?: string;
  /** 'stage' = tall card-top studio showcase; 'thumb' = compact square/vertical thumbnail */
  variant?: 'stage' | 'thumb';
  className?: string;
}

const isLightBackdropUrl = (url: string): boolean => {
  const lower = url.toLowerCase().split('?')[0];
  return lower.endsWith('.jpg') || lower.endsWith('.jpeg');
};

/**
 * Renders a real product bottle/gallon photo with an automatic onError fallback
 * to a clean, stylized dark-luxury SVG package displaying the brand, product name, and volume.
 */
export const ProductPackageImage: React.FC<ProductPackageImageProps> = ({
  src,
  brand,
  productName,
  volume = '',
  packageType = 'bottle',
  accentColor = '#3b82f6',
  variant = 'stage',
  className = '',
}) => {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [src]);

  const showFallback = hasError || !src || !src.trim();
  const lightPhoto = !showFallback && isLightBackdropUrl(src);
  const safeBrand = typeof brand === 'string' ? brand : '';
  const safeName = typeof productName === 'string' ? productName : '';
  const shortBrand = safeBrand.toUpperCase().slice(0, 14);
  const escapedBrand = safeBrand.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const cleanedName = escapedBrand
    ? safeName.replace(new RegExp(`^${escapedBrand}\\s*`, 'i'), '').trim()
    : safeName.trim();
  const words = (cleanedName || safeName).split(/\s+/).filter(Boolean);
  const line1 = (words.slice(0, 2).join(' ') || safeName).slice(0, 15).toUpperCase();
  const line2 = words.slice(2, 4).join(' ').slice(0, 15).toUpperCase();
  const safeId = `${safeBrand}-${safeName}`.replace(/[^a-zA-Z0-9]/g, '').slice(0, 24) || 'pkg';

  const renderFallbackSvg = () => (
    <svg
      viewBox="0 0 120 130"
      role="img"
      aria-label={`Embalagem estilizada ${brand} ${productName}`}
      data-testid="package-fallback-svg"
      className={
        variant === 'stage'
          ? 'w-28 h-32 drop-shadow-[0_10px_18px_rgba(0,0,0,0.75)]'
          : 'w-12 h-14 drop-shadow-[0_4px_8px_rgba(0,0,0,0.7)]'
      }
    >
      <defs>
        <linearGradient id={`pkg-body-${safeId}`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#111115" />
          <stop offset="30%" stopColor="#27272a" />
          <stop offset="55%" stopColor="#3f3f46" />
          <stop offset="85%" stopColor="#1f1f24" />
          <stop offset="100%" stopColor="#09090b" />
        </linearGradient>
      </defs>

      {packageType === 'gallon' && (
        <g>
          {/* 5L Gallon Cap */}
          <rect x="28" y="10" width="22" height="10" rx="2.5" fill={accentColor} />
          {/* 5L Gallon Body */}
          <path
            d="M27 20 L16 34 V114 C16 120 21 124 27 124 H93 C99 124 104 120 104 114 V40 C104 30 96 22 84 20 Z"
            fill={`url(#pkg-body-${safeId})`}
            stroke="#52525b"
            strokeWidth="1.5"
          />
          {/* Integrated Handle Cutout */}
          <rect x="75" y="29" width="17" height="26" rx="7" fill="#09090b" stroke="#3f3f46" strokeWidth="1.5" />
          {/* Specular Reflection */}
          <path d="M23 40 V112" stroke="rgba(255,255,255,0.18)" strokeWidth="3" strokeLinecap="round" />
          {/* Label */}
          <rect x="22" y="61" width="76" height="52" rx="5" fill="#09090b" stroke={accentColor} strokeWidth="1.4" />
          <rect x="22" y="61" width="76" height="13" rx="2" fill={accentColor} />
          <text x="60" y="70.5" textAnchor="middle" fill="#ffffff" fontSize="7.2" fontWeight="800" letterSpacing="0.7">
            {shortBrand}
          </text>
          <text x="60" y="86" textAnchor="middle" fill="#f4f4f5" fontSize="7" fontWeight="800">
            {line1}
          </text>
          {line2 && (
            <text x="60" y="96" textAnchor="middle" fill="#a1a1aa" fontSize="6" fontWeight="700">
              {line2}
            </text>
          )}
          <text x="60" y="108" textAnchor="middle" fill={accentColor} fontSize="6.5" fontWeight="800">
            {volume || '5 LITROS'}
          </text>
        </g>
      )}

      {packageType === 'spray' && (
        <g>
          {/* Trigger Sprayer Head */}
          <path d="M40 10 H78 V20 H68 V30 H50 V20 H34 L30 15 Z" fill="#3f3f46" />
          <path d="M36 20 L30 33" stroke={accentColor} strokeWidth="3.5" strokeLinecap="round" />
          <rect x="48" y="28" width="22" height="7" rx="2" fill={accentColor} />
          <path
            d="M46 35 L30 56 C27 60 26 65 26 70 V114 C26 120 31 124 37 124 H83 C89 124 94 120 94 114 V70 C94 65 93 60 90 56 L72 35 Z"
            fill={`url(#pkg-body-${safeId})`}
            stroke="#52525b"
            strokeWidth="1.5"
          />
          <rect x="31" y="64" width="58" height="48" rx="4" fill="#09090b" stroke={accentColor} strokeWidth="1.4" />
          <rect x="31" y="64" width="58" height="12" rx="2" fill={accentColor} />
          <text x="60" y="73" textAnchor="middle" fill="#ffffff" fontSize="6.8" fontWeight="800" letterSpacing="0.5">
            {shortBrand}
          </text>
          <text x="60" y="88" textAnchor="middle" fill="#f4f4f5" fontSize="6.4" fontWeight="800">
            {line1}
          </text>
          {line2 && (
            <text x="60" y="97" textAnchor="middle" fill="#a1a1aa" fontSize="5.5" fontWeight="700">
              {line2}
            </text>
          )}
          <text x="60" y="107" textAnchor="middle" fill={accentColor} fontSize="6" fontWeight="800">
            {volume || 'PRO SPRAY'}
          </text>
        </g>
      )}

      {packageType === 'tin' && (
        <g>
          <rect x="18" y="42" width="84" height="16" rx="5" fill="#27272a" stroke={accentColor} strokeWidth="1.4" />
          <rect x="22" y="57" width="76" height="58" rx="7" fill={`url(#pkg-body-${safeId})`} stroke="#52525b" strokeWidth="1.5" />
          <rect x="27" y="65" width="66" height="42" rx="4" fill="#09090b" stroke={accentColor} strokeWidth="1.2" />
          <rect x="27" y="65" width="66" height="11" rx="2" fill={accentColor} />
          <text x="60" y="73" textAnchor="middle" fill="#ffffff" fontSize="6.5" fontWeight="800">
            {shortBrand}
          </text>
          <text x="60" y="88" textAnchor="middle" fill="#f4f4f5" fontSize="6.5" fontWeight="800">
            {line1}
          </text>
          <text x="60" y="100" textAnchor="middle" fill={accentColor} fontSize="6" fontWeight="800">
            {volume || '200g'}
          </text>
        </g>
      )}

      {packageType === 'bottle' && (
        <g>
          <rect x="47" y="10" width="26" height="13" rx="3" fill={accentColor} />
          <path
            d="M47 23 L31 41 C29 44 28 48 28 53 V114 C28 120 33 124 39 124 H81 C87 124 92 120 92 114 V53 C92 48 91 44 89 41 L73 23 Z"
            fill={`url(#pkg-body-${safeId})`}
            stroke="#52525b"
            strokeWidth="1.5"
          />
          <path d="M35 50 V112" stroke="rgba(255,255,255,0.2)" strokeWidth="3" strokeLinecap="round" />
          <rect x="32" y="54" width="56" height="56" rx="4" fill="#09090b" stroke={accentColor} strokeWidth="1.4" />
          <rect x="32" y="54" width="56" height="13" rx="2" fill={accentColor} />
          <text x="60" y="63.5" textAnchor="middle" fill="#ffffff" fontSize="6.8" fontWeight="800" letterSpacing="0.5">
            {shortBrand}
          </text>
          <text x="60" y="80" textAnchor="middle" fill="#f4f4f5" fontSize="6.4" fontWeight="800">
            {line1}
          </text>
          {line2 && (
            <text x="60" y="90" textAnchor="middle" fill="#a1a1aa" fontSize="5.5" fontWeight="700">
              {line2}
            </text>
          )}
          <text x="60" y="103" textAnchor="middle" fill={accentColor} fontSize="6" fontWeight="800">
            {volume || '500ml'}
          </text>
        </g>
      )}
    </svg>
  );

  if (variant === 'thumb') {
    return (
      <div
        className={`w-14 h-16 rounded-lg border flex items-center justify-center p-1 shrink-0 overflow-hidden ${
          lightPhoto
            ? 'bg-white border-zinc-300/80'
            : 'bg-[#141418] border-[#27272a]'
        } ${className}`}
      >
        {!showFallback ? (
          <img
            src={resolveAssetPath(src)}
            alt={`Foto original ${brand} ${productName}`}
            referrerPolicy="no-referrer"
            loading="lazy"
            onError={() => setHasError(true)}
            className="w-full h-full object-contain"
          />
        ) : (
          renderFallbackSvg()
        )}
      </div>
    );
  }

  return (
    <div
      className={`relative w-full h-44 rounded-xl border flex items-center justify-center p-3 overflow-hidden select-none group ${
        !showFallback
          ? 'bg-white border-zinc-300/80'
          : 'bg-gradient-to-b from-[#16161d] via-[#101015] to-[#09090b] border-[#27272a]'
      } ${className}`}
    >
      {showFallback && (
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-20 pointer-events-none"
          style={{
            background: `radial-gradient(circle at 50% 45%, ${accentColor}, transparent 72%)`,
          }}
        />
      )}

      {!showFallback ? (
        <img
          src={resolveAssetPath(src)}
          alt={`Foto real da embalagem ${brand} ${productName}`}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setHasError(true)}
          className="relative z-10 max-h-36 max-w-[85%] object-contain transition-transform duration-200 group-hover:scale-105"
        />
      ) : (
        <div className="relative z-10 flex flex-col items-center justify-center">
          {renderFallbackSvg()}
        </div>
      )}
    </div>
  );
};
