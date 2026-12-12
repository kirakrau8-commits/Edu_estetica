import React from 'react';
import { ExternalLink, PlayCircle, ShoppingBag } from 'lucide-react';
import {
  buildGoogleSearchUrl,
  buildYouTubeReviewUrl,
} from '../utils/proCatalogLogic';

interface ProductActionLinksProps {
  brand: string;
  productName: string;
  compact?: boolean;
  workshopMode?: boolean;
}

export const ProductActionLinks: React.FC<ProductActionLinksProps> = ({
  brand,
  productName,
  compact = false,
  workshopMode = false,
}) => {
  const googleUrl = buildGoogleSearchUrl(brand, productName);
  const youtubeUrl = buildYouTubeReviewUrl(brand, productName);

  const btnPadding = workshopMode
    ? 'px-3 py-2 text-xs'
    : compact
    ? 'px-2.5 py-1.5 text-[11px]'
    : 'px-3 py-2 text-xs';

  return (
    <div className="grid grid-cols-2 gap-2">
      <a
        href={googleUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Ver fotos e preços de ${brand} ${productName} no Google`}
        className={`inline-flex items-center justify-center gap-1.5 ${btnPadding} rounded-lg bg-[#18181b] border border-[#27272a] hover:border-blue-500/70 hover:bg-blue-950/30 text-zinc-200 hover:text-blue-300 font-semibold transition-colors whitespace-nowrap`}
      >
        <ShoppingBag className="w-3.5 h-3.5 text-blue-400 shrink-0" />
        <span className="truncate">{compact ? 'Google / Preço' : 'Ver no Google'}</span>
        <ExternalLink className="w-3 h-3 text-zinc-500 shrink-0 hidden sm:inline" />
      </a>

      <a
        href={youtubeUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Assistir reviews de ${brand} ${productName} no YouTube`}
        className={`inline-flex items-center justify-center gap-1.5 ${btnPadding} rounded-lg bg-[#18181b] border border-[#27272a] hover:border-red-500/70 hover:bg-red-950/30 text-zinc-200 hover:text-red-300 font-semibold transition-colors whitespace-nowrap`}
      >
        <PlayCircle className="w-3.5 h-3.5 text-red-400 shrink-0" />
        <span className="truncate">{compact ? 'YouTube' : 'Reviews YouTube'}</span>
        <ExternalLink className="w-3 h-3 text-zinc-500 shrink-0 hidden sm:inline" />
      </a>
    </div>
  );
};
