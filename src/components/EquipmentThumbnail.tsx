import React, { useState } from 'react';
import {
  SprayCan,
  Brush,
  Gauge,
  PaintBucket,
  Sparkles,
  CloudRain,
  Hand,
  Wind,
  Cpu,
  Layers,
  ShieldCheck,
} from 'lucide-react';
import { EquipmentIconType, EquipmentItem } from '../data/vonixxDatabase';
import { resolveAssetPath } from '../utils/assetPath';

interface EquipmentThumbnailProps {
  equipment: EquipmentItem;
  size?: 'sm' | 'md' | 'lg';
}

const SIZE_CLASSES: Record<'sm' | 'md' | 'lg', { box: string; icon: string }> = {
  sm: { box: 'w-12 h-12 rounded-lg', icon: 'w-5 h-5' },
  md: { box: 'w-16 h-16 rounded-xl', icon: 'w-6 h-6' },
  lg: { box: 'w-24 h-24 rounded-xl', icon: 'w-8 h-8' },
};

const renderFallbackIcon = (icon: EquipmentIconType, sizeClass: string) => {
  const props = { className: `${sizeClass} text-blue-400 shrink-0` };
  switch (icon) {
    case 'spray':
      return <SprayCan {...props} />;
    case 'brush':
      return <Brush {...props} />;
    case 'pressure':
      return <Gauge {...props} />;
    case 'bucket':
      return <PaintBucket {...props} />;
    case 'towel':
      return <Layers {...props} />;
    case 'foam':
      return <CloudRain {...props} />;
    case 'glove':
      return <Hand {...props} />;
    case 'steam':
      return <Wind {...props} />;
    case 'extractor':
      return <Cpu {...props} />;
    case 'sponge':
      return <Sparkles {...props} />;
    case 'shield':
      return <ShieldCheck {...props} />;
  }
};

export const EquipmentThumbnail: React.FC<EquipmentThumbnailProps> = ({
  equipment,
  size = 'md',
}) => {
  const [imageError, setImageError] = useState(false);
  const dims = SIZE_CLASSES[size];
  const isCover = equipment.imageFit === 'cover';

  return (
    <div
      className={`relative ${dims.box} shrink-0 border border-[#27272a] flex items-center justify-center overflow-hidden select-none group ${
        isCover
          ? 'bg-[#09090b]'
          : 'bg-gradient-to-b from-zinc-700/50 via-zinc-800/45 to-zinc-950/90'
      }`}
      title={equipment.name}
    >
      {/* Subtle studio softbox highlight behind transparent cutouts so dark brushes/handles pop */}
      {!isCover && (
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(circle at 50% 45%, rgba(255,255,255,0.22), rgba(24,24,27,0.12) 72%)',
          }}
        />
      )}

      {!imageError ? (
        <img
          src={resolveAssetPath(equipment.imagePath)}
          alt={`Foto do equipamento: ${equipment.name}`}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setImageError(true)}
          className={`relative z-10 w-full h-full transition-transform duration-150 group-hover:scale-105 ${
            isCover
              ? 'object-cover'
              : 'object-contain p-1.5 drop-shadow-[0_4px_10px_rgba(0,0,0,0.65)]'
          }`}
        />
      ) : (
        <div
          role="img"
          aria-label={equipment.name}
          className="relative z-10 flex items-center justify-center w-full h-full bg-zinc-900/90"
        >
          {renderFallbackIcon(equipment.icon, dims.icon)}
        </div>
      )}
    </div>
  );
};
