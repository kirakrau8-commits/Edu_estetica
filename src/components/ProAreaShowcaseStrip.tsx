import React, { useState } from 'react';
import { Flame, ChevronDown, ChevronUp, Droplets } from 'lucide-react';
import {
  PRO_CATALOG_AREAS,
  PRO_DETAILER_CATALOG,
  ProAreaId,
} from '../data/proDetailerCatalog';
import { getProAreasForProcedure } from '../utils/proCatalogLogic';
import { ProductPackageImage } from './ProductPackageImage';
import { ProductActionLinks } from './ProductActionLinks';

interface ProAreaShowcaseStripProps {
  procedureId: string;
  workshopMode?: boolean;
}

/**
 * Embedded right inside each ProcedureCard to surface the 5–6 Brazilian pro-detailer
 * references (5L gallons + social-media favorites) for that exact car area without cluttering the page.
 */
export const ProAreaShowcaseStrip: React.FC<ProAreaShowcaseStripProps> = ({
  procedureId,
  workshopMode = false,
}) => {
  const areaIds = getProAreasForProcedure(procedureId);
  const [expanded, setExpanded] = useState(false);
  const [activeAreaId, setActiveAreaId] = useState<ProAreaId>(areaIds[0] ?? 'lataria');

  if (areaIds.length === 0) return null;

  const areas = areaIds
    .map((id) => PRO_CATALOG_AREAS.find((a) => a.id === id))
    .filter((a): a is NonNullable<typeof a> => Boolean(a));

  const currentAreaId = areaIds.includes(activeAreaId) ? activeAreaId : areaIds[0];
  const products = PRO_DETAILER_CATALOG.filter((p) => p.areaId === currentAreaId);
  const totalForProcedure = PRO_DETAILER_CATALOG.filter((p) =>
    areaIds.includes(p.areaId)
  ).length;
  const gallonsCount = PRO_DETAILER_CATALOG.filter(
    (p) => areaIds.includes(p.areaId) && p.isGallon5L
  ).length;

  return (
    <section
      aria-label={`Referências Pro BR em Galões 5L para ${areas.map((a) => a.label).join(' e ')}`}
      className="mt-4 rounded-xl bg-[#0c0c0f] border border-[#27272a] p-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <Flame className="w-4 h-4 text-amber-400 shrink-0" />
            <h4 className="text-xs sm:text-sm font-extrabold text-zinc-100">
              Referências dos Detailers BR (YouTube / Instagram)
            </h4>
            <span className="text-[11px] font-mono text-emerald-400 tabular-nums">
              · {totalForProcedure} opções ({gallonsCount} galões 5L)
            </span>
          </div>
          <p className="text-xs text-zinc-400 mt-0.5">
            Vonixx, Protelim, Easytech, Kers, Cadillac, Autoamerica, Finisher e Lincoln com preço no Google e reviews no YouTube.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          aria-expanded={expanded}
          className={`inline-flex items-center gap-1.5 ${
            workshopMode ? 'px-3.5 py-2 text-xs' : 'px-3 py-1.5 text-xs'
          } rounded-lg bg-[#18181b] border border-amber-500/40 hover:border-amber-400 text-amber-300 font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0`}
        >
          {expanded ? (
            <>
              <ChevronUp className="w-3.5 h-3.5" />
              <span>Recolher opções Pro BR</span>
            </>
          ) : (
            <>
              <ChevronDown className="w-3.5 h-3.5" />
              <span>Ver {totalForProcedure} produtos Pro BR (5L)</span>
            </>
          )}
        </button>
      </div>

      {expanded && (
        <div className="mt-4 pt-3 border-t border-[#27272a]">
          {areas.length > 1 && (
            <div
              role="tablist"
              aria-label="Subáreas Pro BR"
              className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#18181b] border border-[#27272a] mb-3"
            >
              {areas.map((area) => {
                const isSelected = area.id === currentAreaId;
                const count = PRO_DETAILER_CATALOG.filter((p) => p.areaId === area.id).length;
                return (
                  <button
                    key={area.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setActiveAreaId(area.id)}
                    className={`px-3 py-1.5 rounded-md text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                      isSelected
                        ? 'bg-blue-600 text-white'
                        : 'text-zinc-400 hover:text-zinc-100'
                    }`}
                  >
                    {area.label} ({count})
                  </button>
                );
              })}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
            {products.map((product) => (
              <div
                key={product.id}
                className="rounded-xl bg-[#09090b] border border-[#27272a] p-3 flex flex-col justify-between"
              >
                <div>
                  <div className="relative mb-2.5">
                    <ProductPackageImage
                      src={product.imagePath}
                      brand={product.brand}
                      productName={product.name}
                      volume={product.volume}
                      packageType={product.packageType}
                      accentColor={product.accentColor}
                      variant="stage"
                      className="h-36"
                    />
                    <span
                      className={`absolute top-2 left-2 z-20 inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-extrabold ${
                        product.isGallon5L
                          ? 'bg-emerald-600 text-white'
                          : 'bg-zinc-900/90 border border-zinc-700 text-zinc-200'
                      }`}
                    >
                      {product.isGallon5L && <Droplets className="w-2.5 h-2.5" />}
                      {product.volume}
                    </span>
                    <span className="absolute top-2 right-2 z-20 px-2 py-0.5 rounded text-[10px] font-extrabold uppercase bg-zinc-950/90 border border-zinc-700 text-zinc-100">
                      {product.brand}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-zinc-400">
                    <span className="text-amber-400">{product.dilution}</span>
                    <span>{product.avgPriceRange}</span>
                  </div>

                  <div className="text-sm font-extrabold text-zinc-100 leading-snug mt-0.5">
                    {product.brand} {product.name}
                  </div>

                  {product.socialViral && product.socialReason && (
                    <div className="mt-2 p-2 rounded-lg bg-amber-500/10 border border-amber-500/30">
                      <div className="flex items-center gap-1 text-[10px] font-extrabold text-amber-400">
                        <Flame className="w-3 h-3 shrink-0" />
                        <span>Sucesso nas Redes · Testado por Detailers</span>
                      </div>
                      <p className="text-[11px] text-amber-100/90 mt-0.5 leading-snug">
                        {product.socialReason}
                      </p>
                    </div>
                  )}

                  <p className="text-[11px] text-zinc-400 mt-2 leading-relaxed">
                    {product.quickAction}
                  </p>
                </div>

                <div className="mt-3 pt-2.5 border-t border-[#27272a]">
                  <ProductActionLinks
                    brand={product.brand}
                    productName={product.name}
                    compact
                    workshopMode={workshopMode}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
};
