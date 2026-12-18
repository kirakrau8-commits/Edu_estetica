import React from 'react';
import { Droplets, Gem } from 'lucide-react';
import { PhType, SoilLevel, VonixxProduct } from '../data/vonixxDatabase';
import { getDettagliForProcedure } from '../data/dettagliDatabase';
import { VonixxBottleMockup } from './VonixxBottleMockup';
import { ProductActionLinks } from './ProductActionLinks';

interface BrandProductsSideBySideProps {
  procedureId: string;
  soil: SoilLevel;
  vonixxProducts: VonixxProduct[];
  workshopMode?: boolean;
  /** 'compact' = Carro 3D (cartões pequenos) · 'full' = protocolo (cartões completos) */
  variant?: 'compact' | 'full';
}

const getPhColor = (ph: PhType) => {
  switch (ph) {
    case 'neutro':
      return 'text-emerald-400';
    case 'alcalino':
      return 'text-blue-400';
    case 'acido':
      return 'text-red-400';
    case 'acabamento':
      return 'text-zinc-200';
  }
};

export const BrandProductsSideBySide: React.FC<BrandProductsSideBySideProps> = ({
  procedureId,
  soil,
  vonixxProducts,
  workshopMode = false,
  variant = 'compact',
}) => {
  const dettagliProducts = getDettagliForProcedure(procedureId, soil);
  const full = variant === 'full';

  const columns = [
    {
      brand: 'Vonixx',
      Icon: Droplets,
      products: vonixxProducts,
      accentText: 'text-blue-300',
      accentBorder: 'border-blue-500/40',
      accentBg: 'bg-blue-600/15',
      dot: 'bg-blue-500',
    },
    {
      brand: 'Dettagli',
      Icon: Gem,
      products: dettagliProducts,
      accentText: 'text-amber-200',
      accentBorder: 'border-amber-400/40',
      accentBg: 'bg-amber-500/15',
      dot: 'bg-amber-400',
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
      {columns.map((col) => (
        <div
          key={col.brand}
          data-testid={`brand-column-${col.brand.toLowerCase()}`}
          className={`rounded-xl border ${col.accentBorder} bg-[#0c0c0f] p-3`}
        >
          <div className="flex items-center justify-between gap-2 mb-2.5">
            <div className="flex items-center gap-1.5 min-w-0">
              <col.Icon className={`w-4 h-4 shrink-0 ${col.accentText}`} />
              <span className={`text-xs font-extrabold uppercase tracking-wide ${col.accentText}`}>
                {col.brand}
              </span>
            </div>
            <span className="text-[11px] font-mono text-zinc-400 tabular-nums whitespace-nowrap">
              {col.products.length} {col.products.length === 1 ? 'produto' : 'produtos'}
            </span>
          </div>

          <div className="space-y-2.5">
            {col.products.map((prod) => (
              <div
                key={`${col.brand}-${prod.id}`}
                className="flex items-start gap-3 p-2.5 rounded-lg bg-[#18181b] border border-[#27272a]"
              >
                <VonixxBottleMockup
                  product={{ ...prod, brand: col.brand }}
                  size={full ? 'md' : 'sm'}
                />
                <div className="min-w-0 flex-1">
                  <div
                    className={`${full ? 'text-sm sm:text-base' : 'text-xs'} font-extrabold text-zinc-100 leading-snug`}
                  >
                    {prod.name}
                  </div>

                  {full && (
                    <div className="text-xs font-bold text-blue-300 mt-1 leading-snug">
                      O que faz:{' '}
                      <span className="text-zinc-100 font-semibold">{prod.quickAction}</span>
                    </div>
                  )}
                  {!full && (
                    <div className="text-[11px] text-zinc-300 line-clamp-2 mt-0.5">
                      {prod.quickAction}
                    </div>
                  )}

                  <div className={`${full ? 'text-xs' : 'text-[11px]'} text-sky-300/90 line-clamp-2 mt-0.5`}>
                    Onde usar: {prod.whereToUse}
                  </div>

                  <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] mt-1">
                    <span className={`font-semibold whitespace-nowrap ${getPhColor(prod.phType)}`}>
                      {prod.phLabel}
                    </span>
                    <span className="text-zinc-600" aria-hidden="true">·</span>
                    <span className="font-mono text-amber-400 tabular-nums whitespace-nowrap">
                      {prod.dilution}
                    </span>
                  </div>

                  {full && (
                    <p className="text-xs text-zinc-400 mt-1.5 leading-relaxed">{prod.role}</p>
                  )}

                  <div className={`${full ? 'mt-2.5 pt-2 border-t border-zinc-800/80' : 'mt-2'}`}>
                    <ProductActionLinks
                      brand={col.brand}
                      productName={prod.name}
                      compact
                      workshopMode={workshopMode}
                    />
                  </div>
                </div>
              </div>
            ))}
            {col.products.length === 0 && (
              <p className="text-xs text-zinc-500">Nenhum produto desta marca para este nível de sujeira.</p>
            )}
          </div>
        </div>
      ))}
    </div>
  );
};
