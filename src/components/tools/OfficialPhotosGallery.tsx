import React, { useState, useMemo } from 'react';
import { Camera, Search, X, ArrowRight, CheckCircle2, ZoomIn } from 'lucide-react';
import {
  VONIXX_PRODUCTS_CATALOG,
  VonixxCatalogItem,
  PhType,
} from '../../data/vonixxDatabase';
import { filterProductsCatalog } from '../../utils/detailingLogic';
import { resolveAssetPath } from '../../utils/assetPath';
import { DETTAGLI_PRODUCTS } from '../../data/dettagliDatabase';

interface OfficialPhotosGalleryProps {
  onClose: () => void;
  onJumpToProcedure: (procedureId: string, productName: string) => void;
  workshopMode: boolean;
}

const PH_FILTERS: { id: PhType | 'all'; label: string }[] = [
  { id: 'all', label: `Todos (${VONIXX_PRODUCTS_CATALOG.length})` },
  { id: 'neutro', label: '🟢 pH Neutro' },
  { id: 'alcalino', label: '🔵 pH Alcalino' },
  { id: 'acido', label: '🔴 pH Ácido' },
  { id: 'acabamento', label: '⚪ Acabamento & Proteção' },
];

const getPhTextClass = (ph: PhType) => {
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

export const OfficialPhotosGallery: React.FC<OfficialPhotosGalleryProps> = ({
  onClose,
  onJumpToProcedure,
  workshopMode,
}) => {
  const [query, setQuery] = useState('');
  const [phFilter, setPhFilter] = useState<PhType | 'all'>('all');
  const [brandFilter, setBrandFilter] = useState<'todas' | 'vonixx' | 'dettagli'>('todas');
  const [zoomedProduct, setZoomedProduct] = useState<VonixxCatalogItem | null>(null);

  const filtered = useMemo(
    () =>
      filterProductsCatalog(
        brandFilter === 'todas'
          ? [...VONIXX_PRODUCTS_CATALOG, ...DETTAGLI_PRODUCTS]
          : brandFilter === 'dettagli'
          ? DETTAGLI_PRODUCTS
          : VONIXX_PRODUCTS_CATALOG,
        {
          query,
          phFilter,
        }
      ),
    [query, phFilter, brandFilter]
  );

  return (
    <div>
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 pb-4 mb-5 border-b border-[#27272a]">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-zinc-100 flex items-center gap-2">
            <Camera className="w-5 h-5 text-blue-400 shrink-0" />
            Galeria Oficial — Fotos Reais Vonixx ({VONIXX_PRODUCTS_CATALOG.length} Produtos)
          </h2>
          <p className="text-sm text-zinc-400 mt-0.5">
            Todos os frascos reais e verificados da linha Vonixx em alta nitidez para identificação rápida na prateleira e na área de lavagem.
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar Galeria Oficial de Fotos Reais"
          className="p-2 rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 mb-5">
        <div className="relative flex-1 max-w-md">
          <Search
            aria-hidden="true"
            className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-blue-400 pointer-events-none"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Buscar foto real de produto Vonixx"
            placeholder='Ex: "Sinergy", "V-Paint", "V-Floc", "Prizm", "Delet"...'
            className="w-full pl-10 pr-9 py-2.5 rounded-lg bg-[#09090b] border border-[#27272a] text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-blue-500"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Limpar busca da galeria"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-zinc-400 hover:text-zinc-100 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5 mb-3">
          {([
            { id: 'todas' as const, label: `Todas as marcas (${VONIXX_PRODUCTS_CATALOG.length + DETTAGLI_PRODUCTS.length})` },
            { id: 'vonixx' as const, label: `Vonixx (${VONIXX_PRODUCTS_CATALOG.length})` },
            { id: 'dettagli' as const, label: `Dettagli (${DETTAGLI_PRODUCTS.length})` },
          ]).map((b) => (
            <button
              key={b.id}
              type="button"
              onClick={() => setBrandFilter(b.id)}
              aria-pressed={brandFilter === b.id}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap border ${
                brandFilter === b.id
                  ? b.id === 'dettagli'
                    ? 'bg-amber-500 text-zinc-950 border-amber-400'
                    : b.id === 'vonixx'
                    ? 'bg-blue-600 text-white border-blue-500'
                    : 'bg-zinc-200 text-zinc-950 border-zinc-100'
                  : 'bg-[#09090b] border-[#27272a] text-zinc-300 hover:border-zinc-600'
              }`}
            >
              {b.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {PH_FILTERS.map((f) => {
            const active = phFilter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => setPhFilter(f.id)}
                className={`${
                  workshopMode ? 'px-3.5 py-2.5 text-xs' : 'px-3 py-1.5 text-xs'
                } rounded-lg font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-blue-600 text-white'
                    : 'bg-[#09090b] border border-[#27272a] text-zinc-300 hover:border-zinc-600'
                }`}
              >
                {f.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Product Photo Showcase Grid */}
      {filtered.length === 0 ? (
        <div className="p-8 rounded-xl bg-[#09090b] border border-[#27272a] text-center">
          <p className="text-sm font-bold text-zinc-200">
            Nenhum produto encontrado para &ldquo;{query}&rdquo;
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setPhFilter('all');
            }}
            className="mt-3 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-bold text-white cursor-pointer"
          >
            Mostrar todos os {VONIXX_PRODUCTS_CATALOG.length} frascos reais
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3.5">
          {filtered.map((item) => (
            <article
              key={item.id}
              className="rounded-xl bg-[#09090b] border border-[#27272a] hover:border-blue-500/60 transition-all flex flex-col justify-between overflow-hidden group"
            >
              {/* Studio Pedestal Photo Stage */}
              <button
                type="button"
                onClick={() => setZoomedProduct(item)}
                aria-label={`Ampliar foto real de ${item.name}`}
                className="relative h-44 w-full bg-gradient-to-b from-zinc-900 via-[#101015] to-[#09090b] p-4 flex items-center justify-center cursor-pointer overflow-hidden border-b border-[#27272a]"
              >
                <div
                  className="absolute inset-0 opacity-25 pointer-events-none"
                  style={{
                    background: `radial-gradient(circle at 50% 45%, ${item.bottleStyle.labelAccent}, transparent 72%)`,
                  }}
                />
                <img
                  src={resolveAssetPath(item.imagePath)}
                  alt={`Foto real oficial ${item.name} Vonixx`}
                  loading="lazy"
                  className="relative z-10 max-h-36 max-w-full object-contain drop-shadow-[0_10px_18px_rgba(0,0,0,0.85)] transition-transform duration-200 group-hover:scale-105"
                />
                <span className="absolute top-2 right-2 z-20 p-1.5 rounded-lg bg-zinc-900/90 border border-zinc-700 text-zinc-300 opacity-0 group-hover:opacity-100 transition-opacity">
                  <ZoomIn className="w-3.5 h-3.5" />
                </span>
              </button>

              {/* Product Metadata */}
              <div className="p-3 flex-1 flex flex-col justify-between gap-2">
                <div>
                  <div className="flex items-center justify-between gap-1.5 text-[11px]">
                    <span className={`font-bold truncate ${getPhTextClass(item.phType)}`}>
                      {item.phLabel}
                    </span>
                    <CheckCircle2
                      className="w-3.5 h-3.5 text-emerald-400 shrink-0"
                      aria-label="Foto oficial verificada"
                    />
                  </div>
                  <span
                    className={`inline-flex mt-1 px-1.5 py-0.5 rounded border text-[10px] font-extrabold uppercase tracking-wide ${
                      (item as { brand?: string }).brand === 'Dettagli'
                        ? 'bg-amber-500/15 border-amber-400/40 text-amber-200'
                        : 'bg-blue-500/15 border-blue-500/40 text-blue-200'
                    }`}
                  >
                    {(item as { brand?: string }).brand || 'Vonixx'}
                  </span>
                  <h3 className="text-xs sm:text-sm font-extrabold text-zinc-100 mt-1 leading-snug">
                    {item.name}
                  </h3>
                  <p className="text-[11px] text-zinc-400 mt-1 line-clamp-2 leading-relaxed">
                    {item.quickAction}
                  </p>
                </div>

                <div className="pt-2 border-t border-zinc-800/80 flex items-center justify-between gap-1.5">
                  <span className="font-mono text-[11px] font-bold text-amber-400 truncate">
                    {item.dilution.split('(')[0].trim()}
                  </span>
                  <button
                    type="button"
                    onClick={() => onJumpToProcedure(item.relatedProcedureId, item.name)}
                    className="inline-flex items-center gap-0.5 text-[11px] font-bold text-blue-400 hover:text-blue-300 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <span>Usar</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Enlarged Photo Lightbox */}
      {zoomedProduct && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Foto ampliada de ${zoomedProduct.name}`}
          onClick={() => setZoomedProduct(null)}
          className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-2xl bg-[#18181b] border border-[#27272a] overflow-hidden shadow-2xl"
          >
            <div className="flex items-center justify-between gap-3 px-5 py-3.5 border-b border-[#27272a]">
              <div>
                <div className="text-xs font-semibold text-blue-400">
                  Foto Real Oficial · {zoomedProduct.relatedCategory}
                </div>
                <h3 className="text-base font-extrabold text-zinc-100">
                  {zoomedProduct.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setZoomedProduct(null)}
                aria-label="Fechar foto ampliada"
                className="p-2 rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="h-72 bg-gradient-to-b from-zinc-900 to-[#09090b] flex items-center justify-center p-6">
              <img
                src={resolveAssetPath(zoomedProduct.imagePath)}
                alt={`Foto ampliada ${zoomedProduct.name}`}
                className="max-h-60 max-w-full object-contain drop-shadow-[0_14px_26px_rgba(0,0,0,0.85)]"
              />
            </div>

            <div className="p-5 space-y-2.5 border-t border-[#27272a]">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className={`font-bold ${getPhTextClass(zoomedProduct.phType)}`}>
                  {zoomedProduct.phLabel}
                </span>
                <span className="text-zinc-600">·</span>
                <span className="font-mono font-bold text-amber-400">
                  {zoomedProduct.dilution}
                </span>
              </div>
              <p className="text-sm font-semibold text-zinc-100">
                {zoomedProduct.quickAction}
              </p>
              <p className="text-xs text-zinc-400 leading-relaxed">
                {zoomedProduct.role}
              </p>
              <div className="pt-2 flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    const target = zoomedProduct;
                    setZoomedProduct(null);
                    onJumpToProcedure(target.relatedProcedureId, target.name);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-bold text-white cursor-pointer"
                >
                  <span>Abrir protocolo completo</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
